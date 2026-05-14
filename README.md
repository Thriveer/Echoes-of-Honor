# Echoes of Honor

Echoes of Honor is an immersive honors wall for enterprise lobbies, exhibition halls, and annual recognition events. It turns company videos, awards, teams, and people into a touch-friendly 16:9 experience backed by an admin console.

## Features

- Brand video showcase for front-screen storytelling.
- Honor Galaxy with major honors, sub-honors, and non-overlapping floating personal honors.
- Award showcase for certificates, trophies, images, names, and descriptions.
- Admin console for video, honor, and award uploads.
- Review workflow with audit records.
- Excel import for award showcase content.
- SQLite and Prisma local data layer for simple deployment.

## Tech Stack

- Next.js 15 and React 19
- TypeScript
- Prisma and SQLite
- NextAuth
- Three.js / React Three Fiber
- Tailwind CSS

## Getting Started

Install dependencies:

```bash
corepack pnpm install
```

Create your environment file:

```bash
cp .env.example .env
```

Prepare the database:

```bash
corepack pnpm db:deploy
corepack pnpm db:seed
```

Start the development server:

```bash
corepack pnpm dev
```

Open `http://localhost:3000`.

## Admin

The admin entry is available at `/admin`. Seeded local accounts are intended for development only. Change passwords and secrets before deploying this project anywhere public.

## Scripts

```bash
corepack pnpm dev
corepack pnpm build
corepack pnpm lint
corepack pnpm typecheck
corepack pnpm db:migrate
corepack pnpm db:seed
```

## Project Notes

- Uploaded media is stored locally under `public/uploads` and is ignored by git.
- Local SQLite databases are ignored by git.
- Keep `.env` private. Use `.env.example` as the public template.

## License

MIT
