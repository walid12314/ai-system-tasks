import mongoose from "mongoose";

const UserSchema = new mongoose.Schema({
  ID: { type: Number, unique: true },          // MySQL primary key mirror
  FirstName: String,
  LastName: String,
  UserName: { type: String },
  Password: { type: String, required: true },
  Email: { type: String, required: true, unique: true },
  Mobile: String,
  LastLogin: { type: Date, default: Date.now },
  FirebaseToken: String,
  FirebaseTokenRefresh: { type: Date, default: Date.now }
}, { timestamps: true });

export default mongoose.model("User", UserSchema);
