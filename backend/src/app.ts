import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env';
import { requireAuth } from './middleware/auth';
import { errorHandler, notFound } from './middleware/errors';
import authRoutes from './routes/auth.routes';
import chatRoutes from './routes/chat.routes';
import documentRoutes from './routes/document.routes';

const app = express();

app.use(helmet());
app.use(cors({ origin: env.FRONTEND_URL, credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());
app.use(morgan('dev'));

app.get('/api/health', (request, response) => {
    response.json({ status: 'ok' });
});

app.use(
    '/api/auth',
    rateLimit({ windowMs: 15 * 60 * 1000, max: 30 }),
    authRoutes,
);

app.use('/api/documents', requireAuth, documentRoutes);

app.use(
    '/api/chat',
    requireAuth,
    rateLimit({ windowMs: 60 * 1000, max: 20 }),
    chatRoutes,
);

app.use(notFound);
app.use(errorHandler);

export default app;
