
import axios from 'axios';
import { PrismaClient } from '@prisma/client';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import Database from 'better-sqlite3';
import * as path from 'path';

const dbUrl = process.env.DATABASE_URL || 'file:./prisma/dev.db';
const dbPath = dbUrl.replace('file:', '');
const absolutePath = path.isAbsolute(dbPath)
    ? dbPath
    : path.join(process.cwd(), dbPath);

const adapter = new PrismaBetterSqlite3({ url: absolutePath });
const prisma = new PrismaClient({ adapter });

const BASE_URL = 'http://localhost:3000';

const USERS = [
    { email: 'user_a@test.com', password: 'password123', name: 'User A', team: 1 },
    { email: 'user_b@test.com', password: 'password123', name: 'User B', team: 2 },
    { email: 'user_c@test.com', password: 'password123', name: 'User C', team: 1 },
    { email: 'user_d@test.com', password: 'password123', name: 'User D', team: 2 },
    { email: 'user_e@test.com', password: 'password123', name: 'User E', team: 1 },
    { email: 'user_f@test.com', password: 'password123', name: 'User F', team: 2 },
];

async function setupUser(user: any) {
    console.log(`Setting up ${user.name} (${user.email})...`);

    // 1. Register or Login
    let token = '';
    let userId = 0;

    try {
        await axios.post(`${BASE_URL}/users/register`, {
            email: user.email,
            password: user.password,
            name: user.name,
        });
    } catch (e: any) {
        if (e.response?.status !== 409) { // Ignore "already exists"
            console.error(`Register failed for ${user.name}:`, e.message);
        }
    }

    const loginRes = await axios.post(`${BASE_URL}/auth/login`, {
        email: user.email,
        password: user.password,
    });
    token = loginRes.data.access_token;
    userId = loginRes.data.user.id;

    // 2. Database Hacks: Unlock PK & Ensure Japamon
    // Using Prisma directly to bypass game logic restrictions for testing
    await prisma.user.update({
        where: { id: userId },
        data: {
            pkAccessUnlocked: true,
            gold: 10000 // Give some gold just in case
        }
    });

    // Ensure starter Japamon
    const userJapamon = await prisma.userJapamon.findFirst({
        where: { userId }
    });

    let userJapamonId = userJapamon?.id;

    if (!userJapamon) {
        // Manually add starter
        const newItem = await prisma.userJapamon.create({
            data: {
                userId,
                japamonId: 1, // Charizard/Starter
                isActive: true
            }
        });
        userJapamonId = newItem.id;
    }

    return { token, userId, userJapamonId };
}

async function run1v1Test() {
    console.log('\n--- STARTING 1 vs 1 TEST ---');
    const userA = await setupUser(USERS[0]); // Team 1
    const userB = await setupUser(USERS[1]); // Team 2 if Team mode, or just opponent in Solo

    // User A creates Room (Solo Mode for 1v1 typically, or Team with 1 per side)
    // Let's test "Solo" mode for 1v1
    console.log('User A creating Solo room...');
    const createRes = await axios.post(`${BASE_URL}/battle-rooms/create`, {
        japamonId: 1, // ID of the Japamon Species
        // Controller: body.japamonId. Service: createRoom(userId, japamonId...)
        // Service line 46: const japamon = await this.prisma.japamon.findUnique({ where: { id: japamonId } });
        // So it expects SPECIES ID.
        battleType: 'solo',
        level: 1
    }, { headers: { Authorization: `Bearer ${userA.token}` } });

    const room = createRes.data;
    console.log(`Room created: ${room.roomCode}`);

    // User B joins
    console.log('User B joining...');
    await axios.post(`${BASE_URL}/battle-rooms/join`, {
        roomCode: room.roomCode,
        userJapamonId: userB.userJapamonId
    }, { headers: { Authorization: `Bearer ${userB.token}` } });

    // Verify status
    const roomStatus = await axios.get(`${BASE_URL}/battle-rooms/${room.id}`, {
        headers: { Authorization: `Bearer ${userA.token}` }
    });
    console.log(`Room Status after join: ${roomStatus.data.status}`);

    // Start Battle
    console.log('User A starting battle...');
    try {
        await axios.post(`${BASE_URL}/battle-rooms/${room.id}/start`, {}, {
            headers: { Authorization: `Bearer ${userA.token}` }
        });
        console.log('Battle started successfully!');
    } catch (e: any) {
        console.error('Failed to start battle:', e.response?.data || e.message);
    }

    console.log('--- 1 vs 1 TEST COMPLETED ---\n');
}

async function run3v3Test() {
    console.log('\n--- STARTING 3 vs 3 TEST ---');
    // Prepare all 6 users, explicitly defined array type
    const players: { token: string; userId: number; userJapamonId: number; team: number }[] = [];

    for (const u of USERS) {
        const setupData = await setupUser(u);
        if (!setupData.userJapamonId) throw new Error('Failed to get Japamon ID');
        players.push({
            ...setupData,
            userJapamonId: setupData.userJapamonId,
            team: u.team
        });
    }

    const owner = players[0];

    // Owner creates Team Room
    console.log('User A (Owner) creating Team room (3v3)...');
    const createRes = await axios.post(`${BASE_URL}/battle-rooms/create`, {
        japamonId: 1,
        battleType: 'team',
        level: 1
    }, { headers: { Authorization: `Bearer ${owner.token}` } });

    const room = createRes.data;
    console.log(`Room created: ${room.roomCode}`);

    // Others Join
    for (let i = 1; i < players.length; i++) {
        const p = players[i];
        console.log(`User ${USERS[i].name} joining Team ${p.team}...`);
        await axios.post(`${BASE_URL}/battle-rooms/join`, {
            roomCode: room.roomCode,
            userJapamonId: p.userJapamonId,
            teamNumber: p.team
        }, { headers: { Authorization: `Bearer ${p.token}` } });
    }

    // Check Room State
    const roomStatus = await axios.get(`${BASE_URL}/battle-rooms/${room.id}`, {
        headers: { Authorization: `Bearer ${owner.token}` }
    });

    // Log Team Counts
    const team1 = roomStatus.data.teams.find((t: any) => t.teamNumber === 1);
    const team2 = roomStatus.data.teams.find((t: any) => t.teamNumber === 2);
    console.log(`Team 1 Members: ${team1?.members?.length || 0}`);
    console.log(`Team 2 Members: ${team2?.members?.length || 0}`);

    // Start Battle
    console.log('Owner starting battle...');
    try {
        await axios.post(`${BASE_URL}/battle-rooms/${room.id}/start`, {}, {
            headers: { Authorization: `Bearer ${owner.token}` }
        });
        console.log('3v3 Battle started successfully!');
    } catch (e: any) {
        console.error('Failed to start 3v3 battle:', e.response?.data || e.message);
    }

    console.log('--- 3 vs 3 TEST COMPLETED ---\n');
}

async function main() {
    try {
        // Cleanup first
        console.log('Cleaning up previous test users...');
        const emails = USERS.map(u => u.email);
        const usersToDelete = await prisma.user.findMany({ where: { email: { in: emails } }, select: { id: true } });
        const userIds = usersToDelete.map(u => u.id);

        if (userIds.length > 0) {
            // Delete dependencies
            await prisma.teamMember.deleteMany({ where: { userId: { in: userIds } } });
            // Rooms created by these users (need to delete teams first? Yes, cascading often handles it, but safer manually)
            // But Team depends on BattleRoom. If we delete BattleRoom, typically cascading deletes Teams. 
            // EXCEPT if relation integrity prevents it.
            // Let's try deleting BattleRooms where creator in userIds.
            // But TeamMember references UserJapamon? 
            // Safe order: TeamMember -> (Team) -> BattleRoom -> UserJapamon -> User

            // Delete Rooms created by them (and their teams/members if cascade, but members already deleted above)
            // Actually, we need to delete Rooms created by these users.

            // Find rooms created by them
            const rooms = await prisma.battleRoom.findMany({ where: { creatorId: { in: userIds } }, select: { id: true } });
            const roomIds = rooms.map(r => r.id);

            if (roomIds.length > 0) {
                // Delete Teams in these rooms (if not cascaded)
                // Delete TeamMembers in these rooms (might include other users? No, this is isolated test env ideally)
                await prisma.teamMember.deleteMany({ where: { team: { battleRoomId: { in: roomIds } } } });
                await prisma.team.deleteMany({ where: { battleRoomId: { in: roomIds } } });
                await prisma.battleRoom.deleteMany({ where: { id: { in: roomIds } } });
            }

            await prisma.userJapamon.deleteMany({ where: { userId: { in: userIds } } });
            await prisma.user.deleteMany({ where: { id: { in: userIds } } });
        }
        console.log('Cleanup complete.');

        await run1v1Test();
        await run3v3Test();
    } catch (e) {
        console.error('Test Script Error:', e);
    } finally {
        await prisma.$disconnect();
    }
}

main();
