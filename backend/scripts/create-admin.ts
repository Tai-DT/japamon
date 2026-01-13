import { PrismaClient } from '@prisma/client';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import * as path from 'path';
import * as bcrypt from 'bcryptjs';

const dbUrl = process.env.DATABASE_URL || 'file:./prisma/dev.db';
const dbPath = dbUrl.replace('file:', '');
// Adjust path resolution to work from scripts folder or root
const absolutePath = path.isAbsolute(dbPath)
    ? dbPath
    : path.join(process.cwd(), dbPath);

const adapter = new PrismaBetterSqlite3({ url: absolutePath });
const prisma = new PrismaClient({ adapter });

async function createAdmin() {
    console.log('Creating Admin User...');
    const email = 'admin@japamon.com';
    const password = 'admin123';
    const hashedPassword = await bcrypt.hash(password, 10);

    try {
        const user = await prisma.user.upsert({
            where: { email },
            update: {
                passwordHash: hashedPassword,
                // Update other fields to ensure admin capabilities if needed
                isPremium: true,
                isVip: true,
                vipLevel: 1
            },
            create: {
                email,
                passwordHash: hashedPassword,
                isPremium: true,
                isVip: true,
                vipLevel: 1,
                // Default values for other required fields
                exp: 1000,
                gold: 10000
            },
        });
        console.log('Admin user created/updated:', user.email);
    } catch (error) {
        console.error('Error creating admin:', error);
    } finally {
        await prisma.$disconnect();
    }
}

createAdmin();
