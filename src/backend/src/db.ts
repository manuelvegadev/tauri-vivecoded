import Database from "better-sqlite3";
import path from "path";
import fs from "fs";

export interface TodoRow {
  id: number;
  title: string;
  completed: number;
  created_at: string;
}

export class TodoDatabase {
  private db: Database.Database;

  constructor(dbPath: string) {
    const dir = path.dirname(dbPath);
    if (dir && dir !== ".") {
      fs.mkdirSync(dir, { recursive: true });
    }
    this.db = new Database(dbPath);
    this.migrate();
  }

  private migrate() {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS todos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        completed INTEGER DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);
    const count = (this.db.prepare("SELECT COUNT(*) as count FROM todos").get() as { count: number }).count;
    if (count === 0) {
      this.db.prepare("INSERT INTO todos (title) VALUES (?)").run("Volver Therian a Carlos Mario");
    }
  }

  getAll(): TodoRow[] {
    return this.db.prepare("SELECT * FROM todos ORDER BY created_at DESC").all() as TodoRow[];
  }

  getById(id: number): TodoRow | undefined {
    return this.db.prepare("SELECT * FROM todos WHERE id = ?").get(id) as TodoRow | undefined;
  }

  create(title: string): TodoRow {
    const result = this.db.prepare("INSERT INTO todos (title) VALUES (?)").run(title);
    return this.getById(result.lastInsertRowid as number)!;
  }

  update(id: number, updates: { title?: string; completed?: number }): TodoRow | undefined {
    if (updates.title !== undefined) {
      this.db.prepare("UPDATE todos SET title = ? WHERE id = ?").run(updates.title, id);
    }
    if (updates.completed !== undefined) {
      this.db.prepare("UPDATE todos SET completed = ? WHERE id = ?").run(updates.completed, id);
    }
    return this.getById(id);
  }

  delete(id: number): boolean {
    const result = this.db.prepare("DELETE FROM todos WHERE id = ?").run(id);
    return result.changes > 0;
  }
}
