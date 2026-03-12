import { User } from "../models/user.models.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { ApiError } from "../utils/api-error.js";
import asyncHandler from "../utils/async-handler.js";
import crypto from "node:crypto";
import { createHash } from "node:crypto";
 


import {
  sendEmail,
  emailVerificationMailGenContent
} from "../utils/mail.js";
import jwt from "jsonwebtoken";
import { stringify } from "node:querystring";

/*
|--------------------------------------------------------------------------
| Generate Access & Refresh Tokens
|--------------------------------------------------------------------------
*/
const generateAccessAndRefreshToken = async (userId) => {
  try {
    const user = await User.findById(userId);

    const accessToken = user.generateAccessToken();
    const refreshToken = user.generateRefreshToken();

    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    return { accessToken, refreshToken };

  } catch (err) {
    throw new ApiError(500, "Failed to generate access and refresh token");
  }
};

/*
|--------------------------------------------------------------------------
| Register User
|--------------------------------------------------------------------------
*/
const registerUser = asyncHandler(async (req, res) => {

  const { username, email, password } = req.body;

  if (!username || !email || !password) {
    throw new ApiError(400, "All fields are required");
  }

  // Check duplicate
  const existingUser = await User.findOne({
    $or: [{ username }, { email }]
  });

  if (existingUser) {
    throw new ApiError(409, "User with same username or email already exists");
  }

  // Create user
  const user = await User.create({
    username,
    email,
    password,
    isEmailVerified: false
  });

  // Generate email verification token
  const { unHashedToken, hashedToken, tokenExpiry } =
    user.generateTemporaryToken();

    console.log("unhashedToken:", unHashedToken);
    console.log("hashedToken:", hashedToken);

  user.emailVerificationToken = hashedToken;
  user.emailVerificationTokenExpiry = tokenExpiry;
  

  await user.save({ validateBeforeSave: false });
  

  // Send email
  await sendEmail({
    email: user.email,
    subject: "Verify your email - Task Manager",
    mailGenContent: emailVerificationMailGenContent(
      user.username,
      `${process.env.FRONTEND_URL}/verify-email?token=${unHashedToken}&id=${user._id}`
    )
  });

  const createdUser = await User.findById(user._id).select(
    "-password -refreshToken -emailVerificationToken -emailVerificationTokenExpiry -passwordResetToken -passwordResetTokenExpiry"
  );

  return res.status(201).json(
    new ApiResponse(
      201,
      { user: createdUser },
      "User registered successfully. Verification email sent."
    )
  );
});

/*
|--------------------------------------------------------------------------
| Login User
|--------------------------------------------------------------------------
*/
const loginUser = asyncHandler(async (req, res) => {

  const { email, password } = req.body;

  if (!email ) {
    throw new ApiError(400, "Email  required");
  }

  const user = await User.findOne({ email });

  if (!user) {
    throw new ApiError(401, "Invalid credentials");
  }

  const isPasswordValid = await user.isPasswordCorrect(password);

  if (!isPasswordValid) {
    throw new ApiError(401, "Invalid credentials");
  }

  // if (!user.isEmailVerified) {
  //   throw new ApiError(403, "Please verify your email first");
  // }

  const { accessToken, refreshToken } =
    await generateAccessAndRefreshToken(user._id);
    
    const cookieOptions={
      httpOnly:true,
      secure:true
    }

  return res.status(200).cookie("refreshToken",refreshToken,cookieOptions).cookie("accessToken",accessToken,cookieOptions).json(
    new ApiResponse(
      200,
      { accessToken, refreshToken },
      "Login successful"
    )
  );
});

/*
|--------------------------------------------------------------------------
| Verify Email
|--------------------------------------------------------------------------
*/
 const verifyEmail = asyncHandler(async (req, res) => {

  const { verificationToken } = req.params;

  if (!verificationToken) {
    throw new ApiError(400, "Email verification token is missing");
  }

  const hashedToken = crypto
    .createHash("sha256")
    .update(verificationToken)
    .digest("hex");

     

 const user=await User.findOne({
  emailVerificationToken:hashedToken,
  emailVerificationTokenExpiry: {$gt:Date.now()}
 })
  if (!user) {
    throw new ApiError(400, "Invalid or expired verification token");
  }

  user.isEmailVerified = true;
  user.emailVerificationToken = undefined;
  user.emailVerificationTokenExpiry = undefined;

  await user.save({ validateBeforeSave: false });

  return res.status(200).json(
    new ApiResponse(200, {}, "Email verified successfully")
  );

});
/*
|--------------------------------------------------------------------------
| Logout
|--------------------------------------------------------------------------
*/
const logoutUser = asyncHandler(async (req, res) => {

  await User.findByIdAndUpdate(
    req.user._id,
    {
      $set: {
        refreshToken: ""
      }
    },
    {
      new: true
    }
  );

  const options = {
    httpOnly: true,
    secure: false
  };

  return res
    .status(200)
    .clearCookie("refreshToken", options)
    .clearCookie("accessToken", options)
    .json(new ApiResponse(200, null, "Logged out successfully"));
});

const getCurrentUser=asyncHandler(async(req,res)=>{
  return res
  .status(200)
  .json(new ApiResponse(200,
    req.user,"current user fetched successfully"
  ))
})


const resendVerificationEmail=asyncHandler(async(req,res)=>{
  const user=await User.findById(req.user._id);
  if(!user){
    throw new ApiError(404,"User not found");
  }
  if(user.isEmailVerified){
    throw new ApiError(400,"Email already verified");

  }

  const { unHashedToken, hashedToken, tokenExpiry } =
    user.generateTemporaryToken();

  user.emailVerificationToken = hashedToken;
  user.emailVerificationTokenExpiry = tokenExpiry;

  await user.save({ validateBeforeSave: false });

  // Send email
  await sendEmail({
    email: user.email,
    subject: "Verify your email - Task Manager",
    mailGenContent: emailVerificationMailGenContent(
      user.username,
      `${process.env.FRONTEND_URL}/verify-email?token=${unHashedToken}&id=${user._id}`
    )
  });

  const createdUser = await User.findById(user._id).select(
    "-password -refreshToken -emailVerificationToken -emailVerificationTokenExpiry -passwordResetToken -passwordResetTokenExpiry"
  );

 return res.status(200)
 .json(new ApiResponse(200,{},"Verification email resent successfully"));
 
});

const refreshAccessToken = asyncHandler(async (req, res) => {
  try {

    const incomingRefreshToken = req.cookies.refreshToken;

    if (!incomingRefreshToken) {
      throw new ApiError(401, "Refresh token missing");
    }

    const decoded = jwt.verify(
      incomingRefreshToken,
      process.env.JWT_REFRESH_SECRET
    );

    const user = await User.findById(decoded.id);

    if (!user) {
      throw new ApiError(404, "User not found");
    }

    if (user.refreshToken !== incomingRefreshToken) {
      throw new ApiError(401, "Refresh token expired or invalid");
    }

    const options = {
      httpOnly: true,
      secure: true
    };

    const { accessToken, refreshToken: newRefreshToken } =
      await generateAccessAndRefreshTokens(user._id);

    user.refreshToken = newRefreshToken;
    await user.save({ validateBeforeSave: false });

    return res
      .status(200)
      .cookie("accessToken", accessToken, options)
      .cookie("refreshToken", newRefreshToken, options)
      .json(
        new ApiResponse(
          200,
          { accessToken,refreshToken:newRefreshToken },
          "Access token refreshed successfully"
        )
      );

  } catch (error) {
    throw new ApiError(401, error?.message || "Invalid refresh token");
  }
});


const forgotPasswordRequest=asyncHandler(async(req,res)=>{
  const {email}=req.body;
  const user=await User.findOne({email});
  if(!user){
    throw new ApiError(404,"User not found");
  }
  // Generate password reset token
  const {unHashedToken,hashedToken,tokenExpiry}=user.generateTemporaryToken();
  user.passwordResetToken=hashedToken;
  user.forgotPasswordTokenExpiry=tokenExpiry;
  await user.save({ validateBeforeSave: false});
  //send email
  try{
        await sendEmail({
      email: user?.email,
      subject: "Password reset request",
      mailgenContent: forgotPasswordMailgenContent(
        user.username,
        `${process.env.FORGOT_PASSWORD_REDIRECT_URL}/${unHashedToken}`
      )
    });

    return res.status(200)
    .json(new ApiResponse(200,{},"password reset email sent successfully"));
  }
  catch(err){
    user.passwordResetToken=undefined;
    user.forgotPasswordTokenExpiry=undefined;
    await user.save({ validateBeforeSave: false });
    throw new ApiError(500,"Failed to send password reset email. Please try again later");
  }
  

});

const resetPassword=asyncHandler(async(req,res)=>{
  const {token}=req.params;
  const {newPassword}=req.body;


  const hashedToken=crypto.createHash("sha256")
  .update(token).digest("hex");

  const user=await User.findOne({
    passwordResetToken:hashedToken,
    forgotPasswordExpiry:{$gt:Date.now()}
  })
  if(!user){
    throw new ApiError(400,"Token expired or invalid");
  }
  user.password=newPassword;
  user.passwordResetToken=undefined;
  user.forgotPasswordTokenExpiry=undefined;
  await user.save({validateBeforeSave: false});
  return res.status(200)
  .json(new ApiResponse(200,{},"password reset successfully"));
})
const changePassword=asyncHandler(async(req,res)=>{
  const {oldPassword,newPassword}=req.body;
  const user =await User.findById(req.user._id);
  if(!user){
    throw new ApiError(404,"User not found");

  }
  const isPasswordValid=await user.isPasswordCorrect(oldPassword);
  if(!isPasswordValid){
    throw new ApiError(401,"Old password is incorrect");
  }
  user.password=newPassword;
  await user.save({ validateBeforeSave: false });
  return res.status(200)
  .json(new ApiResponse(200,{},"password changed successfully"));
})
export  {
  registerUser,
  loginUser,
  verifyEmail,
  logoutUser,
  getCurrentUser,
  resendVerificationEmail,
  forgotPasswordRequest,
  refreshAccessToken,
  resetPassword,
  changePassword,
};
  