# DocuMind API

Express and TypeScript API for the DocuMind application. The container applies
Prisma migrations before starting the server. PostgreSQL must provide pgvector.

## Commands

- `npm run dev` — start the API in watch mode.
- `npm run build` — compile TypeScript.
- `npm run prisma:generate` — generate Prisma Client.
- `npm run seed` — verify the vector extension; no demo account is created.
- `npm run format` — format API and Prisma seed source files.
- `npm run format:check` — check source formatting.

Update `OPENAI_API_KEY` and both JWT secrets in `.env` before starting. Docker
Compose uses the `db` service hostname in `DATABASE_URL`.
