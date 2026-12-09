import { createApp } from "./app.js";
import { disconnectDatabase } from "./config/database.js";
import { env } from "./config/env.js";

const app = createApp();
const server = app.listen(env.PORT, () => {
  process.stderr.write(`Backend listening on port ${env.PORT.toString()}\n`);
});

function shutdown(signal: NodeJS.Signals): void {
  process.stderr.write(`Received ${signal}; shutting down\n`);
  server.close(() => {
    disconnectDatabase()
      .then(() => process.exit(0))
      .catch(() => process.exit(1));
  });
}

process.once("SIGINT", () => {
  shutdown("SIGINT");
});
process.once("SIGTERM", () => {
  shutdown("SIGTERM");
});
