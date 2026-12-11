import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';

export interface AuthRequest extends Request {
    userId?: string;
}

export function requireAuth(
    request: AuthRequest,
    response: Response,
    next: NextFunction,
) {
    const accessToken = request.cookies?.access_token;

    if (!accessToken) {
        return response.status(401).json({ error: 'Authentication required.' });
    }

    try {
        const payload = jwt.verify(
            accessToken,
            env.JWT_ACCESS_SECRET,
        ) as jwt.JwtPayload;

        if (!payload.sub) {
            throw new Error('Invalid access token.');
        }

        request.userId = payload.sub;
        return next();
    } catch {
        return response
            .status(401)
            .json({ error: 'Session expired. Please sign in again.' });
    }
}
