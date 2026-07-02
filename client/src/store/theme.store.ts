import { create } from "zustand";
import { Theme } from "../constants/theme";

interface ThemeState {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  initializeTheme: () => void;
}

const getSystemTheme = (): "light" | "dark" => {
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
};

const applyTheme = (theme: string) => {
  const root = window.document.documentElement;
  root.classList.remove("light", "dark");
  root.classList.add(theme);
};

export const useThemeStore = create<ThemeState>((set, get) => ({
  theme: (localStorage.getItem("theme") as Theme) || "system",
  setTheme: (theme) => {
    localStorage.setItem("theme", theme);
    set({ theme });
    
    const activeTheme = theme === "system" ? getSystemTheme() : theme;
    applyTheme(activeTheme);
  },
  initializeTheme: () => {
    const { theme } = get();
    const activeTheme = theme === "system" ? getSystemTheme() : theme;
    applyTheme(activeTheme);

    // Listen for system preference changes
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleSystemChange = () => {
      if (get().theme === "system") {
        applyTheme(getSystemTheme());
      }
    };
    
    mediaQuery.removeEventListener("change", handleSystemChange);
    mediaQuery.addEventListener("change", handleSystemChange);
  },
}));
