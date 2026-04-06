# 🏦 Finance App Backend

![Node.js](https://img.shields.io/badge/Node.js-43853D?style=for-the-badge&logo=node.js&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-404D59?style=for-the-badge)
![JWT](https://img.shields.io/badge/JWT-black?style=for-the-badge&logo=JSON%20web%20tokens)

A robust RESTful API built with Node.js and Express for managing personal finance data. It includes secure JWT authentication, role-based access control, and endpoints for records and analytics.

---

## 🚀 Tech Stack
- **Runtime:** Node.js  
- **Framework:** Express.js  
- **Auth:** JSON Web Tokens (JWT)

---

## 🛠️ Prerequisites
- Node.js (v14 or higher)
- npm or yarn

---

## 📦 Installation & Setup

### 1. Clone the repository
```bash
git clone <your-repo-url>
cd Finance/finance-backend
```

### 2. Install dependencies
```bash
npm install
```

### 3. Environment Variables
Create a `.env` file in root:

```env
PORT=5000
JWT_SECRET=your_super_secret_key
# DATABASE_URI=your_db_connection_string
```

### 4. Run the server
```bash
npm run dev
```

Server runs on: **http://localhost:5000**

---

## 🔒 Authentication

**Header format**
```
Authorization: Bearer <jwt_token>
```

**Error format**
```json
{
  "success": false,
  "error": "Message"
}
```

---

## 🔑 Auth Routes (`/api/auth`)

| Method | Endpoint   | Access   | Description                          |
|--------|-----------|----------|--------------------------------------|
| POST   | /register | Public   | Register `{ name, email, password }` |
| POST   | /login    | Public   | Login `{ email, password }`          |
| GET    | /me       | Protected| Get current user                     |

---

## 👥 User Management (`/api/users`)
**Access: Admin only**

| Method | Endpoint | Description        |
|--------|---------|--------------------|
| GET    | /       | List users         |
| POST   | /       | Create user        |
| GET    | /:id    | Get user by ID     |
| PUT    | /:id    | Update user        |
| DELETE | /:id    | Delete user        |

---

## 📊 Records (`/api/records`)
**Access: Protected (Admin for write operations)**

| Method | Endpoint | Access    | Description        |
|--------|---------|----------|--------------------|
| GET    | /       | Protected| List records       |
| GET    | /:id    | Protected| Get record         |
| POST   | /       | Admin    | Create record      |
| PUT    | /:id    | Admin    | Update record      |
| DELETE | /:id    | Admin    | Delete record      |

**Query Params**
- `type`
- `category`
- `startDate`
- `endDate`
- `limit`

---

## 📈 Dashboard (`/api/dashboard`)
**Access: Protected**

| Method | Endpoint     | Access         | Description              |
|--------|-------------|----------------|--------------------------|
| GET    | /summary    | Protected      | Financial summary        |
| GET    | /categories | Protected      | Category breakdown       |
| GET    | /recent     | Protected      | Recent transactions      |
| GET    | /trends     | Protected      | Historical trends        |
| GET    | /insights   | Admin/Analyst  | Advanced insights        |

---

## 🛠 Utility Endpoints

| Method | Endpoint |
|--------|---------|
| GET    | /health |
| GET    | /       |

---

## 📌 Notes
- All protected routes require JWT token.
- Admin role required for write operations.
- Ensure `.env` is properly configured.

---

## 📄 License
This project is currently not licensed.

---

*Built with Node.js & Express 🚀*