import { Router } from "express";
import { refreshAccessToken,resendVerificationEmail, getCurrentUser,registerUser,forgotPasswordRequest,verifyEmail,logoutUser,loginUser,resetPassword,changePassword } from "../controllers/auth.controllers.js";
import { userLoginValidator,userRegisterValidator,changePasswordValidator,userResetForgotPasswordValidator,userForgotPasswordValidator } from "../validator/index.js";
import { validate } from "../middleware/validator.middleware.js";
 
 
 
import verifyJWT from "../middleware/auth.middleware.js";
import verify from "jsonwebtoken";

 
 


const router=Router();

// unsecured route or public route 
router.route("/verify-email/:verificationToken").get(verifyEmail)
router.route("/register").post(userRegisterValidator(),validate,registerUser);
router.route("/login").post(userLoginValidator(),validate,loginUser);
router.route("/refresh-token").post(refreshAccessToken)
router.route("/forgot-password").post(userForgotPasswordValidator(),validate,forgotPasswordRequest);
router.route("/reset-password/:token").post(userResetForgotPasswordValidator(),validate,resetPassword);
 
 









//protected route or secured route
router.route("/logout").post(verifyJWT,logoutUser);
router.route("/current-user").get(verifyJWT,getCurrentUser);
router.route("/change-password").post(verifyJWT,changePasswordValidator(),validate,changePassword);
router.route("/resend-verification-email").post(verifyJWT,resendVerificationEmail)

 



export default router;
