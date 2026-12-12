import { Box, Link, Stack, Tooltip, Typography } from "@mui/material";
import type { MouseEvent } from "react";
import { Link as RouterLink, useNavigate } from "react-router";
import { RichTextContent } from "@/components/RichTextContent";
import { UserAvatar } from "@/components/UserAvatar";
import { formatFull, formatRelative } from "@/lib/date";
import { photoUrl } from "@/lib/photo";
import type { Post } from "../types";
import { PostActions } from "./PostActions";
import { PostMenu } from "./PostMenu";

// Clicks on links, buttons and menus inside the card are theirs (React events
// bubble out of portals too); a click anywhere else opens the post, unless it
// was selecting text.
function opensPost(event: MouseEvent) {
  const target = event.target as HTMLElement;
  const interactive = target.closest("a, button, [role='menu'], [role='presentation']");
  return interactive === null && !window.getSelection()?.toString();
}

export function PostCard({ post }: { post: Post }) {
  const navigate = useNavigate();

  return (
    <Box
      component="article"
      aria-label={`Post by ${post.profile.name}`}
      onClick={(event) => {
        if (opensPost(event)) void navigate(`/post/${post.id}`);
      }}
      sx={{
        display: "flex",
        gap: 1.5,
        px: 2,
        pt: 1.5,
        pb: 1,
        borderBottom: 1,
        borderColor: "divider",
        cursor: "pointer",
        transition: "background-color 120ms",
        "&:hover": { bgcolor: "action.hover" },
      }}
    >
      <RouterLink to={`/profile/${post.profile.username}`} aria-label={post.profile.name}>
        <UserAvatar profile={post.profile} />
      </RouterLink>

      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Stack direction="row" alignItems="flex-start" spacing={1}>
          <PostByline post={post} />
          <PostMenu post={post} />
        </Stack>

        <PostBody post={post} />

        {post.rePost && <QuotedPost post={post.rePost} />}

        <PostActions post={post} />
      </Box>
    </Box>
  );
}

function PostByline({ post }: { post: Post }) {
  return (
    <Stack direction="row" alignItems="baseline" spacing={0.75} sx={{ flex: 1, minWidth: 0 }}>
      <Link
        component={RouterLink}
        to={`/profile/${post.profile.username}`}
        color="text.primary"
        underline="hover"
        fontWeight={700}
        noWrap
        sx={{ flexShrink: 1 }}
      >
        {post.profile.name}
      </Link>
      <Typography color="text.secondary" noWrap sx={{ flexShrink: 2 }}>
        @{post.profile.username}
      </Typography>
      <Typography color="text.secondary" aria-hidden>
        ·
      </Typography>
      <Tooltip title={formatFull(post.date)}>
        <Link
          component={RouterLink}
          to={`/post/${post.id}`}
          color="text.secondary"
          underline="hover"
          sx={{ flexShrink: 0 }}
        >
          <time dateTime={post.date}>{formatRelative(post.date)}</time>
        </Link>
      </Tooltip>
    </Stack>
  );
}

function PostBody({ post }: { post: Post }) {
  return (
    <>
      <RichTextContent value={post.richText} sx={{ mt: 0.25 }} />
      {post.photoId && (
        <Box
          component="img"
          src={photoUrl(post.photoId)}
          alt=""
          loading="lazy"
          sx={{
            display: "block",
            mt: 1.5,
            width: "100%",
            maxHeight: 520,
            objectFit: "cover",
            borderRadius: 2,
            border: 1,
            borderColor: "divider",
          }}
        />
      )}
    </>
  );
}

// The original of a repost, inside it.
function QuotedPost({ post }: { post: Post }) {
  const navigate = useNavigate();

  return (
    <Box
      role="link"
      tabIndex={0}
      aria-label={`Original post by ${post.profile.name}`}
      onClick={(event) => {
        event.stopPropagation();
        if (opensPost(event)) void navigate(`/post/${post.id}`);
      }}
      onKeyDown={(event) => {
        if (event.key === "Enter") void navigate(`/post/${post.id}`);
      }}
      sx={{
        mt: 1.5,
        p: 1.5,
        border: 1,
        borderColor: "divider",
        borderRadius: 2,
        "&:hover": { bgcolor: "action.hover" },
      }}
    >
      <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 0.5 }}>
        <UserAvatar profile={post.profile} size={22} />
        <PostByline post={post} />
      </Stack>
      <PostBody post={post} />
    </Box>
  );
}
