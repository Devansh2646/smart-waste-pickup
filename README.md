# 🌿 Smart Waste Pickup System

A full-stack web application for managing smart waste pickup, built as a DBMS project. The system demonstrates real-world database concepts including **triggers**, **stored procedures**, **views**, **transactions**, **foreign key constraints**, and **role-based access control**.

> [!IMPORTANT]
> **After Unzipping:** This project does not include the `node_modules` folders to keep the file size small.
> You **must** run the following two commands before starting the project (only needed once):
> ```bash
> # 1. In the main project folder:
> npm install
>
> # 2. In the server folder:
> cd server
> npm install
> ```

---

## 📋 Project Overview

The Smart Waste Pickup System allows residents to request waste pickups, collectors to verify them, and admins to monitor the overall system. The application is built with:

- **Frontend:** React.js (Vite)
- **Backend:** Node.js + Express.js
- **Database:** MySQL

---

## 🗂️ Project Structure

```
smart_waste_pickup/
├── db_schema.sql          ← Full database schema (run this in MySQL Workbench)
├── server/
│   ├── index.js           ← Express API server
│   ├── db.js              ← MySQL connection pool
│   └── .env               ← Database credentials (edit this)
├── src/
│   ├── pages/
│   │   ├── public.jsx     ← Login & Home pages
│   │   ├── resident.jsx   ← Resident Dashboard, History, Leaderboard, Penalties
│   │   ├── collector.jsx  ← Collector Dashboard
│   │   └── admin.jsx      ← Admin Dashboard
│   ├── services/api.js    ← All API calls to the backend
│   └── context/AuthContext.jsx ← Auth state management
└── package.json
```

---

## ⚙️ Prerequisites

Make sure the following are installed on your system:

| Tool | Version | Download |
|------|---------|----------|
| Node.js | v18+ | https://nodejs.org |
| MySQL | v8.0+ | https://dev.mysql.com/downloads/ |
| MySQL Workbench | 8.0+ | https://dev.mysql.com/downloads/workbench/ |

---

## 🚀 Setup Instructions

### Step 1 — Configure the Database Credentials

1. Navigate to the `server/` folder.
2. Open the `.env` file and update the `DB_PASSWORD` with **your** MySQL root password:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password_here
DB_NAME=waste_management
PORT=5000
```

---

### Step 2 — Initialize the Database

1. Open **MySQL Workbench** and connect to your local MySQL server.
2. Click **File → Open SQL Script** and select `db_schema.sql` from the project root.
3. Click the **⚡ Execute All** button (or press `Ctrl + Shift + Enter`).
4. Check the **Action Output** panel at the bottom for any red ❌ errors.
   - Yellow ⚠️ warnings on the first run are normal (for DROP IF EXISTS statements).
   - All statements should complete with green ✅ checkmarks.

This will create the `waste_management` database with:
- All 9 tables
- 2 triggers (automatic point rewards/penalties)
- 3 stored procedures (verification transaction, leaderboard update, collector verification)
- 2 views (top residents, society stats)
- Sample data (5 residents, 5 collectors, 5 societies)

---

### Step 3 — Install Dependencies

Open **two separate terminal windows**.

**Terminal 1 — Backend:**
```bash
cd server
npm install
```

**Terminal 2 — Frontend:**
```bash
cd smart_waste_pickup
npm install
```

---

### Step 4 — Start the Backend Server

In **Terminal 1** (inside the `server/` folder):
```bash
node index.js
```

You should see:
```
Backend server running on port 5000
```

> Keep this terminal running in the background.

---

### Step 5 — Start the Frontend

In **Terminal 2** (inside the main `smart_waste_pickup/` folder):
```bash
npm run dev
```

You should see a URL like:
```
➜  Local:   http://localhost:5173/
```

Open that URL in your browser.

---

## 🔐 Demo Login Accounts

The system has three roles. Use the following names in the login screen:

| Username | Role | Description |
|----------|------|-------------|
| **Alice** | Resident | Can request pickups, view history, check leaderboard & penalties |
| **Tom** | Collector | Can view assigned pickups and verify/complete them |
| **Eve** | Admin | Can view system stats and all registered users |

> **How Login Works:** The system looks up the name in the MySQL `RESIDENT` or `COLLECTOR` tables. No password is required for this demo.

---

## 🧪 How to Test the Full Flow

Follow these steps to see the complete system in action:

### 1. Login as Alice (Resident)
- Go to `http://localhost:5173`
- Type `Alice` and click **Sign In**
- You will land on the **Resident Dashboard**

### 2. Create a Pickup Request
- Select a **Waste Type** (e.g., Dry, Wet, E-Waste)
- Select a **Preferred Date**
- Click **Request Pickup**
- You should see a success message

### 3. Verify in MySQL Workbench
- Open MySQL Workbench → New Query Tab
- Run:
  ```sql
  USE waste_management;
  SELECT * FROM PICKUP_REQUEST ORDER BY Request_Date DESC;
  ```
- You should see your new pickup request as the **first row** in the table

### 4. Login as Tom (Collector)
- Go back to the website and log out
- Type `Tom` and click **Sign In**
- You will land on the **Collector Dashboard**
- Alice's pickup will appear in Tom's **Assigned Pickups** list

### 5. Verify & Complete the Pickup
- Click **Mark Picked Up** next to Alice's request
- A verification form will appear
- Enter a weight, select **Proper Segregation**, and click **Complete Verification**
- This calls the `Process_Verification_Transaction` stored procedure in MySQL

### 6. Check Database Triggers Fired
- Go back to MySQL Workbench and run:
  ```sql
  USE waste_management;
  SELECT * FROM POINT_TRANSACTION ORDER BY Transaction_Date DESC;
  SELECT * FROM REWARD_ACCOUNT;
  SELECT * FROM PICKUP_REQUEST WHERE Status = 'Completed';
  ```
- You will see Alice's points were automatically updated by the **After_Verification_Insert trigger**

### 7. Login as Eve (Admin)
- Log out from Tom's account
- Type `Eve` and click **Sign In**
- The **Admin Dashboard** shows live stats pulled from the database

---

## 🗄️ Key Database Concepts Demonstrated

| Concept | Where Used |
|---------|-----------|
| **Triggers** | `After_Verification_Insert` — automatically awards/deducts points when a verification record is inserted |
| **Stored Procedures** | `Process_Verification_Transaction` — handles verification, points, and leaderboard update as a single atomic transaction |
| **Transactions + Savepoints** | Inside `Process_Verification_Transaction` — uses `START TRANSACTION`, `SAVEPOINT`, `COMMIT`, and `ROLLBACK` |
| **Views** | `Top_Residents_View` — used by the leaderboard to rank residents by points |
| **Foreign Keys** | All tables use FK constraints with `ON DELETE CASCADE` for data integrity |
| **CHECK Constraints** | `PICKUP_REQUEST.Status` only allows `'Pending'`, `'Assigned'`, `'Completed'`, `'Cancelled'` |
| **Joins** | All API queries use multi-table JOINs across RESIDENT, SOCIETY, WASTE_CATEGORY, etc. |
| **Aggregate Functions** | Admin stats use `COUNT()` and percentage calculations across tables |

---

## 🛑 Troubleshooting

| Problem | Solution |
|---------|---------|
| `Database error` on login | Make sure `node index.js` is running in the `server/` folder |
| Backend won't start | Check that the password in `server/.env` matches your MySQL root password |
| MySQL Workbench errors | Make sure you ran the full `db_schema.sql` script without any red ❌ errors |
| Port 5000 already in use | Run `netstat -ano \| findstr :5000` and kill the process using that PID |
| Frontend shows blank page | Make sure `npm run dev` is running and you are visiting the correct localhost URL |

---

## 👨‍💻 Tech Stack Summary

```
Frontend  →  React.js + Vite + CSS
Backend   →  Node.js + Express.js
Database  →  MySQL 8.0
ORM/DB    →  mysql2/promise (raw SQL queries — no ORM)
Auth      →  Username-based lookup (no passwords for demo)
```

---

*This project was developed to demonstrate full-stack integration with a relational database management system (DBMS), focusing on real-world SQL features like triggers, stored procedures, and transactional integrity.*
