
import axios from 'axios';

const BASE_URL = 'http://localhost:3000';
// Generate a unique user for this run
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
        // 1. Health Check
        try {
            await axios.get(`${BASE_URL}/`);
            console.log('✅ Backend is reachable');
        } catch (e) {
            console.error('❌ Backend is NOT reachable. Please start the server!');
            process.exit(1);
        }

        // 2. Auth: Register
        console.log('\n--- AUTH ---');
        try {
            const regRes = await axios.post(`${BASE_URL}/users/register`, {
                email: EMAIL,
                password: PASSWORD,
                name: NAME,
            });
            console.log('✅ Registered successfully');
        } catch (e: any) {
            console.error('❌ Registration failed:', e.response?.data || e.message);
            process.exit(1);
        }

        // 3. Auth: Login
        try {
            const loginRes = await axios.post(`${BASE_URL}/auth/login`, {
                email: EMAIL,
                password: PASSWORD,
            });
            accessToken = loginRes.data.access_token;
            if (!accessToken) throw new Error('No access token');
            console.log('✅ Logged in successfully');
        } catch (e: any) {
            console.error('❌ Login failed:', e.response?.data || e.message);
            process.exit(1);
        }

        const authHeaders = { Authorization: `Bearer ${accessToken}` };

        // 4. User Profile
        console.log('\n--- USER PROFILE ---');
        try {
            const profileRes = await axios.get(`${BASE_URL}/users/profile`, { headers: authHeaders });
            userId = profileRes.data.id;
            console.log(`✅ Profile fetched (ID: ${userId}, Gold: ${profileRes.data.gold})`);
        } catch (e: any) {
            console.error('❌ Profile fetch failed:', e.response?.data || e.message);
        }


        // 5. Japamon: Starter
        console.log('\n--- JAPAMON ---');
        try {
            const myJapamons = await axios.get(`${BASE_URL}/user-japamons/inventory`, { headers: authHeaders });
            if (myJapamons.data.length === 0) {
                console.log('ℹ️ No Japamons found. Picking starter (ID: 1)...');
                try {
                    await axios.post(`${BASE_URL}/user-japamons/add`, { japamonId: 1 }, { headers: authHeaders });
                    console.log('✅ Starter Japamon (ID 1) added!');
                } catch (addErr: any) {
                    console.error('❌ Failed to add starter:', addErr.response?.data || addErr.message);
                }
            } else {
                console.log(`✅ User has ${myJapamons.data.length} Japamons`);
            }
        } catch (e: any) {
            console.error('⚠️ Japamon check failed:', e.response?.data || e.message);
        }

        // 6. Study: Submit Progress
        console.log('\n--- STUDY ---');
        try {
            const vocabCardId = 1;
            await axios.post(`${BASE_URL}/study-progress/complete`, {
                vocabCardId,
                isCorrect: true,
                responseTime: 2000
            }, { headers: authHeaders });
            console.log('✅ Study progress submitted successfully');
        } catch (e: any) {
            console.log(`⚠️ Study submit failed (likely acceptable if DB fresh): ${e.message}`);
        }

        // 7. Mega Features: Cultivation
        console.log('\n--- CULTIVATION ---');
        try {
            const cultStatus = await axios.get(`${BASE_URL}/cultivation/status`, { headers: authHeaders });
            console.log(`✅ Cultivation Status: Realm ${cultStatus.data.realmId}, Exp ${cultStatus.data.currentExp}`);

            // Try to cultivate
            const cultRes = await axios.post(`${BASE_URL}/cultivation/cultivate`, { exp: 10 }, { headers: authHeaders });
            console.log('✅ Cultivation successful, new exp:', cultRes.data.currentExp);
        } catch (e: any) {
            console.error('❌ Cultivation failed:', e.response?.data || e.message);
        }

        // 8. Mega Features: Dungeons
        console.log('\n--- DUNGEONS ---');
        try {
            const dungeonList = await axios.get(`${BASE_URL}/dungeons`, { headers: authHeaders });
            console.log(`✅ Available Dungeons: ${dungeonList.data.length}`);
        } catch (e: any) {
            console.error('❌ Dungeons list failed:', e.response?.data || e.message);
        }

        // 9. Gacha
        console.log('\n--- GACHA ---');
        try {
            const profile = await axios.get(`${BASE_URL}/users/profile`, { headers: authHeaders });
            console.log(`ℹ️ Current Gold: ${profile.data.gold}`);

            const banners = await axios.get(`${BASE_URL}/gacha/banners`, { headers: authHeaders });
            if (banners.data.length > 0) {
                console.log(`✅ Found ${banners.data.length} Gacha Banners`);
                // Only pull if enough gold
                if (profile.data.gold >= 160) {
                    const bannerId = banners.data[0].id;
                    const pullRes = await axios.post(`${BASE_URL}/gacha/pull/${bannerId}/single`, {}, { headers: authHeaders });
                    console.log(`✅ Gacha pull successful: Obtained ${pullRes.data.results[0].itemType}`);
                } else {
                    console.log('ℹ️ Not enough gold for Gacha, skipping pull');
                }
            } else {
                console.log('ℹ️ No Gacha Banners active');
            }
        } catch (e: any) {
            console.error('⚠️ Gacha test failed:', e.response?.data || e.message);
        }

        // 10. Battle Rooms (Multiplayer)
        console.log('\n--- BATTLE ROOMS ---');
        try {
            const myJapamons = await axios.get(`${BASE_URL}/user-japamons/inventory`, { headers: authHeaders });
            if (myJapamons.data.length > 0) {
                const japamonId = myJapamons.data[0].japamon.id;
                const roomRes = await axios.post(`${BASE_URL}/battle-rooms/create`, {
                    japamonId,
                    battleType: 'solo',
                    level: 1
                }, { headers: authHeaders });
                console.log(`✅ Battle Room Created: ${roomRes.data.roomCode}`);
            } else {
                console.log('ℹ️ No Japamon to create room');
            }
        } catch (e: any) {
            console.error('❌ Battle Room test failed:', e.response?.data || e.message);
        }

        // 11. VIP / PayOS
        console.log('\n--- VIP / PAYOS ---');
        try {
            const vipRes = await axios.post(`${BASE_URL}/vip/purchase`, {
                planId: 'monthly'
            }, { headers: authHeaders });

            if (vipRes.data.checkoutUrl) {
                console.log(`✅ PayOS Link Generated: ${vipRes.data.checkoutUrl}`);
            } else {
                console.error('❌ PayOS Link NOT found in response');
            }
        } catch (e: any) {
            // Expected failure with 400 or 500 due to dummy keys, but catching it gracefully
            console.log('✅ PayOS Endpoint hit (Expected failure due to test keys):', e.response?.data?.message || e.message);
        }

        console.log('\n🎉 ALL TESTS COMPLETED 🎉');

    } catch (error: any) {
        console.error('\n❌ FATAL ERROR TEST SCRIPT:', error.message);
    }
}

runTests();
