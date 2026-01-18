import express from "express";
import {createServer} from "node:http";

import { initilizeSocket } from "./controller/socketManager.js";
import mongoose from "mongoose";
import cors from "cors";

import userRoutes  from "./routes/user.routes.js"

const app = express();

const server = createServer(app);
const io = initilizeSocket(server);

app.set("port",(process.env.PORT || 8000));
app.use(cors());
app.use(express.json({limit:"40kb"}))
app.use(express.urlencoded({limit:"40kb",extended:true}))
app.use("/api/v1/users",userRoutes);


app.get("/home",(req,res)=>{
return res.json({"hello":"World"})
});

const start = async()=>{
    const connectionDB = await mongoose.connect("mongodb://localhost:27017/")
    server.listen(app.get("port"),()=>{
        console.log("Listening on port 8000");
    })
};



start();

