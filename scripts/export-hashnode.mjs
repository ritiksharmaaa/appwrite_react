import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import process from "node:process";
import { setTimeout as delay } from "node:timers/promises";

const endpoint = "https://gql-beta.hashnode.com";
const username = "ritiksharmaaa";
const blogHost = "ritiksharmaaa.in";
const outputPath = resolve(
  "backups",
  `hashnode-${username}.json`,
);
const pageSize = 5;

const query = `
  query ExportPosts($username: String!, $first: Int!, $after: String) {
    user(username: $username) {
      username
      posts(first: $first, after: $after) {
        totalDocuments
        pageInfo { hasNextPage endCursor }
        edges {
          node {
            id
            title
            subtitle
            slug
            url
            brief
            content { markdown html }
            coverImage { url attribution photographer }
            tags { name slug }
            publishedAt
            updatedAt
            canonicalUrl
            readTimeInMinutes
            publication { title url }
          }
        }
      }
    }
  }
`;

async function fetchPage(after) {
  const retryDelays = [500, 1500, 3000];
  let response;

  for (let attempt = 0; attempt <= retryDelays.length; attempt += 1) {
    try {
      response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-hashnode-client": "logpost-backup",
        },
        body: JSON.stringify({
          query,
          variables: { username, first: pageSize, after },
        }),
      });
    } catch (error) {
      if (attempt === retryDelays.length) {
        throw new Error(`Hashnode request failed: ${error.message}`);
      }
      await delay(retryDelays[attempt]);
      continue;
    }

    if (response.ok) break;
    if (response.status < 500 && response.status !== 429) {
      throw new Error(`Hashnode API returned HTTP ${response.status}.`);
    }
    if (attempt === retryDelays.length) {
      throw new Error(`Hashnode API returned HTTP ${response.status}.`);
    }
    await delay(retryDelays[attempt]);
  }

  const result = await response.json();
  if (result.errors?.length) {
    throw new Error(
      `Hashnode API error: ${result.errors.map(({ message }) => message).join("; ")}`,
    );
  }
  if (!result.data?.user) {
    throw new Error(`Hashnode user "${username}" was not found.`);
  }

  return result.data.user;
}

async function exportPosts() {
  const posts = [];
  let after = null;
  let totalPosts = null;
  let hasNextPage = true;

  while (hasNextPage) {
    const user = await fetchPage(after);
    const page = user.posts;
    totalPosts ??= page.totalDocuments;
    posts.push(
      ...page.edges
        .map(({ node }) => node)
        .filter((post) => {
          const host = new URL(post.publication?.url || post.url)
            .hostname.replace(/^www\./, "");
          return host === blogHost;
        }),
    );

    hasNextPage = page.pageInfo.hasNextPage;
    if (hasNextPage && (!page.pageInfo.endCursor || page.pageInfo.endCursor === after)) {
      throw new Error("Hashnode returned an invalid pagination cursor.");
    }
    after = page.pageInfo.endCursor;
  }

  const backup = {
    source: `https://${blogHost}`,
    username,
    exportedAt: new Date().toISOString(),
    userPostCount: totalPosts,
    exportedPosts: posts.length,
    posts,
  };

  await mkdir(dirname(outputPath), { recursive: true });
  await writeFile(outputPath, `${JSON.stringify(backup, null, 2)}\n`, "utf8");
  console.log(`Saved ${posts.length} posts to ${outputPath}`);
}

exportPosts().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
