"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { createPortal } from "react-dom";
import { Check, FolderClosed, FolderPlus, Search, X } from "lucide-react";
import { pathName, trail, type Folder } from "./model";

export async function notesApi<T>(body?: object): Promise<T> {
  const res = await fetch("/api/m/notes", body ? {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
  } : { cache: "no-store" });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "操作失败，请重试");
  return data;
}

export const btn = "inline-flex min-h-9 shrink-0 items-center justify-center gap-1.5 rounded-xl px-2.5 text-sm font-medium text-muted transition hover:bg-primary/10 hover:text-primary active:scale-95 disabled:opacity-40";
export const primary = "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground transition active:scale-95 disabled:opacity-40";
const field = "w-full min-w-0 rounded-xl border border-border bg-background px-3 py-2.5 text-base outline-none focus:border-primary";

export function Panel({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return createPortal(
    <dialog ref={ref} aria-label={title} onCancel={close} onKeyDown={e => e.stopPropagation()}
      className="fixed inset-0 m-auto max-h-[85dvh] w-[min(92vw,26rem)] overflow-auto rounded-3xl bg-surface p-5 text-foreground shadow-xl backdrop:bg-black/35 backdrop:backdrop-blur-sm">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-semibold">{title}</h2>
        <button className={btn} onClick={close} aria-label="关闭"><X size={18}/></button>
      </div>
      {children}
    </dialog>, document.body);
}

export function FolderForm({ initial = "", save }: { initial?: string; save: (name: string) => Promise<void> }) {
  const [value, setValue] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return <form className="flex flex-col gap-3" onSubmit={async e => {
    e.preventDefault();
    if (busy || !value.trim()) return;
    setBusy(true);
    try { await save(value.trim()); }
    catch (e) { setError(e instanceof Error ? e.message : "保存失败"); }
    finally { setBusy(false); }
  }}>
    <input autoFocus aria-label="目录名称" maxLength={100} className={field} value={value}
      onChange={e => setValue(e.target.value)} placeholder="输入目录名称" />
    {error && <p role="alert" className="text-sm text-danger">{error}</p>}
    <button className={primary} disabled={busy || !value.trim()}>{initial ? "保存" : "创建目录"}</button>
  </form>;
}

export function FolderPicker({ current, moving, close, choose }: {
  current: number | null;
  moving?: number;
  close: () => void;
  choose: (id: number | null, path: string) => Promise<void>;
}) {
  const router = useRouter();
  const [recent, setRecent] = useState<number[]>([]);
  const [items, setItems] = useState<Folder[]>();
  const [selected, setSelected] = useState(current);
  const [query, setQuery] = useState("");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    notesApi<{ folders: Folder[]; recent: number[] }>().then(data => {
      setItems(data.folders);
      setRecent(data.recent);
    }).catch(() => setError("目录加载失败，请关闭后重试"));
  }, []);
  const folders = items ?? [];
  const parent = folders.find(f => f.id === selected);
  const q = query.trim().toLowerCase();
  const visible = folders.filter(f => (q ? f.name.toLowerCase().includes(q) : f.parentId === selected)
    && (!moving || !trail(folders, f.id).some(p => p.id === moving)));
  function select(id: number | null) {
    setSelected(id);
    setQuery("");
    setError("");
    setCreating(false);
  }
  return <Panel title={moving ? "移动目录" : "选择笔记目录"} close={close}>
    <div className="relative">
      <Search size={16} className="absolute left-3 top-3.5 text-muted"/>
      <input className={field + " pl-9"} value={query} onChange={e => setQuery(e.target.value)} placeholder="搜索目录" />
    </div>
    <div className="my-3 flex flex-wrap items-center gap-1 text-sm text-muted">
      <button onClick={() => select(null)} className="py-1 hover:text-primary">全部目录</button>
      {trail(folders, selected).map(f => <button className="max-w-full truncate py-1 text-primary" key={f.id} onClick={() => select(f.id)}> / {f.name}</button>)}
    </div>
    {error && <p role="alert" className="my-2 text-sm text-danger">{error}</p>}
    {!creating ? <>
      <div className="max-h-[34dvh] overflow-y-auto">
        {!moving && !selected && !q && recent.length > 0 && (
          <div className="mb-2 border-b border-border pb-2">
            <p className="px-2 text-xs text-muted">最近使用</p>
            {recent.map(id => <button key={id} className="block w-full truncate rounded-xl px-2 py-2.5 text-left text-sm text-primary hover:bg-surface-2"
              onClick={() => select(id)}>{pathName(folders, id)}</button>)}
          </div>
        )}
        {visible.map(f => <button key={f.id} onClick={() => select(f.id)}
          className="flex w-full items-center gap-3 rounded-xl px-2 py-3 text-left text-sm hover:bg-surface-2">
          <FolderClosed size={18} className="shrink-0 text-primary"/>
          <span className="wrap-anywhere">{q ? pathName(folders, f.id) : f.name}</span>
        </button>)}
        {!visible.length && !error && <p className="py-5 text-center text-sm text-muted">
          {!items ? "加载中…" : q ? "未找到目录" : parent ? "已选中当前目录" : "创建第一个笔记目录"}
        </p>}
      </div>
      <div className="mt-4 flex flex-wrap justify-between gap-2 border-t border-border pt-3">
        <button className={btn} disabled={!items} onClick={() => setCreating(true)}>
          <FolderPlus size={16}/>{parent ? "新建子目录" : "新建目录"}
        </button>
        <button className={primary} disabled={busy || !items || (!parent && !moving)} onClick={async () => {
          setBusy(true);
          try { await choose(parent?.id ?? null, pathName(folders, selected)); close(); }
          catch (e) { setError(e instanceof Error ? e.message : "操作失败"); }
          finally { setBusy(false); }
        }}><Check size={16}/>{parent ? "选用此目录" : moving ? "移到顶层" : "选用此目录"}</button>
      </div>
    </> : <>
      <FolderForm save={async name => {
        const folder = await notesApi<Folder>({ action: "create", name, parentId: selected });
        setItems([...folders, folder]);
        select(folder.id);
        router.refresh();
      }}/>
      <button className={btn + " mt-2"} onClick={() => setCreating(false)}>取消新建</button>
    </>}
  </Panel>;
}
