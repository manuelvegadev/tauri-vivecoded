import express from "express";
import * as net from "net";
import { TodoDatabase } from "./db";
import { createTodosRouter } from "./routes/todos";

function getRandomPort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.listen(0, "127.0.0.1", () => {
      const { port } = srv.address() as net.AddressInfo;
      srv.close(() => resolve(port));
    });
    srv.on("error", reject);
  });
}

async function main() {
  const port = process.env.PORT ? parseInt(process.env.PORT, 10) : await getRandomPort();
  const dbPath = process.env.DB_PATH ?? "todos.db";

  const db = new TodoDatabase(dbPath);

  const app = express();
  app.use((req, res, next) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    if (req.method === "OPTIONS") return res.sendStatus(204);
    next();
  });
  app.use(express.json());
  app.use("/api/todos", createTodosRouter(db));

  app.listen(port, "127.0.0.1", () => {
    // Signal port to parent process (Tauri sidecar reads this)
    process.stdout.write(`PORT:${port}\n`);
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
