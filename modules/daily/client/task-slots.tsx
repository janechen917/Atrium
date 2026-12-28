"use client";

import { Check, Circle, Pencil, Plus, Trash2, X, Zap } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { cn } from "@/core/ui";
import { DeleteAction } from "@/core/ui/delete-action";
import { DAY_MINUTES, formatMinutes, parseTime, today } from "../date";
import type { ScheduledTask } from "../schedule";
import type { QuickTask, TaskSlot } from "../schema";
import { DEFAULT_MINUTES, progress, STEP } from "../slots";
import { TaskTitle, useTaskTitle } from "./task-title";
import { callApi } from "./api";

export type SlotAction = {
  action: "auto" | "add" | "edit" | "remove" | "toggle" | "complete" | "reopen";
  taskId?: number;
  slotId?: number;
  quickId?: number;
  scheduledStart?: number;
  durationMin?: number;
};

type Controls = { change: (input: SlotAction) => Promise<void>; saving: boolean };
const primary = "min-h-10 rounded-xl bg-primary px-3 text-sm font-medium text-primary-foreground transition active:scale-95 disabled:opacity-50";
const icon = "grid size-9 shrink-0 place-items-center rounded-xl text-muted transition hover:bg-surface-2 hover:text-primary";
const field = "h-10 min-w-0 rounded-xl bg-surface-2 px-2 text-base outline-none focus:ring-2 focus:ring-primary/20 [color-scheme:light_dark]";

function QuickTaskForm({ task, onSave, onCancel }: { task?: QuickTask; onSave: () => void; onCancel?: () => void }) {
  const [busy, setBusy] = useState(false);
  const { title, input, picker, links } = useTaskTitle(busy, task);
  return (
    <form className="flex w-full flex-wrap items-center gap-1 sm:gap-2" onSubmit={async e => {
      e.preventDefault();
      if (!title.trim() || busy) return;
      const durationMin = Number(new FormData(e.currentTarget).get("durationMin"));
      setBusy(true);
      try {
        await callApi("/quick-tasks", "POST", { action: task ? "rename" : "create", id: task?.id, title: title.trim(), mentions: links, durationMin });
        onSave();
      } catch { /* 接口已提示 */ }
      finally { setBusy(false); }
    }}>
      <div className="flex min-w-0 flex-1 basis-full items-center gap-1 sm:basis-36">
        <input className={field + " flex-1"} maxLength={120} aria-label={task ? "编辑常用任务名称" : "常用任务名称"}
          autoFocus {...input}
          onKeyDown={e => {
            if (e.key === "Escape" && !busy && !e.nativeEvent.isComposing) {
              e.stopPropagation();
              if (picker.panel) picker.close();
              else onCancel?.();
            }
          }}/>
        {picker.button}
      </div>
      <label className="mr-auto flex items-center gap-1.5 text-xs text-muted">
        时长
        <input type="number" inputMode="numeric" name="durationMin" required readOnly={busy}
          min={DEFAULT_MINUTES} max={DAY_MINUTES} defaultValue={task?.durationMin ?? DEFAULT_MINUTES}
          className={field + " w-16 sm:w-20 text-center text-foreground tabular-nums"}/>
        分钟
      </label>
      <button className={primary} disabled={!title.trim() || busy}>{task ? "保存" : "创建"}</button>
      {onCancel && <button className={icon} type="button" disabled={busy} aria-label="取消编辑" onClick={onCancel}><X size={16}/></button>}
      {picker.panel && <div className="min-w-0 basis-full">{picker.panel}</div>}
    </form>
  );
}

export function QuickBar({ shortcuts, tasks, change, saving }: Controls & { shortcuts: QuickTask[]; tasks: ScheduledTask[] }) {
  const router = useRouter();
  const [manage, setManage] = useState(false);
  const [editing, setEditing] = useState<number>();
  const byTemplate = new Map(tasks.map(t => [t.quickId, t]));
  return <section className="rounded-2xl border border-border/70 bg-surface p-3 shadow-card sm:px-4">
    <div className="flex items-center justify-between gap-2">
      <h3 className="flex items-center gap-2 text-sm font-semibold">
        <Zap className="size-4 text-primary"/>常用任务
      </h3>
      <button type="button" className="flex items-center gap-1 rounded-lg bg-primary/8 px-2 py-1.5 text-xs font-medium text-primary"
        onClick={() => { setEditing(undefined); setManage(!manage); }}>
        {!manage && <Plus size={14}/>}{manage ? "完成" : shortcuts.length ? "管理" : "新建"}
      </button>
    </div>
    {manage ? <div className="mt-3 space-y-2">
      <QuickTaskForm onSave={() => {
        setEditing(undefined);
        setManage(false);
        router.refresh();
      }}/>
      {shortcuts.map(q => editing === q.id ? (
        <QuickTaskForm key={q.id} task={q} onCancel={() => setEditing(undefined)} onSave={() => {
          setEditing(current => current === q.id ? undefined : current);
          router.refresh();
        }}/>
      ) : <div className="flex items-center gap-1 text-sm" key={q.id}>
        <span className="min-w-0 flex-1 wrap-anywhere"><TaskTitle task={q}/></span>
        <span className="shrink-0 text-xs text-muted tabular-nums">{q.durationMin} 分钟</span>
        <button type="button" className={icon} aria-label={"编辑常用任务 " + q.title}
          onClick={() => setEditing(q.id)}><Pencil size={15}/></button>
        <DeleteAction className={icon} aria-label={"删除常用任务 " + q.title} subject={q.title} heading="删除常用任务？"
          description="已经创建的任务和时间段都会保留。" onDelete={async () => {
            await callApi("/quick-tasks", "POST", { action: "delete", id: q.id }, { inlineError: true });
            router.refresh();
          }}><Trash2 size={15}/></DeleteAction>
      </div>)}
    </div> : shortcuts.length > 0 && <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-4">
      {shortcuts.map(q => {
        const slots = byTemplate.get(q.id)?.slots ?? [];
        const { count, total, complete } = progress(slots);
        return <div key={q.id}
          className={cn("relative flex min-w-0 flex-col gap-2 rounded-xl p-3 text-left transition hover:-translate-y-0.5 active:scale-95",
            saving && "opacity-60", complete ? "bg-success/8" : "bg-primary/6 hover:bg-primary/10")}>
          <button type="button" disabled={saving} aria-label={"安排 " + q.title}
            onClick={() => void change({ action: "auto", quickId: q.id })}
            className="absolute inset-0 cursor-pointer rounded-xl focus-visible:ring-2 focus-visible:ring-primary"/>
          <span className="flex w-full items-start justify-between gap-1 text-sm font-medium">
            <span className="line-clamp-2 min-w-0 wrap-anywhere"><TaskTitle task={q}/></span>
            <Plus size={16} className="mt-0.5 shrink-0 text-primary"/>
          </span>
          <span className="mt-auto flex flex-wrap gap-x-2 gap-y-1 text-xs text-muted tabular-nums">
            <span className="font-medium text-primary">{q.durationMin} 分钟/次</span>
            {slots.length > 0 && <span>今日 {total} 分 · 完成 {count}/{slots.length}</span>}
          </span>
        </div>;
      })}
    </div>}
  </section>;
}

export function SlotForm({ task, date, change, saving, defaultMinutes }: Controls & { task: ScheduledTask; date: string; defaultMinutes: number }) {
  const [edit, setEdit] = useState<TaskSlot>();
  const slots = task.plannedDate === date ? task.slots : [];
  return <div className="relative mt-2 space-y-2 border-t border-border pt-2 text-sm lg:hidden"
    onMouseDown={e => e.stopPropagation()} onTouchStart={e => e.stopPropagation()}>
    {slots.map((s,i) => <div key={s.id} className="flex items-center gap-1">
      <button type="button" disabled={saving} aria-label={`切换第${i+1}段完成状态`} aria-pressed={s.done}
        className="flex min-h-10 flex-1 items-center gap-2 tabular-nums aria-pressed:text-success"
        onClick={() => void change({action:"toggle", taskId:task.id, slotId:s.id})}>
        {s.done ? <Check size={16}/> : <Circle size={15}/>}
        {formatMinutes(s.scheduledStart)} – {s.scheduledStart + s.durationMin === DAY_MINUTES ? "24:00" : formatMinutes(s.scheduledStart + s.durationMin)}
      </button>
      <button type="button" className={icon} onClick={() => setEdit(s)} aria-label={`修改第${i+1}段`}><Pencil size={15}/></button>
      <button type="button" className={icon} disabled={saving} aria-label={`移除第${i+1}段`} onClick={() => {
        if (edit?.id === s.id) setEdit(undefined);
        void change({action:"remove", taskId:task.id, slotId:s.id});
      }}><X size={16}/></button>
    </div>)}
    {!edit && date === today() && <button type="button" disabled={saving}
      className="min-h-10 w-full rounded-xl bg-primary/10 text-sm font-medium text-primary"
      onClick={() => void change({ action: "auto", taskId: task.id })}>＋ 自动安排下一段</button>}
    <form key={edit?.id ?? "new"} className="flex flex-wrap items-end gap-2" onSubmit={e => {
      e.preventDefault();
      const data = new FormData(e.currentTarget);
      const start = parseTime(String(data.get("start")));
      if (start === null) return;
      void change({action: edit ? "edit" : "add", taskId: task.id, slotId:edit?.id, scheduledStart:start, durationMin:Number(data.get("minutes"))});
      setEdit(undefined);
    }}>
      <label className="grid min-w-0 flex-1 gap-1 text-xs text-muted">开始时间
        <input type="time" className={field + " w-full text-foreground"} required name="start" max="23:45"
          defaultValue={edit ? formatMinutes(edit.scheduledStart) : ""}/>
      </label>
      <label className="grid w-16 gap-1 text-xs text-muted">分钟
        <input type="number" className={field + " w-full text-foreground"} min={STEP} max={DAY_MINUTES} name="minutes"
          required defaultValue={edit?.durationMin ?? defaultMinutes}/>
      </label>
      <button type="submit" disabled={saving} className={primary}>{edit ? "保存" : slots.length ? "追加" : "安排"}</button>
      {edit && <button type="button" className={icon} onClick={() => setEdit(undefined)}>取消</button>}
    </form>
  </div>;
}
