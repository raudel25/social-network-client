import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";
import { Box, Link, Stack, Tooltip, Typography } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import { EmptyState } from "@/components/EmptyState";
import { RichTextContent } from "@/components/RichTextContent";
import { UserAvatar } from "@/components/UserAvatar";
import { formatFull, formatRelative } from "@/lib/date";
import type { Comment } from "../types";

export function CommentList({ comments }: { comments: Comment[] }) {
  if (comments.length === 0) {
    return (
      <EmptyState
        icon={<ChatBubbleOutlineIcon sx={{ fontSize: 40, opacity: 0.6 }} />}
        title="No comments yet"
        description="Be the first to reply."
      />
    );
  }

  return (
    <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0 }}>
      {comments.map((comment) => (
        <Box
          component="li"
          key={comment.id}
          sx={{
            display: "flex",
            gap: 1.5,
            px: 2,
            py: 1.5,
            borderBottom: 1,
            borderColor: "divider",
          }}
        >
          <RouterLink to={`/profile/${comment.profile.username}`} aria-label={comment.profile.name}>
            <UserAvatar profile={comment.profile} size={36} />
          </RouterLink>
          <Box sx={{ minWidth: 0 }}>
            <Stack direction="row" spacing={0.75} alignItems="baseline">
              <Link
                component={RouterLink}
                to={`/profile/${comment.profile.username}`}
                color="text.primary"
                underline="hover"
                fontWeight={700}
                noWrap
              >
                {comment.profile.name}
              </Link>
              <Typography color="text.secondary" noWrap>
                @{comment.profile.username}
              </Typography>
              <Tooltip title={formatFull(comment.date)}>
                <Typography component="time" dateTime={comment.date} color="text.secondary">
                  · {formatRelative(comment.date)}
                </Typography>
              </Tooltip>
            </Stack>
            <RichTextContent value={comment.richText} />
          </Box>
        </Box>
      ))}
    </Box>
  );
}
