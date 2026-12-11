# AI Development Setup

## AI Tool Used

**ChatGPT (OpenAI)**

I used ChatGPT as an AI development assistant throughout the development of DocuMind.

## How I Used AI

- Discussed implementation approaches for the document ingestion and RAG pipeline.
- Used it to understand and debug backend and frontend issues.
- Took assistance with PDF text extraction and OCR integration.
- Used it to review Docker configuration and application setup.
- Used it to understand authentication, API handling, and project structure.

## My Development Workflow

I used AI suggestions as a reference rather than accepting them blindly. I reviewed the generated code, made necessary changes, ran the application locally, and tested the features to verify the results.

The final implementation decisions and testing were my responsibility.

## Example of an AI Mistake

During OCR integration, the application encountered a `spawn pdftoppm ENOENT` error.

The issue was related to Poppler not being installed or accessible in the runtime environment. I investigated the error, installed/configured the required dependency, and verified the OCR workflow using a scanned PDF.

This highlighted the importance of validating AI suggestions against the actual runtime environment.