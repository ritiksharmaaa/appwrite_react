// import { Service } from "appwrite/types/service.js";
import conf from "../conf/conf.js";
import {
  Client,
  ID,
  TablesDB,
  Storage,
  Query,
  Permission,
  Role,
} from "appwrite";
import { getDefaultProfileData } from "../utils/profile";

export const SEARCH_PAGE_SIZE = 12;

const normalizeRow = (row) => ({
  ...row,
  ...(row.data || {}),
});

export class Service {
  client = new Client();
  databases;
  profileCache = new Map();
  // this bucket is called storage here .
  bucket;
  constructor() {
    this.client
      .setEndpoint(conf.appwriteUrl)
      .setProject(conf.appwriteProjectId);
    this.databases = new TablesDB(this.client);
    this.bucket = new Storage(this.client);
  }
  async createPost(data) {
    const row = await this.databases.createRow({
      databaseId: conf.appwriteDatabaseId,
      tableId: conf.appwriteTableId,
      rowId: ID.unique(),
      data: {
        ...data,
        ...(data.publishedAt
          ? { publishedAt: data.publishedAt }
          : data.status === "active"
            ? { publishedAt: new Date().toISOString() }
            : {}),
      },
      permissions: [
        Permission.read(Role.any()),
        Permission.update(Role.user(data.userid)),
        Permission.delete(Role.user(data.userid)),
      ],
    });
    return normalizeRow(row);
  }

  async updatePost(
    slug,
    { title, content, featureimage, status, publishedAt },
  ) {
    const row = await this.databases.updateRow({
      databaseId: conf.appwriteDatabaseId,
      tableId: conf.appwriteTableId,
      rowId: slug,
      data: {
        title,
        content,
        featureimage,
        status,
        ...(publishedAt ? { publishedAt } : {}),
      },
    });
    return normalizeRow(row);
  }

  async deletePost(slug) {
    try {
      await this.databases.deleteRow({
        databaseId: conf.appwriteDatabaseId,
        tableId: conf.appwriteTableId,
        rowId: slug,
      });
      return true;
    } catch (error) {
      console.log("appwrite service :: deletepost :: errorfrom service", error);
      return false;
    }
  }

  //  get one data so get method .

  async getPost(slug) {
    try {
      const row = await this.databases.getRow({
        databaseId: conf.appwriteDatabaseId,
        tableId: conf.appwriteTableId,
        rowId: slug,
      });
      return normalizeRow(row);
    } catch (error) {
      console.log("appwrite service :: getpost :: error from services", error);
    }
  }

  // query bsed get data  her we can pass multiple query . array .

  // statud is key index which we create .
  async getPosts(queries = [Query.equal("status", "active")]) {
    try {
      const result = await this.databases.listRows({
        databaseId: conf.appwriteDatabaseId,
        tableId: conf.appwriteTableId,
        queries,
      });
      return {
        ...result,
        rows: result.rows.map(normalizeRow),
      };
    } catch (error) {
      console.log("apperite service :: getposts with query  :: error", error);
    }
  }

  async searchPosts(searchTerm, offset = 0) {
    const term = String(searchTerm || "").trim();
    if (term.length < 3) {
      throw new Error("Search terms must contain at least three characters.");
    }
    if (term.length > 100) {
      throw new Error("Search terms cannot exceed 100 characters.");
    }

    const result = await this.databases.listRows({
      databaseId: conf.appwriteDatabaseId,
      tableId: conf.appwriteTableId,
      queries: [
        Query.equal("status", "active"),
        Query.or([
          Query.search("title", term),
          Query.search("content", term),
        ]),
        Query.orderDesc("publishedAt"),
        Query.limit(SEARCH_PAGE_SIZE + 1),
        ...(offset > 0 ? [Query.offset(offset)] : []),
      ],
      total: false,
    });

    return {
      ...result,
      rows: result.rows.map(normalizeRow),
    };
  }

  async getPostsBySlugs(slugs) {
    if (!slugs.length) return [];

    const result = await this.databases.listRows({
      databaseId: conf.appwriteDatabaseId,
      tableId: conf.appwriteTableId,
      queries: [Query.equal("slug", slugs), Query.limit(100)],
    });
    return result.rows.map(normalizeRow);
  }

  async getPostsByAuthor(userId, includeInactive = false) {
    const queries = [Query.equal("userid", userId)];
    if (!includeInactive) {
      queries.push(Query.equal("status", "active"));
    }

    const result = await this.databases.listRows({
      databaseId: conf.appwriteDatabaseId,
      tableId: conf.appwriteTableId,
      queries,
    });
    return result.rows.map(normalizeRow);
  }

  async getPublicPostsByAuthor(userId) {
    return this.getPostsByAuthor(userId);
  }

  async getProfileById(userId) {
    if (!userId) return null;
    if (this.profileCache.has(userId)) {
      return this.profileCache.get(userId);
    }

    const request = this.databases
      .getRow({
        databaseId: conf.appwriteDatabaseId,
        tableId: conf.appwriteProfilesTableId,
        rowId: userId,
      })
      .then(normalizeRow)
      .catch((error) => {
        if (error.code === 404) {
          return null;
        }
        throw error;
      });
    this.profileCache.set(userId, request);

    try {
      const profile = await request;
      this.profileCache.set(userId, profile);
      return profile;
    } catch (error) {
      this.profileCache.delete(userId);
      throw error;
    }
  }

  async getOrCreateProfile(userData) {
    const existing = await this.getProfileById(userData.$id);
    if (existing) {
      return { profile: existing, created: false };
    }

    const profile = await this.saveProfile(
      userData.$id,
      getDefaultProfileData(userData),
    );
    return { profile, created: true };
  }

  async getProfileByUsername(username) {
    const result = await this.databases.listRows({
      databaseId: conf.appwriteDatabaseId,
      tableId: conf.appwriteProfilesTableId,
      queries: [Query.equal("username", username.toLowerCase()), Query.limit(1)],
    });
    return result.rows[0] ? normalizeRow(result.rows[0]) : null;
  }

  async isProfileUsernameAvailable(username, userId) {
    const existing = await this.getProfileByUsername(username.trim());
    return !existing || existing.$id === userId;
  }

  isUniqueConstraintError(error) {
    return (
      Number(error?.code || error?.statusCode) === 409 ||
      /unique column constraint|duplicate entry/i.test(error?.message || "")
    );
  }

  async saveProfile(userId, data) {
    const existing = await this.getProfileById(userId);
    if (existing) {
      const row = await this.databases.updateRow({
        databaseId: conf.appwriteDatabaseId,
        tableId: conf.appwriteProfilesTableId,
        rowId: userId,
        data,
      });
      const profile = normalizeRow(row);
      this.profileCache.set(userId, profile);
      return profile;
    }

    const row = await this.databases.createRow({
      databaseId: conf.appwriteDatabaseId,
      tableId: conf.appwriteProfilesTableId,
      rowId: userId,
      data,
      permissions: [
        Permission.read(Role.any()),
        Permission.update(Role.user(userId)),
        Permission.delete(Role.user(userId)),
      ],
    });
    const profile = normalizeRow(row);
    this.profileCache.set(userId, profile);
    return profile;
  }

  async getCommentsByPost(postId) {
    const result = await this.databases.listRows({
      databaseId: conf.appwriteDatabaseId,
      tableId: conf.appwriteCommentsTableId,
      queries: [Query.equal("postId", postId)],
    });
    return result.rows.map(normalizeRow);
  }

  async getCommentsByAuthor(userId) {
    const result = await this.databases.listRows({
      databaseId: conf.appwriteDatabaseId,
      tableId: conf.appwriteCommentsTableId,
      queries: [Query.equal("userId", userId)],
    });
    return result.rows.map(normalizeRow);
  }

  async createComment(data, userId) {
    const row = await this.databases.createRow({
      databaseId: conf.appwriteDatabaseId,
      tableId: conf.appwriteCommentsTableId,
      rowId: ID.unique(),
      data,
      permissions: [
        Permission.read(Role.any()),
        Permission.delete(Role.user(userId)),
      ],
    });
    return normalizeRow(row);
  }

  async deleteComment(commentId) {
    await this.databases.deleteRow({
      databaseId: conf.appwriteDatabaseId,
      tableId: conf.appwriteCommentsTableId,
      rowId: commentId,
    });
  }

  async uploadFile(file, userId) {
    return this.bucket.createFile({
      bucketId: conf.appwriteBucketId,
      fileId: ID.unique(),
      file,
      permissions: [
        Permission.read(Role.any()),
        Permission.update(Role.user(userId)),
        Permission.delete(Role.user(userId)),
      ],
    });
  }

  async deleteFile(fileid) {
    try {
      await this.bucket.deleteFile({
        bucketId: conf.appwriteBucketId,
        fileId: fileid,
      });
      return true;
    } catch (error) {
      console.log(error);
      return false;
    }
  }

  isExternalFile(fileid) {
    try {
      return ["http:", "https:"].includes(new URL(fileid).protocol);
    } catch {
      return false;
    }
  }

  getFileView(fileid) {
    return this.bucket.getFileView({
      bucketId: conf.appwriteBucketId,
      fileId: fileid,
    });
  }

  getFilePreview(fileid) {
    if (!fileid) return "";
    if (this.isExternalFile(fileid)) return fileid;
    return this.getFileView(fileid).toString();
  }
}
const service = new Service();
export default service;
