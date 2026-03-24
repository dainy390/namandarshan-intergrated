const API_BASE = 'https://json.freeastrologyapi.com';
const apiKey = 'FGL5y654lgaRlxguLrFdW9kVoE1IWVM91zWQhhQQ';

const payload = {
    year: 2026, month: 3, date: 21,
    hours: 6, minutes: 0, seconds: 0,
    latitude: 25.3176, longitude: 82.9739, timezone: 5.5,
    config: { observation_point: 'topocentric', ayanamsha: 'lahiri' }
};

const endpoints = [
    'yoga-durations', 'getsunriseandset', 'sunrise-sunset', 'lunarmonthinfo', 'lunar-month'
];

async function test() {
    for (const ep of endpoints) {
        try {
            const res = await fetch(`${API_BASE}/${ep}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'x-api-key': apiKey },
                body: JSON.stringify(payload)
            });
            const text = await res.text();
            console.log(`Endpoint ${ep}: Status ${res.status}, Output length: ${text.length}`);
            if (res.ok) {
                console.log(text.substring(0, 100));
            }
        } catch (e) {
            console.log(`Endpoint ${ep}: Error ${e.message}`);
        }
    }
}
test();
