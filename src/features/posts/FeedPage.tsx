import { PageHeader } from "@/components/PageHeader";
import { PostList } from "./components/PostList";
import { useFeed } from "./queries";

export default function FeedPage() {
  const feed = useFeed();

  return (
    <>
      <PageHeader title="Home" />
      <PostList
        query={feed}
        empty={{
          title: "You're all caught up",
          description: "Follow more people to see their posts here.",
        }}
      />
    </>
  );
}
