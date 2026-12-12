import { CssBaseline, ThemeProvider, useMediaQuery, type PaletteMode } from "@mui/material";
import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { createAppTheme } from "./theme";

const KEY = "color-mode";

interface ColorModeValue {
  mode: PaletteMode;
  toggle: () => void;
}

const ColorModeContext = createContext<ColorModeValue | null>(null);

function readStored(): PaletteMode | null {
  const stored = localStorage.getItem(KEY);
  return stored === "light" || stored === "dark" ? stored : null;
}

// Follows the system until the user picks a mode, which is then remembered.
export function ColorModeProvider({ children }: { children: ReactNode }) {
  const prefersDark = useMediaQuery("(prefers-color-scheme: dark)", { noSsr: true });
  const [chosen, setChosen] = useState<PaletteMode | null>(readStored);
  const mode: PaletteMode = chosen ?? (prefersDark ? "dark" : "light");

  const value = useMemo(
    () => ({
      mode,
      toggle: () => {
        const next = mode === "dark" ? "light" : "dark";
        localStorage.setItem(KEY, next);
        setChosen(next);
      },
    }),
    [mode],
  );

  const theme = useMemo(() => createAppTheme(mode), [mode]);

  return (
    <ColorModeContext.Provider value={value}>
      <ThemeProvider theme={theme}>
        <CssBaseline enableColorScheme />
        {children}
      </ThemeProvider>
    </ColorModeContext.Provider>
  );
}

export function useColorMode(): ColorModeValue {
  const value = useContext(ColorModeContext);
  if (!value) throw new Error("useColorMode must be used inside a ColorModeProvider");
  return value;
}
