import type { Request, Response } from 'express';
import type { AuthRequest } from '../middleware/auth';
import { prisma } from '../config/prisma';
import * as authService from '../services/auth.service';

interface ServiceError extends Error {
    status?: number;
    code?: string;
}

function getError(error: unknown): ServiceError {
    if (error instanceof Error) {
        return error as ServiceError;
    }

    return new Error('Request failed.');
}

export async function register(request: Request, response: Response) {
    try {
        const user = await authService.register(
            request.body.email,
            request.body.password,
            response,
        );

        return response.status(201).json({ user });
    }
    catch (error: unknown) {
        const serviceError = getError(error);
        const message =
            serviceError.code === 'P2002'
                ? 'An account with this email already exists.'
                : serviceError.message;

        return response.status(serviceError.status ?? 400).json({ error: message });
    }
}

export async function login(request: Request, response: Response) {
    try {
        const user = await authService.login(
            request.body.email,
            request.body.password,
            response,
        );

        return response.json({ user });
    } catch (error: unknown) {
        const serviceError = getError(error);
        return response
            .status(serviceError.status ?? 401)
            .json({ error: serviceError.message });
    }
}

export async function refresh(request: Request, response: Response) {
    try {
        await authService.refresh(request.cookies?.refresh_token, response);
        return response.json({ ok: true });
    }
    catch (error: unknown) {
        const serviceError = getError(error);
        return response
            .status(serviceError.status ?? 401)
            .json({ error: serviceError.message });
    }
}

export async function logout(request: Request, response: Response) {
    await authService.logout(request.cookies?.refresh_token, response);
    return response.json({ ok: true });
}

export async function me(request: AuthRequest, response: Response) {
    const userId = request.userId;
    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { id: true, email: true },
    });

    if (!user) {
        return response.status(401).json({ error: 'Not signed in.' });
    }

    return response.json({ user });
}
