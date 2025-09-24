import express from "express";
import dotenv from "dotenv";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { connectMongo } from "./db/mongodb.js";
import { connectMySQL } from "./db/Mysql.js";
import User from "./Model/Users.js";
import Log from "./Model/Logs.js";

dotenv.config();
const app = express();
app.use(express.json());

await connectMongo();
const mysqlPool = await connectMySQL();

/* --------- Helpers --------- */

// Mirror or update MySQL user using Mongo document
async function syncUserToMySQL(mUser) {
  const [rows] = await mysqlPool.query("SELECT id FROM users WHERE Email = ?", [mUser.Email]);
  if (rows.length === 0) {
    const [result] = await mysqlPool.query(
      `INSERT INTO users 
       (FirstName, LastName, UserName, Password, Email, Mobile, LastLogin, FirebaseToken, FirebaseTokenRefresh) 
       VALUES (?,?,?,?,?,?,?,?,?)`,
      [mUser.FirstName, mUser.LastName, mUser.UserName, mUser.Password, mUser.Email,
       mUser.Mobile, mUser.LastLogin, mUser.FirebaseToken, mUser.FirebaseTokenRefresh]
    );
    mUser.ID = result.insertId;
    await mUser.save();
  } else {
    const id = rows[0].id;
    await mysqlPool.query(
      `UPDATE users SET FirstName=?, LastName=?, UserName=?, Password=?, Mobile=?, LastLogin=?, 
       FirebaseToken=?, FirebaseTokenRefresh=? WHERE id=?`,
      [mUser.FirstName, mUser.LastName, mUser.UserName, mUser.Password, mUser.Mobile,
       mUser.LastLogin, mUser.FirebaseToken, mUser.FirebaseTokenRefresh, id]
    );
    if (!mUser.ID) { mUser.ID = id; await mUser.save(); }
  }
}

// Mirror a log to MySQL
async function syncLogToMySQL(mLog) {
  await mysqlPool.query(
    `INSERT INTO logs (logTypeCode, logTypeLabel, tableCode, tableLabel, loginId, ip, deviceDetails)
     VALUES (?,?,?,?,?,?,?)`,
    [mLog.logType.code, mLog.logType.label, mLog.table.code, mLog.table.label,
     mLog.ID, mLog.ip, mLog.deviceDetails]
  );
}

// JWT auth middleware
function auth(req, res, next) {
  const header = req.headers["authorization"];
  if (!header) return res.status(401).json({ message: "Token missing" });
  const token = header.split(" ")[1];
  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) return res.status(401).json({ message: "Invalid token" });
    req.userId = decoded.userId;
    next();
  });
}

/* --------- Routes --------- */

// Register
app.post("/register", async (req, res) => {
  const { Email, Password, FirstName, LastName, UserName, Mobile } = req.body;
  const hash = await bcrypt.hash(Password, 10);

  const mUser = await User.create({
    Email, Password: hash, FirstName, LastName, UserName, Mobile
  });

  await syncUserToMySQL(mUser);
  res.json({ message: "User registered successfully" });
});

// Login
app.post("/login", async (req, res) => {
  const { Email, Password } = req.body;
  const mUser = await User.findOne({ Email });
  if (!mUser) return res.status(401).json({ message: "Invalid email" });

  const match = await bcrypt.compare(Password, mUser.Password);
  if (!match) return res.status(401).json({ message: "Invalid password" });

  mUser.LastLogin = new Date();
  await mUser.save();
  await syncUserToMySQL(mUser);

  const token = jwt.sign({ userId: mUser._id }, process.env.JWT_SECRET, { expiresIn: "1h" });

  // Create log in Mongo then mirror to MySQL
  const log = await Log.create({
    ID: Date.now(), 
    logType: { code: 1, label: "login" },
    table: { code: 1, label: "users" },
    loginId: mUser._id,
    ip: req.ip,
    deviceDetails: req.headers["user-agent"]
  });
  await syncLogToMySQL(log);

  res.json({ token });
});

// Protected example
app.get("/profile", auth, async (req, res) => {
  const user = await User.findById(req.userId).select("-Password");
  res.json(user);
});

app.listen(process.env.PORT || 3000, () =>
  console.log(`Server running on port ${process.env.PORT || 3000}`)
);
