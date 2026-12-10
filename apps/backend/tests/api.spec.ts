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
    .send({
      email: "test@example.com",
      password: "password123",
      confirmPassword: "password123",
    })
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
      .send({
        email: "User@Example.com",
        password: "password123",
        confirmPassword: "password123",
      })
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

  it("rejects mismatched confirmation passwords", async () => {
    const agent = request.agent(app);
    const csrf = await agent.get("/api/auth/csrf");

    await agent
      .post("/api/auth/register")
      .set("Origin", "http://localhost:5173")
      .set("X-CSRF-Token", csrf.body.data.csrfToken)
      .send({
        email: "mismatch@example.com",
        password: "password123",
        confirmPassword: "password456",
      })
      .expect(400);
  });

  it("rejects duplicate emails", async () => {
    await authenticatedAgent();
    const agent = request.agent(app);
    const csrf = await agent.get("/api/auth/csrf");

    await agent
      .post("/api/auth/register")
      .set("Origin", "http://localhost:5173")
      .set("X-CSRF-Token", csrf.body.data.csrfToken)
      .send({
        email: "TEST@example.com",
        password: "password123",
        confirmPassword: "password123",
      })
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
      .send({
        email: "csrf@example.com",
        password: "password123",
        confirmPassword: "password123",
      })
      .expect(403);
  });

  it("rejects disallowed CORS origins on state-changing requests", async () => {
    const agent = request.agent(app);
    const csrf = await agent.get("/api/auth/csrf");

    await agent
      .post("/api/auth/register")
      .set("Origin", "http://malicious.example")
      .set("X-CSRF-Token", csrf.body.data.csrfToken)
      .send({
        email: "blocked@example.com",
        password: "password123",
        confirmPassword: "password123",
      })
      .expect(403);
  });

  it("rate limits repeated authentication requests", async () => {
    process.env.ENABLE_RATE_LIMIT_TESTS = "true";
    const limitedApp = createApp();
    const agent = request.agent(limitedApp);
    const csrf = await agent.get("/api/auth/csrf");

    let limitedResponse: Awaited<ReturnType<typeof agent.post>> | undefined;

    for (let index = 0; index < 21; index += 1) {
      limitedResponse = await agent
        .post("/api/auth/register")
        .set("Origin", "http://localhost:5173")
        .set("X-CSRF-Token", csrf.body.data.csrfToken)
        .send({
          email: `limited-${index}@example.com`,
          password: "password123",
          confirmPassword: "password123",
        });
    }

    expect(limitedResponse?.status).toBe(429);
    expect(limitedResponse?.body.code).toBe("RATE_LIMITED");
    delete process.env.ENABLE_RATE_LIMIT_TESTS;
  }, 20_000);

  it("applies the baseline API rate limiter", async () => {
    process.env.ENABLE_RATE_LIMIT_TESTS = "true";
    const limitedApp = createApp();
    let status = 200;
    let body: Record<string, unknown> | undefined;

    for (let index = 0; index < 302; index += 1) {
      const response = await request(limitedApp).get("/api/health");
      status = response.status;
      body = response.body as Record<string, unknown>;
    }

    expect(status).toBe(429);
    expect(body?.code).toBe("RATE_LIMIT_EXCEEDED");
    delete process.env.ENABLE_RATE_LIMIT_TESTS;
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

  it("allocates sequential order numbers and rejects mass assignment", async () => {
    const { agent, csrfToken } = await authenticatedAgent();

    for (const [index, productName] of ["Pump", "Valve", "Motor"].entries()) {
      const created = await agent
        .post("/api/orders")
        .set("Origin", "http://localhost:5173")
        .set("X-CSRF-Token", csrfToken)
        .send({ productName, quantity: index + 1, dueDate: "2026-12-20" })
        .expect(201);

      expect(created.body.data.orderNumber).toBe(
        `PO-${String(index + 1).padStart(6, "0")}`,
      );
    }

    await agent
      .post("/api/orders")
      .set("Origin", "http://localhost:5173")
      .set("X-CSRF-Token", csrfToken)
      .send({
        productName: "Unsafe fields",
        quantity: 5,
        dueDate: "2026-12-20",
        status: "COMPLETED",
        orderNumber: "PO-CUSTOM",
        id: "client-id",
      })
      .expect(400);
  });

  it("enforces quantity limits and rejects oversized bodies", async () => {
    const { agent, csrfToken } = await authenticatedAgent();

    await agent
      .post("/api/orders")
      .set("Origin", "http://localhost:5173")
      .set("X-CSRF-Token", csrfToken)
      .send({
        productName: "Large pump",
        quantity: 1_000_001,
        dueDate: "2026-12-20",
      })
      .expect(400);

    await agent
      .post("/api/orders")
      .set("Origin", "http://localhost:5173")
      .set("X-CSRF-Token", csrfToken)
      .set("Content-Type", "application/json")
      .send(
        JSON.stringify({
          productName: "x".repeat(110_000),
          quantity: 5,
          dueDate: "2026-12-20",
        }),
      )
      .expect(413)
      .expect(({ body }) => {
        expect(body.code).toBe("PAYLOAD_TOO_LARGE");
        expect(body.message).not.toContain("stack");
      });
  });

  it("allows only valid status transitions under concurrent requests", async () => {
    const { agent, csrfToken } = await authenticatedAgent();

    const created = await agent
      .post("/api/orders")
      .set("Origin", "http://localhost:5173")
      .set("X-CSRF-Token", csrfToken)
      .send({
        productName: "Concurrent Motor",
        quantity: 10,
        dueDate: "2026-12-20",
      })
      .expect(201);

    const responses = await Promise.all([
      agent
        .patch(`/api/orders/${created.body.data.id}`)
        .set("Origin", "http://localhost:5173")
        .set("X-CSRF-Token", csrfToken)
        .send({ status: "IN_PROGRESS" }),
      agent
        .patch(`/api/orders/${created.body.data.id}`)
        .set("Origin", "http://localhost:5173")
        .set("X-CSRF-Token", csrfToken)
        .send({ status: "IN_PROGRESS" }),
    ]);

    expect(responses.map((response) => response.status).sort()).toEqual([
      200, 400,
    ]);

    const stored = await prisma.productionOrder.findUnique({
      where: { id: created.body.data.id },
    });
    expect(stored?.status).toBe("IN_PROGRESS");
  });

  it("rejects valid-format nonexistent IDs", async () => {
    const { agent, csrfToken } = await authenticatedAgent();

    await agent
      .patch("/api/orders/00000000-0000-4000-8000-000000000000")
      .set("Origin", "http://localhost:5173")
      .set("X-CSRF-Token", csrfToken)
      .send({ status: "IN_PROGRESS" })
      .expect(404);
  });

  it("gets, edits, and deletes orders according to status rules", async () => {
    const { agent, csrfToken } = await authenticatedAgent();

    const pending = await agent
      .post("/api/orders")
      .set("Origin", "http://localhost:5173")
      .set("X-CSRF-Token", csrfToken)
      .send({
        productName: "Editable Pump",
        quantity: 10,
        dueDate: "2026-12-20",
      })
      .expect(201);

    await agent
      .get(`/api/orders/${pending.body.data.id}`)
      .expect(200)
      .expect(({ body }) => {
        expect(body.data.productName).toBe("Editable Pump");
      });

    await agent
      .put(`/api/orders/${pending.body.data.id}`)
      .set("Origin", "http://localhost:5173")
      .set("X-CSRF-Token", csrfToken)
      .send({
        productName: "Edited Pump",
        quantity: 25,
        dueDate: "2026-12-21",
        status: "COMPLETED",
      })
      .expect(400);

    const edited = await agent
      .put(`/api/orders/${pending.body.data.id}`)
      .set("Origin", "http://localhost:5173")
      .set("X-CSRF-Token", csrfToken)
      .send({ productName: "Edited Pump", quantity: 25, dueDate: "2026-12-21" })
      .expect(200);
    expect(edited.body.data.productName).toBe("Edited Pump");

    await agent
      .delete(`/api/orders/${pending.body.data.id}`)
      .set("Origin", "http://localhost:5173")
      .set("X-CSRF-Token", csrfToken)
      .expect(200);

    await agent.get(`/api/orders/${pending.body.data.id}`).expect(404);
  });

  it("rejects editing completed orders and deleting non-pending orders", async () => {
    const { agent, csrfToken } = await authenticatedAgent();

    const created = await agent
      .post("/api/orders")
      .set("Origin", "http://localhost:5173")
      .set("X-CSRF-Token", csrfToken)
      .send({ productName: "Status Pump", quantity: 10, dueDate: "2026-12-20" })
      .expect(201);

    await agent
      .patch(`/api/orders/${created.body.data.id}`)
      .set("Origin", "http://localhost:5173")
      .set("X-CSRF-Token", csrfToken)
      .send({ status: "IN_PROGRESS" })
      .expect(200);

    await agent
      .delete(`/api/orders/${created.body.data.id}`)
      .set("Origin", "http://localhost:5173")
      .set("X-CSRF-Token", csrfToken)
      .expect(409);

    await agent
      .put(`/api/orders/${created.body.data.id}`)
      .set("Origin", "http://localhost:5173")
      .set("X-CSRF-Token", csrfToken)
      .send({
        productName: "Changed In Progress",
        quantity: 15,
        dueDate: "2026-12-22",
      })
      .expect(200);

    await agent
      .patch(`/api/orders/${created.body.data.id}`)
      .set("Origin", "http://localhost:5173")
      .set("X-CSRF-Token", csrfToken)
      .send({ status: "COMPLETED" })
      .expect(200);

    await agent
      .put(`/api/orders/${created.body.data.id}`)
      .set("Origin", "http://localhost:5173")
      .set("X-CSRF-Token", csrfToken)
      .send({
        productName: "Must Not Change",
        quantity: 20,
        dueDate: "2026-12-23",
      })
      .expect(409);

    await agent
      .delete(`/api/orders/${created.body.data.id}`)
      .set("Origin", "http://localhost:5173")
      .set("X-CSRF-Token", csrfToken)
      .expect(409);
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
