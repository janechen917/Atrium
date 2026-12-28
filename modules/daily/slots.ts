import { DAY_MINUTES } from "./date";
import type { TaskSlot } from "./schema";

export const DEFAULT_MINUTES = 50;
export const STEP = 15;
type Interval = Pick<TaskSlot, "scheduledStart" | "durationMin">;

// 总是向上对齐，短空档压缩到下个日程或午夜，不拆成两段。
export function nextSlot(minute: number, occupied: Interval[]) {
  const ceil = (n: number) => Math.ceil(n / STEP) * STEP;
  let start = ceil(minute);
  for (const block of [...occupied].sort((a, b) => a.scheduledStart - b.scheduledStart)) {
    const gap = block.scheduledStart - start;
    if (gap >= STEP) return { scheduledStart: start, durationMin: Math.min(DEFAULT_MINUTES, gap) };
    start = Math.max(start, ceil(block.scheduledStart + block.durationMin));
  }
  if (DAY_MINUTES - start < STEP) return null;
  return { scheduledStart: start, durationMin: Math.min(DEFAULT_MINUTES, DAY_MINUTES - start) };
}

export function progress(slots: TaskSlot[]) {
  const count = slots.filter(s => s.done).length;
  const total = slots.reduce((n, s) => n + s.durationMin, 0);
  return { count, total, complete: !!slots.length && count === slots.length };
}
