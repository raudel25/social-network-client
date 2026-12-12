import { Box, Tab, Tabs } from "@mui/material";
import { useParams } from "react-router-dom";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { PageHeader } from "@/components/PageHeader";
import { ProfileList } from "@/features/profiles/components/ProfileList";
import { useReactions } from "@/features/profiles/queries";
import { useTabParam } from "@/hooks/useTabParam";
import { ApiError } from "@/lib/http";
import { CommentForm } from "./components/CommentForm";
import { CommentList } from "./components/CommentList";
import { PostCard } from "./components/PostCard";
import { PostList } from "./components/PostList";
import { PostSkeleton } from "./components/PostSkeleton";
import { usePost, useRePosts } from "./queries";

const TABS = ["comments", "reposts", "reactions"] as const;

export default function PostPage() {
  const id = Number(useParams().id);

  if (!Number.isInteger(id) || id <= 0) return <PostNotFound />;
  return <PostDetail id={id} />;
}

function PostDetail({ id }: { id: number }) {
  const post = usePost(id);
  const [tab, setTab] = useTabParam(TABS);

  if (post.isPending) {
    return (
      <>
        <PageHeader title="Post" back />
        <PostSkeleton />
      </>
    );
  }

  if (post.error) {
    if (post.error instanceof ApiError && post.error.status === 404) return <PostNotFound />;
    return (
      <>
        <PageHeader title="Post" back />
        <ErrorState error={post.error} onRetry={() => void post.refetch()} />
      </>
    );
  }

  const { data } = post;

  return (
    <>
      <PageHeader title="Post" back />
      <PostCard post={data} />
      <Box sx={{ borderBottom: 1, borderColor: "divider" }}>
        <Tabs
          value={tab}
          onChange={(_, value: (typeof TABS)[number]) => setTab(value)}
          variant="fullWidth"
        >
          <Tab value="comments" label={`Comments · ${data.cantMessages}`} />
          <Tab value="reposts" label={`Reposts · ${data.cantRePosts}`} />
          <Tab value="reactions" label={`Likes · ${data.cantReactions}`} />
        </Tabs>
      </Box>
      {tab === "comments" && (
        <>
          <CommentForm postId={id} />
          <CommentList comments={data.messages ?? []} />
        </>
      )}
      {tab === "reposts" && <RePosts id={id} />}
      {tab === "reactions" && <Reactions id={id} />}
    </>
  );
}

function RePosts({ id }: { id: number }) {
  return <PostList query={useRePosts(id)} empty={{ title: "No reposts yet" }} />;
}

function Reactions({ id }: { id: number }) {
  return <ProfileList query={useReactions(id)} empty={{ title: "No likes yet" }} />;
}

function PostNotFound() {
  return (
    <>
      <PageHeader title="Post" back />
      <EmptyState
        title="This post doesn't exist"
        description="It may have been removed, or the link is wrong."
      />
    </>
  );
}
