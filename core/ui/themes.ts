// 候选主题的完整图稿见 previews/index.html。接入页面后再开启 enabled。
export const themes = [
  { id: "classic", name: "经典", colors: ["#5654cc", "#afbefa", "#ffdeb6"], enabled: true },
  { id: "S01", name: "Linear", colors: ["#5e61cc", "#c96b34", "#168979"], enabled: true },
  { id: "S05", name: "Soft Bento", colors: ["#cdbdfc", "#ffa98e", "#48a99f"], enabled: false },
  { id: "A02", name: "瑞士国际主义", colors: ["#d72c1a", "#171717", "#f5f4ee"], enabled: false },
  { id: "A04", name: "扁平化", colors: ["#1f61d4", "#c14a39", "#117968"], enabled: false },
  { id: "C02", name: "杂志编辑", colors: ["#893622", "#23211e", "#faf8f2"], enabled: false },
  { id: "C03", name: "高信息密度", colors: ["#162238", "#1754ae", "#eff2f6"], enabled: false },
  { id: "D01", name: "新粗野主义", colors: ["#baaaff", "#ffb9c8", "#96eed3"], enabled: false },
  { id: "D02", name: "赛博朋克", colors: ["#090918", "#4efce5", "#fe70c4"], enabled: false },
] as const;

export type Theme = Extract<(typeof themes)[number], { enabled: true }>["id"];
export const defaultTheme = themes[0].id;

export function isTheme(value: unknown): value is Theme {
  return themes.some(t => t.enabled && t.id === value);
}
