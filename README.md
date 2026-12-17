# SmartTrack – IoT-Based RFID Asset Management System

<p align="center">
  <strong>Industrial Asset Management | Embedded Systems | Internet of Things</strong>
</p>

<p align="center">
  <img alt="React" src="https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB">
  <img alt="Node.js" src="https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white">
  <img alt="MongoDB" src="https://img.shields.io/badge/MongoDB-00684A?style=flat-square&logo=mongodb&logoColor=white">
  <img alt="ESP32" src="https://img.shields.io/badge/ESP32-E7352C?style=flat-square&logo=espressif&logoColor=white">
  <img alt="Socket.IO" src="https://img.shields.io/badge/Socket.IO-010101?style=flat-square&logo=socket.io&logoColor=white">
  <img alt="PlatformIO" src="https://img.shields.io/badge/PlatformIO-F5822A?style=flat-square&logo=platformio&logoColor=white">
  <img alt="Status" src="https://img.shields.io/badge/Status-In%20Development-0F766E?style=flat-square">
</p>

**Project status:** Full-stack application and ESP32 integration implemented; manual transactions tested and RFID reader reliability validation ongoing.

## Overview

SmartTrack is an IoT-based asset management system designed to automate equipment identification, borrowing, returning and monitoring using RFID technology. It targets industrial, educational and organizational environments, with a centralized web dashboard and an ESP32-based RFID scanning station.

The system supports both physical RFID and manual transactions, with real-time updates to the web interface through authenticated Socket.IO connections.

## Features

- JWT-based administrator authentication and password hashing.
- Employee and asset registration, editing and deactivation or retirement.
- RFID tag assignment and validation.
- Physical RFID and manual equipment borrowing and returning.
- Asset availability, overdue asset and transaction monitoring.
- Real-time dashboard updates and transaction history.
- Two-stage employee and asset identification with a 15-second scan timeout.
- Five-second automatic transaction display reset for physical and manual workflows.
- Multiple RFID station registration, API key authentication and device selection.
- Device heartbeat, online/offline monitoring and scan counters.
- Duplicate transaction prevention within a five-second window.
- ESP32 Wi-Fi reconnection and authenticated HTTP communication.

## User Interface & Experience

The web application adopts an industrial control-centre aesthetic, prioritizing operational visibility, clear navigation and efficient equipment management.

| Interface | Purpose |
|---|---|
| Operations overview | Six KPI cards, asset distribution chart, system summary and recent transactions |
| Asset management | Search, register, edit and retire equipment with RFID identifiers |
| Employee management | Search, register, edit and deactivate employee records |
| RFID scan station | Monitor physical scans, select RFID readers and process manual transactions |
| Transaction history | Review borrowing and returning records, source and timestamps |
| IoT device management | Register stations, generate API keys and inspect connectivity status |
| Administrator sign-in | Dedicated login screen and protected application workspace |

### Design principles

- Industrial Cyber Blue dark interface with clear status indicators.
- Consistent typography, Lucide icons, card layouts and status indicators.
- Responsive navigation and layouts for desktop and smaller screens.
- Searchable management tables, labelled forms, inline validation feedback and empty states.
- Real-time event-driven updates and periodic device status checks.

### Interface previews

#### Overview Dashboard

![SmartTrack Overview Dashboard](docs/screenshots/SmartTrackHome.png)

#### RFID Operations Centre

![SmartTrack RFID Operations Centre](docs/screenshots/SmartTrack_RFIDStation.png)

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React.js, Vite, CSS, Lucide React |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JWT, bcryptjs |
| API communication | REST APIs, Axios |
| Data visualization | Recharts |
| Real-time infrastructure | Socket.IO (authenticated real-time events) |
| Microcontroller | ESP32 |
| RFID reader | RC522, 13.56 MHz |
| Embedded programming | C++, Arduino framework, PlatformIO |
| Hardware communication | SPI |
| Network communication | Wi-Fi |
| Electronic schematic design | EasyEDA |

## System Architecture

```mermaid
flowchart LR
    A[Employee and asset RFID tags] --> B[MFRC522 reader]
    B -->|SPI| C[ESP32]
    C -->|Wi-Fi / HTTP REST API| D[Express backend]
    E[React web dashboard] <-->|REST API| D
    D -->|Socket.IO events| E
    D <--> F[(MongoDB Atlas)]
    G[Manual transaction interface] --> D
```

The ESP32 sends authenticated scan and heartbeat requests to the backend. The backend validates identities, processes borrowing and returning transactions, updates MongoDB and publishes real-time events to the dashboard.

## Hardware Components

| Component | Quantity |
|---|---:|
| ESP32 development board | 1 |
| RC522 RFID reader | 1 |
| Compatible 13.56 MHz RFID tags | 2 |
| Jumper wires | As required |
| USB data cable | 1 |

### RFID wiring

| MFRC522 pin | ESP32 pin |
|---|---|
| SDA / SS | GPIO 5 |
| SCK | GPIO 18 |
| MOSI | GPIO 23 |
| MISO | GPIO 19 |
| RST | GPIO 22 |
| GND | GND |
| 3.3V | 3.3V |
| IRQ | Not connected |

Use a suitable 3.3V supply for the MFRC522. The EasyEDA schematic is maintained in `hardware/`.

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
├── firmware/
│   └── SmartTrack_Firmware/
│       ├── include/
│       ├── src/main.cpp
│       └── platformio.ini
├── hardware/       # EasyEDA schematic
├── docs/
│   └── screenshots/
│       ├── overview.png
│       └── rfid-station.png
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

### 4. Configure the ESP32 firmware

Open `firmware/SmartTrack_Firmware` in PlatformIO. Register a device in the web application and create `include/secrets.h` locally:

```cpp
#pragma once
#define WIFI_SSID "your_wifi_name"
#define WIFI_PASSWORD "your_wifi_password"
#define SERVER_URL "http://YOUR_COMPUTER_LAN_IP:5000/api/devices"
#define DEVICE_ID "your_registered_device_id"
#define DEVICE_API_KEY "your_generated_device_api_key"
```

Connect the ESP32 and backend computer to the same accessible local network. Build and upload using PlatformIO and open the serial monitor at 115200 baud. MongoDB Atlas requires internet connectivity. Never commit the secrets file.

## Transaction Workflow

### Physical RFID transaction

1. The ESP32 connects to Wi-Fi and sends a heartbeat.
2. Scan a registered employee card.
3. Scan a registered asset tag within 15 seconds.
4. The backend validates the pair and processes the transaction.
5. The dashboard displays the result through Socket.IO.
6. The live display is designed to reset after five seconds, without deleting transaction records.

### Manual transaction

1. Register an employee and an asset with distinct RFID UIDs.
2. Select or enter their UIDs in the manual transaction form.
3. Submit once and verify the result and asset status.
4. The display and remaining inputs reset after five seconds.
5. To return the asset, submit the same pair again after the duplicate protection window.

| Asset condition | Action |
|---|---|
| Available | Borrow |
| Borrowed by the same employee | Return |
| Borrowed by another employee or unavailable | Reject |
| Invalid RFID or inactive employee | Reject |

The default borrowing period is 24 hours. Manual transactions do not require physical hardware.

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
| POST | `/api/transactions/scan` | Process manual transaction |
| GET / POST | `/api/devices` | List or register IoT devices |
| GET | `/api/devices/scan-status` | Read live scan status |
| POST | `/api/devices/scan-status` | Publish device scan stage |
| POST | `/api/devices/heartbeat` | Device heartbeat |
| POST | `/api/devices/scan` | Physical device transaction endpoint |
| GET | `/api/dashboard` | Dashboard analytics |

Management endpoints require an administrator JWT. Device heartbeat, scan and scan-status POST endpoints require `x-device-id` and `x-api-key` headers.

## Development Roadmap

- [x] Backend and MongoDB database development
- [x] Administrator authentication and protected REST APIs
- [x] Employee and asset management
- [x] Web dashboard development
- [x] RFID simulation and borrowing/returning workflow
- [x] IoT device registration and authentication endpoints
- [x] Duplicate transaction prevention and device scan counter improvements
- [x] Authenticated Socket.IO frontend integration
- [x] Electronic circuit schematic design using EasyEDA
- [x] ESP32 and RC522 hardware integration
- [x] Embedded firmware and Wi-Fi communication
- [x] Manual transaction automatic reset tested
- [x] Physical transaction automatic display reset implemented
- [ ] Resolve intermittent RFID card detection and validate reader reliability
- [ ] Verify physical automatic reset and complete end-to-end physical prototype testing
- [ ] Final prototype demonstration and documentation

## Current Project Status

Physical borrowing and returning were demonstrated during development, and the manual transaction reset has been tested successfully. The RC522 currently has an unresolved card detection issue. Reliable physical scanning and end-to-end verification of the physical display reset remain pending.

## Security and Limitations

- Keep `.env` files, database credentials, JWT secrets and device API keys out of version control.
- Device API keys are stored as hashes in the database.
- RC522-based scanning is intended for short-range, tap-based identification, not continuous location tracking.
- RFID UIDs alone are not secure authentication credentials for high-value assets.
- Scan status sessions are held in backend memory and reset when the server restarts.
- HTTP device communication is intended for a trusted local network; HTTPS is recommended before external deployment.
- The current implementation is a development prototype; additional security hardening and hardware testing are required before production use.

## Future Enhancements

- Overdue return notifications and exportable reports.
- Role-based access control.
- OLED and buzzer feedback at RFID stations.
- Offline transaction buffering and synchronization.
- Improved hardware enclosure and reader reliability.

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
