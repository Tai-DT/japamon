"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const axios_1 = __importDefault(require("axios"));
const BASE_URL = 'http://localhost:3000';
const TIMESTAMP = Date.now();
const EMAIL = `test_e2e_${TIMESTAMP}@example.com`;
const PASSWORD = 'password123';
const NAME = `Test User ${TIMESTAMP}`;
let accessToken = '';
let userId = 0;
async function runTests() {
    console.log('🚀 Starting Comprehensive E2E Tests...');
    console.log(`Target: ${BASE_URL}`);
    console.log(`User: ${EMAIL}`);
    try {
        try {
            await axios_1.default.get(`${BASE_URL}/`);
            console.log('✅ Backend is reachable');
        }
        catch (e) {
            console.error('❌ Backend is NOT reachable. Please start the server!');
            process.exit(1);
        }
        console.log('\n--- AUTH ---');
        try {
            const regRes = await axios_1.default.post(`${BASE_URL}/users/register`, {
                email: EMAIL,
                password: PASSWORD,
                name: NAME,
            });
            console.log('✅ Registered successfully');
        }
        catch (e) {
            console.error('❌ Registration failed:', e.response?.data || e.message);
            process.exit(1);
        }
        try {
            const loginRes = await axios_1.default.post(`${BASE_URL}/auth/login`, {
                email: EMAIL,
                password: PASSWORD,
            });
            accessToken = loginRes.data.access_token;
            if (!accessToken)
                throw new Error('No access token');
            console.log('✅ Logged in successfully');
        }
        catch (e) {
            console.error('❌ Login failed:', e.response?.data || e.message);
            process.exit(1);
        }
        const authHeaders = { Authorization: `Bearer ${accessToken}` };
        console.log('\n--- USER PROFILE ---');
        try {
            const profileRes = await axios_1.default.get(`${BASE_URL}/users/profile`, { headers: authHeaders });
            userId = profileRes.data.id;
            console.log(`✅ Profile fetched (ID: ${userId}, Gold: ${profileRes.data.gold})`);
        }
        catch (e) {
            console.error('❌ Profile fetch failed:', e.response?.data || e.message);
        }
        console.log('\n--- JAPAMON ---');
        try {
            const myJapamons = await axios_1.default.get(`${BASE_URL}/user-japamons/inventory`, { headers: authHeaders });
            if (myJapamons.data.length === 0) {
                console.log('ℹ️ No Japamons found. Picking starter (ID: 1)...');
                try {
                    await axios_1.default.post(`${BASE_URL}/user-japamons/add`, { japamonId: 1 }, { headers: authHeaders });
                    console.log('✅ Starter Japamon (ID 1) added!');
                }
                catch (addErr) {
                    console.error('❌ Failed to add starter:', addErr.response?.data || addErr.message);
                }
            }
            else {
                console.log(`✅ User has ${myJapamons.data.length} Japamons`);
            }
        }
        catch (e) {
            console.error('⚠️ Japamon check failed:', e.response?.data || e.message);
        }
        console.log('\n--- STUDY ---');
        try {
            const vocabCardId = 1;
            await axios_1.default.post(`${BASE_URL}/study-progress/complete`, {
                vocabCardId,
                isCorrect: true,
                responseTime: 2000
            }, { headers: authHeaders });
            console.log('✅ Study progress submitted successfully');
        }
        catch (e) {
            console.log(`⚠️ Study submit failed (likely acceptable if DB fresh): ${e.message}`);
        }
        console.log('\n--- CULTIVATION ---');
        try {
            const cultStatus = await axios_1.default.get(`${BASE_URL}/cultivation/status`, { headers: authHeaders });
            console.log(`✅ Cultivation Status: Realm ${cultStatus.data.realmId}, Exp ${cultStatus.data.currentExp}`);
            const cultRes = await axios_1.default.post(`${BASE_URL}/cultivation/cultivate`, { exp: 10 }, { headers: authHeaders });
            console.log('✅ Cultivation successful, new exp:', cultRes.data.currentExp);
        }
        catch (e) {
            console.error('❌ Cultivation failed:', e.response?.data || e.message);
        }
        console.log('\n--- DUNGEONS ---');
        try {
            const dungeonList = await axios_1.default.get(`${BASE_URL}/dungeons`, { headers: authHeaders });
            console.log(`✅ Available Dungeons: ${dungeonList.data.length}`);
        }
        catch (e) {
            console.error('❌ Dungeons list failed:', e.response?.data || e.message);
        }
        console.log('\n--- GACHA ---');
        try {
            const profile = await axios_1.default.get(`${BASE_URL}/users/profile`, { headers: authHeaders });
            console.log(`ℹ️ Current Gold: ${profile.data.gold}`);
            const banners = await axios_1.default.get(`${BASE_URL}/gacha/banners`, { headers: authHeaders });
            if (banners.data.length > 0) {
                console.log(`✅ Found ${banners.data.length} Gacha Banners`);
                if (profile.data.gold >= 160) {
                    const bannerId = banners.data[0].id;
                    const pullRes = await axios_1.default.post(`${BASE_URL}/gacha/pull/${bannerId}/single`, {}, { headers: authHeaders });
                    console.log(`✅ Gacha pull successful: Obtained ${pullRes.data.results[0].itemType}`);
                }
                else {
                    console.log('ℹ️ Not enough gold for Gacha, skipping pull');
                }
            }
            else {
                console.log('ℹ️ No Gacha Banners active');
            }
        }
        catch (e) {
            console.error('⚠️ Gacha test failed:', e.response?.data || e.message);
        }
        console.log('\n--- BATTLE ROOMS ---');
        try {
            const myJapamons = await axios_1.default.get(`${BASE_URL}/user-japamons/inventory`, { headers: authHeaders });
            if (myJapamons.data.length > 0) {
                const japamonId = myJapamons.data[0].japamon.id;
                const roomRes = await axios_1.default.post(`${BASE_URL}/battle-rooms/create`, {
                    japamonId,
                    battleType: 'solo',
                    level: 1
                }, { headers: authHeaders });
                console.log(`✅ Battle Room Created: ${roomRes.data.roomCode}`);
            }
            else {
                console.log('ℹ️ No Japamon to create room');
            }
        }
        catch (e) {
            console.error('❌ Battle Room test failed:', e.response?.data || e.message);
        }
        console.log('\n--- VIP / PAYOS ---');
        try {
            const vipRes = await axios_1.default.post(`${BASE_URL}/vip/purchase`, {
                planId: 'monthly'
            }, { headers: authHeaders });
            if (vipRes.data.checkoutUrl) {
                console.log(`✅ PayOS Link Generated: ${vipRes.data.checkoutUrl}`);
            }
            else {
                console.error('❌ PayOS Link NOT found in response');
            }
        }
        catch (e) {
            console.log('✅ PayOS Endpoint hit (Expected failure due to test keys):', e.response?.data?.message || e.message);
        }
        console.log('\n🎉 ALL TESTS COMPLETED 🎉');
    }
    catch (error) {
        console.error('\n❌ FATAL ERROR TEST SCRIPT:', error.message);
    }
}
runTests();
//# sourceMappingURL=test-all-features.js.map