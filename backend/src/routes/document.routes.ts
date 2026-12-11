import fs from 'fs';
import multer from 'multer';
import path from 'path';
import { Router } from 'express';
import { env } from '../config/env';
import * as documentController from '../controllers/document.controller';

fs.mkdirSync(env.UPLOAD_DIR, { recursive: true });

const storage = multer.diskStorage({
    destination: env.UPLOAD_DIR,
    filename: (_request, file, callback) => {
        const extension = path.extname(file.originalname).toLowerCase();
        const uniqueName = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
        callback(null, `${uniqueName}${extension}`);
    },
});

const upload = multer({
    storage,
    limits: { fileSize: env.MAX_FILE_SIZE_MB * 1024 * 1024 },
    fileFilter: (_request, file, callback) => {
        const isPdf =
            file.mimetype === 'application/pdf' &&
            path.extname(file.originalname).toLowerCase() === '.pdf';

        callback(null, isPdf);
    },
});

const router = Router();

router.get('/', documentController.list);
router.post('/', upload.single('file'), documentController.upload);
router.delete('/:id', documentController.remove);

export default router;
