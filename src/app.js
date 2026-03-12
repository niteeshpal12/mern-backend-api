import express from 'express';
import cors from 'cors';

const app=express();


app.get("/",(req,res)=>{
    res.send("hello world");
})
app.get("/instagram",(req,res)=>{
    res.send("hello this is instagram route");
})
 
//basic configurations
app.use(express.json({extended:true,limit:"16kb"}));
app.use(express.urlencoded({extended:true ,limit:"16kb"}));
app.use(express.static("public"));
app.use(cookieParser());
//cors configurations
 app.use(cors({
    origin:process.env.cors_origin?.split(",")||
    "http://localhost:5173",
    methods:["GET","POST","PUT","DELETE","PATCH"],
    credentials:true,
    allowedHeaders:["Content-Type","Authorization"],
}));


//import routes
import healthCheckRoutes from './route/healthCheck.routes.js';
import authRouter from './route/auth.routes.js';
import cookieParser from 'cookie-parser';
app.use("/healthCheck",healthCheckRoutes);

app.use("/api/v1/healthCheck",healthCheckRoutes);

app.use("/api/v1/auth",authRouter);



 

export default app;