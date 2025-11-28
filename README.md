# Full Stack User Management System

A simple full stack **User Management System** built with:

- **Frontend:** React (Vite)
- **Backend:** Node.js + Express
- **Database:** SQL (Azure SQL / SQL Server)
- **API Style:** REST (JSON)

Users can be **created, viewed, updated, and deleted** from a React UI, with all data stored in a real database.

---

## 🧱 Features

- Add new users (name, email, age)
- View all users in a table
- Edit existing user details
- Delete users with confirmation
- Frontend and backend fully connected via REST API

---

## 🛠 Tech Stack

**Frontend**
- React (Vite)
- Fetch API for HTTP calls
- Basic CSS styling

**Backend**
- Node.js
- Express.js
- mssql driver for SQL database
- CORS + JSON middleware

**Database**
- Azure SQL / SQL Server
- `users` table with: `id`, `name`, `email`, `age`

---

## 📂 Project Structure

```text
fullstack-user-management/
├── backend/      # Node + Express API
└── frontend/     # React client
