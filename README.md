# Private Equity Management System

A comprehensive private equity fund management system built with Vue 3, TypeScript, Express, and MySQL.

## Features

- Fund Management
- Investor Relations
- Investment Portfolio Management
- Capital Call & Distribution Management
- Deal Pipeline
- Performance Analytics
- Reporting System

## Tech Stack

### Frontend
- Vue 3 (Composition API)
- TypeScript
- Vite
- Pinia (State Management)
- Element Plus (UI Components)
- Apache ECharts (Data Visualization)
- TailwindCSS

### Backend
- Node.js 20+
- Express.js
- TypeScript
- TypeORM
- MySQL 8.0
- Redis 7.x
- JWT Authentication

## Prerequisites

- Node.js >= 20.0.0
- pnpm >= 8.0.0
- MySQL >= 8.0
- Redis >= 7.0

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd coke-efront-v3
```

2. Install dependencies:
```bash
pnpm install
```

3. Set up environment variables:
```bash
# Backend
cp backend/.env.example backend/.env
# Edit backend/.env with your configuration

# Frontend
cp frontend/.env.example frontend/.env
# Edit frontend/.env with your configuration
```

4. Set up the database:
```bash
# Create MySQL database
mysql -u root -p
CREATE DATABASE pe_management;
```

5. Run database migrations:
```bash
cd backend
pnpm run migration:run
```

## Development

Start both frontend and backend in development mode:
```bash
pnpm run dev
```

Or start them separately:
```bash
# Backend (http://localhost:3000)
pnpm run dev:backend

# Frontend (http://localhost:5173)
pnpm run dev:frontend
```

## Build

Build for production:
```bash
pnpm run build
```

## Docker Deployment

Build and run with Docker Compose:
```bash
docker-compose up -d
```

## Project Structure

```
.
├── backend/          # Express.js backend
├── frontend/         # Vue 3 frontend
├── doc/             # Documentation
└── docker-compose.yml
```

## Documentation

- [eFront Feature Research](./doc/eFront功能调研报告.md)
- [Technical Architecture](./doc/技术方案设计.md)
- [UI/UX Design](./doc/UI交互设计方案.md)

## License

MIT
