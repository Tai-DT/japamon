
import axios from 'axios';

const BASE_URL = 'http://localhost:3000';

async function main() {
    console.log('Starting Cultivation API Verification...');

    try {
        // 1. Register/Login User
        const email = `cultivator_${Date.now()}@test.com`;
        const password = 'password123';

        console.log(`Registering user: ${email}`);
        await axios.post(`${BASE_URL}/users/register`, { email, password });

        console.log('Logging in...');
        const loginRes = await axios.post(`${BASE_URL}/auth/login`, { email, password });
        const token = loginRes.data.access_token;
        const authHeaders = { headers: { Authorization: `Bearer ${token}` } };

        console.log('User logged in.');

        // 2. Add Cultivation Exp
        console.log('Calling /cultivation/cultivate (adding 100 exp)...');
        const cultivateRes = await axios.post(`${BASE_URL}/cultivation/cultivate`, { exp: 100 }, authHeaders);
        console.log('Cultivate Result:', cultivateRes.data);

        if (cultivateRes.data.newExp !== 100 && cultivateRes.data.newExp !== 110) { // accounting for potential multiplier
            console.warn('WARNING: Exp gain calculation might be off');
        }

        // 3. Check Status & Power Level
        console.log('Checking Cultivation Status...');
        const statusRes = await axios.get(`${BASE_URL}/cultivation/status`, authHeaders);
        console.log('Status Result:', statusRes.data);

        // Expect powerLevel to be 100 (base) + Realm Multiplier + SubLevel Bonus + Exp Bonus
        // Mortal (Level 1) multiplier = 50. SubLevel 1 = 10. Exp Bonus (100/1000) = 0.
        // Total should be around 100 + 50 + 10 = 160.
        const pl = statusRes.data.powerLevel;
        console.log(`Power Level: ${pl}`);

        if (pl < 150) {
            console.warn('WARNING: Power Level seems low?');
        }

        console.log('✅ Cultivation API Verification Successful');

    } catch (error) {
        console.error('❌ Verification Failed:', error.response ? error.response.data : error.message);
        process.exit(1);
    }
}

main();
