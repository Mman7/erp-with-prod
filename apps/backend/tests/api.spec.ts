import jwt from "jsonwebtoken";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { prisma } from "../src/config/database.js";

const app = createApp();

async function authenticatedAgent() {
  const agent = request.agent(app);
  const csrf = await agent.get("/api/auth/csrf");
  const csrfToken = csrf.body.data.csrfToken as string;

  await agent
    .post("/api/auth/register")
    .set("Origin", "http://localhost:5173")
    .set("X-CSRF-Token", csrfToken)
    .send({ email: "test@example.com", password: "password123" })
    .expect(201);

  return { agent, csrfToken };
}

describe("authentication", () => {
  it("registers a user and stores a password hash", async () => {
    const agent = request.agent(app);
    const csrf = await agent.get("/api/auth/csrf");

    const response = await agent
      .post("/api/auth/register")
      .set("Origin", "http://localhost:5173")
      .set("X-CSRF-Token", csrf.body.data.csrfToken)
      .send({ email: "User@Example.com", password: "password123" })
      .expect(201);

    expect(response.body.success).toBe(true);
    expect(response.headers["set-cookie"]).toBeDefined();
    expect(response.body.data.user.password).toBeUndefined();

    const user = await prisma.user.findUnique({
      where: { email: "user@example.com" },
    });
    expect(user?.password).not.toBe("password123");
    expect(user?.password.startsWith("$2")).toBe(true);
  });

  it("rejects duplicate emails", async () => {
    await authenticatedAgent();
    const agent = request.agent(app);
    const csrf = await agent.get("/api/auth/csrf");

    await agent
      .post("/api/auth/register")
      .set("Origin", "http://localhost:5173")
      .set("X-CSRF-Token", csrf.body.data.csrfToken)
      .send({ email: "TEST@example.com", password: "password123" })
      .expect(409);
  });

  it("rejects invalid passwords and accepts valid login", async () => {
    await authenticatedAgent();
    const agent = request.agent(app);
    const csrf = await agent.get("/api/auth/csrf");

    await agent
      .post("/api/auth/login")
      .set("Origin", "http://localhost:5173")
      .set("X-CSRF-Token", csrf.body.data.csrfToken)
      .send({ email: "test@example.com", password: "wrong-password" })
      .expect(401);

    await agent
      .post("/api/auth/login")
      .set("Origin", "http://localhost:5173")
      .set("X-CSRF-Token", csrf.body.data.csrfToken)
      .send({ email: "test@example.com", password: "password123" })
      .expect(200);
  });

  it("rejects missing, invalid, and expired auth cookies", async () => {
    await request(app).get("/api/auth/me").expect(401);

    await request(app)
      .get("/api/auth/me")
      .set("Cookie", "authToken=invalid-token")
      .expect(401);

    const expiredToken = jwt.sign(
      {},
      "test-secret-that-is-at-least-32-characters",
      {
        algorithm: "HS256",
        subject: "expired-user",
        issuer: "sudu-ai",
        audience: "sudu-ai-api",
        expiresIn: -1,
      },
    );

    await request(app)
      .get("/api/auth/me")
      .set("Cookie", `authToken=${expiredToken}`)
      .expect(401);
  });

  it("returns the current user and clears auth on logout", async () => {
    const { agent } = await authenticatedAgent();

    await agent.get("/api/auth/me").expect(200);

    const csrf = await agent.get("/api/auth/csrf");
    await agent
      .post("/api/auth/logout")
      .set("Origin", "http://localhost:5173")
      .set("X-CSRF-Token", csrf.body.data.csrfToken)
      .expect(200);

    await agent.get("/api/auth/me").expect(401);
  });

  it("rejects state-changing requests without a CSRF token", async () => {
    await request(app)
      .post("/api/auth/register")
      .set("Origin", "http://localhost:5173")
      .send({ email: "csrf@example.com", password: "password123" })
      .expect(403);
  });

  it("returns a validation error for malformed JSON", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .set("Content-Type", "application/json")
      .send("{")
      .expect(400);

    expect(response.body.code).toBe("VALIDATION_ERROR");
    expect(response.body.message).toBe("Request body must contain valid JSON");
  });
});

describe("production orders", () => {
  it("lists, creates, and persists an order", async () => {
    const { agent } = await authenticatedAgent();

    await agent.get("/api/orders").expect(200);

    const csrf = await agent.get("/api/auth/csrf");
    const created = await agent
      .post("/api/orders")
      .set("Origin", "http://localhost:5173")
      .set("X-CSRF-Token", csrf.body.data.csrfToken)
      .send({
        productName: "Industrial Pump",
        quantity: 120,
        dueDate: "2026-12-20",
      })
      .expect(201);

    expect(created.body.data.status).toBe("PENDING");
    expect(created.body.data.orderNumber).toMatch(/^PO-/);

    const listed = await agent
      .get("/api/orders?search=Pump&status=PENDING")
      .expect(200);
    expect(listed.body.data).toHaveLength(1);
    expect(listed.body.summary).toEqual({
      total: 1,
      pending: 1,
      inProgress: 0,
      completed: 0,
    });

    const stored = await prisma.productionOrder.findUnique({
      where: { id: created.body.data.id },
    });
    expect(stored?.quantity).toBe(120);
  });

  it("rejects invalid quantities and missing fields", async () => {
    const { agent, csrfToken } = await authenticatedAgent();

    await agent
      .post("/api/orders")
      .set("Origin", "http://localhost:5173")
      .set("X-CSRF-Token", csrfToken)
      .send({ productName: "Pump", quantity: 0, dueDate: "2026-12-20" })
      .expect(400);

    await agent
      .post("/api/orders")
      .set("Origin", "http://localhost:5173")
      .set("X-CSRF-Token", csrfToken)
      .send({ productName: "Pump", quantity: 5 })
      .expect(400);
  });

  it("updates status only through valid transitions", async () => {
    const { agent, csrfToken } = await authenticatedAgent();

    const created = await agent
      .post("/api/orders")
      .set("Origin", "http://localhost:5173")
      .set("X-CSRF-Token", csrfToken)
      .send({ productName: "Motor", quantity: 10, dueDate: "2026-12-20" })
      .expect(201);

    await agent
      .patch(`/api/orders/${created.body.data.id}`)
      .set("Origin", "http://localhost:5173")
      .set("X-CSRF-Token", csrfToken)
      .send({ status: "COMPLETED" })
      .expect(400);

    const inProgress = await agent
      .patch(`/api/orders/${created.body.data.id}`)
      .set("Origin", "http://localhost:5173")
      .set("X-CSRF-Token", csrfToken)
      .send({ status: "IN_PROGRESS" })
      .expect(200);
    expect(inProgress.body.data.status).toBe("IN_PROGRESS");

    await agent
      .patch(`/api/orders/${created.body.data.id}`)
      .set("Origin", "http://localhost:5173")
      .set("X-CSRF-Token", csrfToken)
      .send({ status: "COMPLETED" })
      .expect(200);
  });

  it("rejects unauthenticated access and malformed IDs", async () => {
    await request(app).get("/api/orders").expect(401);

    const { agent, csrfToken } = await authenticatedAgent();
    await agent
      .patch("/api/orders/not-a-uuid")
      .set("Origin", "http://localhost:5173")
      .set("X-CSRF-Token", csrfToken)
      .send({ status: "IN_PROGRESS" })
      .expect(400);
  });
});
