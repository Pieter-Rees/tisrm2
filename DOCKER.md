# Docker Setup

This project includes Docker configuration to run both the frontend and backend containers together.

## Prerequisites

- Docker and Docker Compose installed
- Both repositories cloned:
  - `/home/pieter/Development/tisrm2` (frontend)
  - `/home/pieter/Development/tis-risk-managers-backend` (backend)

## Usage

From the `tisrm2` directory, run:

```bash
docker-compose up --build
```

This will:
1. Build both the frontend and backend Docker images
2. Start both containers
3. Connect them on a shared network

## Services

- **Frontend**: Available at http://localhost:3002
- **Backend**: Available at http://localhost:4000

The frontend is configured to communicate with the backend at `http://localhost:4000` when running in Docker.

## Environment Variables

### Frontend
- `NEXT_PUBLIC_API_URL`: Backend API URL (defaults to production URL if not set)

### News CMS (Payload, admin at `/admin`)

All are read by the server at runtime, not baked in at build time.

| Variable | Required | Purpose |
| --- | --- | --- |
| `PAYLOAD_SECRET` | yes | Signs login sessions. Long random string (e.g. `openssl rand -hex 32`). The server refuses to start in production without it. Changing it logs everyone out. |
| `CRON_SECRET` | yes | Lets the server's own job runner publish scheduled posts (`/api/payload-jobs/run`). Without it scheduled posts are never published. Random string, different from `PAYLOAD_SECRET`. |
| `NEXT_PUBLIC_SERVER_URL` | no | Public origin, default `https://tisrm.nl`. Also the only origin allowed to send login cookies (CSRF). Use `http://localhost:3011` when testing locally. |
| `DATABASE_URL` | no | SQLite file, default `file:/data/payload.db` in production, `file:./data/payload.db` locally. |
| `MEDIA_DIR` | no | Upload folder, default `/data/media` in production, `./data/media` locally. |

`docker-compose.yml` reads `PAYLOAD_SECRET` and `CRON_SECRET` from a `.env` file next to it and stops with an error if either is missing. Never commit that file.

The image runs as uid 1001. The named volume `tisrm2-data` is mounted at `/data` and holds `payload.db` (plus its `-wal`/`-shm` files) and `media/`. If you bind-mount a host folder instead, make it writable for uid 1001 (`chown -R 1001:1001 <folder>`).

Run one container only: SQLite allows a single writer, and the scheduled-publish runner assumes one instance.

#### First run

1. Start the container. Pending database migrations in `src/migrations` run automatically on start.
2. Open `https://tisrm.nl/admin` (or `http://localhost:3011/admin`). The first account you create becomes **beheerder**.
3. Create the other accounts from Gebruikers and give them the role auteur or eindredacteur.

#### Schema changes

Change the collections in `src/payload/collections`, then locally:

```bash
npm run payload migrate:create <naam>
npm run generate:types
```

Commit the new files in `src/migrations` and `src/payload-types.ts`. Production applies them on the next start. Never run `payload` commands against the production database without `NODE_ENV=production`.

#### Backups

Backups are not automated. Recommended: a nightly copy of the `/data` volume to another machine, kept for at least 14 days. Copy the database consistently, for example (Compose prefixes the volume with the project name; check with `docker volume ls`):

```bash
docker run --rm -v tisrm2_tisrm2-data:/data -v "$PWD/backup:/backup" alpine \
  sh -c 'apk add --no-cache sqlite >/dev/null && sqlite3 /data/payload.db ".backup /backup/payload-$(date +%F).db" && tar czf /backup/media-$(date +%F).tgz -C /data media'
```

Test a restore now and then.

#### nginx

Uploads go through nginx: set `client_max_body_size 12m;` (see `nginx-config-example.conf`). Otherwise PDFs above nginx's 1 MB default fail with 413.

### Backend
- `PORT`: Server port (default: 4000)
- `FRONTEND_URL`: Frontend URL for CORS configuration
- `SSL_KEY_PATH`: Path to SSL key file (optional, for HTTPS)
- `SSL_CERT_PATH`: Path to SSL certificate file (optional, for HTTPS)

## Building Individual Containers

### Frontend only:
```bash
cd /home/pieter/Development/tisrm2
docker build -t tisrm2-frontend .
docker run -p 3002:3002 tisrm2-frontend
```

### Backend only:
```bash
cd /home/pieter/Development/tis-risk-managers-backend
docker build -t tisrm2-backend .
docker run -p 4000:4000 tisrm2-backend
```

## Stopping Containers

```bash
docker-compose down
```

To also remove volumes:
```bash
docker-compose down -v
```

