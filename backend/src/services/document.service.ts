import { randomUUID } from 'crypto';
import fs from 'fs/promises';
import pdf, { type PdfTextItem } from 'pdf-parse';
import { env } from '../config/env';
import { openai } from '../config/openai';
import { prisma } from '../config/prisma';
import { extractTextWithOCR } from '../utils/ocr';

function sanitizeText(text: string): string {
    return text
        .replace(/\u0000/g, '')
        .replace(/\r\n/g, '\n')
        .replace(/\r/g, '\n')
        .trim();
}

function splitText(text: string, maxWords = 1_100, overlapWords = 160): string[] {
    const words = text.split(/\s+/).filter(Boolean);
    const chunks: string[] = [];
    let start = 0;

    while (start < words.length) {
        const end = Math.min(start + maxWords, words.length);
        const chunk = words.slice(start, end).join(' ').trim();

        if (chunk) {
            chunks.push(chunk);
        }

        if (end === words.length) {
            break;
        }

        start = end - overlapWords;
    }

    return chunks;
}

async function renderPdfPage(pageData: {
    getTextContent(): Promise<{ items: PdfTextItem[] }>;
}): Promise<string> {
    const { items } = await pageData.getTextContent();
    const lines = new Map<number, PdfTextItem[]>();

    for (const item of items) {
        if (!item.str?.trim()) {
            continue;
        }

        const y = Math.round(item.transform?.[5] ?? 0);
        const line = lines.get(y) ?? [];
        line.push(item);
        lines.set(y, line);
    }

    const rows = [...lines.entries()]
        .sort(([firstY], [secondY]) => secondY - firstY)
        .map(([, lineItems]) => {
            const sortedItems = lineItems.sort(
                (first, second) =>
                    (first.transform?.[4] ?? 0) - (second.transform?.[4] ?? 0),
            );

            let row = '';
            let lastRight: number | undefined;

            for (const item of sortedItems) {
                const x = item.transform?.[4] ?? 0;
                const gap = lastRight === undefined ? 0 : x - lastRight;
                const separator = row ? (gap > 18 ? ' | ' : ' ') : '';

                row += separator + (item.str ?? '').trim();
                lastRight = x + (item.width ?? 0);
            }

            return row;
        });

    return `${rows.join('\n')}\f`;
}

export async function ingest(
    userId: string,
    file: Express.Multer.File,
    replaceDocumentId?: string,
) {
    const previousDocument = replaceDocumentId
        ? await prisma.document.findFirst({
            where: { id: replaceDocumentId, userId },
        })
        : null;

    if (replaceDocumentId && !previousDocument) {
        throw new Error('Document to replace was not found.');
    }

    const document = await prisma.document.create({
        data: {
            userId,
            name: file.originalname,
            mimeType: file.mimetype,
            size: file.size,
            storagePath: file.path,
            status: 'processing',
        },
    });

    try {
        const buffer = await fs.readFile(file.path);

        const parsedPdf = await pdf(buffer, {
            pagerender: renderPdfPage,
        });

        let pages = (parsedPdf.text ?? '')
            .split('\f')
            .map((page) => sanitizeText(page));

        const hasReadableText = pages.some(
            (page) => page.length > 30,
        );

        if (!hasReadableText) {
            pages = (await extractTextWithOCR(file.path))
                .map((page) => sanitizeText(page));
        }

        const chunks = pages.flatMap((pageText, pageIndex) =>
            splitText(sanitizeText(pageText), 1100, 160).map((content) => ({
                content: sanitizeText(content),
                pageNumber: pageIndex + 1,
            })),
        );

        if (chunks.length === 0) {
            throw new Error(
                'No readable text could be extracted from this PDF, even after OCR processing.',
            );
        }

        for (let offset = 0; offset < chunks.length; offset += 50) {
            const batch = chunks.slice(offset, offset + 50);
            const embeddings = await openai.embeddings.create({
                model: env.OPENAI_EMBEDDING_MODEL,
                input: batch.map((chunk) => chunk.content),
            });

            for (let index = 0; index < batch.length; index += 1) {
                const chunkId = randomUUID();
                const chunk = batch[index];
                const embedding = embeddings.data[index].embedding;

                await prisma.$executeRaw`
          INSERT INTO "DocumentChunk"
            ("id", "documentId", "content", "pageNumber", "chunkIndex", "embedding")
          VALUES
            (
              ${chunkId}::uuid,
              ${document.id}::uuid,
              ${chunk.content},
              ${chunk.pageNumber},
              ${offset + index},
              ${JSON.stringify(embedding)}::vector
            )
        `;
            }
        }

        const readyDocument = await prisma.document.update({
            where: { id: document.id },
            data: { status: 'ready', errorMessage: null },
        });

        if (previousDocument) {
            await prisma.document.delete({ where: { id: previousDocument.id } });
            await fs.unlink(previousDocument.storagePath).catch(() => undefined);
        }

        return readyDocument;
    }
    catch (error: unknown) {
        const message =
            error instanceof Error ? error.message : 'Document processing failed.';

        await prisma.document.update({
            where: { id: document.id },
            data: { status: 'failed', errorMessage: message },
        });

        throw error;
    }
}

export async function listDocuments(userId: string) {
    return prisma.document.findMany({
        where: { userId },
        select: {
            id: true,
            name: true,
            size: true,
            status: true,
            errorMessage: true,
            createdAt: true,
            updatedAt: true,
            _count: { select: { chunks: true } },
        },
        orderBy: { createdAt: 'desc' },
    });
}

export async function deleteDocument(userId: string, documentId: string) {
    const document = await prisma.document.findFirst({
        where: { id: documentId, userId },
    });

    if (!document) {
        return false;
    }

    await prisma.document.delete({ where: { id: document.id } });
    await fs.unlink(document.storagePath).catch(() => undefined);

    return true;
}
