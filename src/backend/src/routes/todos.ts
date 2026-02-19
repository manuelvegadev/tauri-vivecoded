import { Router, type Request, type Response } from "express";
import type { TodoDatabase } from "../db";

export function createTodosRouter(db: TodoDatabase): Router {
  const router = Router();

  router.get("/", (_req: Request, res: Response) => {
    const todos = db.getAll().map(({ completed, ...rest }) => ({
      ...rest,
      completed: completed === 1,
    }));
    res.json(todos);
  });

  router.post("/", (req: Request, res: Response) => {
    const { title } = req.body as { title?: string };
    if (!title || typeof title !== "string" || !title.trim()) {
      res.status(400).json({ error: "title is required" });
      return;
    }
    const row = db.create(title.trim());
    res.status(201).json({ ...row, completed: row.completed === 1 });
  });

  router.put("/:id", (req: Request, res: Response) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      res.status(400).json({ error: "invalid id" });
      return;
    }
    const { title, completed } = req.body as { title?: string; completed?: boolean };
    const updates: { title?: string; completed?: number } = {};
    if (title !== undefined) updates.title = title;
    if (completed !== undefined) updates.completed = completed ? 1 : 0;
    const row = db.update(id, updates);
    if (!row) {
      res.status(404).json({ error: "not found" });
      return;
    }
    res.json({ ...row, completed: row.completed === 1 });
  });

  router.delete("/:id", (req: Request, res: Response) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      res.status(400).json({ error: "invalid id" });
      return;
    }
    const deleted = db.delete(id);
    if (!deleted) {
      res.status(404).json({ error: "not found" });
      return;
    }
    res.status(204).send();
  });

  return router;
}
