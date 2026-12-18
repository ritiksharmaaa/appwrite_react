import { useEffect, useState } from "react";
import { Query } from "appwrite";
import { BackButton, PostCard, Container } from "../components";
import appwriteService from "../appwrite/config";

const PAGE_SIZE = 12;

function AllPosts() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [error, setError] = useState("");
  const [loadAttempt, setLoadAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    appwriteService
      .getPosts([
        Query.equal("status", "active"),
        Query.orderDesc("publishedAt"),
        Query.limit(PAGE_SIZE),
      ])
      .then((result) => {
        if (!result) throw new Error("The journal could not be loaded.");
        if (!active) return;
        const rows = result.rows || [];
        setPosts(rows);
        setHasMore(rows.length < result.total);
      })
      .catch(() => {
        if (active) setError("Stories couldn’t be loaded. Please try again.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [loadAttempt]);

  const loadMore = async () => {
    setLoadingMore(true);
    setError("");
    try {
      const result = await appwriteService.getPosts([
        Query.equal("status", "active"),
        Query.orderDesc("publishedAt"),
        Query.limit(PAGE_SIZE),
        Query.offset(posts.length),
      ]);
      if (!result) throw new Error("More stories could not be loaded.");
      const rows = result.rows || [];
      setPosts((currentPosts) => [...currentPosts, ...rows]);
      setHasMore(posts.length + rows.length < result.total);
    } catch {
      setError("More stories couldn’t be loaded. Please try again.");
    } finally {
      setLoadingMore(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f7f8fa] text-slate-950">
      <Container>
        <section className="mx-auto max-w-6xl py-6 sm:py-8">
          <div className="mb-3 flex items-center gap-3">
            <BackButton />
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-indigo-700">
              The archive
            </p>
          </div>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">
            The Logpost journal.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600">
            Every published story, in chronological order.
          </p>
          {loading ? (
            <p role="status" className="mt-10 text-sm text-slate-500">
              Loading stories…
            </p>
          ) : error && posts.length === 0 ? (
            <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-8 text-center">
              <p role="alert" className="text-slate-600">
                {error}
              </p>
              <button
                type="button"
                onClick={() => setLoadAttempt((attempt) => attempt + 1)}
                className="mt-4 rounded-md bg-indigo-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-800"
              >
                Try again
              </button>
            </div>
          ) : posts.length > 0 ? (
            <>
              <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {posts.map((post) => (
                  <PostCard key={post.$id} {...post} />
                ))}
              </div>
              {error && (
                <p role="alert" className="mt-6 text-sm text-rose-700">
                  {error}
                </p>
              )}
              {hasMore && (
                <div className="mt-10 text-center">
                  <button
                    type="button"
                    onClick={loadMore}
                    disabled={loadingMore}
                    className="rounded-md border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-white disabled:cursor-wait disabled:opacity-60"
                  >
                    {loadingMore ? "Loading…" : "Load more stories"}
                  </button>
                </div>
              )}
            </>
          ) : (
            <p className="mt-10 rounded-2xl border border-slate-200 bg-white p-8 text-slate-600">
              No stories have been published yet.
            </p>
          )}
        </section>
      </Container>
    </div>
  );
}

export default AllPosts;
