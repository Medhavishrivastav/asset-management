🚀 AI-Powered IT Asset & Support Management System

Web application for **Asset Management — Hardware Assets** with React frontend, Node.js API gateway, and PHP REST API connected to MySQL.

## Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18 + Vite + Recharts + Lucide icons |
| API Gateway | Node.js (Express) — proxies `/api` to PHP |
| Backend | PHP 8+ (PDO, JWT auth) |
| Database | MySQL / MariaDB |

## Features

- **Login:** Any numeric ID + plain password field; use `admin` for admin view
- **Admin UI:** Shows "Admin ID" and "Signed in as Admin" in header
- **Systems table:** Workstations & servers (full schema)
- **Data center hardware:** Switches, RTL, storage, UPS, etc.
- **Dashboard:** Stats cards + bandwidth, usage, pie, and bar charts
- **Notifications:** Dropdown bell + full notifications page
- **Sign out:** Clears session and returns to login

## Quick Start

### 1. Database

```bash
mysql -u root -p < database/schema.sql
mysql -u root -p < database/seed.sql
```

Edit `api/config.php` if your MySQL credentials differ.

### 2. PHP API (port 8080)

```bash
cd api
php -S localhost:8080 router.php
```

### 3. Node gateway (port 3001)

```bash
cd server
npm install
npm run dev
```

**Or** from the `backend` folder (same app):

```bash
cd backend
npm run dev
```

### 4. React client (port 5173)

```bash
cd client
npm install
npm run dev
```

**Or** from the `frontend` folder (same app):

```bash
cd frontend
npm run dev
```

> **Note:** The real code lives in `client/` (frontend) and `server/` (backend). The `frontend` and `backend` folders are shortcuts that forward to those paths.

Open **http://localhost:5173**

### Unified Asset Repository (React app)

Admins: **Asset Repository** in the sidebar, or **http://localhost:5173/admin/assets**  
Service engineers: **http://localhost:5173/assets**

This page mirrors the EDS demo: metric cards, type filters (System / Hardware / Software), search, add/edit/delete, row click for full profile, and live data from MySQL via the API.

### Static reference demo (optional)

The original Bootstrap-only prototype remains at **http://localhost:5173/demo/asset-management-dashboard.html** (browser-only seed data, not saved to the database).

### Login credentials

| ID | Password | Role |
|----|----------|------|
| `admin` | `root2026` | **Admin** — Admin Panel |
| `8001` | any | **Service engineer** — Operations dashboard |
| Any other ID | any | **Employee** — User portal (auto-created on first login) |

**Employee ID scoping:** Regular users (employees) only see assets assigned to their ID via `systems.current_user_id`. Example demo employee **`18495`** has workstation `WS-EMP-18495`. Admins and service engineers (`8001`) see the full inventory.

## Project structure

```
asset management/
├── api/              PHP REST API
├── client/           React app
├── server/           Node.js proxy
├── database/         schema.sql + seed.sql
├── java-project/     Java sample and asset manager
├── python/           Python sample and asset manager
└── README.md
```

## Java and Python sample scripts

### Java

The `java-project/` folder contains a Maven sample application that demonstrates asset search, filtering, and summary reporting.

Run it from the repository root:

```bash
npm run run:java
```

Or from `java-project/` directly:

```bash
cd java-project
mvn package
java -cp target/asset-management-java-0.1.0.jar com.assetmgmt.Main summary
```

### Python

The `python/` folder contains a Python sample asset manager with the same basic flow.

Run it from the repository root:

```bash
npm run run:python
```

Or from `python/` directly:

```bash
cd python
python main.py
```

## API routes (via `/api`)

- `POST /auth/login` — Login
- `POST /auth/logout` — Logout
- `GET /auth/me` — Current user
- `GET/POST /systems` — Systems CRUD
- `GET/POST /datacenter-hardware` — Data center CRUD
- `GET /dashboard/summary` — KPI stats
- `GET /dashboard/charts` — Chart data
- `GET /notifications` — Notifications list
