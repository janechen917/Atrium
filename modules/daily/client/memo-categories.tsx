import { useRouter } from "next/navigation";
import { useOptimistic, useState, useTransition } from "react";
import { Brain, Check, ChevronDown, Clapperboard, Coffee, GraduationCap, Lightbulb, Quote, Smile, Tags, Utensils } from "lucide-react";
import { cn } from "@/core/ui";
import { motion } from "motion/react";
import { memoCategories, moods, maxMoods, type Mood, type MemoCategory } from "../memo-category";

const styles = {
  daily: [Coffee, "bg-orange-500/10", "text-orange-700 dark:text-orange-300"],
  thought: [Brain, "bg-indigo-500/10", "text-indigo-700 dark:text-indigo-300"],
  idea: [Lightbulb, "bg-amber-500/15", "text-amber-800 dark:text-amber-300"],
  mood: [Smile, "bg-pink-500/10", "text-pink-700 dark:text-pink-300"],
  study: [GraduationCap, "bg-emerald-500/10", "text-emerald-700 dark:text-emerald-300"],
  entertainment: [Clapperboard, "bg-violet-500/10", "text-violet-700 dark:text-violet-300"],
  food: [Utensils, "bg-red-500/10", "text-red-700 dark:text-red-300"],
  quote: [Quote, "bg-sky-500/10", "text-sky-700 dark:text-sky-300"],
} as const;
const keys = Object.keys(memoCategories) as MemoCategory[];

export function CategoryBadge({ value }: { value: MemoCategory }) {
  const [Icon, bg, tone] = styles[value];
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium", bg, tone)}>
      <Icon size={13} />{memoCategories[value]}
    </span>
  );
}

const moodKeys = Object.keys(moods) as Mood[];

export function MemoBadges({ memo }: { memo: { categories: MemoCategory[]; moods: Mood[] } }) {
  return memo.categories.map((key) => key === "mood" && memo.moods.length
    ? memo.moods.map((m) => (
        <span key={m} className="inline-flex items-center gap-1 rounded-full bg-pink-500/10 px-2 py-1 text-xs font-medium text-pink-700 dark:text-pink-300">
          <span aria-hidden="true">{moods[m][0]}</span>{moods[m][1]}
        </span>
      ))
    : <CategoryBadge key={key} value={key} />);
}

function MoodGrid({ selected, choose, filter = false, disabled }: {
  selected: Mood[];
  choose: (key: Mood) => void;
  filter?: boolean;
  disabled?: boolean;
}) {
  return (
    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}
      transition={{ duration: 0.18 }} className="overflow-hidden">
      <div className="mt-2 border-t border-border/70 px-1 pt-2">
        <div className="mb-2 flex items-center justify-between text-xs text-muted">
          <span>{filter ? "按心情筛选" : "此刻的心情"}</span>
          <span aria-live="polite">{filter ? (selected.length ? "再点一次取消" : "全部心情") : `可选 · ${selected.length} / ${maxMoods}`}</span>
        </div>
        <div role="group" aria-label={filter ? "按心情筛选" : "选择具体心情"}
          className={cn("grid grid-cols-4 gap-1", filter && "min-[1000px]:grid-cols-8")}>
          {moodKeys.map((key) => {
            const active = selected.includes(key);
            const [emoji, name] = moods[key];
            return (
              <button key={key} type="button" aria-pressed={active} onClick={() => choose(key)}
                disabled={disabled || (!filter && !active && selected.length >= maxMoods)}
                className={cn("flex min-h-11 flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-xs transition enabled:active:scale-95 disabled:opacity-40 sm:flex-row",
                  active ? "bg-pink-500/10 font-medium text-pink-700 inset-ring-1 inset-ring-pink-400/70 dark:text-pink-300" : "text-muted enabled:hover:bg-surface")}>
                <span aria-hidden="true" className="text-lg leading-5">{emoji}</span>{name}
              </button>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}

function toggle<T extends string>(values: T[], key: T) {
  return values.includes(key) ? values.filter((v) => v !== key) : [...values, key];
}

export function CategoryPicker({ value, change, disabled, selectedMoods, changeMoods }: {
  selectedMoods: Mood[];
  changeMoods: (next: Mood[]) => void;
  value: MemoCategory[];
  change: (value: MemoCategory[]) => void;
  disabled: boolean;
}) {
  const [open, setOpen] = useState(false);
  const names = value.map((key) => memoCategories[key]).join("、");
  return (
    <div className="contents" onKeyDown={(e) => {
      if (open && e.key === "Escape") {
        e.stopPropagation();
        setOpen(false);
      }
    }}>
      <button type="button" disabled={disabled} aria-expanded={open} onClick={() => setOpen(!open)}
        aria-label={"选择分类，" + (names || "未选择")}
        className="ml-auto flex min-h-9 items-center gap-1 rounded-full">
        {selectedMoods.length
          ? <span className="rounded-full bg-pink-500/10 px-2 py-1">{selectedMoods.map((m) => moods[m][0]).join(" ")}</span>
          : value.length ? <CategoryBadge value={value[0]} />
          : <span className="inline-flex items-center gap-1 rounded-full bg-surface-2 px-2 py-1"><Tags size={13} />添加标签</span>}
        {value.length > 1 && <span className="font-medium text-primary">+{value.length - 1}</span>}
        <ChevronDown size={14} className={cn("transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <div className="basis-full rounded-2xl bg-surface-2 p-1.5">
          <div role="group" aria-label="选择记录分类" className="grid grid-cols-4 gap-1">
            {keys.map((key) => {
              const [Icon, bg, tone] = styles[key];
              const selected = value.includes(key);
              return (
                <button key={key} type="button" disabled={disabled} aria-pressed={selected}
                  onClick={() => {
                    if (key === "mood" && selected) changeMoods([]);
                    change(toggle(value, key));
                  }}
                  className={cn("relative flex min-h-10 flex-col items-center justify-center gap-1 rounded-xl py-2 font-medium transition active:scale-95 sm:flex-row",
                    selected ? cn(bg, tone) : "hover:bg-surface")}>
                  <Icon size={15} />{memoCategories[key]}
                  {selected && <Check className="absolute top-1 right-1" size={12} strokeWidth={3} />}
                </button>
              );
            })}
          </div>
          {value.includes("mood") && (
            <MoodGrid selected={selectedMoods} disabled={disabled} choose={(key) => changeMoods(toggle(selectedMoods, key))} />
          )}
          <div className="flex items-center justify-between pl-2 pt-1">
            <span aria-live="polite">{value.length ? `已选 ${value.length} 个分类` : "可多选，也可不选"}</span>
            <button type="button" className="rounded-xl px-3 py-2 font-medium text-primary hover:bg-surface"
              onClick={() => setOpen(false)}>完成</button>
          </div>
        </div>
      )}
    </div>
  );
}

export type CategoryCount = { category: MemoCategory; count: number; favorites: number };

export function CategoryFilters({ category, mood, counts, favorites, item }: {
  mood?: Mood;
  category?: MemoCategory;
  counts: CategoryCount[];
  favorites: boolean;
  item?: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [selected, select] = useOptimistic({ category, mood });

  function apply(next?: MemoCategory, nextMood?: Mood) {
    const params = new URLSearchParams();
    if (item) params.set("item", item);
    if (next) params.set("category", next);
    if (nextMood) params.set("mood", nextMood);
    startTransition(() => {
      select({ category: next, mood: nextMood });
      router.replace("/m/daily/memos" + (params.size ? "?" + params : ""), { scroll: false });
    });
  }

  return (
    <div className="my-3" aria-busy={pending}>
      <div role="group" aria-label="按分类筛选" className="grid grid-cols-4 gap-1.5 min-[1000px]:grid-cols-8">
        {keys.map((key) => {
          const [Icon, bg, tone] = styles[key];
          const current = selected.category === key;
          const total = counts.find((row) => row.category === key)?.[favorites ? "favorites" : "count"] ?? 0;
          return (
            <button key={key} type="button" onClick={() => apply(current ? undefined : key)}
              aria-pressed={current} aria-label={memoCategories[key] + " " + total + " 条"}
              className={cn("flex min-h-10 items-center justify-center gap-0.5 rounded-xl text-xs whitespace-nowrap transition active:scale-95 min-[360px]:gap-1",
                current ? cn(bg, tone, "font-semibold inset-ring-1 inset-ring-current") : "bg-surface text-muted shadow-card hover:text-foreground")}>
              {current ? <Check size={14} /> : <Icon size={14} className={cn("shrink-0", tone)} />}
              {memoCategories[key]}
              <span className="truncate text-[10px] tabular-nums">{total}</span>
            </button>
          );
        })}
      </div>
      {selected.category === "mood" && (
        <MoodGrid filter selected={selected.mood ? [selected.mood] : []}
          choose={(key) => apply("mood", key === selected.mood ? undefined : key)} />
      )}
    </div>
  );
}
