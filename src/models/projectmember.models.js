import mongoose, {Schema} from 'mongoose';
import {userRolesEnum, AvailableUserRoles} from '../utils/constants.js';

const projectMemberSchema=new Schema({
user:{
    type:mongoose.Schema.Types.ObjectId,
    ref:'User',
    required:true,

},
project:{
    type:mongoose.Schema.Types.ObjectId,
    ref:"project",
    required:true,

},
role:{
    type:String,
    enum:AvailableUserRoles,
    default:userRolesEnum.MEMBER

},


},{timestamps:true});


export const projectMember=mongoose.model("projectMember",projectMemberSchema);