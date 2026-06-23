# System Architecture

## Purpose
- Provide a concise architecture reference for service boundaries, ownership, and major flows.

## System Overview
- Full stack TypeScript monorepo (`pnpm` workspaces).
- Collaborative todo list with nickname-based sessions and real-time sync.

## Primary Components
- **Client** (`client/`) — React 19 + Vite, React Router, plain CSS, `sonner` toasts, `lucide-react` icons.
- **Server** (`server/`) — Fastify REST API, Socket.io for broadcasts, `pg` for PostgreSQL.
- **Shared types** (`packages/types/`) — DTOs and Socket event contracts.
- **Database** — PostgreSQL; bootstrap via `schema.sql`, migrations in `migrations/`.

## Runtime Ports
- Client dev server: `5173` (proxies `/api` and `/socket.io` to server).
- Server: `3001`.

## Auth (MVP)
- Nickname and **room history** (`joinedRooms`) stored in browser `localStorage` under one session blob.
- No passwords or server-side user accounts.
- Trust-based; suitable for private small groups only.
- Room history is per browser; server sync deferred until WorkOS auth.

## Data Model (MVP)
- `org` — reserved for future tenancy (not exposed in UI).
- `room` — `id`, `code` (6 chars), optional `name`, `created_at`.
- `todo` — belongs to `room`; `title`, `done`, `created_by_nickname`, timestamps.

## API Routes
- `POST /api/room` — create room.
- `POST /api/room/join` — join by code; returns room + todos.
- `GET /api/room/:id/todo` — list todos.
- `POST /api/room/:id/todo` — create todo.
- `PATCH /api/room/:id/todo/:todoId` — update todo.
- `DELETE /api/room/:id/todo/:todoId` — delete todo.

## Real-time Events (Socket.io)
- Client emits `room:join` with `roomId` to subscribe.
- Server emits `todo:created`, `todo:updated`, `todo:deleted` to room channel.

## Environment
- `DATABASE_URL` — PostgreSQL connection string.
- `PORT` — server port (default `3001`).
- `CLIENT_ORIGIN` — CORS origin (default `http://localhost:5173`).

## Local Database
- Docker: `docker compose up -d db` (see `docker-compose.yml`).
- Manual: install PostgreSQL and run `schema.sql` (see `README.md`).

## Future Phase
- Full auth and multi-tenancy via WorkOS.
- MongoDB Atlas migration when org boundaries are product-facing.
