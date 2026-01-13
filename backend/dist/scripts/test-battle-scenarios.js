"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const axios_1 = __importDefault(require("axios"));
const client_1 = require("@prisma/client");
const adapter_better_sqlite3_1 = require("@prisma/adapter-better-sqlite3");
const path = __importStar(require("path"));
const dbUrl = process.env.DATABASE_URL || 'file:./prisma/dev.db';
const dbPath = dbUrl.replace('file:', '');
const absolutePath = path.isAbsolute(dbPath)
    ? dbPath
    : path.join(process.cwd(), dbPath);
const adapter = new adapter_better_sqlite3_1.PrismaBetterSqlite3({ url: absolutePath });
const prisma = new client_1.PrismaClient({ adapter });
const BASE_URL = 'http://localhost:3000';
const USERS = [
    { email: 'user_a@test.com', password: 'password123', name: 'User A', team: 1 },
    { email: 'user_b@test.com', password: 'password123', name: 'User B', team: 2 },
    { email: 'user_c@test.com', password: 'password123', name: 'User C', team: 1 },
    { email: 'user_d@test.com', password: 'password123', name: 'User D', team: 2 },
    { email: 'user_e@test.com', password: 'password123', name: 'User E', team: 1 },
    { email: 'user_f@test.com', password: 'password123', name: 'User F', team: 2 },
];
async function setupUser(user) {
    console.log(`Setting up ${user.name} (${user.email})...`);
    let token = '';
    let userId = 0;
    try {
        await axios_1.default.post(`${BASE_URL}/users/register`, {
            email: user.email,
            password: user.password,
            name: user.name,
        });
    }
    catch (e) {
        if (e.response?.status !== 409) {
            console.error(`Register failed for ${user.name}:`, e.message);
        }
    }
    const loginRes = await axios_1.default.post(`${BASE_URL}/auth/login`, {
        email: user.email,
        password: user.password,
    });
    token = loginRes.data.access_token;
    userId = loginRes.data.user.id;
    await prisma.user.update({
        where: { id: userId },
        data: {
            pkAccessUnlocked: true,
            gold: 10000
        }
    });
    const userJapamon = await prisma.userJapamon.findFirst({
        where: { userId }
    });
    let userJapamonId = userJapamon?.id;
    if (!userJapamon) {
        const newItem = await prisma.userJapamon.create({
            data: {
                userId,
                japamonId: 1,
                isActive: true
            }
        });
        userJapamonId = newItem.id;
    }
    return { token, userId, userJapamonId };
}
async function run1v1Test() {
    console.log('\n--- STARTING 1 vs 1 TEST ---');
    const userA = await setupUser(USERS[0]);
    const userB = await setupUser(USERS[1]);
    console.log('User A creating Solo room...');
    const createRes = await axios_1.default.post(`${BASE_URL}/battle-rooms/create`, {
        japamonId: 1,
        battleType: 'solo',
        level: 1
    }, { headers: { Authorization: `Bearer ${userA.token}` } });
    const room = createRes.data;
    console.log(`Room created: ${room.roomCode}`);
    console.log('User B joining...');
    await axios_1.default.post(`${BASE_URL}/battle-rooms/join`, {
        roomCode: room.roomCode,
        userJapamonId: userB.userJapamonId
    }, { headers: { Authorization: `Bearer ${userB.token}` } });
    const roomStatus = await axios_1.default.get(`${BASE_URL}/battle-rooms/${room.id}`, {
        headers: { Authorization: `Bearer ${userA.token}` }
    });
    console.log(`Room Status after join: ${roomStatus.data.status}`);
    console.log('User A starting battle...');
    try {
        await axios_1.default.post(`${BASE_URL}/battle-rooms/${room.id}/start`, {}, {
            headers: { Authorization: `Bearer ${userA.token}` }
        });
        console.log('Battle started successfully!');
    }
    catch (e) {
        console.error('Failed to start battle:', e.response?.data || e.message);
    }
    console.log('--- 1 vs 1 TEST COMPLETED ---\n');
}
async function run3v3Test() {
    console.log('\n--- STARTING 3 vs 3 TEST ---');
    const players = [];
    for (const u of USERS) {
        const setupData = await setupUser(u);
        if (!setupData.userJapamonId)
            throw new Error('Failed to get Japamon ID');
        players.push({
            ...setupData,
            userJapamonId: setupData.userJapamonId,
            team: u.team
        });
    }
    const owner = players[0];
    console.log('User A (Owner) creating Team room (3v3)...');
    const createRes = await axios_1.default.post(`${BASE_URL}/battle-rooms/create`, {
        japamonId: 1,
        battleType: 'team',
        level: 1
    }, { headers: { Authorization: `Bearer ${owner.token}` } });
    const room = createRes.data;
    console.log(`Room created: ${room.roomCode}`);
    for (let i = 1; i < players.length; i++) {
        const p = players[i];
        console.log(`User ${USERS[i].name} joining Team ${p.team}...`);
        await axios_1.default.post(`${BASE_URL}/battle-rooms/join`, {
            roomCode: room.roomCode,
            userJapamonId: p.userJapamonId,
            teamNumber: p.team
        }, { headers: { Authorization: `Bearer ${p.token}` } });
    }
    const roomStatus = await axios_1.default.get(`${BASE_URL}/battle-rooms/${room.id}`, {
        headers: { Authorization: `Bearer ${owner.token}` }
    });
    const team1 = roomStatus.data.teams.find((t) => t.teamNumber === 1);
    const team2 = roomStatus.data.teams.find((t) => t.teamNumber === 2);
    console.log(`Team 1 Members: ${team1?.members?.length || 0}`);
    console.log(`Team 2 Members: ${team2?.members?.length || 0}`);
    console.log('Owner starting battle...');
    try {
        await axios_1.default.post(`${BASE_URL}/battle-rooms/${room.id}/start`, {}, {
            headers: { Authorization: `Bearer ${owner.token}` }
        });
        console.log('3v3 Battle started successfully!');
    }
    catch (e) {
        console.error('Failed to start 3v3 battle:', e.response?.data || e.message);
    }
    console.log('--- 3 vs 3 TEST COMPLETED ---\n');
}
async function main() {
    try {
        console.log('Cleaning up previous test users...');
        const emails = USERS.map(u => u.email);
        const usersToDelete = await prisma.user.findMany({ where: { email: { in: emails } }, select: { id: true } });
        const userIds = usersToDelete.map(u => u.id);
        if (userIds.length > 0) {
            await prisma.teamMember.deleteMany({ where: { userId: { in: userIds } } });
            const rooms = await prisma.battleRoom.findMany({ where: { creatorId: { in: userIds } }, select: { id: true } });
            const roomIds = rooms.map(r => r.id);
            if (roomIds.length > 0) {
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
    }
    catch (e) {
        console.error('Test Script Error:', e);
    }
    finally {
        await prisma.$disconnect();
    }
}
main();
//# sourceMappingURL=test-battle-scenarios.js.map