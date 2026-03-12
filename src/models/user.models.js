import mongoose from "mongoose";

import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import crypto from "crypto";


const userSchema=new mongoose. Schema({
    avatar:{
        url:{
            type:String,
            default:"https://placehold.co/200*200",
        },
        localPath:{
            type:String,
            default:""
        }

    },
    username:{
        type:String,
        required:true,
        unique:true,
        trim:true,
        minlength:3,
        index:true,
         

    },
    email:{
        type:String,
        required:true,
        unique:true,
        trim:true,
        Lowercase:true,
    },
    password:{
        type:String,
        required:[true,"password is required"],
        unique:true,
        minLength:6,

    },
    fullname:{
        type:String,
        trim:true,
    },
    isEmailVerified:{
        type:Boolean,
        default:false,
    },
    refreshTokens:{
        type:String,
    },

    forgotPasswordToken:{
        type:String,

    },
    forgotPasswordExpiry:{
        type:Date,

    },
    emailVerificationToken:{
        type:String,
    },
    emailVerificationTokenExpiry:{
        type:Date,
    },



},{
    timestamps:true,
    
});
userSchema.pre("save", async function () {
    if (!this.isModified("password")) {
        return;
    }

    this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.isPasswordCorrect=async function(password){
    return await bcrypt.compare(password,this.password);
}



 userSchema.methods.generateAccessToken=function(){
    return jwt.sign(
        {
            id:this._id,
            email:this.email,
            username:this.username
        },
        process.env.ACCESS_TOKEN_SECRET,
        {
            expiresIn:process.env.ACCESS_TOKEN_EXPIRY
        }
    )
 }
 userSchema.methods.generateRefreshToken=function(){
    return  jwt.sign(
        {
            _id:this._id,
            

        },
        process.env.REFRESH_TOKEN_SECRET,
        {
            expiresIn:process.env.REFRESH_TOKEN_EXPIRY

        }
    )
 }

 userSchema.methods.generateTemporaryToken=function(){
    const unHashedToken=crypto.randomBytes(32).toString("hex");
    
    const hashedToken=crypto.createHash("sha256").update(unHashedToken).digest("hex");
    const tokenExpiry=Date.now()+(20*60*1000);//20 minutes
    return {unHashedToken,hashedToken,tokenExpiry};
 }
 
export const User= mongoose.model("User",userSchema);