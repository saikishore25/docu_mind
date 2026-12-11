import type { Response } from 'express';
import type { AuthRequest } from '../middleware/auth';
import * as documentService from '../services/document.service';

export async function upload(request: AuthRequest, response: Response) {
    if (!request.file) {
        return response.status(400).json({ error: 'Choose a PDF to upload.' });
    }

    try {
        const replaceDocumentId =
            typeof request.body.replaceDocumentId === 'string'
                ? request.body.replaceDocumentId
                : undefined;
        const document = await documentService.ingest(
            request.userId!,
            request.file,
            replaceDocumentId,
        );

        return response.status(201).json({ document });
    } catch (error: unknown) {
        const message =
            error instanceof Error
                ? error.message
                : 'Unable to process this document.';

        return response.status(422).json({ error: message });
    }
}

export async function list(request: AuthRequest, response: Response) {
    const documents = await documentService.listDocuments(request.userId!);
    return response.json({ documents });
}

export async function remove(request: AuthRequest, response: Response) {
    const deleted = await documentService.deleteDocument(
        request.userId!,
        request.params.id,
    );

    if (!deleted) {
        return response.status(404).json({ error: 'Document not found.' });
    }

    return response.json({ ok: true });
}
