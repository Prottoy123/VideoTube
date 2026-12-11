import dotenv from "dotenv";
import connectDB from "./db/index.js";
import { app } from "./app.js";

dotenv.config({
  path: "./.env",
});

const port = process.env.PORT || 8000;

connectDB()
.then(()=>{
    app.listen(port, ()=>{
        console.log(`server is running at port: ${port}`);
    })
})
.catch((err)=>{
    console.log("MOngo db connection failed !!!", err);
    
})

/*

import express from "express"
const app = express()
(async ()=>{
    try {
       await mongoose.connect(`${process.env.
        MONGODB_URL}/${DB_NAME}`)
        app.on("error",()=>{
            console.log("ERR:",error)
            throw error
        })

        app.listen(process.env.PORT,()+>{
            console.log(`App is listeing on port ${process.env.PORT}`)
        })
    } catch (error) {
        console.error("Error:",error)
        throw err 
    }
})()

*/
