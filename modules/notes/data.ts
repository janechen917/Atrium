import { and, eq, isNotNull, sql } from "drizzle-orm";
import { db } from "@/core/db/client";
import { dailyMemos } from "../daily/schema";
import { folders } from "./schema";
import { byOrder, trail, type Note } from "./model";

export class NotesError extends Error {}

export function directories(uid: number) {
  return db.select().from(folders).where(eq(folders.userId, uid)).all().sort(byOrder);
}

export function recentFolders(uid: number) {
  const m = dailyMemos;
  return db.select({ id: m.folderId }).from(m)
    .where(and(eq(m.userId, uid), isNotNull(m.folderId)))
    .groupBy(m.folderId).orderBy(sql`max(${m.updatedAt}) desc`).limit(3)
    .all().map(row => row.id);
}

export function noteIndex(uid: number): Note[] {
  const m = dailyMemos;
  return db.select({ id: m.id, title: m.title, folderId: m.folderId, sortOrder: m.sortOrder, updatedAt: m.updatedAt })
    .from(m).where(and(eq(m.userId, uid), isNotNull(m.folderId))).all()
    .flatMap(row => row.folderId && row.title ? [{ ...row, folderId: row.folderId, title: row.title, updatedAt: row.updatedAt.getTime() }] : [])
    .sort(byOrder);
}

function validFolder(uid: number, id: unknown) {
  if (id === null) return null;
  if (typeof id !== "number" || !Number.isSafeInteger(id) || !directories(uid).some(f => f.id === id))
    throw new NotesError("目录不存在，请重新选择");
  return id;
}

export function archiveFields(uid: number, input: { title?: unknown; folderId?: unknown },
  previous?: { title: string | null; folderId: number | null }) {
  const raw = input.title === undefined ? previous?.title ?? null : input.title;
  if (raw !== null && (typeof raw !== "string" || raw.length > 160 || /[\r\n]/.test(raw)))
    throw new NotesError("标题须在 160 字以内，不能换行");
  const title = raw?.trim() || null;
  const folderId = validFolder(uid, input.folderId === undefined ? previous?.folderId ?? null : input.folderId);
  if (folderId && !title) throw new NotesError("归档前请填写标题");
  if (folderId === previous?.folderId) return { title, folderId };
  const sortOrder = folderId ? db.select({ n: sql<number>`coalesce(max(sort_order), -1) + 1` })
    .from(dailyMemos).where(and(eq(dailyMemos.userId, uid), eq(dailyMemos.folderId, folderId))).get()!.n : 0;
  return { title, folderId, sortOrder };
}

export function manage(uid: number, body: Record<string, unknown>) {
  return db.transaction(() => {
    const { action, id, kind, order } = body;
    const all = directories(uid);
    const now = Date.now();
    const folder = all.find(f => f.id === id);
    const target = () => validFolder(uid, body.parentId);
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const whereFolder = (key: number) => and(eq(folders.userId, uid), eq(folders.id, key));
    const whereNote = (key: number) => and(eq(dailyMemos.userId, uid), eq(dailyMemos.id, key));
    if (action === "create" || action === "rename") {
      if (!name || name.length > 100) throw new NotesError("请输入 1 至 100 字的目录名称");
      if (action === "create") {
        const parentId = target();
        const sortOrder = (all.filter(f => f.parentId === parentId).at(-1)?.sortOrder ?? -1) + 1;
        return db.insert(folders).values({ userId: uid, parentId, name, sortOrder, createdAt: now, updatedAt: now }).returning().get();
      }
      if (!folder) throw new NotesError("找不到目录");
      db.update(folders).set({ name, updatedAt: now }).where(whereFolder(folder.id)).run();
    } else if (action === "remove") {
      if (!folder) throw new NotesError("找不到目录");
      // 子目录级联删除，Moment 外键仅清空目录归属。
      db.delete(folders).where(whereFolder(folder.id)).run();
    } else if (action === "move" && kind === "note") {
      const note = noteIndex(uid).find(n => n.id === id);
      if (!note) throw new NotesError("找不到笔记");
      const fields = archiveFields(uid, { folderId: target() }, note);
      db.update(dailyMemos).set(fields).where(whereNote(note.id)).run();
    } else if (action === "move" && kind === "folder" && folder) {
      const parentId = target();
      if (trail(all, parentId).some(f => f.id === folder.id)) throw new NotesError("不能移入自身或子目录");
      const sortOrder = (all.filter(f => f.parentId === parentId).at(-1)?.sortOrder ?? -1) + 1;
      db.update(folders).set({ parentId, sortOrder, updatedAt: now }).where(whereFolder(folder.id)).run();
    } else if (action === "sort" && (kind === "folder" || kind === "note")) {
      const parent = target();
      const siblings = kind === "folder" ? all.filter(f => f.parentId === parent) : noteIndex(uid).filter(n => n.folderId === parent);
      const keys = new Set(siblings.map(s => s.id));
      if (!Array.isArray(order) || order.length !== keys.size || !order.every(k => keys.delete(k)))
        throw new NotesError("目录已变化，请刷新后重试");
      order.forEach((key, sortOrder) => {
        if (kind === "folder") db.update(folders).set({ sortOrder }).where(whereFolder(key)).run();
        else db.update(dailyMemos).set({ sortOrder }).where(whereNote(key)).run();
      });
    } else throw new NotesError("无效的操作");
    return null;
  });
}

export function searchNotes(uid: number, query: string) {
  const m = dailyMemos;
  return db.select({ id: m.id }).from(m).where(and(eq(m.userId, uid), isNotNull(m.folderId),
    sql`(instr(lower(${m.title}), lower(${query})) OR instr(lower(${m.content}), lower(${query})))`))
    .all().map(row => row.id);
}
