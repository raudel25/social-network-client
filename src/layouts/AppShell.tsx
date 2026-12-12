import { Box, Stack, Typography, useMediaQuery, useTheme } from "@mui/material";
import { Suspense } from "react";
import { Outlet } from "react-router-dom";
import { ComposeProvider } from "@/features/posts/components/ComposeProvider";
import { PostSkeleton } from "@/features/posts/components/PostSkeleton";
import { SearchField } from "@/features/profiles/components/SearchField";
import { WhoToFollow } from "@/features/profiles/components/WhoToFollow";
import { MOBILE_BOTTOM_NAV_HEIGHT, MobileBottomNav, MobileTopBar } from "./MobileNav";
import { SideNav } from "./SideNav";

// Three columns on desktop (navigation, page, sidebar), two on tablets, and on
// phones the page alone between a top bar and a bottom navigation. The window
// scrolls, not the columns, so the browser keeps the scroll position on back.
export function AppShell() {
  const theme = useTheme();
  const phone = useMediaQuery(theme.breakpoints.down("sm"));

  return (
    <ComposeProvider>
      {phone && <MobileTopBar />}
      <Box
        sx={{
          display: "grid",
          justifyContent: "center",
          gridTemplateColumns: {
            xs: "minmax(0, 1fr)",
            sm: "88px minmax(0, 600px)",
            lg: "260px minmax(0, 600px) 350px",
          },
          columnGap: { lg: 3 },
          pt: { xs: "56px", sm: 0 },
          pb: { xs: `${MOBILE_BOTTOM_NAV_HEIGHT}px`, sm: 0 },
        }}
      >
        {!phone && <SideNav />}
        <Box
          component="main"
          sx={{
            minHeight: "100dvh",
            borderLeft: { sm: 1 },
            borderRight: { sm: 1 },
            borderColor: { sm: "divider" },
          }}
        >
          <Suspense fallback={<PostSkeleton />}>
            <Outlet />
          </Suspense>
        </Box>
        <RightSidebar />
      </Box>
      {phone && <MobileBottomNav />}
    </ComposeProvider>
  );
}

function RightSidebar() {
  return (
    <Stack
      spacing={2}
      sx={{
        display: { xs: "none", lg: "flex" },
        position: "sticky",
        top: 0,
        alignSelf: "start",
        maxHeight: "100dvh",
        overflowY: "auto",
        py: 1.5,
      }}
    >
      <SearchField />
      <WhoToFollow />
      <Typography variant="caption" color="text.secondary" sx={{ px: 2 }}>
        Matcom Social · Built with React, TypeScript and Go
      </Typography>
    </Stack>
  );
}
