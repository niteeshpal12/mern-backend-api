import dotenv from 'dotenv';
import app from './app.js';
import connectDb from './db/index.js';
dotenv.config(
    {
        path:"./.env",
    }
);
const port=process.env.PORT||3000;
 

 connectDb()
 .then(()=>{
    app.listen(port,()=>{
        console.log(`example app listening on port https://localhost:${port}`);

    })
 })
 .catch((err)=>{
    console.error("Error in Db connection",err);
    process.exit(1);
 })
