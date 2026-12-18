import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { Query } from "appwrite";
import appwriteService from "../appwrite/config";
import { Container, PostCard } from "../components";
import SafeImage from "../components/SafeImage";
import { getPostPublishedAt } from "../utils/postDate";

const getExcerpt = (content = "") => {
  const excerpt = content
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return excerpt.length > 140
    ? `${excerpt.slice(0, 140).trimEnd()}…`
    : excerpt;
};

const formatDate = (date) =>
  date
    ? new Date(date).toLocaleDateString(undefined, {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Recently published";

function Home() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const authStatus = useSelector((state) => state.auth.status);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError(false);
    appwriteService
      .getPosts([
        Query.equal("status", "active"),
        Query.orderDesc("publishedAt"),
        Query.limit(6),
      ])
      .then((result) => {
        if (!result) {
          throw new Error("The journal could not be loaded.");
        }
        if (active) setPosts(result.rows || []);
      })
      .catch(() => {
        if (active) setLoadError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [loadAttempt]);

  const latestPost = posts[0];
  const otherPosts = posts.slice(1);

  return (
    <div className="min-h-screen bg-white text-slate-950">
      <Container>
        <div className="mx-auto max-w-6xl">
          {loading ? (
            <section
              id="latest"
              className="scroll-mt-24 py-12 text-center sm:py-16"
            >
              <p role="status" className="text-sm text-slate-500">
                Loading the latest stories…
              </p>
            </section>
          ) : loadError ? (
            <section
              id="latest"
              className="scroll-mt-24 py-12 text-center sm:py-16"
            >
              <p role="alert" className="text-sm text-slate-600">
                Stories couldn’t be loaded. Check your connection and try
                again.
              </p>
              <button
                type="button"
                onClick={() => setLoadAttempt((current) => current + 1)}
                className="mt-4 rounded-md bg-indigo-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-800"
              >
                Try again
              </button>
            </section>
          ) : latestPost ? (
            <>
              <section
                id="latest"
                aria-labelledby="latest-heading"
                className="scroll-mt-24 pb-10 pt-5 sm:pb-12 sm:pt-6"
              >
                <div className="mb-3 flex items-center justify-between border-b border-slate-200 pb-3">
                  <h2
                    id="latest-heading"
                    className="text-sm font-semibold text-slate-900"
                  >
                    Latest story
                  </h2>
                  <span className="text-xs font-medium text-slate-500">
                    {formatDate(getPostPublishedAt(latestPost))}
                  </span>
                </div>

                <article className="relative isolate min-h-[17rem] overflow-hidden rounded-xl bg-slate-900 sm:min-h-[20rem] lg:min-h-[22rem]">
                  {latestPost.featureimage ? (
                    <SafeImage
                      src={appwriteService.getFilePreview(
                        latestPost.featureimage,
                      )}
                      alt=""
                      className="absolute inset-0 -z-20 h-full w-full object-cover"
                      fallbackSeed={latestPost.$id || latestPost.title}
                      width={1200}
                      height={630}
                    />
                  ) : (
                    <div className="absolute inset-0 -z-20 bg-gradient-to-br from-indigo-700 via-slate-800 to-slate-950" />
                  )}
                  <div className="absolute inset-0 -z-10 bg-gradient-to-t from-slate-950/90 via-slate-950/25 to-slate-950/5" />
                  <div className="absolute inset-x-0 bottom-0 p-5 text-white sm:p-7 lg:p-8">
                    <span className="inline-flex rounded bg-white/15 px-3 py-1 text-xs font-semibold tracking-wide text-white backdrop-blur">
                      Featured perspective
                    </span>
                    <Link
                      to={`/post/${latestPost.$id}`}
                      className="mt-3 block max-w-4xl"
                    >
                      <h3 className="text-lg font-semibold leading-tight tracking-tight sm:text-xl lg:text-2xl">
                        {latestPost.title}
                      </h3>
                    </Link>
                    <p className="mt-2 max-w-2xl text-xs leading-5 text-slate-200 sm:text-sm">
                      {getExcerpt(latestPost.content) ||
                        "A fresh perspective from the Logpost journal."}
                    </p>
                    <div className="mt-3 flex items-center justify-between gap-4 border-t border-white/25 pt-3">
                      <span className="text-xs text-slate-200">
                        Published {formatDate(getPostPublishedAt(latestPost))}
                      </span>
                      <Link
                        to={`/post/${latestPost.$id}`}
                        className="text-sm font-semibold text-white hover:text-indigo-200"
                      >
                        Read story <span aria-hidden="true">→</span>
                      </Link>
                    </div>
                  </div>
                </article>
              </section>

              {otherPosts.length > 0 && (
                <section className="pb-16 sm:pb-20">
                  <div className="mb-6 flex items-end justify-between border-b border-slate-200 pb-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-indigo-700">
                        From the journal
                      </p>
                      <h2 className="mt-2 text-xl font-semibold sm:text-2xl">
                        More stories
                      </h2>
                    </div>
                    <Link
                      to="/journal"
                      className="text-sm font-semibold text-indigo-700 transition hover:text-indigo-900"
                    >
                      View all <span aria-hidden="true">→</span>
                    </Link>
                  </div>
                  <div className="grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
                    {otherPosts.map((post) => (
                      <PostCard key={post.$id} {...post} />
                    ))}
                  </div>
                </section>
              )}
            </>
          ) : (
            <section
              id="latest"
              className="scroll-mt-24 rounded-xl border border-slate-200 bg-slate-50 px-6 py-14 text-center sm:px-10"
            >
              <p className="text-2xl font-semibold text-slate-900">
                No published stories yet.
              </p>
              <p className="mt-3 text-slate-600">
                {authStatus
                  ? "Be the first to share a story with the journal."
                  : "Sign in to share the first story with the journal."}
              </p>
              <Link
                to={authStatus ? "/add-post" : "/login"}
                className="mt-6 inline-flex rounded-md bg-indigo-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-800"
              >
                {authStatus ? "Write a post" : "Sign in"}
              </Link>
            </section>
          )}
        </div>
      </Container>
    </div>
  );
}

export default Home;
