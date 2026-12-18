# Blog App

React + Vite blog app using Appwrite for email/password authentication, post data, and image storage.

## Appwrite project

The replacement backend has been provisioned in the Appwrite project **Blog App - project**:

| Resource | ID |
| --- | --- |
| Project | `6b1d1474003c37202ed4` |
| Database | `blog-db` |
| TablesDB table | `posts` |
| Author profiles table | `profiles` |
| Comments table | `comments` |
| Storage bucket | `blog-images` |

The project is in the `sgp` region. The existing `localhost` Web platform is configured.

The `posts` table has the columns `title`, `slug`, `content`, `status`, `userid`, and `featureimage`, plus indexes for status and author/status lookups. Table-level permissions allow public reads and signed-in creates. Row-level security is enabled so the app can give each post's author update/delete permissions.

The `profiles` table stores a public author's username, display name, bio, location, availability, website, social links, and optional `profileImage` Appwrite Storage file ID. Rows are keyed by the matching Appwrite user ID, usernames are unique, public reads are enabled, and row-level permissions restrict edits to the profile owner. Profile article counts are derived from published post rows rather than stored separately. Profile photos are stored in the `blog-images` bucket; JPEG, PNG, and WebP files up to 5 MB are accepted. Users can replace or remove their photo, and public author views fall back to a single blue-circle initial if no image is available.

The Appwrite Account is the source of truth for a user's name and email. The public `profiles` row mirrors the account name as `displayName` so anonymous readers can see it; email remains private and is never copied into that table. Editing a display name updates the account name and its public profile copy.

After signup, Logpost creates a default profile using the account name and opens a prefilled onboarding form. Users can complete it then or skip. Existing accounts without a profile get the same onboarding the first time they sign in; **My profile** opens the public profile once one exists.

The home page highlights one featured story and the next three recent posts in a single ordered, four-row database read. **Journal** is the public chronological archive of all active posts, with pagination. Signed-in users can open profile and logout actions from the circular account button in the header.

The `comments` table stores public post comments with the author ID, author name, optional profile handle, post ID, and post title. Authenticated users can create comments, and row-level permissions allow only the author to delete their own comment. Indexes support post and author comment lists.

The image bucket allows authenticated uploads and has file-level security enabled; uploaded images receive public-read and owner-only update/delete permissions.

The database uses Appwrite's serverless TablesDB, because dedicated DocumentsDB specifications are not enabled for this account.

## Local setup

The Appwrite Web SDK is configured through Vite environment variables. `.env` should contain:

```env
VITE_APPWRITE_URL=https://sgp.cloud.appwrite.io/v1
VITE_APPWRITE_PROJECT_ID=6b1d1474003c37202ed4
VITE_APPWRITE_DATABASE_ID=blog-db
VITE_APPWRITE_TABLE_ID=posts
VITE_APPWRITE_PROFILES_TABLE_ID=profiles
VITE_APPWRITE_COMMENTS_TABLE_ID=comments
VITE_APPWRITE_BUCKET_ID=blog-images
```

Keep any other existing `.env` entries. Never place an Appwrite API key in frontend code or in a `VITE_*` variable; Vite exposes those variables to the browser.

Install dependencies and run the development server:

```sh
npm install
npm run dev
```

After changing `.env`, restart Vite.

## Appwrite code

`src/appwrite/auth.js` wraps account creation, email/password sessions, session restoration, and logout. `src/appwrite/config.js` uses the current Web SDK `TablesDB` row methods and Storage APIs.

## Verify

```sh
npm run build
npm run lint
```

Then test signup/login, reading posts, creating a post with an image, editing it, and deleting it. The deleted Appwrite project does not restore its users or posts; restore them only if a backup/export is available.

## Export Hashnode posts

Run `npm run export:hashnode` to back up the published posts for `ritiksharmaaa` from Hashnode into `backups/hashnode-ritiksharmaaa.json`. This uses Hashnode's public GraphQL user/posts query and does not need a Personal Access Token. The JSON includes article Markdown and HTML, publication URLs, cover images, tags, and publish dates. It does not include drafts or download image files. Backup files under `backups/` are ignored by Git.
