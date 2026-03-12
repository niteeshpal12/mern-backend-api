import { User } from "../models/user.models.js";
import { ApiError } from "../utils/api-error.js";
import asyncHandler from "../utils/async-handler.js";
import jwt from "jsonwebtoken";


const verifyJWT = asyncHandler(async (req, res, next) => {

  const token =
    req.cookies?.accessToken ||
    (req.headers?.authorization && req.headers.authorization.split(" ")[1]);

 

  if (!token) {
    throw new ApiError(401, "Unauthorized request: access token is missing");
  }

  try {
    const decodedToken = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
    
    const user = await User.findById(decodedToken.id)
      .select("-password -refreshToken -emailVerificationToken -emailVerificationTokenExpires");

      console.log("Authenticated User:", user);

    if (!user) {
      throw new ApiError(401, "Invalid access token: user not found");
    }

    req.user = user;
    next();

  } catch (error) {
    console.log("JWT Error:", error.message);
    throw new ApiError(401, "Invalid or expired access token");
  }

});

export default verifyJWT;