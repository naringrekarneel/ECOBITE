# EcoBite 🌍🍏

EcoBite is an open-source, offline-first application designed to help individuals track their food intake, minimize waste, and monitor the carbon footprint of their consumption. Our mission is to encourage responsible, sustainable habits without guilt-tripping.

## Features
* **Pantry Management:** Track what's in your fridge and get alerts before things expire.
* **Waste Tracking:** Log food waste to understand your habits and save money.
* **Carbon Dashboard:** Visualize the environmental impact of your diet using our custom Carbon Engine.
* **Privacy First:** All data is stored locally on your device by default using RxDB.
* **Cloud Sync (Optional):** Self-host the backend to sync data across devices securely.

## Tech Stack
* **Frontend:** React, Vite, Zustand (PWA optimized)
* **Backend:** Node.js, Express, Prisma, PostgreSQL
* **Monorepo:** Turborepo

## Setup Guide (Local Development)
1. Clone the repository: `git clone https://github.com/ecobite/ecobite.git`
2. Install dependencies: `pnpm install`
3. Start the development server: `pnpm dev`
   - Frontend runs on `http://localhost:5173`
   - Backend API runs on `http://localhost:3000`

## Deployment Guide (Self-Hosting)
For users who want to host their own sync server:
1. Ensure Docker and Docker Compose are installed.
2. Run `docker-compose up -d`. This will spin up the PostgreSQL database and the Node.js API.
3. Update your frontend `.env` to point `VITE_API_URL` to your server.

## Documentation
* [Technical Architecture](./docs/technical_architecture.md)
* [API Design & Sync Protocol](./docs/api_design.md)
* [Design System](./docs/design_system.md)

## License
This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.
