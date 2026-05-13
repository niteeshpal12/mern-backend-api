import mongoose, {Schema, trusted} from 'mongoose';
import { AvilableUserTaskStatus } from '../utils/constants.js';

const taskSchema= new Schema({

    title:{
        type:String,
        required:true,
        trim:true
    },
    description:{
        type:String,

    },
    status:{
        type:String,
        enum:AvilableUserTaskStatus,
        default:taskStatusEnum.TODO
    },
    project:{
        type:Schema.Types.ObjectId,
        ref:'project',
        required:true
    },
    assignedTo:{
        type:Schema.Types.ObjectId,
        ref:'User',

    },
    assignedBy:{
        type:Schema.Types.ObjectId,
        ref:'User',
    },      
    attachments:{
        type:[{
            url:String,
            mimetype:String,
            size:Number
        }],
        default:[]
    }


},{timestamps:true});

export const Task=mongoose.model('Task',taskSchema);