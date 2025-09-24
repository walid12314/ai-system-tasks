# 🚀 Node.js MongoDB + MySQL Auth API

A full-stack **user authentication API** using **MongoDB** for real-time I/O and **MySQL** for long-term storage.  
Includes JWT-based login, token authentication, and automatic logging of user activities.

---

## 📦 Features

- ✅ **User registration & login** with hashed passwords (bcrypt)
- 🔐 **JWT token-based authentication** for protected routes
- 📄 **Activity logging**: every login is saved in both MongoDB and MySQL
- 🌉 **MongoDB ↔ MySQL bridge**: fast I/O in Mongo, persistent storage in MySQL
- 📝 **Sync helper functions** for keeping databases consistent

---

## 🗂 Database Schema

### Users (MongoDB & MySQL)
| Field                  | Type       | Notes                  |
|------------------------|------------|-----------------------|
| ID                     | Number     | MySQL auto-increment  |
| FirstName              | String     | Optional              |
| LastName               | String     | Optional              |
| UserName               | String     | Optional              |
| Password               | String     | Required              |
| Email                  | String     | Required, Unique      |
| Mobile                 | String     | Optional              |
| LastLogin              | Date       | Default: now          |
| FirebaseToken          | String     | Optional              |
| FirebaseTokenRefresh   | Date       | Default: now          |

### Logs (MongoDB & MySQL)
| Field        | Type       | Notes                           |
|------------- |----------- |--------------------------------|
| ID           | Number     | Unique log identifier           |
| logType      | Object     | { code, label }                 |
| table        | Object     | { code, label }                 |
| loginId      | String     | References MongoDB user `_id`   |
| datetime     | Date       | Default: now                    |
| ip           | String     | User IP address                 |
| deviceDetails| String     | User agent / device info        |

---

## ⚙️ Installation

1. Clone the repo:
```bash
git clone https://github.com/yourusername/project-name.git
cd project-name

# 2. Install Dependencies
npm install

# 3. Setup .env file:

PORT=3000
MONGO_URI=mongodb://localhost:27017/yourDB
MYSQL_HOST=localhost
MYSQL_USER=root
MYSQL_PASS=yourpassword
MYSQL_DB=yourDB
JWT_SECRET=yourSecretKey

# 4 . Start the server:

node server.js

📝 API Endpoints
Endpoint	Method	Auth	Description
/register	POST	❌	Register new user
/login	POST	❌	Login and get JWT token
/profile	GET	✅	Get current user info (JWT auth)

Sample POST /register Body:

{
  "Email": "alice@example.com",
  "Password": "StrongPass123",
  "FirstName": "Alice",
  "LastName": "Doe",
  "UserName": "alice1",
  "Mobile": "1234567890"
}


Sample POST /login Body:

{
  "Email": "alice@example.com",
  "Password": "StrongPass123"
}


Add Authorization: Bearer <token> header for protected routes.

🛠 Tech Stack

Node.js & Express.js ⚡

MongoDB (Mongoose) 🗄

MySQL (mysql2/promise) 🐬

JWT Authentication 🔐

bcrypt password hashing 🔑

🧩 Notes

MongoDB is used for fast reads/writes.

MySQL is used for long-term storage and reporting.

Logs are mirrored in both databases.

📄 License

MIT License © 2025 Walid Shehzad Ali
