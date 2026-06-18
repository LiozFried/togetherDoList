# Together Do List

Collaborative todo list for couples and coworkers. Share a room code, pick a nickname, and manage one list together in real time.

## Prerequisites

- [Node.js](https://nodejs.org/) 20+ (you have v22)
- [pnpm](https://pnpm.io/) — install with `npm install -g pnpm`
- **PostgreSQL** — see [PostgreSQL setup](#postgresql-setup-for-beginners) below

## Quick start

### 1. Install dependencies

```bash
pnpm install
```

### 2. Start PostgreSQL

Pick **Option A (Docker)** or **Option B (Windows install)** in the PostgreSQL section below.

### 3. Configure environment

```bash
copy .env.example .env
```

The default `DATABASE_URL` matches the Docker setup:

```
postgresql://together:together@localhost:5432/together_dolist
```

### 4. Run the app

```bash
pnpm dev
```

- Frontend: http://localhost:5173
- Backend: http://localhost:3001

### 5. Try it

1. Open http://localhost:5173 and enter a nickname.
2. Click **Create a room** — you get a 6-character code.
3. Open a second browser window (or incognito), join with that code.
4. Add todos in one window — they appear in the other instantly.

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Run client + server together |
| `pnpm build` | Build all packages |
| `pnpm test` | Run client and server tests |
| `pnpm db:up` | Start PostgreSQL in Docker |
| `pnpm db:down` | Stop PostgreSQL container |
| `pnpm db:reset` | Wipe DB volume and recreate (fresh schema) |

## Project layout

```
client/           React + Vite frontend
server/           Fastify API + Socket.io
packages/types/   Shared TypeScript types
schema.sql        PostgreSQL bootstrap script
migrations/       SQL migration files
docker-compose.yml
```

## PostgreSQL setup for beginners

PostgreSQL is a **relational database**. Data lives in **tables** (like spreadsheets with rows and columns). Our app uses three MVP tables:

| Table | What it stores |
|-------|----------------|
| `org` | Future tenant boundary (not used in UI yet) |
| `room` | A shared space identified by a 6-char code |
| `todo` | Todo items linked to a room |

The file `schema.sql` creates these tables. You only run it **once** when setting up a fresh database.

### Option A — Docker (recommended if you install Docker Desktop)

1. Install [Docker Desktop for Windows](https://www.docker.com/products/docker-desktop/).
2. From the project root:

```bash
pnpm db:up
```

Docker downloads PostgreSQL, starts it, and runs `schema.sql` automatically.

Useful Docker commands:

```bash
docker ps                    # see running containers
pnpm db:down                 # stop database
pnpm db:reset                # delete all data and recreate tables
```

### Option B — Install PostgreSQL on Windows (no Docker)

1. Download the installer from [postgresql.org/download/windows](https://www.postgresql.org/download/windows/).
2. During setup, note the password you set for the `postgres` superuser.
3. Open **pgAdmin** (installed with PostgreSQL) or **SQL Shell (psql)**.
4. Create the database and user:

```sql
CREATE USER together WITH PASSWORD 'together';
CREATE DATABASE together_dolist OWNER together;
```

5. Run the schema against that database. In psql:

```bash
psql -U together -d together_dolist -f schema.sql
```

Or in pgAdmin: connect to `together_dolist` → Query Tool → paste contents of `schema.sql` → Execute.

6. Update `.env` if your connection details differ:

```
DATABASE_URL=postgresql://together:together@localhost:5432/together_dolist
```

### Learning PostgreSQL — handy commands

Connect with psql:

```bash
psql -U together -d together_dolist
```

Inside psql:

```sql
\dt              -- list tables
SELECT * FROM room;
SELECT * FROM todo;
\q               -- quit
```

Concepts worth knowing:

- **Row** — one record (e.g. one todo).
- **Column** — a field on every row (e.g. `title`, `done`).
- **Primary key** — unique id per row (`id`).
- **Foreign key** — `todo.room_id` points to `room.id`; deleting a room deletes its todos (`ON DELETE CASCADE`).
- **Index** — speeds up lookups (we index `room.code` and `todo.room_id`).

## Environment variables

| Variable | Default | Description |
|----------|---------|-------------|
| `DATABASE_URL` | see `.env.example` | PostgreSQL connection string |
| `PORT` | `3001` | API server port |
| `CLIENT_ORIGIN` | `http://localhost:5173` | CORS origin for browser |

## Troubleshooting

**`Failed to connect to PostgreSQL`**

- Is the database running? (`pnpm db:up` or check Windows Services for PostgreSQL).
- Does `DATABASE_URL` in `.env` match your setup?
- Did you run `schema.sql`? (Docker does this automatically on first start.)

**Port 5432 already in use**

- Another PostgreSQL instance may be running. Stop it or change the Docker port in `docker-compose.yml`.

**Real-time updates not working**

- Ensure both client and server are running (`pnpm dev`).
- Check the browser console for Socket.io errors.
