import { prisma } from '../src/config/prisma';

async function main() {
    await prisma.$executeRawUnsafe('CREATE EXTENSION IF NOT EXISTS vector');
    console.log(
        'Database ready. No demo users are seeded; create your own account.',
    );
}

main().finally(() => prisma.$disconnect());
