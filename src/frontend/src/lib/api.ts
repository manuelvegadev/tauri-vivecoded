import Database from "@tauri-apps/plugin-sql";

export interface Todo {
  id: number;
  title: string;
  completed: boolean;
  created_at: string;
}

let db: Awaited<ReturnType<typeof Database.load>> | null = null;

async function getDb() {
  if (!db) {
    db = await Database.load("sqlite:todos.db");
    await db.execute(`
      CREATE TABLE IF NOT EXISTS todos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        completed INTEGER DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);
    const rows = await db.select<[{ count: number }]>("SELECT COUNT(*) as count FROM todos");
    if (rows[0].count === 0) {
      await db.execute("INSERT INTO todos (title) VALUES (?)", ["Volver Therian a Carlos Mario"]);
    }
  }
  return db;
}

export async function getTodos(): Promise<Todo[]> {
  const database = await getDb();
  const rows = await database.select<
    { id: number; title: string; completed: number; created_at: string }[]
  >("SELECT * FROM todos ORDER BY created_at DESC");
  return rows.map((r) => ({ ...r, completed: r.completed === 1 }));
}

export async function createTodo(title: string): Promise<Todo> {
  const database = await getDb();
  const result = await database.execute("INSERT INTO todos (title) VALUES (?)", [title]);
  const rows = await database.select<
    { id: number; title: string; completed: number; created_at: string }[]
  >("SELECT * FROM todos WHERE id = ?", [result.lastInsertId]);
  const r = rows[0];
  return { ...r, completed: r.completed === 1 };
}

export async function updateTodo(
  id: number,
  updates: Partial<Omit<Todo, "id" | "created_at">>
): Promise<Todo> {
  const database = await getDb();
  if (updates.title !== undefined) {
    await database.execute("UPDATE todos SET title = ? WHERE id = ?", [updates.title, id]);
  }
  if (updates.completed !== undefined) {
    await database.execute("UPDATE todos SET completed = ? WHERE id = ?", [
      updates.completed ? 1 : 0,
      id,
    ]);
  }
  const rows = await database.select<
    { id: number; title: string; completed: number; created_at: string }[]
  >("SELECT * FROM todos WHERE id = ?", [id]);
  const r = rows[0];
  return { ...r, completed: r.completed === 1 };
}

export async function deleteTodo(id: number): Promise<void> {
  const database = await getDb();
  await database.execute("DELETE FROM todos WHERE id = ?", [id]);
}
