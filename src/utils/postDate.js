export const getPostPublishedAt = (post) =>
  post?.publishedAt || post?.$createdAt || null;
