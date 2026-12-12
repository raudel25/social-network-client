import { Avatar, type Theme } from "@mui/material";
import type { SystemStyleObject } from "@mui/system";
import type { Profile } from "@/features/profiles/types";
import { photoUrl } from "@/lib/photo";

interface UserAvatarProps {
  profile: Pick<Profile, "name" | "profilePhotoId">;
  size?: number;
  sx?: SystemStyleObject<Theme>;
}

export function UserAvatar({ profile, size = 44, sx }: UserAvatarProps) {
  return (
    <Avatar
      src={photoUrl(profile.profilePhotoId)}
      alt={profile.name}
      sx={{ width: size, height: size, fontSize: size * 0.4, ...sx }}
    >
      {profile.name.charAt(0).toUpperCase()}
    </Avatar>
  );
}
