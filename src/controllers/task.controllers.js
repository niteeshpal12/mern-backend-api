import mongoose from 'mongoose';
import {Task} from '../models/task.models.js';
import {ApiResponse} from '../utils/apiresponse.js';
import asyncHandler from '../utils/async-handler.js';
import {projectMember} from '../models/projectmember.models.js';
import { ApiError } from '../utils/api-error.js';

const createTask=asyncHandler(async(req,res)=>{
    const{title,description,status,assignedTo}=req.body;
    const {projectId}=req.params;

    const userId=req.user._id;
    if(!mongoose.Types.ObjectId.isvalid(projectId)){
        throw new ApiError(400,"Invalid project Id");
    }
     if(!title?.trim()){
        throw new ApiError(400,"Title is required");

     }
     const projectExists=await project.findById(projectId);
     if(!projectExists){
        throw new ApiError(404,"project not found");
     }
     const member=await projectMember.findOne({
        project:projectId,
        user:userId

     });
     if(!member){
        throw new ApiError(403,"You are not a member of this project");
     }
     if(assignedTo){
        const assignedMember=await projectMember.findOne({
            project:projectId,
            user:assignedTo
        });
        if(!assignedMember){
            throw new ApiError(400,"Assigned User is not a member of this project");
        }
     }

     const task=await Task.create({
        title,
        description,
        status,
        project:projectId,
        assignedTo,
        assignedBy:userId
     });
     return res.status(201).json(new ApiResponse(201,"Task created successfully",task));

});

const getTaskById=asyncHandler(async(req,res)=>{
    const {taskId}=req.params;
    if(!mongoose.Types.ObjectId.isValid(taskId)){
        throw new ApiError(400,"Invalid task Id");

    }
    const task=await Task.findById(taskId)
    .populate("assignedTo","fullname email")
    .populate("assignedBy","fullname email");
    if(!task){
        throw new ApiError(404,"Task not found");
    }
    const member=await projectMember.findOne({
        project:task.project,
        user:req.user._id

    })
    if(!member){
        throw new ApiError(403,"Access denied");
    }
    return res.status(200).json(new ApiResponse(200,"Task fetched successfully",task));

});

const updateTask=asyncHandler(async(req,res)=>{
    const {taskId}=req.params;
    const{
        title,
        description,
        status,
        assignedTo}=req.body;
        
        const task=await Task.findById(taskId);
        if(!task){
            throw new ApiError(404,"Task not found");
        }
        const member=await projectMember.findOne({
            project:task.project,
            user:req.user._id
        })
        if(!member){
            throw new ApiError(403,"Access denied");
        }
        if(assignedTo){
            const assignedMember=await projectMember.findOne({
                project:task.project,
                user:assignedTo
            })
            if(!assignedMember){
                throw new ApiError(400,"Assigned user is not a member of this project");
            }
            task.assignedTo=assignedTo;
        }
        if(title)task.title=title;
        if(description)task.description=description;
        if(status)task.status=status;
        
        await task.save();
        return res.status(200).json(new ApiResponse(200,"Task updated successfully",task));

});

const deleteTask=asyncHandler(async(req,res)=>{
    const{taskId}=req.params;
    const task=await Task.findById(taskId);
    if(!task){
        throw new ApiError(404,"Task not found");
    }
    const member=await projectMember.findOne({
        project:task.project,
        user:req.user._id
    })
    if(!member){
        throw new ApiError(403,"Access denied");
    }
    await task.remove();
    return res.status(200).json(new ApiResponse(200,"Task deleted successfully",null));
})


export{    createTask,
    getTaskById,
    updateTask,
    deleteTask
}