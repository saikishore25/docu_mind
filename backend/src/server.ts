import app from './app';
import { env } from './config/env';
import { prisma } from './config/prisma';

async function startServer() {
  await prisma.$connect();
  await prisma.$executeRawUnsafe('CREATE EXTENSION IF NOT EXISTS vector');

  const server = app.listen(env.PORT, '0.0.0.0', () => {
    console.log(`DocuMind API listening on port ${env.PORT}`);
  });

  const shutdown = async () => {
    server.close(async () => {
      await prisma.$disconnect();
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

startServer().catch(async (error: unknown) => {
  console.error('Server startup failed:', error);
  await prisma.$disconnect();
  process.exit(1);
});
