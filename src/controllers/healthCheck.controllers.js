import { get } from 'mongoose';
import {ApiResponse} from '../utils/apiResponse.js';
import asyncHandler from '../utils/async-handler.js';

//   const healthCheck =async (req, res,next) => {
//     try{
//        const user=await getUserFromDB();
//        res.status(200).json(new ApiResponse(200,{message:"server is running",user }));
//     }
//     catch(error){
//         next(error);

//     }
// };
const healthCheck=asyncHandler(async (req, res,next) => {
         
         res.status(200).json(new ApiResponse(200,{message:"server is still running" }));
});
export default healthCheck;
