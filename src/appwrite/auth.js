import conf from '../conf/conf.js';
import { Client , Account , ID } from "appwrite";

export function getAuthErrorMessage(error, action) {
    const type = String(error?.type || "").toLowerCase();
    const code = Number(error?.code || error?.statusCode || 0);

    if (action === "login" && (code === 401 || type.includes("invalid_credentials") || type === "user_not_found")) {
        return "The email or password is incorrect. Check your details and try again.";
    }
    if (code === 409 || type.includes("already_exists")) {
        return "An account with this email already exists. Sign in instead.";
    }
    if (code === 429) {
        return "Too many attempts. Please wait a moment and try again.";
    }
    if (type.includes("password") && action === "signup") {
        return "Choose a valid password with at least 8 characters.";
    }
    if (code === 400 && action === "signup") {
        return "Check your details. Your password must be at least 8 characters.";
    }
    if (code >= 500) {
        return "Logpost is having trouble right now. Please try again shortly.";
    }
    if (!code) {
        return "Unable to connect. Check your internet connection and try again.";
    }
    return action === "login"
        ? "We couldn’t sign you in. Please check your details and try again."
        : "We couldn’t create your account. Please check your details and try again.";
}

// const  client = new Client()

export class AuthService {
    client = new Client();
    account ;

    constructor(){
        this.client
            .setEndpoint(conf.appwriteUrl)
            .setProject(conf.appwriteProjectId)
        this.account = new Account(this.client)



    }

    async createAccount({email , password , name}){
        const userAccount = await this.account.create({
            userId: ID.unique(),
            email,
            password,
            name,
        })
        if (userAccount){
            return this.login({email , password})
        }
        return userAccount;
    }

    async login({email, password}){
        return await this.account.createEmailPasswordSession({ email, password })
    }

    async getCurrentUser(){
        //  here we check  current user that which we know so that function is already is create d. 4
        try{
            return await this.account.get() 
        }catch (error){
            if (error.code === 401 || error.code === 404) {
                return null;
            }
            throw error;
        }
    }

    async updateName(name){
        return await this.account.updateName({ name });
    }
    
    
    //  for logout is delete sessionn , 
    async logout(){
        try{
           await this.account.deleteSessions();
        }catch(error){
            
            console.log("appwrite service ;:log out  :: error" , error )
        }
    }
}

const authService = new AuthService();


export default authService ; 
