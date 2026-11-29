# SmartTrack – IoT-Based RFID Asset Management System

<p align="center">
  <strong>Industrial Asset Management | Embedded Systems | Internet of Things</strong>
</p>

<p align="center">
  <img alt="React" src="https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB">
  <img alt="Node.js" src="https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white">
  <img alt="MongoDB" src="https://img.shields.io/badge/MongoDB-00684A?style=flat-square&logo=mongodb&logoColor=white">
  <img alt="ESP32 planned" src="https://img.shields.io/badge/ESP32-Planned-334155?style=flat-square">
  <img alt="Status" src="https://img.shields.io/badge/Status-In%20Development-0F766E?style=flat-square">
</p>

**Project status:** Software MVP implemented and simulation tested; physical hardware integration pending.

## Overview

SmartTrack is an IoT-based asset management system designed to automate equipment identification, borrowing, returning and monitoring using RFID technology. It targets industrial, educational and organizational environments, with a centralized web dashboard and a planned ESP32-based RFID scanning station.

The current software prototype supports simulated RFID transactions, allowing the complete borrowing and returning workflow to be tested before physical hardware integration.

## Features

- Administrator authentication using JWT and bcrypt password hashing.
- Employee and asset registration, editing and deactivation.
- RFID tag assignment and validation.
- Simulated RFID-based equipment borrowing and returning.
- Asset availability, overdue asset and transaction monitoring.
- Dashboard analytics with automatic periodic refresh.
- Transaction history and audit records.
- IoT device registration and API key authentication.
- Device heartbeat endpoint and connectivity monitoring, pending physical device testing.

## User Interface & Experience

The web application adopts an industrial control-centre aesthetic, prioritizing operational visibility, clear navigation and efficient equipment management.

| Interface | Purpose |
|---|---|
| Operations overview | Six KPI cards, asset distribution chart, system summary and recent transactions |
| Asset management | Search, register, edit and retire equipment with RFID identifiers |
| Employee management | Search, register, edit and deactivate employee records |
| RFID scan station | Select or enter registered UIDs, simulate scans and view transaction results |
| Transaction history | Review borrowing and returning records, source and timestamps |
| IoT device management | Register stations, generate API keys and inspect connectivity status |
| Administrator sign-in | Dedicated login screen and protected application workspace |

### Design principles

- Deep navy navigation, industrial teal accents and neutral light-grey surfaces.
- Consistent typography, Lucide icons, card layouts and status indicators.
- Responsive navigation and layouts for desktop and smaller screens.
- Searchable management tables, labelled forms, inline validation feedback and empty states.
- Periodic dashboard refresh every five seconds, with manual refresh support.

### Interface previews

<!-- Add actual screenshots to docs/screenshots/ and uncomment the matching entries below. Crop or redact any API keys, credentials or sensitive employee information before publishing. -->

<!--
| Operations overview | Asset management |
|---|---|
| ![Operations overview](docs/screenshots/dashboard.png) | ![Asset management](docs/screenshots/assets.png) |
| **RFID scan station** | **IoT device management** |
| ![RFID scan station](docs/screenshots/rfid-scan.png) | ![IoT device management](docs/screenshots/devices.png) |
-->

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React.js, Vite, CSS, Lucide React |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JWT, bcryptjs |
| API communication | REST APIs, Axios |
| Data visualization | Recharts |
| Real-time infrastructure | Socket.IO (backend configured) |
| Microcontroller (planned) | ESP32 |
| RFID reader (planned) | RC522, 13.56 MHz |
| Embedded programming (planned) | C++, Arduino IDE |
| Hardware communication (planned) | SPI |
| Network communication (planned) | Wi-Fi |
| Electronic schematic design (planned) | EasyEDA |

## System Architecture

```mermaid
flowchart LR
    A[RFID tags] -.-> B[RC522 reader]
    B -. SPI .-> C[ESP32]
    C -. Wi-Fi / REST API .-> D[Express backend]
    E[React web dashboard] <-->|REST API| D
    D <--> F[(MongoDB Atlas)]
    G[RFID simulation] --> D
```

Dashed connections represent the planned physical hardware integration. The web application and simulation workflow are implemented.

## Hardware Components

| Component | Quantity |
|---|---:|
| ESP32 development board | 1 |
| RC522 RFID reader | 1 |
| Compatible 13.56 MHz RFID tags | 2 |
| Jumper wires | As required |
| USB data cable | 1 |

## Project Structure

```text
SmartTrack/
├── backend/
│   └── src/
│       ├── config/
│       ├── controllers/
│       ├── middleware/
│       ├── models/
│       ├── routes/
│       ├── utils/
│       └── server.js
├── frontend/
│   └── src/
│       ├── components/
│       ├── context/
│       ├── pages/
│       └── services/
├── firmware/       # Planned ESP32 firmware
├── hardware/       # Planned EasyEDA schematic
├── docs/           # Project documentation
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

- Node.js and npm
- Git
- MongoDB Atlas account and database user with read/write access to the selected database

### 1. Clone the repository

```bash
git clone https://github.com/NipuniPrabodhya/SmartTrack_IoT_Based_RFID_Asset_Management_System.git
cd SmartTrack_IoT_Based_RFID_Asset_Management_System
```

### 2. Configure the backend

```bash
cd backend
npm install
```

Create a `.env` file using `backend/.env.example` as a template:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_random_secret
CLIENT_URL=http://localhost:5173
NODE_ENV=development
ADMIN_NAME=SmartTrack Administrator
ADMIN_EMAIL=admin@smarttrack.com
ADMIN_PASSWORD=your_strong_password
```

Use a strong administrator password of at least 12 characters. Ensure the database name in the connection string matches the Atlas user's permissions and allow your current IP address in Atlas Network Access.

Generate a JWT secret:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Create the initial administrator and start the server:

```bash
npm run seed
npm run dev
```

Backend: `http://localhost:5000`  
Health check: `http://localhost:5000/api/health`

### 3. Configure the frontend

Open a separate terminal in the project root:

```bash
cd frontend
npm install
```

Create `frontend/.env` using the example file:

```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

```bash
npm run dev
```

Open `http://localhost:5173` and log in with the administrator credentials created during setup.

## RFID Simulation Workflow

1. Register an employee with a sample RFID UID, such as `A1B2C3D4`.
2. Register an available asset with a different UID, such as `E5F6A7B8`.
3. Enter both identifiers in the RFID scan interface and submit the transaction.
4. Verify that the asset status changes to borrowed.
5. Submit the same pair again to simulate returning the asset.
6. Review the dashboard and transaction history.

The default borrowing period is 24 hours. These example UIDs are for simulation only.

## API Overview

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Service health check |
| POST | `/api/auth/login` | Administrator login |
| GET | `/api/auth/profile` | Administrator profile |
| GET / POST | `/api/employees` | List or register employees |
| GET / PUT / DELETE | `/api/employees/:id` | View, update or deactivate an employee |
| GET / POST | `/api/assets` | List or register assets |
| GET / PUT / DELETE | `/api/assets/:id` | View, update or retire an asset |
| GET | `/api/transactions` | Transaction history |
| POST | `/api/transactions/scan` | Simulate RFID transaction |
| GET / POST | `/api/devices` | List or register IoT devices |
| POST | `/api/devices/heartbeat` | Device heartbeat |
| POST | `/api/devices/scan` | Physical device transaction endpoint |
| GET | `/api/dashboard` | Dashboard analytics |

Management endpoints require an administrator JWT. Device heartbeat and scan endpoints require `x-device-id` and `x-api-key` headers.

## Development Roadmap

- [x] Backend and MongoDB database development
- [x] Administrator authentication and protected REST APIs
- [x] Employee and asset management
- [x] Web dashboard development
- [x] RFID simulation and borrowing/returning workflow
- [x] IoT device registration and authentication endpoints
- [ ] Duplicate transaction prevention and device scan counter improvements
- [ ] Authenticated Socket.IO frontend integration
- [ ] Electronic circuit schematic design using EasyEDA
- [ ] ESP32 and RC522 hardware integration
- [ ] Embedded firmware and Wi-Fi communication
- [ ] End-to-end physical prototype testing
- [ ] Final prototype demonstration and documentation

## Security and Limitations

- Keep `.env` files, database credentials, JWT secrets and device API keys out of version control.
- Device API keys are stored as hashes in the database.
- RC522-based scanning is intended for short-range, tap-based identification, not continuous location tracking.
- RFID UIDs alone are not secure authentication credentials for high-value assets.
- The current implementation is a development prototype; additional security hardening and hardware testing are required before production use.

## Applications

- Industrial equipment tracking
- Manufacturing tool management
- Laboratory equipment management
- Office asset management
- Smart inventory management

## Author

**Nipuni Prabodhya**  
Individual IoT and embedded systems project — 2026

[GitHub Profile](https://github.com/NipuniPrabodhya)
