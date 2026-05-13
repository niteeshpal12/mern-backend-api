import { User } from "../models/user.models.js";
import {projectMember} from '../models/projectmember.models.js';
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
 const validateMember = (allowedRoles = []) =>
  asyncHandler(async (req, res, next) => {
    const { projectId } = req.params;
    const userId = req.user?._id;

    // ✅ Proper validation
    if (!projectId || !userId) {
      throw new ApiError(400, "Missing projectId or user");
    }

    // ✅ Optimized query
    const member = await ProjectMember.findOne({
      project: projectId,
      user: userId,
    }).select("role");

    if (!member) {
      throw new ApiError(403, "You are not a member of this project");
    }

    // ✅ Role-based access control
    if (
      allowedRoles.length > 0 &&
      !allowedRoles.includes(member.role)
    ) {
      throw new ApiError(
        403,
        "You do not have permission to perform this action"
      );
    }

    // ✅ attach to request (important optimization)
    req.member = member;

    next();
  });


export {validateMember};
export default verifyJWT;