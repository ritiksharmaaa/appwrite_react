import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Container, PostCard } from "../components";
import appwriteService, { SEARCH_PAGE_SIZE } from "../appwrite/config";

function SearchPosts() {
  const [searchParams] = useSearchParams();
  const searchTerm = (searchParams.get("q") || "").trim();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [error, setError] = useState("");
  const [retryAttempt, setRetryAttempt] = useState(0);
  const requestId = useRef(0);

  useEffect(() => {
    requestId.current += 1;
    let active = true;
    setPosts([]);
    setHasMore(false);
    setError("");
    setLoadingMore(false);

    if (searchTerm.length < 3 || searchTerm.length > 100) {
      setLoading(false);
      return () => {
        active = false;
        requestId.current += 1;
      };
    }

    setLoading(true);
    appwriteService
      .searchPosts(searchTerm)
      .then((result) => {
        if (!result) throw new Error("Search results could not be loaded.");
        if (!active) return;
        const rows = result.rows || [];
        setPosts(rows.slice(0, SEARCH_PAGE_SIZE));
        setHasMore(rows.length > SEARCH_PAGE_SIZE);
      })
      .catch(() => {
        if (active) {
          setError("Search results couldn’t be loaded. Please try again.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      requestId.current += 1;
    };
  }, [searchTerm, retryAttempt]);

  const loadMore = async () => {
    const activeRequestId = requestId.current;
    const requestedTerm = searchTerm;
    setLoadingMore(true);
    setError("");

    try {
      const result = await appwriteService.searchPosts(
        requestedTerm,
        posts.length,
      );
      if (activeRequestId !== requestId.current) return;
      const rows = result.rows || [];
      setPosts((currentPosts) => [
        ...currentPosts,
        ...rows.slice(0, SEARCH_PAGE_SIZE),
      ]);
      setHasMore(rows.length > SEARCH_PAGE_SIZE);
    } catch {
      if (activeRequestId === requestId.current) {
        setError("More results couldn’t be loaded. Please try again.");
      }
    } finally {
      if (activeRequestId === requestId.current) setLoadingMore(false);
    }
  };

  const validSearchTerm = searchTerm.length >= 3 && searchTerm.length <= 100;

  return (
    <div className="min-h-screen bg-[#f7f8fa] text-slate-950">
      <Container>
        <section className="mx-auto max-w-6xl py-8 sm:py-10">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-indigo-700">
            Logpost search
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
            Search stories
          </h1>
          {searchTerm && (
            <p className="mt-2 text-sm text-slate-600">
              Results for <span className="font-medium">“{searchTerm}”</span>
            </p>
          )}

          {!searchTerm ? (
            <p className="mt-8 rounded-xl border border-slate-200 bg-white p-6 text-slate-600">
              Use the search bar above to find published stories.
            </p>
          ) : searchTerm.length < 3 ? (
            <p className="mt-8 rounded-xl border border-slate-200 bg-white p-6 text-slate-600">
              Enter at least 3 characters to search.
            </p>
          ) : searchTerm.length > 100 ? (
            <p className="mt-8 rounded-xl border border-slate-200 bg-white p-6 text-slate-600">
              Search terms must be 100 characters or fewer.
            </p>
          ) : loading ? (
            <p role="status" className="mt-8 text-sm text-slate-500">
              Searching published stories…
            </p>
          ) : error && posts.length === 0 ? (
            <div className="mt-8 rounded-xl border border-slate-200 bg-white p-6 text-center">
              <p role="alert" className="text-slate-600">
                {error}
              </p>
              <button
                type="button"
                onClick={() => setRetryAttempt((attempt) => attempt + 1)}
                className="mt-4 rounded-md bg-indigo-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-800"
              >
                Try again
              </button>
            </div>
          ) : posts.length > 0 ? (
            <>
              {error && (
                <p role="alert" className="mt-6 text-sm text-rose-700">
                  {error}
                </p>
              )}
              <div className="mt-8 grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
                {posts.map((post) => (
                  <PostCard key={post.$id} {...post} />
                ))}
              </div>
              {hasMore && (
                <div className="mt-10 text-center">
                  <button
                    type="button"
                    onClick={loadMore}
                    disabled={loadingMore}
                    className="rounded-md border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-white disabled:cursor-wait disabled:opacity-60"
                  >
                    {loadingMore ? "Loading…" : "Load more results"}
                  </button>
                </div>
              )}
            </>
          ) : validSearchTerm ? (
            <p className="mt-8 rounded-xl border border-slate-200 bg-white p-6 text-slate-600">
              No published stories matched your search.
            </p>
          ) : null}
        </section>
      </Container>
    </div>
  );
}

export default SearchPosts;
