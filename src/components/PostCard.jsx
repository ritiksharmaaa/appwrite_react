import { Link } from "react-router-dom";
import appwriteService from "../appwrite/config";
import SafeImage from "./SafeImage";
import { getPostPublishedAt } from "../utils/postDate";

function PostCard({ $id, title, featureimage, publishedAt, $createdAt, status }) {
  const postDate = getPostPublishedAt({ publishedAt, $createdAt });
  const date = postDate
    ? new Date(postDate).toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : null;

  return (
    <article className="group overflow-hidden rounded-2xl border border-slate-200 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-slate-900/10">
      <Link to={`/post/${$id}`} className="block">
        <div className="aspect-[16/10] overflow-hidden bg-gradient-to-br from-indigo-100 via-slate-100 to-sky-100">
          {featureimage && (
            <SafeImage
              src={appwriteService.getFilePreview(featureimage)}
              alt={title}
              className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
              fallbackSeed={$id || title}
              width={720}
              height={450}
            />
          )}
        </div>
        <div className="p-5">
          {status === "inactive" && (
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-amber-700">
              Draft
            </p>
          )}
          {date && (
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-slate-500">
              {date}
            </p>
          )}
          <h3 className="mt-2 line-clamp-2 text-xl font-semibold leading-snug text-slate-950">
            {title}
          </h3>
          <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-indigo-700 transition group-hover:gap-3">
            Read story <span aria-hidden="true">→</span>
          </span>
        </div>
      </Link>
    </article>
  );
}

export default PostCard;
