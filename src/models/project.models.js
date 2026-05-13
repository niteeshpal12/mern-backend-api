import mongoose ,{schema} from 'mongoose';
const projectSchema=new mongoose.Schema({
  name:{
    type:String,
    required:true,
    trim:true
  },
  description:{
    type:String,
    required:true
  },
  createdBy:{
    type:Schema.Types.objectId,
    ref:"User",
    required:true
  }

},{timestamps:true});

export const project = mongoose.model("project",projectSchema);