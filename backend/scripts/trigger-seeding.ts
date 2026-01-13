import axios from 'axios';

const API_URL = 'http://localhost:3000';
const ADMIN_EMAIL = 'admin@japamon.com';
const ADMIN_PASSWORD = 'admin123';

async function seedData() {
    try {
        console.log('Logging in...');
        const loginResponse = await axios.post(`${API_URL}/auth/login`, {
            email: ADMIN_EMAIL,
            password: ADMIN_PASSWORD,
        });
        const token = loginResponse.data.access_token;
        console.log('Logged in successfully.');

        const headers = { Authorization: `Bearer ${token}` };

        const levels = ['N5', 'N4'];

        for (const level of levels) {
            console.log(`\n--- Seeding ${level} Data ---`);

            // 1. Kanji
            try {
                console.log(`Seeding Kanji ${level}...`);
                const kanjiRes = await axios.post(`${API_URL}/kanji/seed/${level}`, {}, { headers });
                console.log(`Kanji ${level} Result:`, kanjiRes.data);
            } catch (e: any) {
                console.error(`Failed to seed Kanji ${level}:`, e.response?.data || e.message);
            }

            // 2. Grammar
            try {
                console.log(`Seeding Grammar ${level}...`);
                const grammarRes = await axios.post(`${API_URL}/grammar/seed/${level}`, {}, { headers });
                console.log(`Grammar ${level} Result:`, grammarRes.data);
            } catch (e: any) {
                console.error(`Failed to seed Grammar ${level}:`, e.response?.data || e.message);
            }

            // 3. Vocab
            try {
                console.log(`Seeding Vocab ${level}... (This may take a while)`);
                // We might need to increase timeout for vocab seeding as it hits external API
                const vocabRes = await axios.post(`${API_URL}/vocab-cards/seed/${level}`, {}, {
                    headers,
                    timeout: 300000 // 5 minutes timeout
                });
                console.log(`Vocab ${level} Result:`, vocabRes.data);
            } catch (e: any) {
                console.error(`Failed to seed Vocab ${level}:`, e.response?.data || e.message);
            }
        }

        console.log('\nSeeding process completed.');

    } catch (error: any) {
        console.error('Login failed or unexpected error:', error.response?.data || error.message);
    }
}

seedData();
