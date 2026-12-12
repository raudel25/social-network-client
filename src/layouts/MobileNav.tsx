import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import {
  AppBar,
  BottomNavigation,
  BottomNavigationAction,
  Box,
  Fab,
  Paper,
  Toolbar,
} from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import { ColorModeToggle } from "@/components/ColorModeToggle";
import { Logo } from "@/components/Logo";
import { useCompose } from "@/features/posts/components/ComposeProvider";
import { AccountMenu } from "./AccountMenu";
import { useIsActive, useNavItems } from "./navigation";

export const MOBILE_BOTTOM_NAV_HEIGHT = 64;

export function MobileTopBar() {
  return (
    <AppBar
      position="fixed"
      color="inherit"
      elevation={0}
      sx={{ borderBottom: 1, borderColor: "divider", bgcolor: "background.default" }}
    >
      <Toolbar sx={{ minHeight: 56, gap: 1 }}>
        <AccountMenu compact />
        <Box sx={{ flex: 1, display: "flex", justifyContent: "center" }}>
          <Box component={RouterLink} to="/home" aria-label="Home">
            <Logo size={32} />
          </Box>
        </Box>
        <ColorModeToggle />
      </Toolbar>
    </AppBar>
  );
}

export function MobileBottomNav() {
  const items = useNavItems();
  const isActive = useIsActive();
  const { compose } = useCompose();
  const current = items.find((item) => isActive(item.to))?.to ?? false;

  return (
    <>
      <Fab
        color="primary"
        aria-label="Post"
        onClick={() => compose()}
        sx={{ position: "fixed", right: 16, bottom: MOBILE_BOTTOM_NAV_HEIGHT + 16 }}
      >
        <EditOutlinedIcon />
      </Fab>
      <Paper
        component="nav"
        aria-label="Main"
        square
        elevation={0}
        sx={{
          position: "fixed",
          left: 0,
          right: 0,
          bottom: 0,
          borderTop: 1,
          borderColor: "divider",
          zIndex: "appBar",
        }}
      >
        <BottomNavigation
          value={current}
          sx={{ height: MOBILE_BOTTOM_NAV_HEIGHT, bgcolor: "background.default" }}
        >
          {items.map((item) => (
            <BottomNavigationAction
              key={item.to}
              component={RouterLink}
              to={item.to}
              value={item.to}
              aria-label={item.label}
              icon={current === item.to ? item.activeIcon : item.icon}
            />
          ))}
        </BottomNavigation>
      </Paper>
    </>
  );
}
