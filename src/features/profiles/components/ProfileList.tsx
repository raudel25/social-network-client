import { Box, Link, Skeleton, Stack, Typography } from "@mui/material";
import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";
import { Link as RouterLink } from "react-router-dom";
import { InfiniteList } from "@/components/InfiniteList";
import { UserAvatar } from "@/components/UserAvatar";
import type { Profile } from "../types";
import { FollowButton } from "./FollowButton";

interface ProfileListProps {
  query: UseInfiniteQueryResult<InfiniteData<{ rows: Profile[] | null }>>;
  empty: { title: string; description?: string };
  compact?: boolean;
}

export function ProfileList({ query, empty, compact = false }: ProfileListProps) {
  return (
    <InfiniteList
      query={query}
      renderItem={(profile) => <ProfileListItem profile={profile} compact={compact} />}
      skeleton={<ProfileListItemSkeleton />}
      empty={empty}
    />
  );
}

export function ProfileListItem({
  profile,
  compact = false,
}: {
  profile: Profile;
  compact?: boolean;
}) {
  return (
    <Stack
      direction="row"
      spacing={1.5}
      alignItems={compact ? "center" : "flex-start"}
      sx={{ px: 2, py: 1.5, ...(!compact && { borderBottom: 1, borderColor: "divider" }) }}
    >
      <RouterLink to={`/profile/${profile.username}`} aria-label={profile.name}>
        <UserAvatar profile={profile} size={compact ? 40 : 44} />
      </RouterLink>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Link
          component={RouterLink}
          to={`/profile/${profile.username}`}
          color="text.primary"
          underline="hover"
          fontWeight={700}
          noWrap
          display="block"
        >
          {profile.name}
        </Link>
        <Typography color="text.secondary" noWrap>
          @{profile.username}
        </Typography>
        {!compact && profile.richText?.text && (
          <Typography
            variant="body2"
            sx={{
              mt: 0.5,
              // Two lines at most: line-clamp still needs the -webkit- box.
              display: "-webkit-box",
              WebkitLineClamp: 2,
              // eslint-disable-next-line @typescript-eslint/no-deprecated -- line-clamp needs it
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
            }}
          >
            {profile.richText.text}
          </Typography>
        )}
      </Box>
      <FollowButton profile={profile} />
    </Stack>
  );
}

function ProfileListItemSkeleton() {
  return (
    <Stack direction="row" spacing={1.5} alignItems="center" sx={{ px: 2, py: 1.5 }}>
      <Skeleton variant="circular" width={44} height={44} />
      <Box sx={{ flex: 1 }}>
        <Skeleton width="50%" />
        <Skeleton width="30%" />
      </Box>
      <Skeleton variant="rounded" width={88} height={30} sx={{ borderRadius: 999 }} />
    </Stack>
  );
}
