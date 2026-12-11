import type { Response } from 'express';
import bcrypt from 'bcryptjs';
import { env } from '../config/env';
import { prisma } from '../config/prisma';
import {
    createAccessToken,
    createRefreshToken,
    hashToken,
} from '../utils/tokens';

const cookieOptions = {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    path: '/',
};

export async function issueSession(userId: string, response: Response) {
    const refreshToken = createRefreshToken();
    const expiresAt = new Date(
        Date.now() + env.REFRESH_TOKEN_DAYS * 24 * 60 * 60 * 1000,
    );

    await prisma.session.create({
        data: {
            userId,
            tokenHash: hashToken(refreshToken),
            expiresAt,
        },
    });

    response.cookie('access_token', createAccessToken(userId), {
        ...cookieOptions,
        maxAge: 15 * 60 * 1000,
    });
    response.cookie('refresh_token', refreshToken, {
        ...cookieOptions,
        maxAge: env.REFRESH_TOKEN_DAYS * 24 * 60 * 60 * 1000,
    });
}

export async function register(
    email: string,
    password: string,
    response: Response,
) {
    if (password.length < 8) {
        throw Object.assign(new Error('Password must be at least 8 characters.'), {
            status: 400,
        });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await prisma.user.create({
        data: { email: email.toLowerCase(), passwordHash },
        select: { id: true, email: true },
    });

    await issueSession(user.id, response);
    return user;
}

export async function login(
    email: string,
    password: string,
    response: Response,
) {
    const user = await prisma.user.findUnique({
        where: { email: email.toLowerCase() },
    });

    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
        throw Object.assign(new Error('Invalid email or password.'), {
            status: 401,
        });
    }

    await issueSession(user.id, response);
    return { id: user.id, email: user.email };
}

export async function refresh(
    refreshToken: string | undefined,
    response: Response,
) {
    if (!refreshToken) {
        throw Object.assign(new Error('Session expired.'), { status: 401 });
    }

    const session = await prisma.session.findUnique({
        where: { tokenHash: hashToken(refreshToken) },
    });

    if (!session || session.expiresAt < new Date()) {
        throw Object.assign(new Error('Session expired.'), { status: 401 });
    }

    await prisma.session.delete({ where: { id: session.id } });
    await issueSession(session.userId, response);
}

export async function logout(
    refreshToken: string | undefined,
    response: Response,
) {
    if (refreshToken) {
        await prisma.session.deleteMany({
            where: { tokenHash: hashToken(refreshToken) },
        });
    }

    response.clearCookie('access_token', cookieOptions);
    response.clearCookie('refresh_token', cookieOptions);
}
