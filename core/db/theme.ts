import { defaultTheme, isTheme, type Theme } from "@/core/ui/themes";
import { db } from "./client";

// 在同一 SQLite 连接上建表并准备语句，避免热更新时依赖旧的表定义。
function prepareThemes() {
  const sqlite = db.$client;
  sqlite.exec(`CREATE TABLE IF NOT EXISTS user_themes (
    user_id INTEGER PRIMARY KEY NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    theme TEXT NOT NULL
  )`);
  return {
    read: sqlite.prepare<[number], { theme: string }>("SELECT theme FROM user_themes WHERE user_id = ?"),
    write: sqlite.prepare<[number, Theme]>(`INSERT INTO user_themes (user_id, theme) VALUES (?, ?)
      ON CONFLICT(user_id) DO UPDATE SET theme = excluded.theme`),
  };
}

let statements: ReturnType<typeof prepareThemes> | undefined;

export function getTheme(userId: number): Theme {
  statements ??= prepareThemes();
  const row = statements.read.get(userId);
  return isTheme(row?.theme) ? row.theme : defaultTheme;
}

export function setTheme(userId: number, theme: Theme) {
  statements ??= prepareThemes();
  statements.write.run(userId, theme);
}
