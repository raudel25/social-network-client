import AddPhotoAlternateOutlinedIcon from "@mui/icons-material/AddPhotoAlternateOutlined";
import CloseIcon from "@mui/icons-material/Close";
import {
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Stack,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { useRef, useState } from "react";
import { PhotoInput, type PhotoInputHandle } from "@/components/PhotoInput";
import { RichTextContent } from "@/components/RichTextContent";
import { RichTextEditor } from "@/components/RichTextEditor";
import { UserAvatar } from "@/components/UserAvatar";
import { useCurrentUser } from "@/features/auth/session";
import { photoUrl } from "@/lib/photo";
import { EMPTY_RICH_TEXT, isBlank } from "@/lib/richText";
import { useCreatePost } from "../queries";
import type { Post } from "../types";

interface ComposePostDialogProps {
  open: boolean;
  rePost?: Post;
  onClose: () => void;
}

export function ComposePostDialog({ open, rePost, onClose }: ComposePostDialogProps) {
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down("sm"));
  const me = useCurrentUser();
  const createPost = useCreatePost(me.username);

  const [richText, setRichText] = useState(EMPTY_RICH_TEXT);
  const [photoId, setPhotoId] = useState<number>();
  const [uploading, setUploading] = useState(false);
  const photoInput = useRef<PhotoInputHandle>(null);

  const empty = isBlank(richText) && photoId === undefined;
  const busy = uploading || createPost.isPending;

  const submit = () =>
    createPost.mutate({ richText, photoId, rePostId: rePost?.id }, { onSuccess: onClose });

  return (
    <Dialog
      open={open}
      onClose={busy ? undefined : onClose}
      fullScreen={fullScreen}
      fullWidth
      maxWidth="sm"
    >
      <DialogTitle sx={{ display: "flex", alignItems: "center", gap: 1, pr: 1.5 }}>
        <Box component="span" sx={{ flex: 1 }}>
          {rePost ? "Repost" : "New post"}
        </Box>
        <IconButton aria-label="Close" onClick={onClose} disabled={busy}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent>
        <Stack direction="row" spacing={1.5}>
          <UserAvatar profile={me.profile} />
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <RichTextEditor
              autoFocus
              placeholder={rePost ? "Add a comment" : "What's happening?"}
              onChange={setRichText}
            />

            {photoId !== undefined && (
              <Box sx={{ position: "relative", mt: 1.5 }}>
                <Box
                  component="img"
                  src={photoUrl(photoId)}
                  alt="Photo to publish"
                  sx={{
                    display: "block",
                    width: "100%",
                    maxHeight: 320,
                    objectFit: "cover",
                    borderRadius: 2,
                  }}
                />
                <IconButton
                  aria-label="Remove photo"
                  size="small"
                  onClick={() => setPhotoId(undefined)}
                  sx={{
                    position: "absolute",
                    top: 8,
                    right: 8,
                    bgcolor: "rgba(0,0,0,0.6)",
                    color: "common.white",
                    "&:hover": { bgcolor: "rgba(0,0,0,0.8)" },
                  }}
                >
                  <CloseIcon fontSize="small" />
                </IconButton>
              </Box>
            )}

            {rePost && (
              <Box sx={{ mt: 1.5, p: 1.5, border: 1, borderColor: "divider", borderRadius: 2 }}>
                <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 0.5 }}>
                  <UserAvatar profile={rePost.profile} size={22} />
                  <Typography fontWeight={700} noWrap>
                    {rePost.profile.name}
                  </Typography>
                  <Typography color="text.secondary" noWrap>
                    @{rePost.profile.username}
                  </Typography>
                </Stack>
                <RichTextContent
                  value={rePost.richText}
                  sx={{ maxHeight: 120, overflow: "hidden" }}
                />
              </Box>
            )}
          </Box>
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2, justifyContent: "space-between" }}>
        {/* The API attaches photos to new posts only. */}
        {rePost ? (
          <span />
        ) : (
          <>
            <Tooltip title="Add a photo">
              <span>
                <IconButton
                  aria-label="Add a photo"
                  color="primary"
                  onClick={() => photoInput.current?.open()}
                  disabled={busy}
                >
                  {uploading ? <CircularProgress size={22} /> : <AddPhotoAlternateOutlinedIcon />}
                </IconButton>
              </span>
            </Tooltip>
            <PhotoInput ref={photoInput} onUploaded={setPhotoId} onUploadingChange={setUploading} />
          </>
        )}
        <Button variant="contained" onClick={submit} disabled={empty || busy}>
          {createPost.isPending ? "Posting…" : "Post"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
