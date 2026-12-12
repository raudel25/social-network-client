import { Button, type ButtonProps } from "@mui/material";
import { useState } from "react";
import { useCurrentUser } from "@/features/auth/session";
import { useToggleFollow } from "../queries";
import type { Profile } from "../types";

interface FollowButtonProps {
  profile: Profile;
  size?: ButtonProps["size"];
}

// Says "Following" and, on hover, what clicking would do: "Unfollow".
export function FollowButton({ profile, size = "small" }: FollowButtonProps) {
  const me = useCurrentUser();
  const toggleFollow = useToggleFollow();
  const [hover, setHover] = useState(false);

  if (profile.id === me.profile.id) return null;

  const label = profile.follow ? (hover ? "Unfollow" : "Following") : "Follow";

  return (
    <Button
      size={size}
      variant={profile.follow ? "outlined" : "contained"}
      color={profile.follow && hover ? "error" : "primary"}
      aria-pressed={profile.follow}
      aria-label={`${profile.follow ? "Unfollow" : "Follow"} @${profile.username}`}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onClick={() => toggleFollow.mutate(profile)}
      sx={{ minWidth: 104, flexShrink: 0 }}
    >
      {label}
    </Button>
  );
}
