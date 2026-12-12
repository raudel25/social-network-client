import LinkIcon from "@mui/icons-material/Link";
import MoreHorizIcon from "@mui/icons-material/MoreHoriz";
import PersonAddOutlinedIcon from "@mui/icons-material/PersonAddOutlined";
import PersonRemoveOutlinedIcon from "@mui/icons-material/PersonRemoveOutlined";
import { IconButton, ListItemIcon, ListItemText, Menu, MenuItem } from "@mui/material";
import { enqueueSnackbar } from "notistack";
import { useState } from "react";
import { useCurrentUser } from "@/features/auth/session";
import { useToggleFollow } from "@/features/profiles/queries";
import type { Post } from "../types";

export function PostMenu({ post }: { post: Post }) {
  const { profile: me } = useCurrentUser();
  const toggleFollow = useToggleFollow();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const close = () => setAnchor(null);

  const copyLink = async () => {
    close();
    await navigator.clipboard.writeText(`${window.location.origin}/post/${post.id}`);
    enqueueSnackbar("Link copied");
  };

  const { profile } = post;

  return (
    <>
      <IconButton
        size="small"
        aria-label="More options"
        aria-haspopup="menu"
        onClick={(event) => setAnchor(event.currentTarget)}
        sx={{ mt: -0.5, mr: -1, color: "text.secondary" }}
      >
        <MoreHorizIcon fontSize="small" />
      </IconButton>
      <Menu
        anchorEl={anchor}
        open={anchor !== null}
        onClose={close}
        onClick={(event) => event.stopPropagation()}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
      >
        {profile.id !== me.id && (
          <MenuItem
            onClick={() => {
              close();
              toggleFollow.mutate(profile);
            }}
          >
            <ListItemIcon>
              {profile.follow ? (
                <PersonRemoveOutlinedIcon fontSize="small" />
              ) : (
                <PersonAddOutlinedIcon fontSize="small" />
              )}
            </ListItemIcon>
            <ListItemText>
              {profile.follow ? "Unfollow" : "Follow"} @{profile.username}
            </ListItemText>
          </MenuItem>
        )}
        <MenuItem onClick={() => void copyLink()}>
          <ListItemIcon>
            <LinkIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Copy link</ListItemText>
        </MenuItem>
      </Menu>
    </>
  );
}
