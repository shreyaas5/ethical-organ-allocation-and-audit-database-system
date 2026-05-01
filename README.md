# Ethical Organ Allocation and Audit Database System

A comprehensive, full-stack Database Management System built to handle the ethical matching, assignment, and auditing of organ donations. 

This project demonstrates advanced DBMS concepts including Normalization (3NF/BCNF), Stored Procedures, Functions, Triggers, Views, and ACID Transaction Management.

## Technologies Used
- **Database:** MySQL 8+
- **Backend API:** Python FastAPI, Uvicorn, mysql-connector-python
- **Frontend UI:** React, Vite, Tailwind CSS, shadcn/ui

## Project Structure
- `/organ-harmony-ui-main`: The React frontend application.
- `main.py`: The FastAPI backend server.
- `database.sql`: A complete dump of the MySQL database structure, triggers, procedures, and dummy data.
- `/scripts`: Setup and testing scripts used during development.

---

## 🛠️ Setup Instructions

### 1. Database Setup
1. Open MySQL Workbench or your terminal.
2. Create a new database:
   ```sql
   CREATE DATABASE organ_allocation;
   ```
3. Import the provided schema and dummy data:
   ```bash
   mysql -u root -p organ_allocation < database.sql
   ```
   *(Ensure you update the database credentials in `main.py` if your local MySQL uses a different username/password).*

### 2. Backend Setup
1. Install Python dependencies:
   ```bash
   pip install fastapi uvicorn mysql-connector-python pydantic
   ```
2. Run the FastAPI server:
   ```bash
   uvicorn main:app --reload
   ```
   The backend will start at `http://localhost:8000`.

### 3. Frontend Setup
1. Navigate to the UI folder:
   ```bash
   cd organ-harmony-ui-main
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
   The React app will be accessible at `http://localhost:5173`.

---

## 🚀 Key Features
*   **Zero Mock Data:** The UI is dynamically hooked to the MySQL backend.
*   **Algorithmic Matching:** The `Allocate_Organ` stored procedure uses a cursor to ethically assign organs based on blood group compatibility, urgency level, and waiting time.
*   **Tamper-Proof Auditing:** A MySQL Trigger automatically logs every successful allocation to an `Audit_Log` table without requiring backend interference.
*   **ACID Compliance:** Database transactions (`START TRANSACTION`, `COMMIT`, `ROLLBACK`) are used to ensure system reliability during the allocation process.
