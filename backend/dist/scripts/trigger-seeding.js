"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const axios_1 = __importDefault(require("axios"));
const API_URL = 'http://localhost:3000';
const ADMIN_EMAIL = 'admin@japamon.com';
const ADMIN_PASSWORD = 'admin123';
async function seedData() {
    try {
        console.log('Logging in...');
        const loginResponse = await axios_1.default.post(`${API_URL}/auth/login`, {
            email: ADMIN_EMAIL,
            password: ADMIN_PASSWORD,
        });
        const token = loginResponse.data.access_token;
        console.log('Logged in successfully.');
        const headers = { Authorization: `Bearer ${token}` };
        const levels = ['N5', 'N4'];
        for (const level of levels) {
            console.log(`\n--- Seeding ${level} Data ---`);
            try {
                console.log(`Seeding Kanji ${level}...`);
                const kanjiRes = await axios_1.default.post(`${API_URL}/kanji/seed/${level}`, {}, { headers });
                console.log(`Kanji ${level} Result:`, kanjiRes.data);
            }
            catch (e) {
                console.error(`Failed to seed Kanji ${level}:`, e.response?.data || e.message);
            }
            try {
                console.log(`Seeding Grammar ${level}...`);
                const grammarRes = await axios_1.default.post(`${API_URL}/grammar/seed/${level}`, {}, { headers });
                console.log(`Grammar ${level} Result:`, grammarRes.data);
            }
            catch (e) {
                console.error(`Failed to seed Grammar ${level}:`, e.response?.data || e.message);
            }
            try {
                console.log(`Seeding Vocab ${level}... (This may take a while)`);
                const vocabRes = await axios_1.default.post(`${API_URL}/vocab-cards/seed/${level}`, {}, {
                    headers,
                    timeout: 300000
                });
                console.log(`Vocab ${level} Result:`, vocabRes.data);
            }
            catch (e) {
                console.error(`Failed to seed Vocab ${level}:`, e.response?.data || e.message);
            }
        }
        console.log('\nSeeding process completed.');
    }
    catch (error) {
        console.error('Login failed or unexpected error:', error.response?.data || error.message);
    }
}
seedData();
//# sourceMappingURL=trigger-seeding.js.map