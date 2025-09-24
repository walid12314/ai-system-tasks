import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

export async function connectMySQL() {
  const pool = await mysql.createPool({
    host: process.env.MYSQL_HOST,
    user: process.env.MYSQL_USER,
    password: process.env.MYSQL_PASSWORD,
    database: process.env.MYSQL_DB,
    waitForConnections: true,
    connectionLimit: 10
  });
  console.log("✅ MySQL connected");
  return pool; // export the pool to run queries
}