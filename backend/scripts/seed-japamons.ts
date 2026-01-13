import { PrismaClient } from '@prisma/client';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import * as path from 'path';

const dbUrl = process.env.DATABASE_URL || 'file:./prisma/dev.db';
const dbPath = dbUrl.replace('file:', '');
const absolutePath = path.isAbsolute(dbPath)
    ? dbPath
    : path.join(process.cwd(), dbPath);

const adapter = new PrismaBetterSqlite3({ url: absolutePath });
const prisma = new PrismaClient({ adapter });

const JAPAMONS = [
    // Fire
    {
        name: 'Fire Fox',
        element: 'Fire',
        imageUrl: 'https://via.placeholder.com/200x200/DC143C/FFFFFF?text=Fire+Fox',
        baseHp: 100,
        baseAttack: 50,
        evolutionLevel: 5,
    },
    {
        name: 'Blaze Dragon',
        element: 'Fire',
        imageUrl: 'https://via.placeholder.com/200x200/DC143C/FFFFFF?text=Blaze+Dragon',
        baseHp: 150,
        baseAttack: 80,
        evolutionLevel: 10,
    },
    {
        name: 'Phoenix',
        element: 'Fire',
        imageUrl: 'https://via.placeholder.com/200x200/DC143C/FFFFFF?text=Phoenix',
        baseHp: 120,
        baseAttack: 70,
        evolutionLevel: 8,
    },
    // Water
    {
        name: 'Water Turtle',
        element: 'Water',
        imageUrl: 'https://via.placeholder.com/200x200/4169E1/FFFFFF?text=Water+Turtle',
        baseHp: 120,
        baseAttack: 40,
        evolutionLevel: 5,
    },
    {
        name: 'Tsunami Shark',
        element: 'Water',
        imageUrl: 'https://via.placeholder.com/200x200/4169E1/FFFFFF?text=Tsunami+Shark',
        baseHp: 140,
        baseAttack: 75,
        evolutionLevel: 9,
    },
    {
        name: 'Crystal Whale',
        element: 'Water',
        imageUrl: 'https://via.placeholder.com/200x200/4169E1/FFFFFF?text=Crystal+Whale',
        baseHp: 200,
        baseAttack: 30,
        evolutionLevel: 12,
    },
    // Grass
    {
        name: 'Grass Deer',
        element: 'Grass',
        imageUrl: 'https://via.placeholder.com/200x200/32CD32/FFFFFF?text=Grass+Deer',
        baseHp: 90,
        baseAttack: 55,
        evolutionLevel: 5,
    },
    {
        name: 'Elder Treant',
        element: 'Grass',
        imageUrl: 'https://via.placeholder.com/200x200/32CD32/FFFFFF?text=Elder+Treant',
        baseHp: 180,
        baseAttack: 40,
        evolutionLevel: 11,
    },
    {
        name: 'Forest Fairy',
        element: 'Grass',
        imageUrl: 'https://via.placeholder.com/200x200/32CD32/FFFFFF?text=Forest+Fairy',
        baseHp: 70,
        baseAttack: 90,
        evolutionLevel: 7,
    },
    // Electric
    {
        name: 'Electric Mouse',
        element: 'Electric',
        imageUrl: 'https://via.placeholder.com/200x200/FFD700/000000?text=Electric+Mouse',
        baseHp: 80,
        baseAttack: 60,
        evolutionLevel: 5,
    },
    {
        name: 'Thunder Cat',
        element: 'Electric',
        imageUrl: 'https://via.placeholder.com/200x200/FFD700/000000?text=Thunder+Cat',
        baseHp: 90,
        baseAttack: 65,
        evolutionLevel: 6,
    },
    {
        name: 'Volt Robot',
        element: 'Electric',
        imageUrl: 'https://via.placeholder.com/200x200/FFD700/000000?text=Volt+Robot',
        baseHp: 160,
        baseAttack: 55,
        evolutionLevel: 10,
    },
];

async function seedJapamons() {
    console.log('🦗 Seeding Japamons...');

    for (const j of JAPAMONS) {
        // Check if exists by name to avoid duplicates/overwrites of custom ones
        const exists = await prisma.japamon.findFirst({
            where: { name: j.name },
        });

        if (!exists) {
            await prisma.japamon.create({
                data: j,
            });
            console.log(`Created ${j.name}`);
        } else {
            console.log(`Skipped ${j.name} (exists)`);
        }
    }
}

seedJapamons()
    .catch(e => console.error(e))
    .finally(() => prisma.$disconnect());
