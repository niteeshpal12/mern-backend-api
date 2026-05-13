import {body, param} from 'express-validator';
import { AvailableUserRoles,userRolesEnum } from "../utils/constants.js";



const userLoginValidator = () => {
  return [
    body("email")
      .trim()
      .notEmpty()
      .withMessage("Email is required")
      .isEmail()
      .withMessage("Please provide a valid email address"),

    body("password")
      .trim()
      .notEmpty()
      .withMessage("Password is required")
  ];
};

  const userRegisterValidator =()=>{
    return [
        body("email")
        .trim()
        .notEmpty()
        .withMessage("Email is required")
        .isEmail()
        .withMessage("Please provide a valid email address"),
        body("password")
        .trim()
        .notEmpty()
        .withMessage("Password is required")
        .isLength({min:6})
        .withMessage("Password must be at least 6 characters long"),
        body("username")
        .trim()
        .notEmpty()
        .withMessage("Username is required")
        .isLength({min:3})
        .withMessage("Username must be at least 3 characters long") 
        .isLowercase()
        .withMessage("Username must be in lowercase")

    ]
}

 const changePasswordValidator=()=>{
    return [
        body("oldPassword")
        .trim()
        .isEmpty()
        .withMessage("Old password is required"),
        body("newPassword")
        .trim()
        .isEmpty()
        .withMessage("New password is required")
        .isLength({min:8})
        .withMessage("New password must be at least 8 characters long")
    ];
}

const userForgotPasswordValidator=()=>{
    return [
        body("email")
        .notEmpty()
        .withMessage("Email is required")
        .isEmail()
        .withMessage("provide a valid email address")
    ];

}

const userResetForgotPasswordValidator=()=>{
    return[
        param("token")
        .notEmpty()
        .withMessage("Token is required in the URL"),
        body("newPassword")
        .notEmpty()
        .withMessage("New password is required")
        .isLength({min:8})
        .withMessage("New password must be at least 8 characters long")
    ];
}

const createProjectValidator=()=>{
    return[
        body("name").notEmpty().withMessage("Project name is required"),
        body("description").optional(),
    ];
};



const addMemberToProjectValidator = () => {
  return [
    body("email")
      .trim()
      .notEmpty().withMessage("Email is required")
      .isEmail().withMessage("Email is invalid")
      .normalizeEmail(),

    body("role")
      .trim()
      .notEmpty().withMessage("Role is required")
     .isIn([
    userRolesEnum.ADMIN,
    userRolesEnum.MEMBER
])
      .withMessage("Invalid role"),
  ];
};


export {userLoginValidator,userRegisterValidator,changePasswordValidator,userForgotPasswordValidator,userResetForgotPasswordValidator,
    createProjectValidator,addMemberToProjectValidator,

};