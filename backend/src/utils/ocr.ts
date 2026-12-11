import { createWorker } from 'tesseract.js';
import { execFile } from 'child_process';
import { promisify } from 'util';
import fs from 'fs/promises';
import path from 'path';
import os from 'os';

const execFileAsync = promisify(execFile);

export async function extractTextWithOCR(
    pdfPath: string,
): Promise<string[]> {
    const tempDir = await fs.mkdtemp(
        path.join(os.tmpdir(), 'documind-ocr-'),
    );

    const worker = await createWorker('eng');

    try {
        const outputPrefix = path.join(tempDir, 'page');

        await execFileAsync('pdftoppm', [
            '-jpeg',
            '-r',
            '200',
            pdfPath,
            outputPrefix,
        ]);

        const files = (await fs.readdir(tempDir))
            .filter((file) => file.endsWith('.jpg'))
            .sort((a, b) => {
                const first = Number(a.match(/-(\d+)\.jpg$/)?.[1] ?? 0);
                const second = Number(b.match(/-(\d+)\.jpg$/)?.[1] ?? 0);
                return first - second;
            });

        const pages: string[] = [];

        for (const file of files) {
            const imagePath = path.join(tempDir, file);

            const { data } = await worker.recognize(imagePath);

            pages.push(data.text);
        }

        return pages;
    } finally {
        await worker.terminate();
        await fs.rm(tempDir, { recursive: true, force: true });
    }
}