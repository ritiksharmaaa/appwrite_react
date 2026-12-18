import { useState, useEffect } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import appwriteService from "../appwrite/config";
import { useSelector } from "react-redux";
import { BackButton, Button, Container } from "../components";
import parse from "html-react-parser";
import ProfileAvatar from "../components/ProfileAvatar";
import SafeImage from "../components/SafeImage";
import { getPostPublishedAt } from "../utils/postDate";

function Post() {
  const [post, setPost] = useState(null);
  const [authorProfile, setAuthorProfile] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState("");
  const [commentsLoading, setCommentsLoading] = useState(true);
  const [commentSubmitting, setCommentSubmitting] = useState(false);
  const [commentError, setCommentError] = useState("");
  const { slug } = useParams();
  const navigate = useNavigate();
  const userData = useSelector((state) => state.auth.userData);
  const isAuthor = post && userData ? post.userid === userData.$id : false;
  const resolvedImageId =
    post?.featureimage || post?.featuredImage || post?.featureImage || "";

  useEffect(() => {
    if (slug) {
      appwriteService.getPost(slug).then((result) => {
        if (result) {
          setPost(result);
          appwriteService
            .getProfileById(result.userid)
            .then(setAuthorProfile)
            .catch((error) => {
              console.error("Could not load the author's profile", error);
            });
          appwriteService
            .getCommentsByPost(result.$id)
            .then((rows) => {
              setComments(
                rows.sort(
                  (first, second) =>
                    new Date(second.$createdAt || 0) -
                    new Date(first.$createdAt || 0),
                ),
              );
            })
            .catch((error) => setCommentError(error.message))
            .finally(() => setCommentsLoading(false));
        }
      });
    } else {
      navigate("/");
    }
  }, [slug, navigate]);

  const deletePost = () => {
    appwriteService.deletePost(post.$id).then((status) => {
      if (status) {
        if (
          resolvedImageId &&
          !appwriteService.isExternalFile(resolvedImageId)
        ) {
          appwriteService.deleteFile(resolvedImageId);
        }
        navigate("/");
      }
    });
  };

  const submitComment = async (event) => {
    event.preventDefault();
    const body = commentText.trim();
    if (body.length < 2) {
      setCommentError("Write at least 2 characters before posting.");
      return;
    }

    setCommentError("");
    setCommentSubmitting(true);
    try {
      const commentProfile = await appwriteService.getProfileById(userData.$id);
      const comment = await appwriteService.createComment(
        {
          postId: post.$id,
          postTitle: post.title,
          userId: userData.$id,
          authorName: commentProfile?.displayName || userData.name || "Logpost member",
          authorUsername: commentProfile?.username || "",
          body,
        },
        userData.$id,
      );
      setComments((current) => [comment, ...current]);
      setCommentText("");
    } catch (error) {
      setCommentError(error.message);
    } finally {
      setCommentSubmitting(false);
    }
  };

  const removeComment = async (commentId) => {
    setCommentError("");
    try {
      await appwriteService.deleteComment(commentId);
      setComments((current) =>
        current.filter((comment) => comment.$id !== commentId),
      );
    } catch (error) {
      setCommentError(error.message);
    }
  };

  return post ? (
    <div className="min-h-screen bg-white">
      <Container>
        <article className="mx-auto max-w-6xl py-4 sm:py-6">
          <div className="mb-6 flex items-center gap-3">
            <BackButton />
            <div className="text-sm text-slate-500">
              <Link to="/journal" className="hover:text-indigo-700">
                Journal
              </Link>
              <span className="mx-2" aria-hidden="true">
                →
              </span>
              <span className="text-slate-900">Story</span>
            </div>
          </div>

          <header className="mb-8 max-w-4xl">
            <span className="inline-flex rounded bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
              Logpost journal
            </span>
            <h1 className="mt-4 text-3xl font-semibold leading-tight tracking-tight text-slate-950 sm:text-5xl">
              {post.title}
            </h1>
            <p className="mt-4 flex flex-wrap items-center gap-2 text-sm text-slate-500">
              {authorProfile ? (
                <>
                  <span>By</span>
                  <Link
                    to={`/profile/${authorProfile.username}`}
                    className="inline-flex items-center gap-2 font-semibold text-indigo-700 hover:text-indigo-900"
                  >
                    <ProfileAvatar
                      profile={authorProfile}
                      sizeClass="h-8 w-8"
                      textSizeClass="text-xs"
                    />
                    {authorProfile.displayName}
                  </Link>
                  <span aria-hidden="true">·</span>
                </>
              ) : null}
              Published{" "}
              {getPostPublishedAt(post)
                ? new Date(getPostPublishedAt(post)).toLocaleDateString(undefined, {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })
                : "recently"}
            </p>
          </header>

          <div className="relative aspect-[16/9] overflow-hidden rounded-xl bg-slate-100">
            {resolvedImageId && (
              <SafeImage
                src={appwriteService.getFilePreview(resolvedImageId)}
                alt={post.title}
                className="h-full w-full object-cover"
                fallbackSeed={post.$id || post.title}
                width={1200}
                height={630}
              />
            )}
            {isAuthor && (
              <div className="absolute right-4 top-4 flex gap-2">
                <Link
                  to={`/edit-post/${post.$id}`}
                  className="rounded-md bg-white px-4 py-2 text-sm font-semibold text-slate-900 shadow-sm transition hover:bg-slate-100"
                >
                  Edit story
                </Link>
                <Button
                  bgColor="bg-red-600 hover:bg-red-700"
                  onClick={deletePost}
                >
                  Delete
                </Button>
              </div>
            )}
          </div>

          <div className="post-content mx-auto max-w-3xl py-6 sm:py-8">
            {parse(post.content)}
          </div>

          <section
            id="comments"
            className="mx-auto max-w-3xl border-t border-slate-200 py-6 sm:py-8"
          >
            <div className="mb-6">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-indigo-700">
                Join the conversation
              </p>
              <h2 className="mt-2 text-2xl font-semibold text-slate-950">
                Comments <span className="text-slate-400">({comments.length})</span>
              </h2>
            </div>

            {userData ? (
              <form onSubmit={submitComment} className="mb-8">
                <label
                  htmlFor="post-comment"
                  className="mb-2 block text-sm font-medium text-slate-800"
                >
                  Add a comment
                </label>
                <textarea
                  id="post-comment"
                  rows={4}
                  maxLength={2000}
                  value={commentText}
                  onChange={(event) => setCommentText(event.target.value)}
                  placeholder="Share a thoughtful response…"
                  className="w-full rounded-md border border-slate-300 px-3 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100"
                />
                <div className="mt-3 flex items-center justify-between gap-4">
                  <span className="text-xs text-slate-500">
                    {commentText.length}/2000
                  </span>
                  <Button
                    type="submit"
                    disabled={commentSubmitting || !commentText.trim()}
                  >
                    {commentSubmitting ? "Posting…" : "Post comment"}
                  </Button>
                </div>
              </form>
            ) : (
              <p className="mb-8 rounded-lg bg-slate-50 p-4 text-sm text-slate-600">
                <Link
                  to="/login"
                  className="font-semibold text-indigo-700 hover:text-indigo-900"
                >
                  Sign in
                </Link>{" "}
                to join the conversation.
              </p>
            )}

            {commentError && (
              <p
                role="alert"
                className="mb-5 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {commentError}
              </p>
            )}

            {commentsLoading ? (
              <p className="text-sm text-slate-500">Loading comments…</p>
            ) : comments.length ? (
              <ul className="divide-y divide-slate-200">
                {comments.map((comment) => (
                  <li key={comment.$id} className="py-5">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">
                          {comment.authorUsername ? (
                            <Link
                              to={`/profile/${comment.authorUsername}`}
                              className="hover:text-indigo-700"
                            >
                              {comment.authorName}
                            </Link>
                          ) : (
                            comment.authorName
                          )}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {comment.$createdAt
                            ? new Date(comment.$createdAt).toLocaleDateString()
                            : "Just now"}
                        </p>
                      </div>
                      {userData?.$id === comment.userId && (
                        <button
                          type="button"
                          onClick={() => removeComment(comment.$id)}
                          className="text-xs font-medium text-slate-500 hover:text-red-700"
                        >
                          Delete
                        </button>
                      )}
                    </div>
                    <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-700">
                      {comment.body}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="rounded-lg border border-slate-200 bg-slate-50 p-5 text-sm text-slate-600">
                No comments yet. Start the conversation.
              </p>
            )}
          </section>
        </article>
      </Container>
    </div>
  ) : null;
}

export default Post;
