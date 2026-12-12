import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";
import FavoriteIcon from "@mui/icons-material/Favorite";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import RepeatIcon from "@mui/icons-material/Repeat";
import { Button, Stack } from "@mui/material";
import type { ReactNode } from "react";
import { useNavigate } from "react-router";
import { useToggleReaction } from "../queries";
import type { Post } from "../types";
import { useCompose } from "./ComposeProvider";

export function PostActions({ post }: { post: Post }) {
  const navigate = useNavigate();
  const { compose } = useCompose();
  const toggleReaction = useToggleReaction();

  return (
    <Stack direction="row" spacing={1} sx={{ mt: 1, ml: -1.5 }}>
      <ActionButton
        label={`Comment (${post.cantMessages})`}
        icon={<ChatBubbleOutlineIcon fontSize="small" />}
        count={post.cantMessages}
        onClick={() => void navigate(`/post/${post.id}?tab=comments`)}
      />
      <ActionButton
        label={`Repost (${post.cantRePosts})`}
        icon={<RepeatIcon fontSize="small" />}
        count={post.cantRePosts}
        // A repost of a repost reposts the original.
        onClick={() => compose(post.rePost ?? post)}
      />
      <ActionButton
        label={post.reaction ? `Unlike (${post.cantReactions})` : `Like (${post.cantReactions})`}
        icon={
          post.reaction ? (
            <FavoriteIcon fontSize="small" />
          ) : (
            <FavoriteBorderIcon fontSize="small" />
          )
        }
        count={post.cantReactions}
        active={post.reaction}
        onClick={() => toggleReaction.mutate(post)}
      />
    </Stack>
  );
}

interface ActionButtonProps {
  label: string;
  icon: ReactNode;
  count: number;
  active?: boolean;
  onClick: () => void;
}

function ActionButton({ label, icon, count, active = false, onClick }: ActionButtonProps) {
  return (
    <Button
      size="small"
      aria-label={label}
      aria-pressed={active}
      startIcon={icon}
      onClick={onClick}
      sx={{
        minWidth: 64,
        color: active ? "error.main" : "text.secondary",
        "&:hover": { color: active ? "error.main" : "primary.main" },
      }}
    >
      {count}
    </Button>
  );
}
