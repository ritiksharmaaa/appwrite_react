// this way is used in production grade application .
const conf = {
    appwriteUrl : String(import.meta.env.VITE_APPWRITE_URL),
    appwriteProjectId  : String(import.meta.env.VITE_APPWRITE_PROJECT_ID),
    appwriteDatabaseId : String(import.meta.env.VITE_APPWRITE_DATABASE_ID),
    appwriteTableId : String(import.meta.env.VITE_APPWRITE_TABLE_ID),
    appwriteProfilesTableId : String(import.meta.env.VITE_APPWRITE_PROFILES_TABLE_ID || "profiles"),
    appwriteCommentsTableId : String(import.meta.env.VITE_APPWRITE_COMMENTS_TABLE_ID || "comments"),
    appwriteBucketId : String(import.meta.env.VITE_APPWRITE_BUCKET_ID),


}

//  we are doing this before because we cant not write import.meta.env.this id this id . if it is unable to load it crash the whole site . 

export default conf ; 
