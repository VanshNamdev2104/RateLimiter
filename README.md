# Distributed Rate Limiter & Analytics Platform

A highly scalable, production-ready, customizable **Distributed Rate Limiter and Real-Time Analytics Dashboard**. This platform enables developers to authenticate client integrations via API keys, enforce configurable rate-limiting rules using multiple algorithms, and monitor API traffic in real-time through an interactive dashboard.

[![Tech Stack](https://img.shields.io/badge/Stack-TypeScript%20%7C%20Node.js%20%7C%20React-blue?style=for-the-badge)](https://typescriptlang.org)
[![Docker](https://img.shields.io/badge/Docker-Supported-blue?style=for-the-badge&logo=docker)](https://www.docker.com/)
[![License](https://img.shields.io/badge/License-ISC-green?style=for-the-badge)](LICENSE)

---

## 🚀 Key Features

* **4 Flexible Rate Limiting Algorithms**: 
  * **Token Bucket**: Refills tokens at a steady rate. Best for handling burst traffic smoothly.
  * **Leaky Bucket**: Processes requests at a constant output rate. Ideal for serialization and smoothing traffic spikes.
  * **Sliding Window Log**: Stores request timestamps to provide precise rate limiting without boundary resets.
  * **Fixed Window**: Traditional interval-based rate limiter (e.g., max 100 requests per minute).
* **API Key Management**: Self-service API Key generation, updating, status toggling (enable/disable), and permanent revocation. Keys are securely stored using cryptographic hashing (`SHA-256`).
* **Real-Time Analytics Dashboard**: Real-time traffic visualizations using WebSockets (`Socket.io`) backed by `Redis Pub/Sub` for instant messaging.
* **Interactive Charts**: Full dashboard showing total requests volume, allowed vs. blocked requests, average response times, top API keys, and hot endpoints.
* **Background Job Processing**: Built on `BullMQ` (backed by Redis) for handling cron tasks like automatic log pruning (older than 90 days).
* **Bull Board Interface**: An interactive visual queue dashboard located at `/admin/queues` to inspect and manage background tasks.
* **OpenAPI 3.0 Documentation**: Interactive Swagger UI playground under `/api-docs` to test endpoints directly.
* **Full-Stack Dockerization**: Multi-container setup with Docker and Docker Compose including pre-configured MongoDB, Redis, and Express servers.

---

## 🏗️ Architecture

The platform uses a fast, decoupled architecture to ensure that rate-limiting calculations (which block the critical path of API requests) are executed in milliseconds.

```mermaid
flowchart TD
    %% Clients
    ClientA[SPA Dashboard Client]
    ClientB[External API Client]

    %% Gateway/Server
    subgraph Express_Backend [Express API Server]
        Auth[JWT Auth Middleware]
        LimiterMiddleware[Rate Limiter Middleware]
        APIRouter[API Key & Auth Routers]
        AnalyticsServ[Analytics Service]
    end

    %% Storage & Queueing
    subgraph Storage_Layer [Storage & Cache]
        RedisCache[(Redis Cache - Rate Limit State)]
        MongoDb[(MongoDB - Users, Keys & Logs)]
    end

    subgraph Async_Workers [Background Workers]
        RedisPubSub{Redis Pub/Sub}
        BullMQ[BullMQ - Jobs Queue]
        Worker[Pruning Worker]
    end

    %% WebSockets
    SocketIO[Socket.io Server]

    %% Connections
    ClientA -->|1. Authenticate / CRUD Keys| Auth
    ClientB -->|1. API Call + x-api-key| LimiterMiddleware
    
    LimiterMiddleware -->|2. Get Rate Limit Rules| MongoDb
    LimiterMiddleware -->|3. Atomic Check & Increment| RedisCache
    LimiterMiddleware -->|4. Log Request Async| AnalyticsServ
    
    AnalyticsServ -->|5. Save Log| MongoDb
    AnalyticsServ -->|6. Publish Event| RedisPubSub
    
    RedisPubSub -->|7. Forward Event| SocketIO
    SocketIO -.->|8. Live Update Dashboard| ClientA
    
    BullMQ -->|Cron Trigger| Worker
    Worker -->|9. Delete Logs > 90d| MongoDb
```

### Request Flow Lifecycle
1. **API request** arrives containing `x-api-key` in the header.
2. The **Rate Limiter Middleware** hashes the key, fetches the user's rate limit configuration from **MongoDB** (cached or verified), and initializes the selected algorithm (Token Bucket, Sliding Window, Leaky Bucket, or Fixed Window).
3. The algorithm executes atomic commands against **Redis** to check and update the token state.
4. If rate-limited, the system yields a `429 Too Many Requests` error with an `X-RateLimit-Retry-After` header.
5. If allowed, the request proceeds, and upon completion, request metrics (response time, status, user agent) are recorded asynchronously and published via **Redis Pub/Sub** to stream live to the client dashboard via **WebSockets**.

---

## 🛠️ Technology Stack

### Backend
* **Runtime**: Node.js (v18+) with TypeScript
* **Framework**: Express.js
* **Database**: MongoDB (Mongoose ODM)
* **Caching & Limits**: Redis (using `ioredis` & standard `redis` client)
* **Background Tasks**: BullMQ
* **Real-time**: Socket.io
* **API Documentation**: Swagger UI & Swagger-jsdoc
* **Logging**: Winston logger + Morgan HTTP middleware
* **Testing**: Jest & Supertest

### Frontend
* **UI Library**: React (v19) & TypeScript
* **Build Tool**: Vite
* **Styling**: Tailwind CSS, Radix UI & Shadcn UI components
* **Animations**: Framer Motion
* **Charts**: Recharts (for usage trends, top endpoints, allowed/blocked stats)
* **State Management**: Zustand
* **Data Fetching**: React Query (TanStack Query)
* **Toasts**: Sonner

---

## ⚙️ Project Structure

```text
RateLimiter/
├── client/                 # React frontend application
│   ├── src/
│   │   ├── components/     # Reusable UI elements (cards, dialogs, etc.)
│   │   ├── constants/      # App configurations & endpoints
│   │   ├── hooks/          # React Query hook integrations
│   │   ├── pages/          # Main views (Dashboard, ApiKeys, Auth)
│   │   ├── services/       # Axios API client integrations
│   │   ├── store/          # Zustand global states
│   │   └── types/          # TypeScript interfaces
│   ├── package.json
│   └── vite.config.ts
├── server/                 # Express backend application
│   ├── src/
│   │   ├── app.ts          # Express app entry definition
│   │   ├── server.ts       # Server launcher (DBs + Socket.io init)
│   │   ├── common/         # Global Middlewares, Database configs, and Sockets
│   │   ├── jobs/           # BullMQ Queues, Workers, and Cron schedulers
│   │   ├── modules/        # Domain-driven modules (auth, api_key, limiter, analytics, metrics)
│   │   └── utils/          # Global error and response helpers
│   ├── package.json
│   └── tsconfig.json
└── README.md
```

---

## 🚀 Setup & Installation

### Option A: Using Docker Compose (Recommended)

To spin up the entire cluster (MongoDB, Redis, and Express API Server) in one command:

1. Ensure you have Docker and Docker Compose installed.
2. Navigate to the server directory:
   ```bash
   cd server
   ```
3. Run the compose file:
   ```bash
   docker-compose up --build
   ```
4. Access the services:
   * **API Backend**: `http://localhost:5000`
   * **Swagger Docs**: `http://localhost:5000/api-docs`
   * **BullMQ Dashboard**: `http://localhost:5000/admin/queues`

---

### Option B: Local Setup (Manual)

#### 1. Setup Backend
1. **Prerequisites**: Install MongoDB and Redis locally, and ensure they are running.
2. Navigate to the `server/` directory:
   ```bash
   cd server
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Create a `.env` file in the `server/` folder and populate it (modify hostnames to `localhost` if running MongoDB/Redis locally):
   ```env
   PORT=5000
   NODE_ENV=development
   MONGO_URI=mongodb://localhost:27017/tokenBucket
   REDIS_URL=redis://localhost:6379
   JWT_ACCESS_SECRET=your_super_secret_access_token_key_here
   JWT_REFRESH_SECRET=your_super_secret_refresh_token_key_here
   JWT_ACCESS_EXPIRY=15m
   JWT_REFRESH_EXPIRY=7d
   ```
5. Run the dev server:
   ```bash
   npm run dev
   ```

#### 2. Setup Frontend
1. Navigate to the `client/` directory:
   ```bash
   cd ../client
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Verify or configure your environment variables in a `client/.env` file:
   ```env
   VITE_API_URL=http://localhost:5000
   VITE_SOCKET_URL=http://localhost:5000
   ```
4. Launch the Vite dev server:
   ```bash
   npm run dev
   ```
5. Open your browser and navigate to `http://localhost:5173`.

---

## 🧪 Running Integration Tests

To run the end-to-end integration test runner which registers a user, signs in, generates an API Key, and hits the rate limiter 7 times consecutively (expecting 5 successes and 2 rate limit denials with status `429`):

1. Make sure your server is running in dev mode (`npm run dev`).
2. Run the integration test suite from the server directory:
   ```bash
   cd server
   npx ts-node src/test-api.ts
   ```
3. Review the terminal output for the test reports.

---

## 📘 API Reference

Detailed endpoints definitions can be explored interactively at `http://localhost:5000/api-docs`. Below is a quick overview of primary routes:

### Authentication (`/api/auth`)
* `POST /register`: Registers a new developer account.
* `POST /login`: Logs in a developer, sets an HTTP-only refresh token cookie, and returns an access token.
* `POST /logout`: Clears authentication tokens and invalidates the session.
* `POST /refresh`: Rotates credentials and returns a new access token.
* `GET /me`: Returns details about the logged-in developer profile.

### API Key Management (`/api/apikey`)
* `POST /`: Generates a new API Key with a specific description, rate limit cap, refill rate, and algorithm.
* `GET /`: Returns all API keys owned by the authenticated developer.
* `GET /active`: Fetches the currently active API Key.
* `PUT /:id`: Updates key properties (e.g., limits, algorithm, enabled status).
* `DELETE /:id`: Permanently revokes/deactivates an API key.

### Dashboard & Analytics (`/api/dashboard` & `/api/analytics`)
* `GET /dashboard/overview`: Fetches aggregated metrics (Total, Allowed, Blocked, Active keys count).
* `GET /dashboard/requests-over-time`: Retrieves hourly/daily rate-limit trends.
* `GET /dashboard/top-api-keys`: Retrieves top performing keys sorted by volume.
* `GET /dashboard/top-endpoints`: Identifies hot routes receiving requests.
* `GET /dashboard/recent-activity`: Retrieves the latest 10 request records.
* `GET /analytics`: Retrieves paginated history of request logs with filter parameters.
* `GET /analytics/stats`: Aggregates usage statistics over configured timeframes (e.g., `24h`, `7d`, `30d`).

### Headers Returned by Rate Limiting Middleware
On every client request authenticated with an API key, the server appends the following headers to help developers adjust their client-side backoff algorithms:
* `X-RateLimit-Limit`: Maximum tokens/requests allowed within the window.
* `X-RateLimit-Remaining`: Number of tokens remaining in the current window.
* `X-RateLimit-Retry-Rate`: Refill rate of the bucket (tokens/sec).
* `X-RateLimit-Retry-After` (Only on `429` status): Time in seconds to wait before attempting a retry.

---

## 📜 License

This project is licensed under the **ISC License**. See the `server/package.json` file for details.
