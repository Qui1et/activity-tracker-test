# User Activity Tracking System - Backend Engineer Technical Test

## Overview
High-traffic API hit tracking system with authentication, rate limiting, advanced caching, batch insert, and usage analytics.

**Tech Stack**
- NestJS (TypeScript)
- Prisma v7 + MySQL (mariadb adapter)
- Redis (caching, rate limiting, batching, pub/sub)
- JWT + API Key authentication
- BullMQ for batch processing
- Swagger/OpenAPI documentation
- Docker + docker-compose

## Features Implemented

### Core Requirements
- `POST /api/register` — Register client, generate `client_id` (UUID) and `api_key` (random 64 char hex), hash api_key with bcrypt, return api_key only once
- `POST /api/logs` — Record API hit (authenticated via `x-api-key` header)
- `GET /api/usage/daily` — Daily requests per client last 7 days (JWT protected)
- `GET /api/usage/top` — Top 3 clients by requests last 24 hours (JWT protected)

### Advanced Requirements
- **Authentication**: API Key for /logs & /register, JWT for /usage/*
- **Caching**: Redis cache 1 hour for usage endpoints, pub/sub invalidation on new logs, local node-cache fallback if Redis down
- **Rate Limiting**: 1000 requests/hour per client (rate-limiter-flexible + Redis)
- **Concurrency**: Redis INCR for atomic counter, Redis Stream + BullMQ worker for batch insert to DB
- **Fault Tolerance**: Graceful degradation if Redis down (use local cache, log warning)
- **Performance**: Prefetch /usage/top on startup + cron every 5 minutes

### Bonus Implemented
- Docker + docker-compose for local setup (app + mysql + redis)
- Swagger/OpenAPI documentation at `/api`
- Cache prefetch mechanism
- Local in-memory cache fallback
- Input validation & proper error handling

## Setup & Run Local

1. **Start MySQL & Redis**
   - XAMPP (MySQL on port 3306) or Docker:
     ```bash
     docker run -d -p 3306:3306 --name mysql-activity -e MYSQL_ROOT_PASSWORD= -e MYSQL_DATABASE=activitydb mysql:8.0
     docker run -d -p 6379:6379 --name redis-activity redis:7