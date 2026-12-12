import type { PaletteMode } from "@mui/material";
import { alpha, createTheme } from "@mui/material/styles";

const brand = { light: "#4f46e5", dark: "#818cf8" };

export function createAppTheme(mode: PaletteMode) {
  const dark = mode === "dark";

  return createTheme({
    palette: {
      mode,
      primary: { main: dark ? brand.dark : brand.light },
      background: dark
        ? { default: "#0b1120", paper: "#111827" }
        : { default: "#f8fafc", paper: "#ffffff" },
      divider: dark ? alpha("#94a3b8", 0.16) : alpha("#0f172a", 0.08),
      text: dark
        ? { primary: "#f1f5f9", secondary: "#94a3b8" }
        : { primary: "#0f172a", secondary: "#64748b" },
    },
    shape: { borderRadius: 12 },
    typography: {
      fontFamily: '"Inter Variable", system-ui, -apple-system, "Segoe UI", sans-serif',
      h1: { fontWeight: 800, letterSpacing: "-0.03em" },
      h2: { fontWeight: 800, letterSpacing: "-0.02em" },
      h5: { fontWeight: 700 },
      h6: { fontWeight: 700 },
      subtitle1: { fontWeight: 600 },
      button: { fontWeight: 600, textTransform: "none" },
    },
    components: {
      MuiCssBaseline: {
        // Links that wrap an avatar or the logo; text links use MUI's Link.
        styleOverrides: { a: { color: "inherit", textDecoration: "none" } },
      },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: { root: { borderRadius: 999, paddingInline: 18 } },
      },
      MuiOutlinedInput: {
        styleOverrides: { root: { borderRadius: 12 } },
      },
      MuiPaper: {
        styleOverrides: { root: { backgroundImage: "none" } },
      },
      MuiDialog: {
        styleOverrides: { paper: { borderRadius: 20 } },
      },
      MuiTab: {
        styleOverrides: { root: { textTransform: "none", fontWeight: 600, minHeight: 52 } },
      },
      MuiTooltip: {
        defaultProps: { arrow: true },
      },
    },
  });
}
