import mongoose,{Schema} from 'mongoose';


const subTaskSchema=new Schema({

    title:{
        type:String,
        required:true,
        trim:true
    },
    task:{
        type:Schema.Types.ObjectId,
        ref:'Task',
        required:true
    },
    iscompleted:{
        type:Boolean,
        default:false
    },
    createdBy:{
        type:Schema.Types.ObjectId,
        ref:'User',
        required:true
    }

},{timestamps:true});

const Subtask=mongoose.model('subtask',subTaskSchema);