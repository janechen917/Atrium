export const memoCategories = {
  daily: "日常",
  thought: "思考",
  idea: "灵感",
  mood: "心情",
  study: "学习",
  entertainment: "文娱",
  food: "美食",
  quote: "摘录",
} as const;

export type MemoCategory = keyof typeof memoCategories;

export function isMemoCategory(value: unknown): value is MemoCategory {
  return typeof value === "string" && Object.hasOwn(memoCategories, value);
}

// URL 可重复传 category，旧客户端也可以继续传单个分类。
export function parseCategories(value: unknown): MemoCategory[] | null {
  const list = Array.isArray(value) ? value : [value];
  if (!list.every(isMemoCategory)) return null;
  return [...new Set(list)];
}

export const moods = {
  happy: ["😄", "开心"], loved: ["🥰", "幸福"], excited: ["🤩", "兴奋"], satisfied: ["😌", "满足"],
  confident: ["😎", "自信"], hopeful: ["🤗", "期待"], calm: ["😇", "平静"], bored: ["🥱", "无聊"],
  disappointed: ["😔", "失落"], sad: ["😢", "难过"], tired: ["😫", "疲惫"], anxious: ["😰", "焦虑"],
  angry: ["😤", "生气"], hurt: ["😞", "委屈"], lonely: ["🥺", "孤独"], confused: ["😵‍💫", "迷茫"],
} as const;
export type Mood = keyof typeof moods;
export const maxMoods = 3;

export function isMood(value: unknown): value is Mood {
  return typeof value === "string" && Object.hasOwn(moods, value);
}

export function validMoods(value: unknown): value is Mood[] {
  return Array.isArray(value) && value.length <= maxMoods && value.every(isMood) && new Set(value).size === value.length;
}
