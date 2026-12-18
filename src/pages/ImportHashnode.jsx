import { useState } from "react";
import { useSelector } from "react-redux";
import { BackButton, Container } from "../components";
import appwriteService from "../appwrite/config";

const BLOG_HOST = "ritiksharmaaa.in";
const MAIN_AUTHOR_ID = "6b1d23d4001345ea350c";

function validateBackup(backup) {
  const sourceHost = new URL(backup.source).hostname.replace(/^www\./, "");
  if (sourceHost !== BLOG_HOST || !Array.isArray(backup.posts)) {
    throw new Error("Choose the Hashnode backup for ritiksharmaaa.in.");
  }
  if (!backup.posts.length || backup.exportedPosts !== backup.posts.length) {
    throw new Error("The backup is empty or incomplete. Export it again first.");
  }

  const invalidPost = backup.posts.find((post) => {
    const publicationHost = new URL(
      post.publication?.url || post.url,
    ).hostname.replace(/^www\./, "");
    return (
      publicationHost !== BLOG_HOST ||
      !post.title ||
      !post.slug ||
      !post.content?.html ||
      !post.coverImage?.url ||
      !Number.isFinite(Date.parse(post.publishedAt))
    );
  });
  if (invalidPost) {
    throw new Error(
      `The backup is missing required content or a valid publish date for "${invalidPost.title || "an article"}".`,
    );
  }

  return backup.posts;
}

function ImportHashnode() {
  const userData = useSelector((state) => state.auth.userData);
  const [posts, setPosts] = useState([]);
  const [fileName, setFileName] = useState("");
  const [fileError, setFileError] = useState("");
  const [importError, setImportError] = useState("");
  const [resultMessage, setResultMessage] = useState("");
  const [completed, setCompleted] = useState(0);
  const [isImporting, setIsImporting] = useState(false);

  const selectBackup = async (event) => {
    const file = event.target.files?.[0];
    setPosts([]);
    setFileName("");
    setFileError("");
    setImportError("");
    setResultMessage("");
    setCompleted(0);
    if (!file) return;

    try {
      const backup = JSON.parse(await file.text());
      const validatedPosts = validateBackup(backup);
      setPosts(validatedPosts);
      setFileName(file.name);
    } catch (error) {
      setFileError(error.message || "The selected backup could not be read.");
    }
  };

  const importPosts = async () => {
    if (!userData?.$id || !posts.length) return;
    if (userData.$id !== MAIN_AUTHOR_ID) {
      setImportError("Sign in as the main ritik account to import these posts.");
      return;
    }

    setIsImporting(true);
    setImportError("");
    setResultMessage("");
    setCompleted(0);
    let importedCount = 0;
    let skippedCount = 0;

    try {
      const existingPosts = await appwriteService.getPostsBySlugs(
        posts.map((post) => post.slug),
      );
      const existingSlugs = new Set(existingPosts.map((post) => post.slug));
      const postsToImport = posts.filter((post) => !existingSlugs.has(post.slug));
      skippedCount = posts.length - postsToImport.length;

      for (const post of postsToImport) {
        await appwriteService.createPost({
          title: post.title,
          slug: post.slug,
          content: post.content.html,
          status: "active",
          userid: MAIN_AUTHOR_ID,
          featureimage: post.coverImage.url,
          publishedAt: post.publishedAt,
        });
        importedCount += 1;
        setCompleted(importedCount);
      }

      setResultMessage(
        `Imported ${importedCount} posts; skipped ${skippedCount} already in the journal.`,
      );
    } catch (error) {
      setImportError(
        `Import stopped after ${importedCount} posts. ${error.message || "Please retry; existing slugs will be skipped."}`,
      );
    } finally {
      setIsImporting(false);
    }
  };

  return (
    <div className="min-h-[60vh] bg-slate-50 py-6 sm:py-8">
      <Container>
        <section className="mx-auto max-w-3xl">
          <div className="mb-6 flex items-center gap-3">
            <BackButton />
            <p className="text-sm text-slate-500">Journal / Import archive</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-indigo-700">
              Hashnode migration
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">
              Import your published posts
            </h1>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Select the Hashnode JSON backup. Original publish dates and
              Hashnode cover-image URLs will be kept. Posts with slugs already
              in this journal are skipped.
            </p>

            <label
              htmlFor="hashnode-backup"
              className="mt-6 block text-sm font-medium text-slate-800"
            >
              Hashnode backup JSON
            </label>
            <input
              id="hashnode-backup"
              type="file"
              accept="application/json,.json"
              onChange={selectBackup}
              disabled={isImporting}
              className="mt-2 block w-full text-sm text-slate-600 file:mr-3 file:rounded-md file:border-0 file:bg-indigo-50 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-indigo-700 hover:file:bg-indigo-100"
            />
            {fileName && (
              <p className="mt-2 text-sm text-slate-600">
                {fileName}: {posts.length} posts ready.
              </p>
            )}
            {fileError && (
              <p role="alert" className="mt-3 text-sm text-red-700">
                {fileError}
              </p>
            )}
            {importError && (
              <p role="alert" className="mt-3 text-sm text-red-700">
                {importError}
              </p>
            )}
            {resultMessage && (
              <p role="status" className="mt-3 text-sm text-emerald-700">
                {resultMessage}
              </p>
            )}
            {isImporting && (
              <p role="status" className="mt-3 text-sm text-slate-600">
                Imported {completed} of {posts.length} new posts…
              </p>
            )}

            <button
              type="button"
              onClick={importPosts}
              disabled={!posts.length || isImporting}
              className="mt-6 rounded-md bg-indigo-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isImporting ? "Importing…" : "Import posts"}
            </button>
          </div>
        </section>
      </Container>
    </div>
  );
}

export default ImportHashnode;
