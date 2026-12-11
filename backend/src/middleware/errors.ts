import type { NextFunction, Request, Response } from 'express';

export function notFound(_request: Request, response: Response) {
  response.status(404).json({ error: 'Route not found.' });
}

export function errorHandler(
  error: Error,
  _request: Request,
  response: Response,
  _next: NextFunction,
) {
  console.error(error);
  response.status(500).json({ error: 'Something went wrong. Please try again.' });
}
