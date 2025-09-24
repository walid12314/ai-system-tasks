import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();
export async function connectMongo() {
await mongoose.connect(process.env.MONGO_URI).then(
    ()=> console.log('Mongo Connected')
).catch(err => console.log('Error in Connection',err))}

;