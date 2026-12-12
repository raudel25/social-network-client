import { Box, Button, Skeleton, Stack, Typography } from "@mui/material";
import { lazy, Suspense, useState } from "react";
import { RichTextContent } from "@/components/RichTextContent";
import { UserAvatar } from "@/components/UserAvatar";
import { useCurrentUser } from "@/features/auth/session";
import { photoUrl } from "@/lib/photo";
import type { Profile } from "../types";
import { FollowButton } from "./FollowButton";

// Loads the rich text editor only when it is needed.
const EditProfileDialog = lazy(() =>
  import("./EditProfileDialog").then((module) => ({ default: module.EditProfileDialog })),
);

export function ProfileHeader({ profile }: { profile: Profile }) {
  const me = useCurrentUser();
  const [editing, setEditing] = useState(false);
  const isMe = profile.id === me.profile.id;

  return (
    <Box component="section" aria-label="Profile">
      <Banner photoId={profile.bannerPhotoId} />
      <Box sx={{ px: 2, pb: 2 }}>
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="flex-end"
          sx={{ mt: { xs: -5, sm: -7 } }}
        >
          <UserAvatar
            profile={profile}
            size={120}
            sx={{
              width: { xs: 88, sm: 120 },
              height: { xs: 88, sm: 120 },
              border: 4,
              borderColor: "background.default",
            }}
          />
          {isMe ? (
            <Button variant="outlined" onClick={() => setEditing(true)}>
              Edit profile
            </Button>
          ) : (
            <FollowButton profile={profile} size="medium" />
          )}
        </Stack>

        <Typography variant="h5" component="h2" sx={{ mt: 1.5 }}>
          {profile.name}
        </Typography>
        <Typography color="text.secondary">@{profile.username}</Typography>

        <RichTextContent value={profile.richText} sx={{ mt: 1.5 }} />
      </Box>

      {isMe && editing && (
        <Suspense>
          <EditProfileDialog profile={me.profile} onClose={() => setEditing(false)} />
        </Suspense>
      )}
    </Box>
  );
}

export function Banner({ photoId }: { photoId: number | null }) {
  return (
    <Box
      sx={{
        aspectRatio: "3 / 1",
        bgcolor: "primary.main",
        backgroundImage: (theme) =>
          photoId
            ? `url("${photoUrl(photoId)}")`
            : `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    />
  );
}

export function ProfileHeaderSkeleton() {
  return (
    <Box>
      <Skeleton variant="rectangular" sx={{ aspectRatio: "3 / 1", height: "auto" }} />
      <Box sx={{ px: 2, pb: 2 }}>
        <Skeleton variant="circular" width={120} height={120} sx={{ mt: -7 }} />
        <Skeleton width="40%" height={36} />
        <Skeleton width="25%" />
        <Skeleton width="80%" sx={{ mt: 1.5 }} />
      </Box>
    </Box>
  );
}
