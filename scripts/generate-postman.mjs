import { mkdir, writeFile } from "node:fs/promises";
import { log } from "node:console";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import swaggerJsdoc from "swagger-jsdoc";

const require = createRequire(import.meta.url);
const openapiToPostman = require("openapi-to-postmanv2");

const rootDirectory = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);
const outputDirectory = path.join(rootDirectory, "artifacts");

const swaggerSpec = swaggerJsdoc({
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Sudu AI ERP API",
      version: "1.0.0",
      description: "Production order and authentication API",
    },
    servers: [
      { url: "http://localhost:3300", description: "Local development" },
    ],
    components: {
      securitySchemes: {
        authToken: {
          type: "apiKey",
          in: "cookie",
          name: "authToken",
        },
      },
    },
  },
  apis: [
    path.join(rootDirectory, "apps/backend/src/**/*.ts").replaceAll("\\", "/"),
  ],
});

await mkdir(outputDirectory, { recursive: true });

await writeFile(
  path.join(outputDirectory, "openapi.json"),
  `${JSON.stringify(swaggerSpec, null, 2)}\n`,
  "utf8",
);

await new Promise((resolve, reject) => {
  openapiToPostman.convert(
    { type: "json", data: swaggerSpec },
    {},
    (error, result) => {
      if (error) {
        reject(error);
        return;
      }

      if (!result.result) {
        reject(
          new Error(result.reason || "Postman collection conversion failed"),
        );
        return;
      }

      resolve(result.output[0].data);
    },
  );
}).then(async (collection) => {
  collection.variable = [
    {
      type: "string",
      value: "http://localhost:3300",
      key: "baseUrl",
    },
    {
      type: "string",
      value: "postman@example.com",
      key: "email",
    },
    {
      type: "string",
      value: "Password123",
      key: "password",
    },
    {
      type: "string",
      value: "",
      key: "csrfToken",
    },
  ];

  function configureCollectionRequests(value) {
    if (Array.isArray(value)) {
      value.forEach(configureCollectionRequests);
      return;
    }
    if (!value || typeof value !== "object") return;

    if (value.name === "Issue a CSRF token" && value.request) {
      value.event = [
        {
          listen: "test",
          script: {
            type: "text/javascript",
            exec: [
              "const response = pm.response.json();",
              "if (pm.response.code === 200 && response.data?.csrfToken) {",
              '  pm.collectionVariables.set("csrfToken", response.data.csrfToken);',
              "}",
            ],
          },
        },
      ];
    }

    const request = value.request;
    const method = request?.method?.toUpperCase();
    if (request && ["POST", "PUT", "PATCH", "DELETE"].includes(method)) {
      request.header = Array.isArray(request.header) ? request.header : [];
      const hasCsrfHeader = request.header.some(
        (header) => header.key?.toLowerCase() === "x-csrf-token",
      );
      if (!hasCsrfHeader) {
        request.header.push({
          key: "X-CSRF-Token",
          value: "{{csrfToken}}",
          type: "text",
        });
      }
    }

    Object.values(value).forEach(configureCollectionRequests);
  }

  configureCollectionRequests(collection);

  function substituteAuthVariables(value) {
    if (Array.isArray(value)) {
      value.forEach(substituteAuthVariables);
      return;
    }
    if (!value || typeof value !== "object") return;

    if (typeof value.raw === "string") {
      try {
        const body = JSON.parse(value.raw);
        if (Object.hasOwn(body, "email")) body.email = "{{email}}";
        if (Object.hasOwn(body, "password")) body.password = "{{password}}";
        value.raw = JSON.stringify(body, null, 2);
      } catch {
        // Leave non-JSON raw values unchanged.
      }
    }

    Object.values(value).forEach(substituteAuthVariables);
  }

  substituteAuthVariables(collection);

  await writeFile(
    path.join(outputDirectory, "erp.postman_collection.json"),
    `${JSON.stringify(collection, null, 2)}\n`,
    "utf8",
  );
});

log("Generated:");
log("- artifacts/openapi.json");
log("- artifacts/erp.postman_collection.json");
