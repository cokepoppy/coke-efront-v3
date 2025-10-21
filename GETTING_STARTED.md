# Getting Started Guide

## Prerequisites

Make sure you have the following installed:

- Node.js >= 20.0.0
- pnpm >= 8.0.0
- MySQL >= 8.0
- Redis >= 7.0

Or use Docker:
- Docker >= 20.10
- Docker Compose >= 2.0

## Quick Start (Docker - Recommended)

1. Clone the repository and navigate to the project directory:
```bash
cd coke-efront-v3
```

2. Start all services with Docker Compose:
```bash
docker-compose up -d
```

3. Wait for services to be ready (about 30-60 seconds), then access:
- Frontend: http://localhost
- Backend API: http://localhost:3000/api
- Health Check: http://localhost:3000/health

4. Initialize the database with seed data:
```bash
docker-compose exec backend npm run seed
```

## Local Development Setup

### 1. Install Dependencies

```bash
# Install root dependencies
pnpm install

# Or install individually
cd backend && pnpm install
cd ../frontend && pnpm install
```

### 2. Configure Environment Variables

**Backend (.env)**
```bash
cd backend
cp .env.example .env
# Edit .env with your database credentials
```

**Frontend (.env)**
```bash
cd frontend
cp .env.example .env
# Usually no changes needed for local development
```

### 3. Set Up Database

```bash
# Create MySQL database
mysql -u root -p
CREATE DATABASE pe_management;
exit;
```

### 4. Seed Database

```bash
cd backend
pnpm run seed
```

This will create:
- Roles (Administrator, Fund Manager, Analyst, etc.)
- Demo user accounts

### 5. Start Development Servers

**Option A: Start both (from root directory)**
```bash
pnpm run dev
```

**Option B: Start separately**

Terminal 1 - Backend:
```bash
cd backend
pnpm run dev
```

Terminal 2 - Frontend:
```bash
cd frontend
pnpm run dev
```

### 6. Access the Application

- Frontend: http://localhost:5173
- Backend API: http://localhost:3000/api
- Health Check: http://localhost:3000/health

## Demo Accounts

After seeding the database, you can login with:

### Administrator
- **Email**: admin@pe-management.com
- **Password**: admin123456
- **Permissions**: Full system access

### Fund Manager
- **Email**: fundmanager@pe-management.com
- **Password**: demo123456
- **Permissions**: Manage funds and investments

### Analyst
- **Email**: analyst@pe-management.com
- **Password**: demo123456
- **Permissions**: View and analyze data

## Project Structure

```
coke-efront-v3/
├── backend/              # Express.js backend
│   ├── src/
│   │   ├── config/       # Configuration files
│   │   ├── entities/     # TypeORM entities
│   │   ├── services/     # Business logic
│   │   ├── controllers/  # Route controllers
│   │   ├── middlewares/  # Express middlewares
│   │   ├── routes/       # API routes
│   │   ├── utils/        # Utility functions
│   │   ├── types/        # TypeScript types
│   │   └── scripts/      # Database seeds & migrations
│   └── package.json
│
├── frontend/             # Vue 3 frontend
│   ├── src/
│   │   ├── api/          # API clients
│   │   ├── assets/       # Static assets
│   │   ├── components/   # Vue components
│   │   ├── views/        # Page components
│   │   ├── stores/       # Pinia stores
│   │   ├── router/       # Vue Router
│   │   └── types/        # TypeScript types
│   └── package.json
│
├── doc/                  # Documentation
├── docker-compose.yml    # Docker configuration
└── package.json          # Root package.json
```

## Common Commands

### Backend

```bash
cd backend

# Development
pnpm run dev

# Build
pnpm run build

# Start production
pnpm run start

# Seed database
pnpm run seed

# Run tests
pnpm run test

# Lint
pnpm run lint
```

### Frontend

```bash
cd frontend

# Development
pnpm run dev

# Build
pnpm run build

# Preview production build
pnpm run preview

# Lint
pnpm run lint
```

## API Documentation

Once the backend is running, you can access:

- Health Check: GET http://localhost:3000/health
- API Info: GET http://localhost:3000/api

### Available Endpoints

**Authentication**
- POST `/api/auth/register` - Register new user
- POST `/api/auth/login` - Login
- POST `/api/auth/refresh` - Refresh access token
- GET `/api/auth/me` - Get current user
- POST `/api/auth/logout` - Logout

More endpoints will be added as development progresses.

## Troubleshooting

### Port Already in Use

If you get port conflicts:
- Backend (3000): Change `PORT` in `backend/.env`
- Frontend (5173): Change `server.port` in `frontend/vite.config.ts`
- MySQL (3306): Change port mapping in `docker-compose.yml`

### Database Connection Failed

1. Check if MySQL is running:
```bash
# Docker
docker-compose ps

# Local
mysql -u root -p -e "SELECT 1"
```

2. Verify credentials in `backend/.env`

### Redis Connection Failed

If Redis is not critical for your development, the backend will continue without it. To fix:

```bash
# Docker
docker-compose restart redis

# Local
redis-cli ping
```

## Next Steps

1. **Read the Documentation**
   - [eFront Feature Research](./doc/eFront功能调研报告.md)
   - [Technical Architecture](./doc/技术方案设计.md)
   - [UI/UX Design](./doc/UI交互设计方案.md)

2. **Explore the Code**
   - Backend: Start with `backend/src/server.ts`
   - Frontend: Start with `frontend/src/main.ts`

3. **Start Development**
   - Implement fund management features
   - Add investor management
   - Build investment portfolio tracking
   - Create reporting system

## Support

For issues and questions:
- Check existing documentation in `/doc`
- Review code comments
- Check console logs for errors

Happy coding! 🚀
