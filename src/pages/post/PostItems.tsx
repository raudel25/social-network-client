import { FC, useEffect, useState } from "react";
import { ApiResponse, CursorPage, Pagination } from "../../types/api";
import { Post } from "../../types/post";
import { Button, CircularProgress } from "@mui/material";
import { NoItemsV1, NoItemsV2 } from "../../common/NoItems";
import { postService } from "../../api/post";
import PostModal from "./PostModal";
import MySpin from "../../layout/MySpin";
import PostItem from "./PostItem";
import { profileService } from "../../api/profile";

interface PostItemsProps {
  allWindow?: boolean;
  // The feed answers with a cursor; the other lists with pages
  load: (
    query: any
  ) => Promise<ApiResponse<Pagination<Post> | CursorPage<Post>>>;
  setErrorMessage: (errorMessage: string) => void;
}

const limit = 10;

// The query of the page after this one, or null if it was the last one
const nextQuery = (page: Pagination<Post> | CursorPage<Post>) => {
  if ("nextCursor" in page) {
    return page.nextCursor === null ? null : { limit, cursor: page.nextCursor };
  }
  return page.page < page.totalPages ? { limit, page: page.page + 1 } : null;
};

const PostItems: FC<PostItemsProps> = ({
  load,
  setErrorMessage,
  allWindow = false,
}) => {
  const [loading, setLoading] = useState<boolean>(false);
  const [rePost, setRePost] = useState<number | undefined>();
  const [rows, setRows] = useState<Post[]>([]);
  const [next, setNext] = useState<any | null>(null);

  const updateRow = (id: number, update: (post: Post) => Post) =>
    setRows(rows.map((p) => (p.id == id ? update(p) : p)));

  const { reaction } = postService();
  const { followUnFollow } = profileService();

  const loadPosts = async (clear: boolean) => {
    setLoading(true);
    // The first page of either kind: the API ignores what it does not use
    const response = await load(clear ? { limit, page: 1 } : next);
    setLoading(false);

    if (!response.ok) {
      setErrorMessage(response.message);
      return;
    }

    const page = response.value!;
    setRows(clear ? page.rows ?? [] : [...rows, ...(page.rows ?? [])]);
    setNext(nextQuery(page));
  };

  useEffect(() => {
    loadPosts(true);

    // eslint-disable-next-line
  }, []);

  const reactionFunc = async (id: number) => {
    setLoading(true);
    const response = await reaction(id);
    setLoading(false);

    if (!response.ok) {
      setErrorMessage(response.message);
      return;
    }

    updateRow(id, (p) => ({
      ...p,
      reaction: !p.reaction,
      cantReactions: p.cantReactions + (p.reaction ? -1 : 1),
    }));
  };

  const followUnFollowFunc = async (id: number) => {
    setLoading(true);
    const response = await followUnFollow(
      rows.filter((p) => p.id == id)[0].profile.id
    );
    setLoading(false);

    if (!response.ok) {
      setErrorMessage(response.message);
      return;
    }

    updateRow(id, (p) => ({
      ...p,
      profile: { ...p.profile, follow: !p.profile.follow },
    }));
  };

  if (loading) {
    return allWindow ? (
      <MySpin loading={loading} />
    ) : (
      <div className="center-content">
        <CircularProgress size={30} />
      </div>
    );
  }

  return (
    <>
      {rows.length === 0 && (allWindow ? <NoItemsV1 /> : <NoItemsV2 />)}
      {rows.map((p, ind) => (
        <PostItem
          key={ind}
          post={p}
          followUnFollowFunc={() => followUnFollowFunc(p.id)}
          reactionFunc={() => reactionFunc(p.id)}
          rePostFunc={() => setRePost(p.rePost ? p.rePost.id : p.id)}
        />
      ))}
      <div className="center-content">
        {next !== null && (
          <Button onClick={() => loadPosts(false)}>See more</Button>
        )}
      </div>
      <PostModal
        setLoading={setLoading}
        setErrorMessage={setErrorMessage}
        open={rePost != null}
        rePostId={rePost}
        handleOk={() =>
          updateRow(rePost!, (p) => ({ ...p, cantRePosts: p.cantRePosts + 1 }))
        }
        handleClose={() => setRePost(undefined)}
      />
    </>
  );
};

export default PostItems;
