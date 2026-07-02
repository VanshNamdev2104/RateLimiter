export const THEMES = {
  LIGHT: "light",
  DARK: "dark",
  SYSTEM: "system",
};

export type Theme = typeof THEMES[keyof typeof THEMES];
