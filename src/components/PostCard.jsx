import { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import appwriteService from "../appwrite/config";
import ProfileAvatar from "./ProfileAvatar";
import SafeImage from "./SafeImage";
import { getPostPublishedAt } from "../utils/postDate";

function PostCard({
  $id,
  title,
  content = "",
  featureimage,
  userid,
  publishedAt,
  $createdAt,
  status,
}) {
  const [authorProfile, setAuthorProfile] = useState(null);
  const postDate = getPostPublishedAt({ publishedAt, $createdAt });
  const date = postDate
    ? new Date(postDate).toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : null;
  const wordCount = content
    .replace(/<[^>]*>/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  const readMinutes = Math.max(1, Math.ceil(wordCount / 220));
  const authorName =
    authorProfile?.displayName || authorProfile?.username || "Logpost";
  const authorImage = authorProfile?.profileImage
    ? String(appwriteService.getFileView(authorProfile.profileImage))
    : "";

  useEffect(() => {
    let active = true;
    if (!userid) {
      setAuthorProfile(null);
      return () => {
        active = false;
      };
    }

    appwriteService
      .getProfileById(userid)
      .then((profile) => {
        if (active) setAuthorProfile(profile);
      })
      .catch((error) => {
        if (active) {
          console.error("Could not load the post author profile.", error);
        }
      });

    return () => {
      active = false;
    };
  }, [userid]);

  return (
    <article className="group min-w-0">
      <Link
        to={`/post/${$id}`}
        aria-label={`Read ${title}`}
        className="relative block aspect-video overflow-hidden rounded-xl bg-gradient-to-br from-indigo-100 via-slate-100 to-sky-100"
      >
        {featureimage && (
          <SafeImage
            src={appwriteService.getFilePreview(featureimage)}
            alt=""
            className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
            fallbackSeed={$id || title}
            width={720}
            height={405}
          />
        )}
        <span className="absolute bottom-2 right-2 rounded bg-slate-950/85 px-1.5 py-0.5 text-[11px] font-medium text-white">
          {readMinutes} min read
        </span>
      </Link>

      <div className="mt-3 flex items-start gap-3">
        <ProfileAvatar
          profile={authorProfile || { displayName: "Logpost" }}
          imageUrl={authorImage}
          sizeClass="h-9 w-9"
          textSizeClass="text-sm"
        />
        <div className="min-w-0 flex-1">
          {status === "inactive" && (
            <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-amber-700">
              Draft
            </p>
          )}
          <Link to={`/post/${$id}`} className="focus:outline-none focus-visible:underline">
            <h3 className="line-clamp-2 text-base font-semibold leading-5 text-slate-950">
              {title}
            </h3>
          </Link>
          <p className="mt-1 text-[13px] leading-5 text-slate-500">
            {authorName}
            {date ? ` · ${date}` : ""}
          </p>
        </div>
      </div>
    </article>
  );
}

PostCard.propTypes = {
  $id: PropTypes.string.isRequired,
  title: PropTypes.string.isRequired,
  content: PropTypes.string,
  featureimage: PropTypes.string,
  userid: PropTypes.string,
  publishedAt: PropTypes.string,
  $createdAt: PropTypes.string,
  status: PropTypes.string,
};

export default PostCard;
