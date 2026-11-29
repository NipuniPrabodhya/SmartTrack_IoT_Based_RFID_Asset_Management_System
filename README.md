# SmartTrack – IoT-Based RFID Asset Management System

**Project Status: Under Development**

## Overview

SmartTrack is an IoT-based asset management system designed to automate equipment identification, borrowing, returning and monitoring using RFID technology.

The system integrates ESP32-based embedded hardware with a web-based monitoring platform, targeting asset management applications in industrial, educational and organizational environments.

## Project Objectives

- Automate asset identification using RFID technology.
- Integrate embedded hardware with a centralized software platform.
- Monitor equipment availability and usage in real time.
- Reduce manual asset management processes.
- Improve operational efficiency and asset traceability.

## Planned Features

- RFID-based user and asset identification
- Automated equipment borrowing and returning
- Real-time asset monitoring dashboard
- User and asset management
- Transaction history and reporting
- Overdue asset notifications
- RFID device connectivity monitoring

## Hardware Components

- ESP32 Development Board
- RC522 RFID Reader
- 13.56 MHz RFID Tags
- Jumper Wires
- USB Data Cable

## Technology Stack

| Component | Technology |
|---|---|
| Microcontroller | ESP32 |
| RFID Reader | RC522 |
| Circuit Design | EasyEDA |
| Embedded Programming | C++ |
| Development Environment | Arduino IDE |
| Hardware Communication | SPI |
| Network Communication | Wi-Fi |
| API Communication | REST API |
| Frontend | React.js |
| Backend | Node.js, Express.js |
| Database | MongoDB |

## System Architecture

RFID Tags → RC522 Reader → ESP32 → Wi-Fi → Backend API → Database → Web Dashboard

## Project Structure

- firmware/ — ESP32 embedded firmware
- hardware/ — EasyEDA schematic and circuit documentation
- backend/ — REST API and database integration
- frontend/ — Web-based monitoring dashboard
- docs/ — Architecture, screenshots and project documentation

## Development Roadmap

- [ ] Electronic circuit schematic design using EasyEDA
- [ ] ESP32 and RFID hardware integration
- [ ] Embedded firmware development
- [ ] Wi-Fi and REST API communication
- [ ] Backend and database development
- [ ] Web dashboard development
- [ ] System integration and testing
- [ ] Prototype demonstration and documentation

## Applications

- Industrial equipment tracking
- Manufacturing tool management
- Laboratory equipment management
- Office asset management
- Smart inventory management

## Author

Nipuni Prabodhya

## Project Status

Currently under development as an individual IoT and embedded systems project.
