import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import appwriteService from "../appwrite/config";
import { BackButton, Container, PostCard } from "../components";
import Icon from "../components/Icon";
import ProfileAvatar from "../components/ProfileAvatar";
import { getPostPublishedAt } from "../utils/postDate";

const externalUrl = (value) => {
  if (!value) return null;
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
};

function Profile() {
  const { username } = useParams();
  const userData = useSelector((state) => state.auth.userData);
  const currentUserId = userData?.$id;
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("articles");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    appwriteService
      .getProfileByUsername(username)
      .then(async (result) => {
        if (!active) return;
        setProfile(result);
        if (result) {
          const [authorPosts, authorComments] = await Promise.all([
            currentUserId === result.$id
              ? appwriteService.getPostsByAuthor(result.$id, true)
              : appwriteService.getPublicPostsByAuthor(result.$id),
            appwriteService.getCommentsByAuthor(result.$id),
          ]);
          if (active) {
            setPosts(
              authorPosts.sort(
                (first, second) =>
                  new Date(getPostPublishedAt(second) || 0) -
                  new Date(getPostPublishedAt(first) || 0),
              ),
            );
            setComments(
              authorComments.sort(
                (first, second) =>
                  new Date(second.$createdAt || 0) -
                  new Date(first.$createdAt || 0),
              ),
            );
          }
        }
      })
      .catch((loadError) => {
        if (active) setError(loadError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [username, currentUserId]);

  if (loading) {
    return (
      <div className="min-h-[60vh] bg-white py-16">
        <Container>
          <div className="mb-4">
            <BackButton />
          </div>
          <p className="mx-auto max-w-5xl text-sm text-slate-500">
            Loading profile…
          </p>
        </Container>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="min-h-[60vh] bg-white py-16">
        <Container>
          <div className="mb-4">
            <BackButton />
          </div>
          <section className="mx-auto max-w-xl rounded-xl border border-slate-200 bg-slate-50 p-8 text-center">
            <h1 className="text-2xl font-semibold text-slate-950">
              {error ? "Profile could not be loaded" : "Profile not found"}
            </h1>
            <p className="mt-3 text-sm text-slate-600">
              {error || "This author has not published a Logpost profile yet."}
            </p>
            <Link
              to="/"
              className="mt-6 inline-flex rounded-md bg-indigo-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-800"
            >
              Return home
            </Link>
          </section>
        </Container>
      </div>
    );
  }

  const isOwner = currentUserId === profile.$id;
  const hasProfileDetails = [
    profile.profileImage,
    profile.bio,
    profile.location,
    profile.availableFor,
    profile.website,
    profile.github,
    profile.linkedin,
    profile.x,
  ].some((value) => typeof value === "string" && value.trim());
  const publishedPostCount = posts.filter(
    (post) => post.status === "active",
  ).length;
  const links = [
    ["Website", "website", profile.website],
    ["GitHub", "github", profile.github],
    ["LinkedIn", "linkedin", profile.linkedin],
    ["X", "x", profile.x],
  ]
    .map(([label, icon, value]) => ({ label, icon, href: externalUrl(value) }))
    .filter((link) => link.href);

  return (
    <div className="min-h-screen bg-white py-6 sm:py-8">
      <Container>
        <main className="mx-auto max-w-5xl">
          <div className="mb-6 flex items-center gap-3">
            <BackButton />
            <div className="text-sm text-slate-500">
              <Link to="/journal" className="hover:text-indigo-700">
                Journal
              </Link>
              <span className="mx-2" aria-hidden="true">→</span>
              <span className="text-slate-900">@{profile.username}</span>
            </div>
          </div>

          <section className="border-b border-slate-200 pb-8">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
              <ProfileAvatar profile={profile} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-indigo-700">
                  @{profile.username}
                </p>
                <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
                  {profile.displayName}
                </h1>
                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm text-slate-500">
                  {profile.location && <span>{profile.location}</span>}
                  {profile.$createdAt && (
                    <span>
                      On Logpost since{" "}
                      {new Date(profile.$createdAt).toLocaleDateString(
                        undefined,
                        { month: "long", year: "numeric" },
                      )}
                    </span>
                  )}
                </div>
                {profile.bio && (
                  <p className="mt-4 max-w-2xl leading-7 text-slate-700">
                    {profile.bio}
                  </p>
                )}
              </div>
              {isOwner && (
                <Link
                  to={
                    hasProfileDetails
                      ? "/profile/edit"
                      : "/profile/edit?onboarding=1"
                  }
                  className="inline-flex w-fit rounded-md border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-50"
                >
                  {hasProfileDetails ? "Edit profile" : "Complete your profile"}
                </Link>
              )}
            </div>
          </section>

          <div className="grid gap-8 py-6 md:grid-cols-[minmax(0,1fr)_16rem]">
            <section>
              <div
                role="tablist"
                aria-label="Profile sections"
                className="mb-6 flex gap-6 border-b border-slate-200"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "articles"}
                  onClick={() => setActiveTab("articles")}
                  className={`border-b-2 px-1 pb-3 text-sm font-semibold ${
                    activeTab === "articles"
                      ? "border-indigo-700 text-indigo-700"
                      : "border-transparent text-slate-500 hover:text-slate-900"
                  }`}
                >
                  Articles <span className="ml-1 text-xs">{posts.length}</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "about"}
                  onClick={() => setActiveTab("about")}
                  className={`border-b-2 px-1 pb-3 text-sm font-semibold ${
                    activeTab === "about"
                      ? "border-indigo-700 text-indigo-700"
                      : "border-transparent text-slate-500 hover:text-slate-900"
                  }`}
                >
                  About
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "comments"}
                  onClick={() => setActiveTab("comments")}
                  className={`border-b-2 px-1 pb-3 text-sm font-semibold ${
                    activeTab === "comments"
                      ? "border-indigo-700 text-indigo-700"
                      : "border-transparent text-slate-500 hover:text-slate-900"
                  }`}
                >
                  Comments <span className="ml-1 text-xs">{comments.length}</span>
                </button>
              </div>

              {activeTab === "articles" ? (
                posts.length ? (
                  <div className="grid gap-5 sm:grid-cols-2">
                    {posts.map((post) => (
                      <PostCard key={post.$id} {...post} />
                    ))}
                  </div>
                ) : (
                  <p className="rounded-lg border border-slate-200 bg-slate-50 p-6 text-sm text-slate-600">
                    No published stories yet.
                  </p>
                )
              ) : activeTab === "comments" ? (
                comments.length ? (
                  <ul className="divide-y divide-slate-200">
                    {comments.map((comment) => (
                      <li key={comment.$id} className="py-5">
                        <Link
                          to={`/post/${comment.postId}#comments`}
                          className="text-sm font-semibold text-indigo-700 hover:text-indigo-900"
                        >
                          On: {comment.postTitle}
                        </Link>
                        <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700">
                          {comment.body}
                        </p>
                        <p className="mt-2 text-xs text-slate-500">
                          {comment.$createdAt
                            ? new Date(comment.$createdAt).toLocaleDateString()
                            : "Recently"}
                        </p>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="rounded-lg border border-slate-200 bg-slate-50 p-6 text-sm text-slate-600">
                    No comments yet.
                  </p>
                )
              ) : (
                <div className="space-y-6">
                  <section>
                    <h2 className="text-sm font-semibold text-slate-950">
                      About
                    </h2>
                    <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                      {profile.bio || "This author has not added a bio yet."}
                    </p>
                  </section>
                  {profile.availableFor && (
                    <section>
                      <h2 className="text-sm font-semibold text-slate-950">
                        Available for
                      </h2>
                      <p className="mt-2 text-sm leading-6 text-slate-600">
                        {profile.availableFor}
                      </p>
                    </section>
                  )}
                </div>
              )}
            </section>

            <aside className="h-fit rounded-lg border border-slate-200 p-5">
              <h2 className="text-sm font-semibold text-slate-950">
                About this writer
              </h2>
              <p className="mt-3 text-sm text-slate-600">
                {publishedPostCount} published{" "}
                {publishedPostCount === 1 ? "story" : "stories"}
              </p>
              {isOwner && posts.length > publishedPostCount && (
                <p className="mt-2 text-sm text-slate-600">
                  {posts.length - publishedPostCount} draft
                  {posts.length - publishedPostCount === 1 ? "" : "s"}
                </p>
              )}
              <p className="mt-2 text-sm text-slate-600">
                {comments.length} {comments.length === 1 ? "comment" : "comments"}
              </p>
              {profile.availableFor && (
                <div className="mt-5 border-t border-slate-200 pt-4">
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Available for
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-slate-700">
                    {profile.availableFor}
                  </p>
                </div>
              )}
              {links.length > 0 && (
                <div className="mt-5 border-t border-slate-200 pt-4">
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Find me online
                  </h3>
                  <ul className="mt-2 space-y-2">
                    {links.map((link) => (
                      <li key={link.label}>
                        <a
                          href={link.href}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-2 text-sm font-medium text-indigo-700 hover:text-indigo-900"
                        >
                          <Icon name={link.icon} className="h-4 w-4" />
                          {link.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </aside>
          </div>
        </main>
      </Container>
    </div>
  );
}

export default Profile;
