import { Box, Button, InputBase, Stack } from "@mui/material";
import { useState, type FormEvent, type KeyboardEvent } from "react";
import { UserAvatar } from "@/components/UserAvatar";
import { useCurrentUser } from "@/features/auth/session";
import { plainTextToRichText } from "@/lib/richText";
import { useComment } from "../queries";

export function CommentForm({ postId }: { postId: number }) {
  const { profile } = useCurrentUser();
  const comment = useComment(postId);
  const [text, setText] = useState("");

  const submit = (event?: FormEvent) => {
    event?.preventDefault();
    if (!text.trim() || comment.isPending) return;
    comment.mutate(plainTextToRichText(text), { onSuccess: () => setText("") });
  };

  // Enter sends; Shift+Enter starts a new line.
  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Enter" && !event.shiftKey) submit(event);
  };

  return (
    <Box
      component="form"
      onSubmit={submit}
      sx={{ px: 2, py: 1.5, borderBottom: 1, borderColor: "divider" }}
    >
      <Stack direction="row" spacing={1.5} alignItems="flex-start">
        <UserAvatar profile={profile} size={36} />
        <InputBase
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Write a comment"
          inputProps={{ "aria-label": "Write a comment", maxLength: 1000 }}
          multiline
          maxRows={6}
          sx={{ flex: 1, py: 0.75 }}
        />
        <Button
          type="submit"
          variant="contained"
          size="small"
          disabled={!text.trim() || comment.isPending}
        >
          Reply
        </Button>
      </Stack>
    </Box>
  );
}
