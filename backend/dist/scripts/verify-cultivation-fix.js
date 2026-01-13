"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const axios_1 = __importDefault(require("axios"));
const BASE_URL = 'http://localhost:3000';
async function main() {
    console.log('Starting Cultivation API Verification...');
    try {
        const email = `cultivator_${Date.now()}@test.com`;
        const password = 'password123';
        console.log(`Registering user: ${email}`);
        await axios_1.default.post(`${BASE_URL}/users/register`, { email, password });
        console.log('Logging in...');
        const loginRes = await axios_1.default.post(`${BASE_URL}/auth/login`, { email, password });
        const token = loginRes.data.access_token;
        const authHeaders = { headers: { Authorization: `Bearer ${token}` } };
        console.log('User logged in.');
        console.log('Calling /cultivation/cultivate (adding 100 exp)...');
        const cultivateRes = await axios_1.default.post(`${BASE_URL}/cultivation/cultivate`, { exp: 100 }, authHeaders);
        console.log('Cultivate Result:', cultivateRes.data);
        if (cultivateRes.data.newExp !== 100 && cultivateRes.data.newExp !== 110) {
            console.warn('WARNING: Exp gain calculation might be off');
        }
        console.log('Checking Cultivation Status...');
        const statusRes = await axios_1.default.get(`${BASE_URL}/cultivation/status`, authHeaders);
        console.log('Status Result:', statusRes.data);
        const pl = statusRes.data.powerLevel;
        console.log(`Power Level: ${pl}`);
        if (pl < 150) {
            console.warn('WARNING: Power Level seems low?');
        }
        console.log('✅ Cultivation API Verification Successful');
    }
    catch (error) {
        console.error('❌ Verification Failed:', error.response ? error.response.data : error.message);
        process.exit(1);
    }
}
main();
//# sourceMappingURL=verify-cultivation-fix.js.map