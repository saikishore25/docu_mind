# DocuMind

### AI-Powered Document Intelligence Platform

DocuMind is an AI-powered document intelligence platform that allows users to upload PDF documents and interact with their contents through natural language conversations.

Instead of manually searching through lengthy documents, users can ask questions and receive contextual answers generated using Retrieval-Augmented Generation (RAG), with relevant document references to support the responses.

The application supports both digitally generated PDFs and scanned PDFs through OCR-based text extraction.

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [Architecture](#architecture)
- [How It Works](#how-it-works)
- [Document Ingestion Pipeline](#document-ingestion-pipeline)
- [RAG Pipeline](#rag-pipeline)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Configuration](#environment-configuration)
- [Running with Docker](#running-with-docker)
- [Running Without Docker](#running-without-docker)
- [Database and Persistence](#database-and-persistence)
- [Engineering Decisions and Trade-offs](#engineering-decisions-and-trade-offs)
- [What I Chose Not to Build](#what-i-chose-not-to-build)
- [Known Limitations and Risks](#known-limitations-and-risks)
- [AI Development Setup](#ai-development-setup)
- [Future Improvements](#future-improvements)

---

## Overview

Working with large documents often involves manually searching for information, navigating between pages, and trying to understand relationships between different sections.

DocuMind addresses this problem by combining document processing, vector search, and large language models into a conversational interface.

Users can:

1. Register and authenticate.
2. Upload PDF documents.
3. Allow the system to extract and process document contents.
4. Ask questions about uploaded documents.
5. Receive answers based on relevant document context.
6. View supporting references from the source documents.

The goal is not simply to provide a chatbot, but to build a document-grounded question-answering system with a structured ingestion and retrieval pipeline.

---

## Features

### 1. Authentication

- User registration and login.
- JWT-based authentication.
- Short-lived access tokens.
- Refresh token mechanism.
- Protected application routes.
- User-specific document access.

### 2. Document Upload

- PDF document uploads.
- File size validation.
- Document storage and metadata management.
- Support for digitally generated and scanned PDFs.

### 3. Document Processing

- PDF text extraction.
- OCR-based extraction for scanned documents.
- Text preprocessing.
- Text chunking.
- Embedding generation.
- Vector storage for semantic retrieval.

### 4. AI-Powered Document Chat

- Ask natural language questions.
- Retrieve relevant document chunks.
- Generate context-aware responses using an LLM.
- Ground responses in uploaded document content.
- Provide relevant document references.

### 5. Persistent Storage

- PostgreSQL for structured application data.
- pgvector for vector similarity search.
- Persistent document storage.
- Prisma ORM for database operations.

### 6. Containerization

- Dockerized frontend and backend.
- PostgreSQL with pgvector container.
- Docker-managed dependencies.
- Single-command application startup.

---

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js |
| Language | TypeScript |
| UI | React.js |
| Backend | Node.js, Express.js |
| Language | TypeScript |
| Database | PostgreSQL |
| Vector Database | pgvector |
| ORM | Prisma |
| AI Integration | OpenAI API |
| Chat Model | GPT-4o-mini |
| Embedding Model | text-embedding-3-small |
| PDF Extraction | pdf-parse |
| OCR | Tesseract |
| PDF Rendering | Poppler |
| Containerization | Docker, Docker Compose |

---

## Architecture

DocuMind follows a client-server architecture with a dedicated document processing and retrieval pipeline.

```text
                  USER
                    |
                    v
          +-------------------+
          |   Next.js Client  |
          |    Port 3000      |
          +-------------------+
                    |
                    | HTTP / REST
                    v
          +-------------------+
          |   Express Server  |
          |    Port 4000      |
          +-------------------+
                    |
          +---------+----------+
          |                    |
          v                    v
  +---------------+    +----------------+
  | Authentication|    | Document APIs  |
  +---------------+    +----------------+
                               |
                               v
                     +-------------------+
                     | Document Ingestion|
                     +-------------------+
                               |
                     +---------+---------+
                     |                   |
                     v                   v
              +------------+      +-------------+
              | PDF Parsing|      | OCR Pipeline|
              | pdf-parse  |      | Poppler +   |
              |            |      | Tesseract   |
              +------------+      +-------------+
                     |                   |
                     +---------+---------+
                               |
                               v
                     +-------------------+
                     | Text Processing  |
                     | Chunking          |
                     +-------------------+
                               |
                               v
                     +-------------------+
                     | OpenAI Embeddings |
                     +-------------------+
                               |
                               v
                     +-------------------+
                     | PostgreSQL        |
                     | + pgvector        |
                     +-------------------+

                   CHAT REQUEST
                        |
                        v
                 Question Embedding
                        |
                        v
                 Vector Similarity
                     Search
                        |
                        v
                 Relevant Chunks
                        |
                        v
                 OpenAI Chat Model
                        |
                        v
                 Contextual Answer
                        |
                        v
                 Client Response
```

### Architectural Responsibilities

**Frontend**

Responsible for the user interface, authentication interactions, document uploads, chat interactions, and displaying AI-generated responses.

**Backend**

Responsible for authentication, authorization, document processing, business logic, database operations, retrieval, and communication with OpenAI.

**PostgreSQL + pgvector**

Stores application data and document embeddings, allowing semantic similarity searches over processed document chunks.

**OpenAI**

Used for generating document embeddings and producing natural language responses grounded in retrieved document context.

---

## How It Works

DocuMind has two primary workflows.

1. Document ingestion.
2. Question answering.

### 1. Document Ingestion

When a user uploads a PDF:

1. The backend receives and validates the uploaded file.
2. The document is stored in the configured upload directory.
3. The PDF extraction process attempts to extract its textual content.
4. If the document is scanned and does not provide usable text, the OCR pipeline is used.
5. Extracted text is preprocessed and divided into manageable chunks.
6. Each chunk is converted into an embedding using OpenAI.
7. The embeddings and associated document information are stored in PostgreSQL using pgvector.

The document is now available for semantic retrieval.

### 2. Question Answering

When a user asks a question:

1. The backend receives the question.
2. The question is converted into an embedding.
3. pgvector performs semantic similarity search against the stored document chunks.
4. Relevant chunks are selected based on similarity.
5. The retrieved content is provided to the LLM as contextual information.
6. The LLM generates an answer based on the supplied context.
7. The response and supporting document references are returned to the frontend.

This approach allows the application to answer questions using relevant sections instead of passing entire documents to the language model.

---

## Document Ingestion Pipeline

The ingestion pipeline is responsible for converting uploaded documents into searchable information.

### PDF Text Extraction

For digitally generated PDFs, the application uses `pdf-parse` to extract textual content.

### OCR Processing

Scanned PDFs often contain images of text instead of actual selectable text.

For these documents, DocuMind uses:

- **Poppler:** Converts PDF pages into images using `pdftoppm`.
- **Tesseract:** Performs Optical Character Recognition to extract text from those images.

This enables the application to process scanned documents that traditional PDF text extraction cannot handle.

### Text Chunking

Extracted text is divided into smaller chunks before generating embeddings.

Chunking helps:

- Retrieve relevant sections instead of entire documents.
- Reduce unnecessary context sent to the LLM.
- Improve retrieval relevance.
- Keep prompts within model context limits.

The current implementation uses a word-based chunking strategy.

### Embedding Generation

Each chunk is converted into a numerical vector representation using the configured OpenAI embedding model.

These vectors capture semantic information and allow the system to retrieve related content even when the question does not contain the exact words used in the document.

---

## RAG Pipeline

DocuMind uses Retrieval-Augmented Generation (RAG).

The process combines semantic retrieval with language generation.

### Why RAG?

Sending an entire document to an LLM for every question is inefficient.

It can increase token consumption, introduce irrelevant context, and become impractical for larger documents.

RAG addresses this by retrieving only the most relevant content before generating an answer.

### Retrieval Process

The system:

1. Generates an embedding for the user's question.
2. Searches stored document embeddings using pgvector.
3. Retrieves relevant chunks based on vector similarity.
4. Applies the configured retrieval threshold.
5. Passes the retrieved context to the language model.

### Answer Generation

The retrieved document chunks are used as context for the chat model.

The model generates an answer based on the available document information.

Supporting references help users identify where the information originated.

---

## Project Structure

The following represents the intended high-level project organization. Individual filenames may vary with the implementation.

```text
docu_mind/
│
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── lib/
│   │   └── ...
│   │
│   ├── public/
│   ├── .env.example
│   ├── .dockerignore
│   ├── Dockerfile
│   └── package.json
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   └── ...
│   │
│   ├── prisma/
│   │   └── migrations/
│   │
│   ├── uploads/
│   ├── .env.example
│   ├── .dockerignore
│   ├── Dockerfile
│   └── package.json
│
├── docker-compose.yml
├── .gitignore
└── README.md
```

---

## Getting Started

DocuMind can be run using Docker Compose.

### Prerequisites

- Docker Desktop or Docker Engine.
- An OpenAI API key.
- Git.

You do not need to install Node.js, PostgreSQL, Poppler, or Tesseract separately when using Docker.

---

## Environment Configuration

The repository includes example environment files.

Actual environment files are intentionally excluded from version control to prevent credentials and secrets from being exposed.

### Backend Environment

Create `backend/.env` using `backend/.env.example`.

```env
NODE_ENV=development
PORT=4000

DATABASE_URL=

OPENAI_API_KEY=
OPENAI_CHAT_MODEL=gpt-4o-mini
OPENAI_EMBEDDING_MODEL=text-embedding-3-small

JWT_ACCESS_SECRET=
JWT_REFRESH_SECRET=

ACCESS_TOKEN_TTL=15m
REFRESH_TOKEN_DAYS=7

FRONTEND_URL=http://localhost:3000

UPLOAD_DIR=./uploads
MAX_FILE_SIZE_MB=20

RAG_MAX_DISTANCE=0.70
```

Configure the following:

- `OPENAI_API_KEY`: Your OpenAI API key.
- `JWT_ACCESS_SECRET`: A random secret for signing access tokens.
- `JWT_REFRESH_SECRET`: A separate random secret for refresh tokens.

Generate secure JWT secrets using:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Run the command twice to generate two different secrets.

When running through Docker Compose, the database URL is provided automatically by Docker Compose.

### Frontend Environment

Create `frontend/.env` using `frontend/.env.example`.

```env
NEXT_PUBLIC_API_URL=http://localhost:4000/api
```

The frontend communicates with the backend through this URL.

---

## Running with Docker

Docker Compose starts the frontend, backend, and PostgreSQL database together.

### Step 1: Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL

cd docu_mind
```

### Step 2: Create Environment Files

**Windows PowerShell**

```powershell
Copy-Item backend/.env.example backend/.env

Copy-Item frontend/.env.example frontend/.env
```

**Linux / macOS**

```bash
cp backend/.env.example backend/.env

cp frontend/.env.example frontend/.env
```

### Step 3: Configure Environment Variables

Open `backend/.env`.

Add your OpenAI API key and generate the JWT secrets.

The database URL does not need to be manually configured when using the provided Docker Compose configuration.

### Step 4: Start the Application

Run:

```bash
docker compose up --build
```

Docker Compose will:

1. Build the frontend image.
2. Build the backend image.
3. Install application dependencies.
4. Install Poppler and Tesseract inside the backend image.
5. Start PostgreSQL with pgvector.
6. Wait for the database health check.
7. Apply Prisma migrations.
8. Start the backend.
9. Start the frontend.

### Step 5: Access the Application

| Service | URL |
|---|---|
| Frontend | http://localhost:3000 |
| Backend | http://localhost:4000 |
| PostgreSQL | localhost:5432 |

### Stopping the Application

```bash
docker compose down
```

This stops the containers while preserving persistent data.

To remove the containers and database volume:

```bash
docker compose down -v
```

**Warning:** This removes the persisted PostgreSQL database data. Back up anything important first.

---

## Running Without Docker

For development outside Docker, the following dependencies are required:

- Node.js 20 or compatible version.
- PostgreSQL with pgvector.
- Poppler.
- Tesseract with English language data.
- OpenAI API key.

### Backend Setup

```bash
cd backend

npm install
```

Configure `backend/.env` with your local PostgreSQL connection URL.

Example:

```env
DATABASE_URL=postgresql://postgres:your_password@localhost:5432/docu_mind?schema=public
```

Generate Prisma Client and apply migrations:

```bash
npx prisma generate

npx prisma migrate deploy
```

Start the backend using the configured development script:

```bash
npm run dev
```

### Frontend Setup

Open another terminal:

```bash
cd frontend

npm install

npm run dev
```

Open:

http://localhost:3000

---

## Database and Persistence

DocuMind uses PostgreSQL with pgvector.

### PostgreSQL

Stores structured application information, including user and document-related records.

### pgvector

Stores and searches vector embeddings generated from document chunks.

### Prisma

Prisma ORM is used for database access and schema management.

### Persistence

Docker Compose uses persistent storage for:

- PostgreSQL data.
- Uploaded documents.
- Application dependencies and development build artifacts.

Uploaded files are stored separately from the database, so both database backups and file backups are important.

---

## Engineering Decisions and Trade-offs

The following decisions shaped the implementation.

### 1. Retrieval-Augmented Generation Instead of Full Document Prompting

**Decision:** Use RAG to retrieve relevant document chunks before generating an answer.

**Reasoning:**

Sending complete documents to an LLM for every question is inefficient and increases token consumption.

Retrieving relevant sections allows the application to provide focused context and makes document question answering more practical.

**Trade-off:**

The quality of the final answer depends on the quality of text extraction, chunking, embedding generation, and retrieval.

Relevant information can be missed if the retrieval pipeline does not identify the correct chunks.

### 2. PostgreSQL with pgvector

**Decision:** Use PostgreSQL with pgvector instead of introducing a separate vector database.

**Reasoning:**

The application already requires a relational database.

Using pgvector allows structured application data and vector embeddings to coexist within the same database infrastructure.

**Trade-off:**

For very large-scale vector workloads, a dedicated vector database or a more specialized retrieval architecture may provide additional flexibility.

### 3. Separate Frontend and Backend

**Decision:** Keep the Next.js frontend and Express backend as separate applications.

**Reasoning:**

This provides clear separation between presentation and business logic.

It also allows document processing and AI-related operations to remain independent of the frontend implementation.

**Trade-off:**

It introduces additional configuration requirements, including API communication, CORS, authentication, and deployment coordination.

### 4. OCR Fallback for Scanned PDFs

**Decision:** Support both traditional PDF text extraction and OCR.

**Reasoning:**

Not all PDFs contain machine-readable text.

A PDF containing scanned pages requires image-based text recognition.

Using Poppler and Tesseract allows the application to support these documents.

**Trade-off:**

OCR requires additional processing time and system resources. Its accuracy can also vary depending on document quality, layout, and language.

### 5. Docker Compose

**Decision:** Containerize the frontend, backend, and database.

**Reasoning:**

The application depends on several external system components.

Docker provides a reproducible environment and simplifies setup for developers and reviewers.

**Trade-off:**

Docker introduces additional configuration and resource requirements. The reviewer must have Docker installed and running.

### 6. External LLM and Embedding APIs

**Decision:** Use OpenAI for embeddings and language generation.

**Reasoning:**

This avoids maintaining and hosting separate machine learning models and allows the application to focus on document processing, retrieval, and application logic.

**Trade-off:**

The system depends on external API availability, pricing, rate limits, and network connectivity.

---

## What I Chose Not to Build

The project focuses on document ingestion and question answering rather than becoming a complete enterprise document management platform.

The following capabilities were intentionally left outside the current scope.

### 1. Multi-Format Document Support

The current ingestion workflow focuses on PDF documents.

Support for Word documents, spreadsheets, presentations, and other formats can be added through additional extraction pipelines.

### 2. Advanced Document Layout Understanding

The current OCR and extraction approach focuses on extracting textual content.

Advanced table reconstruction, complex multi-column layouts, handwriting recognition, and preservation of document structure are not part of the current implementation.

### 3. Background Job Processing

A dedicated distributed job-processing system was not introduced.

For larger workloads, document ingestion should move to a background worker architecture so uploads and processing do not depend on a single API request lifecycle.

### 4. Advanced RAG Techniques

The current implementation uses embedding-based retrieval.

More advanced techniques such as hybrid search, reranking, query rewriting, and contextual retrieval can be introduced to improve retrieval quality.

### 5. Enterprise-Scale Infrastructure

The project does not currently include distributed deployment, autoscaling, multi-region availability, or a dedicated observability stack.

These additions would increase infrastructure complexity beyond the scope of the current application.

---

## Known Limitations and Risks

### 1. Retrieval Quality

The application can return incomplete or irrelevant information if the relevant document sections are not retrieved.

Embedding similarity does not guarantee that the retrieved content contains the exact answer.

### 2. OCR Accuracy

OCR quality depends on the scanned document's resolution, formatting, and visual quality.

Poor-quality scans can result in incorrect or missing extracted text.

### 3. LLM Hallucinations

Even with retrieved context, language models may generate incorrect information.

The application should not be treated as an unquestionable source of truth.

### 4. External API Dependency

Document ingestion and question answering depend on OpenAI API availability.

API failures, rate limits, latency, and pricing changes can affect the application.

### 5. Large Document Processing

Processing large documents can consume considerable memory, CPU, and API tokens.

The current synchronous ingestion approach is not designed for unlimited concurrent document processing.

### 6. Uploaded File Security

Uploaded documents may contain confidential information.

File validation, access control, secure storage, retention policies, and protection against malicious uploads are important security considerations.

### 7. Data Isolation

Document retrieval must always be scoped to the authenticated user's authorized documents.

An authorization failure here could expose information belonging to another user.

### 8. Storage Management

Uploaded documents and generated embeddings require persistent storage.

A production deployment needs appropriate backup, retention, and cleanup policies.

---

## AI Development Setup

AI coding tools were used as development assistants during implementation.

They helped with:

- Understanding unfamiliar libraries and APIs.
- Exploring implementation approaches.
- Generating boilerplate code.
- Debugging errors.
- Reviewing code organization.
- Exploring architectural trade-offs.

AI-generated code was reviewed and tested before being incorporated into the application.

### AI Configuration Files

The repository includes the relevant AI development instructions and configuration files used during development.

Examples:

- `CLAUDE.md`
- `.cursor/rules/`
- Relevant development prompts.

### Example of an AI Mistake

Document the actual mistake encountered during development here.

A useful example to investigate from this project is the scanned PDF OCR setup: the application may work locally because Poppler is installed on the development machine, while the Docker environment does not contain the `pdftoppm` executable.

Explain:

1. What the AI initially suggested.
2. Why that approach was incomplete.
3. How the issue was identified through testing.
4. What was changed to make the OCR dependency available inside the backend container.

Only describe this as an AI mistake if that accurately reflects what happened during development.

The important distinction is that AI-generated suggestions were not treated as automatically correct. Implementation decisions were validated against actual application behavior.

---

## Future Improvements

Potential improvements include:

- Background document processing using a job queue.
- Hybrid retrieval combining keyword and semantic search.
- Reranking retrieved document chunks.
- Better document structure and table extraction.
- Support for additional document formats.
- Streaming AI responses.
- Document-level access permissions and sharing.
- Improved monitoring and observability.
- Automated integration and end-to-end testing.
- Production-grade deployment and horizontal scaling.

---

## Running the Project

```bash
docker compose up --build
```

Frontend: http://localhost:3000

Backend: http://localhost:4000

---

## Author

Developed as an end-to-end document intelligence application, covering frontend development, backend engineering, document processing, vector search, LLM integration, authentication, and containerization.
