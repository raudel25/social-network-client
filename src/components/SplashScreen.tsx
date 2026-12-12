import { Box, LinearProgress } from "@mui/material";
import { Logo } from "./Logo";

export function SplashScreen() {
  return (
    <Box
      role="status"
      aria-label="Loading"
      sx={{ minHeight: "100dvh", display: "grid", placeItems: "center" }}
    >
      <Box sx={{ display: "grid", gap: 3, justifyItems: "center" }}>
        <Logo size={64} withName />
        <LinearProgress sx={{ width: 160, borderRadius: 1 }} />
      </Box>
    </Box>
  );
}
