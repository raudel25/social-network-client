import LogoutIcon from "@mui/icons-material/Logout";
import MoreHorizIcon from "@mui/icons-material/MoreHoriz";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import {
  Box,
  ButtonBase,
  IconButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Typography,
} from "@mui/material";
import { useState, type MouseEvent } from "react";
import { useNavigate } from "react-router";
import { UserAvatar } from "@/components/UserAvatar";
import { useCurrentUser, useSession } from "@/features/auth/session";

// The signed-in user, with their profile and sign out. `compact` shows only
// the avatar (the narrow side navigation and the phone top bar).
export function AccountMenu({ compact = false }: { compact?: boolean }) {
  const { profile, username } = useCurrentUser();
  const { signOut } = useSession();
  const navigate = useNavigate();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);

  const open = (event: MouseEvent<HTMLElement>) => setAnchor(event.currentTarget);
  const close = () => setAnchor(null);

  return (
    <>
      {compact ? (
        <IconButton aria-label="Account" aria-haspopup="menu" onClick={open} sx={{ p: 0.5 }}>
          <UserAvatar profile={profile} size={36} />
        </IconButton>
      ) : (
        <ButtonBase
          aria-label="Account"
          aria-haspopup="menu"
          onClick={open}
          sx={{
            width: "100%",
            display: "flex",
            gap: 1.5,
            p: 1.5,
            borderRadius: 999,
            textAlign: "left",
            "&:hover": { bgcolor: "action.hover" },
          }}
        >
          <UserAvatar profile={profile} size={40} />
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography fontWeight={700} noWrap>
              {profile.name}
            </Typography>
            <Typography variant="body2" color="text.secondary" noWrap>
              @{username}
            </Typography>
          </Box>
          <MoreHorizIcon fontSize="small" />
        </ButtonBase>
      )}
      <Menu
        anchorEl={anchor}
        open={anchor !== null}
        onClose={close}
        anchorOrigin={{ vertical: compact ? "bottom" : "top", horizontal: "center" }}
        transformOrigin={{ vertical: compact ? "top" : "bottom", horizontal: "center" }}
      >
        <MenuItem
          onClick={() => {
            close();
            void navigate(`/profile/${username}`);
          }}
        >
          <ListItemIcon>
            <PersonOutlineIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Profile</ListItemText>
        </MenuItem>
        <MenuItem onClick={signOut}>
          <ListItemIcon>
            <LogoutIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Sign out @{username}</ListItemText>
        </MenuItem>
      </Menu>
    </>
  );
}
