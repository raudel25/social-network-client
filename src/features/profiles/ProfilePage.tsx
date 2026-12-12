import { Box, Tab, Tabs } from "@mui/material";
import { useParams } from "react-router-dom";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { PageHeader } from "@/components/PageHeader";
import { PostList } from "@/features/posts/components/PostList";
import { useUserPosts } from "@/features/posts/queries";
import { useTabParam } from "@/hooks/useTabParam";
import { ApiError } from "@/lib/http";
import { ProfileHeader, ProfileHeaderSkeleton } from "./components/ProfileHeader";
import { ProfileList } from "./components/ProfileList";
import { useFollowers, useFollowing, useProfile } from "./queries";

const TABS = ["posts", "followers", "following"] as const;

export default function ProfilePage() {
  const username = useParams().username ?? "";
  const profile = useProfile(username);
  const [tab, setTab] = useTabParam(TABS);

  if (profile.isPending) {
    return (
      <>
        <PageHeader title={`@${username}`} back />
        <ProfileHeaderSkeleton />
      </>
    );
  }

  if (profile.error) {
    return (
      <>
        <PageHeader title={`@${username}`} back />
        {profile.error instanceof ApiError && profile.error.status === 404 ? (
          <EmptyState
            title="This account doesn't exist"
            description="Try searching for another one."
          />
        ) : (
          <ErrorState error={profile.error} onRetry={() => void profile.refetch()} />
        )}
      </>
    );
  }

  return (
    <>
      <PageHeader title={profile.data.name} subtitle={`@${profile.data.username}`} back />
      <ProfileHeader profile={profile.data} />
      <Box sx={{ borderBottom: 1, borderColor: "divider" }}>
        <Tabs
          value={tab}
          onChange={(_, value: (typeof TABS)[number]) => setTab(value)}
          variant="fullWidth"
        >
          <Tab value="posts" label="Posts" />
          <Tab value="followers" label="Followers" />
          <Tab value="following" label="Following" />
        </Tabs>
      </Box>
      {tab === "posts" && <UserPosts username={username} />}
      {tab === "followers" && <Followers username={username} />}
      {tab === "following" && <Following username={username} />}
    </>
  );
}

function UserPosts({ username }: { username: string }) {
  return <PostList query={useUserPosts(username)} empty={{ title: "No posts yet" }} />;
}

function Followers({ username }: { username: string }) {
  return <ProfileList query={useFollowers(username)} empty={{ title: "No followers yet" }} />;
}

function Following({ username }: { username: string }) {
  return (
    <ProfileList query={useFollowing(username)} empty={{ title: "Not following anyone yet" }} />
  );
}
