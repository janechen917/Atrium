// 已有账本只给 Moments 加列，避免同步无关的历史表。
import Database from "better-sqlite3";
import { chmodSync } from "node:fs";
import { resolve } from "node:path";

export async function migrateMemoField(field: "category" | "favorite") {
  const categories = field === "category";
  const label = categories ? "分类和心情" : "收藏";
  const path = resolve(process.env.DATABASE_PATH ?? "data/app.db");
  const db = new Database(path, { fileMustExist: true });
  try {
    const columns = db.pragma("table_info(daily_memos)") as { name: string }[];
    if (!columns.length) throw new Error("找不到 daily_memos，请核对数据库路径");
    const missing = (name: string) => !columns.some((col) => col.name === name);
    if (!missing(field) && (!categories || !missing("moods"))) {
      console.log(label + "字段已存在，未修改数据库");
      return;
    }

    const backup = path + ".before-memo-" + (categories ? "categories" : "favorites") + "-" + Date.now() + ".db";
    await db.backup(backup);
    chmodSync(backup, 0o600);
    const copy = new Database(backup, { readonly: true });
    try {
      if (copy.pragma("integrity_check", { simple: true }) !== "ok") throw new Error("备份校验失败");
    } finally {
      copy.close();
    }
    console.log("已备份至", backup);
    db.transaction(() => {
      if (!categories) {
        db.exec("ALTER TABLE daily_memos ADD COLUMN favorite INTEGER DEFAULT '0' NOT NULL");
        return;
      }
      if (missing("category")) db.exec("ALTER TABLE daily_memos ADD COLUMN category TEXT DEFAULT 'daily' NOT NULL");
      if (missing("moods")) db.exec("ALTER TABLE daily_memos ADD COLUMN moods TEXT DEFAULT '[]' NOT NULL");
    })();
    console.log("已添加 Moments " + label + "字段");
  } finally {
    db.close();
  }
}
