import { ThemeContext, type Theme } from "./theme";

/**
 * The Digital Research Lab identity ships a single dark theme. The context stays
 * because the 3D scene reads it for its lighting; it is simply never "light".
 */
const theme: Theme = "dark";
const value = { theme, toggleTheme: () => {} };

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
