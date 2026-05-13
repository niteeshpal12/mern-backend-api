import asyncHandler from '../utils/async-handler.js';
import {project, Project} from '../models/project.models.js';
import { userRolesEnum } from '../utils/constants.js';
import{projectMember} from '../models/projectmember.models.js';
 
import {ApiResponse} from '../utils/apiresponse.js'
import mongoose from 'mongoose';
import { pipeline } from 'nodemailer/lib/xoauth2/index.js';

const getProjects=asyncHandler(async(req,res)=>{

    const projects = await projectMember.aggregate([

  {
    $match: {
      user: new mongoose.Types.ObjectId(req.user._id)
    }
  },

  {
    $lookup: {
      from: "projects",
      localField: "project",
      foreignField: "_id",
      as: "project"
    }
  },

  {
    $addFields: {
      members:{
        $size:"$projectmembers"
      }
    }
  },

  {
    $lookup: {
      from: "projectmembers",   
      localField: "project._id", 
      foreignField: "project",  
      as: "members"
    }
  },
  {
    unwind: "$project"
  },
  {
    $project:{
        project:{
            _id:1,
            name:1,
            description:1,
            members:1,
            createdAt:1,
            createdBy:1,

        },
        
            role:1,
            _id:0

        
    }
  }

]);

return res.status(200)
.json(new ApiResponse(200,"projects fetched successfully",projects));
   
     
})



const addMemberToProject=asyncHandler(async(req,res)=>{

  const {projectId}=req.params;
  const {email,role}=req.body;
  const user=await User.findOne({email});
  if(!user){
    throw new apiError(404,"user not found");
  }
  await projectMember.findByIdAndUpdate({
    user:new mongoose.Types.ObjectId(user._id),
    project:new mongoose.Types.ObjectId(projectId)
  },
{
  user:user._id,

  project:projectId,
  role:role
},
{
  new:true,
  upsert:true
})

return res.status(200)
.json(new ApiResponse(200,"member added to project successfully"),{});

})

const getProjectById=asyncHandler(async(req,res)=>{

const {projectId}=req.params;
const project = await project.findById(projectId);
if(!project){
  throw new ApiError(404,"project not found");
}
return res.status(200)
.json(new ApiResponse(200,"project fetched successfully",project));


})
const getProjectMembers = asyncHandler(async (req, res) => {
  const { projectId } = req.params;

  // ✅ Validate ObjectId
  if (!mongoose.Types.ObjectId.isValid(projectId)) {
    throw new ApiError(400, "Invalid projectId");
  }

  const projectMembers = await ProjectMember.aggregate([
    {
      $match: {
        project: new mongoose.Types.ObjectId(projectId)
      }
    },
    {
      $lookup: {
        from: "users",
        let: { userId: "$user" },
        pipeline: [
          {
            $match: {
              $expr: {
                $eq: ["$_id", "$$userId"]
              }
            }
          },
          {
            $project: {
              _id: 1,
              username: 1,
              fullName: 1,
              avatar: 1
            }
          }
        ],
        as: "user"
      }
    },
    {
      $unwind: "$user"
    },
    {
      $project: {
        _id: 1,
        role: 1,
        user: 1
      }
    }
  ]);

  return res.status(200).json(
    new ApiResponse(200, "Project members fetched", projectMembers)
  );
});
   
const updateMemberRole=asyncHandler(async(req,res)=>{
  const{projectId,userId}=req.params;
  const {role}=req.body;
  const project=mongoose.Types.objectId(projectId);
  const user=mongoose.Types.objectId(userId);
  if(!project||!user){
    throw new ApiError(400,"invalid projectId or userId");
  }
  const requester=await projectMember.findOne({
    user:req.user._id,
    project:projectId
  }).lean();
  if(!requester||requester.role!=="admin"){
    throw new ApiError(403,"only admin can update member role");
  }
  const updateMember=await projectMember.findOneAndUpdate({
    user:userId,
    project:projectId
  },{
    $set:{role:role}
  },{
    new:true
  }
).lean();
if(!updateMember){
  throw new ApiError(404,"member not found in project");
}
return res.status(200)
.json(new ApiResponse(200,"member role updated successfully",updateMember)); 

})
const deleteMember=asyncHandler(async(req,res)=>{
  const{projectId,userId}=req.params;
  const project=mongoose.Types.objectId(projectId);
  const user=mongoose.Types.objectId(userId);
  if(!project||!user){
    throw new ApiError(400,"invalid projectId or userId");
  }
  const isAdmin=await projectMember.findOne({
    user:req.user._id,
    project:projectId,
    role:"admin"
  });
  if(!isAdmin){
    throw new ApiError(403,"only admin can remove member from project");
  }
  if(req.user._id.toString()===userId){
    throw new ApiError(400,"admin cannot remove themselves from project");
  }

  const targetMember=await projectMember.findOneAndDelete({
    user:userId,
    project:projectId
  }).lean();
  if(!targetMember){
    throw new ApiError(404,"member not found in project");
  }
  if(targetMember.role==="admin"){
     const adminCount=await projectMember.countDocuments({
      project:projectId,
      role:"admin"
     });
     if(adminCount<=1){
      throw new ApiError(400,"project must have at least one admin");
     }
  }


  const deleted=await projectMember.findOneAndDelete({
    user:userId,
    project:projectId
  }).lean();
  if(!deleted){
    throw new ApiError(404,"member not found in project");
  }
  res.status(200)
  .json(new ApiResponse(200,"member removed from project successfully",deleted));



});


const createProject=asyncHandler(async(req,res)=>{
    const {name,description}=req.body;
    const project=await Project.create({
        name,
        description,
        createdBy:new mongoose.Types.ObjectId(req.user._id)
    })
    await projectMember.create({
        user:new mongoose.Types.ObjectId(req.user._id),
        project:new mongoose.Types.ObjectId(project._id),
        role:userRoles.ADMIN
    })
    res.status(201)
    .json(new ApiResponse(201,"project created successfully",project))

})

const updateProject=asyncHandler(async(req,res)=>{
    const {name,description}=req.body;
    const {projectId}=req.params;
    await project.findByIdAndUpdate(projectId,{
        name,description
    },
{new:true})

if(!project){
    throw new ApiError(404,"project not found");
}
return res.status(200,)
.json(new ApiResponse(200,"project updated successfully",project));
})


const deleteProject=asyncHandler(async(req,res)=>{
    const {projectId}=req.params;
    const project = await project.findByIdAndDelete(projectId);
    if(!project){
        throw new ApiError(404,"project not found");
    }
    return res.status(200)
    .json(new ApiResponse(200,"project deleted successfully",project));

})


export{
    getProjectById,getProjects
,addMemberToProject,getProjectMembers,updateMemberRole,

deleteMember,createProject,updateProject,deleteProject,

};