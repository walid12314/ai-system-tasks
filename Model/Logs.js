import mongoose from "mongoose";

const LogSchema = new mongoose.Schema({
  ID: { type: Number, unique: true },     // MySQL log id mirror
  logType: {
    code: { type: Number, enum: [1], required: true }, // 1 = login
    label: { type: String, enum: ["login"], required: true }
  },
  table: {
    code: { type: Number, enum: [1], default: 1 },
    label: { type: String, enum: ["users"], default: "users" }
  },
  loginId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  datetime: { type: Date, default: Date.now },
  ip: String,
  deviceDetails: String
}, { timestamps: true });

export default mongoose.model("Log", LogSchema);
