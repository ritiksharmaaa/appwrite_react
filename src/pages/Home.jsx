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
  return excerpt.length > 180
    ? `${excerpt.slice(0, 180).trimEnd()}…`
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
        Query.limit(4),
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
    <div className="min-h-screen bg-[#f7f8fa] text-slate-950">
      <Container>
        <div className="mx-auto max-w-7xl">
          <section className="flex flex-col gap-6 py-10 sm:py-14 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-white px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-indigo-700">
                <span className="h-2 w-2 rounded-full bg-indigo-600" />
                Logpost journal
              </p>
              <h1 className="max-w-3xl text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
                Ideas worth your time.
              </h1>
              <p className="mt-4 max-w-xl text-base leading-7 text-slate-600 sm:text-lg">
                Thoughtful writing on technology, creative work, and the ideas
                shaping what comes next.
              </p>
            </div>
            <Link
              to="/journal"
              className="inline-flex w-fit items-center gap-2 rounded-full border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition hover:border-indigo-300 hover:text-indigo-700"
            >
              Explore all stories <span aria-hidden="true">→</span>
            </Link>
          </section>

          {loading ? (
            <section
              id="latest"
              className="rounded-3xl border border-slate-200 bg-white py-20 text-center"
            >
              <p role="status" className="text-sm text-slate-500">
                Loading the latest stories…
              </p>
            </section>
          ) : loadError ? (
            <section
              id="latest"
              className="rounded-3xl border border-slate-200 bg-white px-6 py-16 text-center"
            >
              <p role="alert" className="text-sm text-slate-600">
                Stories couldn’t be loaded. Check your connection and try
                again.
              </p>
              <button
                type="button"
                onClick={() => setLoadAttempt((current) => current + 1)}
                className="mt-4 rounded-full bg-indigo-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-800"
              >
                Try again
              </button>
            </section>
          ) : latestPost ? (
            <>
              <section id="latest" aria-labelledby="latest-heading">
                <div className="mb-5 flex items-end justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-indigo-700">
                      Fresh from the journal
                    </p>
                    <h2
                      id="latest-heading"
                      className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl"
                    >
                      The latest story
                    </h2>
                  </div>
                  <span className="pb-1 text-right text-xs font-medium text-slate-500 sm:text-sm">
                    {formatDate(getPostPublishedAt(latestPost))}
                  </span>
                </div>

                <article className="grid overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm lg:min-h-[25rem] lg:grid-cols-2">
                  <Link
                    to={`/post/${latestPost.$id}`}
                    aria-label={`Read ${latestPost.title}`}
                    className="group relative min-h-[16rem] overflow-hidden bg-gradient-to-br from-indigo-700 via-slate-800 to-slate-950 sm:min-h-[22rem] lg:min-h-full"
                  >
                    {latestPost.featureimage && (
                      <SafeImage
                        src={appwriteService.getFilePreview(
                          latestPost.featureimage,
                        )}
                        alt={latestPost.title}
                        className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
                        fallbackSeed={latestPost.$id || latestPost.title}
                        width={1200}
                        height={800}
                      />
                    )}
                    <span className="absolute left-5 top-5 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-indigo-800 shadow-sm">
                      Latest
                    </span>
                  </Link>

                  <div className="flex flex-col justify-center p-6 sm:p-9 lg:p-12">
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-indigo-700">
                      Published {formatDate(getPostPublishedAt(latestPost))}
                    </p>
                    <h3 className="mt-4 text-2xl font-semibold leading-tight tracking-tight sm:text-3xl lg:text-4xl">
                      {latestPost.title}
                    </h3>
                    <p className="mt-4 text-sm leading-6 text-slate-600 sm:text-base sm:leading-7">
                      {getExcerpt(latestPost.content) ||
                        "A fresh perspective from the Logpost journal."}
                    </p>
                    <Link
                      to={`/post/${latestPost.$id}`}
                      className="mt-7 inline-flex w-fit items-center gap-2 rounded-full bg-indigo-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-800"
                    >
                      Read the story <span aria-hidden="true">→</span>
                    </Link>
                  </div>
                </article>
              </section>

              {otherPosts.length > 0 && (
                <section className="pb-16 pt-12 sm:pb-20 sm:pt-16">
                  <div className="mb-6 flex items-end justify-between border-b border-slate-200 pb-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-indigo-700">
                        Keep exploring
                      </p>
                      <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
                        More from the journal
                      </h2>
                    </div>
                    <Link
                      to="/journal"
                      className="pb-1 text-sm font-semibold text-indigo-700 transition hover:text-indigo-900"
                    >
                      View all <span aria-hidden="true">→</span>
                    </Link>
                  </div>
                  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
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
              className="rounded-3xl border border-slate-200 bg-white px-6 py-16 text-center sm:px-10"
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
                className="mt-6 inline-flex rounded-full bg-indigo-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-800"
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
