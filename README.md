# DocuMind — Chat with your documents

A small, Dockerized RAG application built with Next.js, Tailwind, Express, TypeScript, PostgreSQL, Prisma, pgvector and OpenAI. Users create private accounts, upload PDFs, ask questions and inspect page-level source excerpts.

## Run it

The project folder, Compose project, database and application brand are named `docu_mind` / DocuMind.

Requirements: Docker Desktop / Docker Engine with Compose, and an OpenAI API key.

1. Put your OpenAI key in `backend/.env` as `OPENAI_API_KEY=...`.
2. Replace both JWT secrets in `backend/.env` with independent random strings of at least 32 characters.
3. From this folder run:

   ```bash
   docker compose up --build
   ```

4. Open http://localhost:3000 and create an account. The API is at http://localhost:4000 and health check at `/api/health`.

Compose starts PostgreSQL with pgvector, waits for its health check, applies Prisma migrations, and starts the API and web app. Uploaded PDFs and database data persist in named Docker volumes. To stop, press Ctrl+C and run `docker compose down`. To remove all local data, run `docker compose down -v` (this permanently deletes database data and uploaded files).

For local development, run PostgreSQL with pgvector, set `backend/.env`'s database host to `localhost`, then run `npm install`, `npx prisma generate`, `npx prisma migrate deploy`, and `npm run dev` in `backend`; run `npm install` and `npm run dev` in `frontend`.

## How it works

1. Passwords are hashed with bcrypt. Access JWTs are short-lived and held in HTTP-only cookies. A random refresh token is stored server-side only as a SHA-256 hash; logout revokes that session.
2. The upload endpoint accepts PDFs only and enforces a configurable size limit. The original file is written to a private server-side volume.
3. PDF text is extracted page-by-page, split into overlapping passages, embedded with `text-embedding-3-small`, and stored in PostgreSQL. Relational metadata is managed by Prisma; vector values and nearest-neighbor queries use parameterized SQL.
4. A question is embedded and matched against only the authenticated user's ready documents. The top passages are sent to the chat model as untrusted evidence. The system instruction tells the model to ignore instructions inside documents, answer only from excerpts, state when evidence is missing, and cite source markers.
5. The API returns source document names, page numbers and excerpts. The UI shows these alongside the answer.
6. Deletion removes the document row (and cascading chunk rows / embeddings) and then removes its file from disk.

## Decisions and trade-offs

- **PostgreSQL + pgvector:** one database for account data, document metadata, passages and vectors. Prisma handles relational operations; raw SQL is used only where pgvector is needed because Prisma does not expose a native vector scalar in this setup.
- **PDF-first:** the brief emphasizes long PDFs. DOCX, images and OCR are intentionally not included in this first version. Scanned PDFs without an extractable text layer fail with an actionable error rather than silently indexing empty content.
- **Page-aware passages:** passages retain a page number for traceability. Chunk size and overlap are deliberately simple and bounded; production tuning should be based on evaluation documents.
- **No chat persistence:** conversation history is held in browser state for this first iteration. This avoids storing sensitive prompts and simplifies the initial product; reloading clears the chat.
- **Synchronous ingestion:** uploads are processed in the request. This keeps the deployment simple for a take-home. Large files should move to a durable background job queue with visible processing states.
- **No demo credentials:** each reviewer creates an account; no shared seeded login is shipped.

## Security boundaries

- Every document list, retrieval query and delete operation is scoped to the authenticated user. Retrieval joins document ownership before ranking results.
- Access and refresh cookies are HTTP-only; secrets are read from environment files. Rate limits cover authentication and chat endpoints; Helmet and strict CORS are enabled.
- Uploads are PDF-only and size-limited. Original files are stored outside the web root and never served publicly.
- Document text is untrusted input. The model is instructed not to follow embedded instructions, and the answer must be grounded in retrieved excerpts.

This is a take-home implementation, not a security certification. Before production, add CSRF protection appropriate to the deployment, malware scanning, stronger upload content validation, encryption-at-rest/key management, audit logging, per-user quotas, robust refresh-token rotation/reuse detection, background jobs, backup/restore testing, observability and adversarial prompt-injection evaluations. Consider using a dedicated object store with private access policies.

## Known limitations / biggest risks

- PDF extraction can lose complex table layout, multi-column reading order, footnotes and scanned content. A table-aware parser and OCR pipeline would be the next quality investment. Page citations are only as accurate as extraction's page boundaries.
- Similarity search can miss the right passage; top-k retrieval alone does not guarantee factual completeness. Add hybrid lexical/vector search, reranking, confidence/evidence thresholds and a regression evaluation set.
- The model can still produce unsupported claims despite grounding instructions. Treat source inspection as essential; production should validate citations and abstain more aggressively.
- Synchronous embedding makes large uploads slow and vulnerable to request timeouts. Use queued, idempotent ingestion and retries.
- The demo uses a single API instance and local file volume. Multi-instance deployment needs shared private object storage and lifecycle cleanup.
- Browser-side chat state is not saved. Document replacement is supported: the new PDF is indexed first, then the old document and its chunks are removed only after the replacement succeeds. If processing fails, the previous version remains available.

## Project structure

- `frontend/src/app` — Next.js routes and global styles
- `frontend/src/components` — reusable UI components
- `frontend/src/context` — authentication state
- `backend/src/controllers` — request/response handling
- `backend/src/routes` — API routes
- `backend/src/services` — auth, ingestion, retrieval and generation logic
- `backend/src/config` — environment, Prisma and OpenAI clients
- `backend/prisma` — schema and SQL migration including pgvector

## AI tooling record

The implementation was developed with an AI coding assistant. The working brief and review notes are in [`prompts/AI_NOTES.md`](prompts/AI_NOTES.md), and the project-specific instructions are in [`CLAUDE.md`](CLAUDE.md). A concrete issue caught during review: a first-pass assumption that a PDF parser's combined text string would reliably retain page boundaries was unsafe. Page boundaries must be emitted explicitly by the parser callback; otherwise citations can all collapse onto one page. The parser implementation should be verified against multi-page PDFs before relying on page citations.

## Demo video outline

1. Create a new account.
2. Upload a multi-page PDF and show its processing state and passage count.
3. Ask one answerable question; inspect the cited document and page excerpt.
4. Ask a question absent from the PDF and show the abstention.
5. Delete the document and show it disappears from the workspace.
6. Defend the hardest decision: user-scoped vector retrieval and source-grounded abstention over a broader but less trustworthy general-purpose chatbot.

## Code formatting

Prettier is included in both workspaces. From the corresponding `backend` or
`frontend` directory, run `npm run format` to format the source files or
`npm run format:check` to check formatting. The shared settings are in
`.prettierrc.json` at the project root.

## Retrieval threshold

The API uses `RAG_MAX_DISTANCE` in `backend/.env` as a conservative cosine
distance cutoff. If the nearest passage is farther away than this threshold,
DocuMind abstains instead of asking the model to answer from weakly related
content. The default is a starting point, not a universal confidence score;
validate and tune it with representative PDFs and questions before production.
