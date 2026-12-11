import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';

export function hashToken(token: string) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function createAccessToken(userId: string) {
  return jwt.sign({ sub: userId }, env.JWT_ACCESS_SECRET, {
    expiresIn: env.ACCESS_TOKEN_TTL as jwt.SignOptions['expiresIn'],
  });
}

export function createRefreshToken() {
  return crypto.randomBytes(48).toString('hex');
}
