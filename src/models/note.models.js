import mongoose, {Schema} from 'mongoose';


const ProjectNoteSchema= new Schema({
    content:{
        type:String,
        required:true,
    },
    project:{
        type:Schema.Types.ObjectId,
        ref:'project',
        required:true
    },
    createdBy:{
        type:Schema.Types.ObjectId,
        ref:'User',
        required:true
    }


},{timestamps:true});

export const projectNote=mongoose.model('projectNote',ProjectNoteSchema);