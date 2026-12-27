import { Brain, Clapperboard, Coffee, GraduationCap, Lightbulb, Quote, Smile, Utensils } from "lucide-react";
import { cn } from "@/core/ui";
import { memoCategories, moods, type Mood, type MemoCategory } from "../memo-category";

export const styles = {
  daily: [Coffee, "bg-orange-500/10", "text-orange-700 dark:text-orange-300"],
  thought: [Brain, "bg-indigo-500/10", "text-indigo-700 dark:text-indigo-300"],
  idea: [Lightbulb, "bg-amber-500/15", "text-amber-800 dark:text-amber-300"],
  mood: [Smile, "bg-pink-500/10", "text-pink-700 dark:text-pink-300"],
  study: [GraduationCap, "bg-emerald-500/10", "text-emerald-700 dark:text-emerald-300"],
  entertainment: [Clapperboard, "bg-violet-500/10", "text-violet-700 dark:text-violet-300"],
  food: [Utensils, "bg-red-500/10", "text-red-700 dark:text-red-300"],
  quote: [Quote, "bg-sky-500/10", "text-sky-700 dark:text-sky-300"],
} as const;

export function CategoryBadge({ value }: { value: MemoCategory }) {
  const [Icon, bg, tone] = styles[value];
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium", bg, tone)}>
      <Icon size={13} />{memoCategories[value]}
    </span>
  );
}

export function MemoBadges({ memo }: { memo: { categories: MemoCategory[]; moods: Mood[] } }) {
  return memo.categories.map((key) => key === "mood" && memo.moods.length
    ? memo.moods.map((m) => (
        <span key={m} className="inline-flex items-center gap-1 rounded-full bg-pink-500/10 px-2 py-1 text-xs font-medium text-pink-700 dark:text-pink-300">
          <span aria-hidden="true">{moods[m][0]}</span>{moods[m][1]}
        </span>
      ))
    : <CategoryBadge key={key} value={key} />);
}
