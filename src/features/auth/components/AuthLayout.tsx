import { Box, Paper, Stack, Typography } from "@mui/material";
import type { ReactNode } from "react";
import { ColorModeToggle } from "@/components/ColorModeToggle";
import { Logo } from "@/components/Logo";

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: ReactNode;
}

export function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  return (
    <Box
      sx={{
        minHeight: "100dvh",
        display: "grid",
        gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
      }}
    >
      <Box
        sx={{
          display: { xs: "none", md: "flex" },
          flexDirection: "column",
          justifyContent: "space-between",
          p: 6,
          color: "common.white",
          background: (theme) =>
            `radial-gradient(circle at 20% 20%, ${theme.palette.primary.light} 0%, transparent 45%),
             linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
        }}
      >
        <Logo size={44} withName />
        <Box>
          <Typography variant="h2" component="p" sx={{ maxWidth: 480 }}>
            What's happening at Matcom.
          </Typography>
          <Typography sx={{ mt: 2, maxWidth: 420, opacity: 0.85, fontSize: 18 }}>
            Share posts, follow your classmates and keep up with the conversation.
          </Typography>
        </Box>
        <Typography variant="body2" sx={{ opacity: 0.7 }}>
          A portfolio project: React, TypeScript and a Go API.
        </Typography>
      </Box>

      <Box
        sx={{ position: "relative", display: "grid", placeItems: "center", p: { xs: 2, sm: 4 } }}
      >
        <Box sx={{ position: "absolute", top: 16, right: 16 }}>
          <ColorModeToggle />
        </Box>
        <Paper
          variant="outlined"
          sx={{
            width: "100%",
            maxWidth: 420,
            p: { xs: 3, sm: 5 },
            borderRadius: 5,
            // Only the width: a responsive `border` would reset the color.
            borderWidth: { xs: 0, sm: 1 },
          }}
        >
          <Stack spacing={1} sx={{ mb: 4 }}>
            <Box sx={{ display: { md: "none" }, mb: 2 }}>
              <Logo size={44} />
            </Box>
            <Typography variant="h5" component="h1">
              {title}
            </Typography>
            <Typography color="text.secondary">{subtitle}</Typography>
          </Stack>
          {children}
        </Paper>
      </Box>
    </Box>
  );
}
