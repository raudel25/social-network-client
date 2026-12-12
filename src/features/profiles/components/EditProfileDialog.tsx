import AddAPhotoOutlinedIcon from "@mui/icons-material/AddAPhotoOutlined";
import CloseIcon from "@mui/icons-material/Close";
import {
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  Stack,
  TextField,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { useRef, useState, type FormEvent } from "react";
import { PhotoInput, type PhotoInputHandle } from "@/components/PhotoInput";
import { RichTextEditor } from "@/components/RichTextEditor";
import { UserAvatar } from "@/components/UserAvatar";
import { useUpdateProfile } from "../queries";
import type { Profile, ProfileUpdate } from "../types";
import { Banner } from "./ProfileHeader";

const NAME_MAX = 50;

interface EditProfileDialogProps {
  profile: Profile;
  onClose: () => void;
}

export function EditProfileDialog({ profile, onClose }: EditProfileDialogProps) {
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down("sm"));
  const updateProfile = useUpdateProfile();

  const [form, setForm] = useState<ProfileUpdate>({
    name: profile.name,
    profilePhotoId: profile.profilePhotoId,
    bannerPhotoId: profile.bannerPhotoId,
    richText: profile.richText,
  });
  const [uploading, setUploading] = useState<"avatar" | "banner" | null>(null);
  const avatarInput = useRef<PhotoInputHandle>(null);
  const bannerInput = useRef<PhotoInputHandle>(null);

  const name = form.name.trim();
  const nameError = name.length === 0 ? "Your name can't be empty" : null;
  const busy = uploading !== null || updateProfile.isPending;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (nameError) return;
    updateProfile.mutate({ ...form, name }, { onSuccess: onClose });
  };

  return (
    <Dialog
      open
      onClose={busy ? undefined : onClose}
      fullScreen={fullScreen}
      fullWidth
      maxWidth="sm"
      PaperProps={{ component: "form", onSubmit: submit, noValidate: true }}
    >
      <DialogTitle sx={{ display: "flex", alignItems: "center", gap: 1, pr: 1.5 }}>
        <IconButton aria-label="Close" edge="start" onClick={onClose} disabled={busy}>
          <CloseIcon />
        </IconButton>
        <Box component="span" sx={{ flex: 1 }}>
          Edit profile
        </Box>
        <Button type="submit" variant="contained" disabled={busy || nameError !== null}>
          {updateProfile.isPending ? "Saving…" : "Save"}
        </Button>
      </DialogTitle>

      <DialogContent sx={{ px: 0 }}>
        <Box sx={{ position: "relative" }}>
          <Banner photoId={form.bannerPhotoId} />
          <PhotoOverlay
            label="Change banner"
            loading={uploading === "banner"}
            disabled={busy}
            onClick={() => bannerInput.current?.open()}
          />
          <PhotoInput
            ref={bannerInput}
            onUploaded={(id) => setForm((current) => ({ ...current, bannerPhotoId: id }))}
            onUploadingChange={(value) => setUploading(value ? "banner" : null)}
          />
        </Box>

        <Box sx={{ px: 3 }}>
          <Box sx={{ position: "relative", width: 112, mt: -6, borderRadius: "50%" }}>
            <UserAvatar
              profile={{ name: form.name || profile.name, profilePhotoId: form.profilePhotoId }}
              size={112}
              sx={{ border: 4, borderColor: "background.paper" }}
            />
            <PhotoOverlay
              round
              label="Change photo"
              loading={uploading === "avatar"}
              disabled={busy}
              onClick={() => avatarInput.current?.open()}
            />
            <PhotoInput
              ref={avatarInput}
              onUploaded={(id) => setForm((current) => ({ ...current, profilePhotoId: id }))}
              onUploadingChange={(value) => setUploading(value ? "avatar" : null)}
            />
          </Box>

          <Stack spacing={2.5} sx={{ mt: 3 }}>
            <TextField
              label="Name"
              value={form.name}
              onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
              error={nameError !== null}
              helperText={nameError ?? `${form.name.length}/${NAME_MAX}`}
              inputProps={{ maxLength: NAME_MAX }}
              required
              fullWidth
            />
            <Box>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 0.75 }}>
                Bio
              </Typography>
              <RichTextEditor
                defaultValue={profile.richText}
                placeholder="Tell people about yourself"
                minHeight={96}
                onChange={(richText) => setForm((current) => ({ ...current, richText }))}
              />
            </Box>
          </Stack>
        </Box>
      </DialogContent>
    </Dialog>
  );
}

interface PhotoOverlayProps {
  label: string;
  loading: boolean;
  disabled: boolean;
  round?: boolean;
  onClick: () => void;
}

function PhotoOverlay({ label, loading, disabled, round = false, onClick }: PhotoOverlayProps) {
  return (
    <Box
      sx={{
        position: "absolute",
        inset: 0,
        display: "grid",
        placeItems: "center",
        bgcolor: "rgba(0, 0, 0, 0.35)",
        borderRadius: round ? "50%" : 0,
      }}
    >
      <Tooltip title={label}>
        <span>
          <IconButton
            aria-label={label}
            onClick={onClick}
            disabled={disabled}
            sx={{
              color: "common.white",
              bgcolor: "rgba(0, 0, 0, 0.5)",
              "&:hover": { bgcolor: "rgba(0, 0, 0, 0.7)" },
            }}
          >
            {loading ? <CircularProgress size={22} color="inherit" /> : <AddAPhotoOutlinedIcon />}
          </IconButton>
        </span>
      </Tooltip>
    </Box>
  );
}
