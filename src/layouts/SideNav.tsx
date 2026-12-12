import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import {
  Box,
  Button,
  Fab,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Stack,
  Tooltip,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import { ColorModeToggle } from "@/components/ColorModeToggle";
import { Logo } from "@/components/Logo";
import { useCompose } from "@/features/posts/components/ComposeProvider";
import { AccountMenu } from "./AccountMenu";
import { useIsActive, useNavItems } from "./navigation";

// The left column from tablets up: icons only until there is room for labels.
export function SideNav() {
  const theme = useTheme();
  const wide = useMediaQuery(theme.breakpoints.up("lg"));
  const items = useNavItems();
  const isActive = useIsActive();
  const { compose } = useCompose();

  return (
    <Stack
      component="nav"
      aria-label="Main"
      sx={{
        position: "sticky",
        top: 0,
        height: "100dvh",
        py: 2,
        px: wide ? 2 : 1,
        alignItems: wide ? "stretch" : "center",
      }}
    >
      <Box component={RouterLink} to="/home" aria-label="Home" sx={{ px: wide ? 1.5 : 0, mb: 2 }}>
        <Logo size={40} withName={wide} />
      </Box>

      <List disablePadding>
        {items.map((item) => {
          const active = isActive(item.to);
          return (
            <Tooltip key={item.to} title={wide ? "" : item.label} placement="right">
              <ListItemButton
                component={RouterLink}
                to={item.to}
                aria-current={active ? "page" : undefined}
                sx={{
                  borderRadius: 999,
                  mb: 0.5,
                  px: 1.5,
                  justifyContent: wide ? "flex-start" : "center",
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: wide ? 44 : 0,
                    color: active ? "text.primary" : "text.secondary",
                  }}
                >
                  {active ? item.activeIcon : item.icon}
                </ListItemIcon>
                {wide && (
                  <ListItemText
                    primary={item.label}
                    primaryTypographyProps={{ fontSize: 19, fontWeight: active ? 700 : 500 }}
                  />
                )}
              </ListItemButton>
            </Tooltip>
          );
        })}
      </List>

      {wide ? (
        <Button variant="contained" size="large" onClick={() => compose()} sx={{ mt: 2, py: 1.5 }}>
          Post
        </Button>
      ) : (
        <Tooltip title="Post" placement="right">
          <Fab
            color="primary"
            size="medium"
            aria-label="Post"
            onClick={() => compose()}
            sx={{ mt: 2 }}
          >
            <EditOutlinedIcon />
          </Fab>
        </Tooltip>
      )}

      <Box
        sx={{
          mt: "auto",
          display: "flex",
          flexDirection: "column",
          alignItems: wide ? "stretch" : "center",
          gap: 1,
        }}
      >
        <Box sx={{ alignSelf: wide ? "flex-start" : "center", ml: wide ? 1 : 0 }}>
          <ColorModeToggle />
        </Box>
        <AccountMenu compact={!wide} />
      </Box>
    </Stack>
  );
}
