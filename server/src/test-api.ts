import logger from "./common/config/logger";

const BASE_URL = "http://localhost:5000";

async function delay(ms: number) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

async function runTests() {
    console.log("=== Starting API Key & Rate Limiter Integration Tests ===");

    // 1. Wait for server to be healthy
    let healthy = false;
    for (let i = 0; i < 10; i++) {
        try {
            const res = await fetch(`${BASE_URL}/health`);
            if (res.status === 200) {
                healthy = true;
                console.log("[PASS] Server is healthy and reachable.");
                break;
            }
        } catch (err) {
            // Server not up yet
        }
        console.log("Waiting for server to start...");
        await delay(1000);
    }

    if (!healthy) {
        console.error("[FAIL] Server failed to start or respond to health check.");
        process.exit(1);
    }

    // Generate a unique email for test user to prevent duplicate keys
    const testEmail = `user_${Date.now()}@example.com`;
    const testPassword = "Password123!";
    const testName = "Test User";

    // 2. Register Test User
    console.log(`\n--- Registering user: ${testEmail} ---`);
    let registerRes = await fetch(`${BASE_URL}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: testName, email: testEmail, password: testPassword })
    });

    let registerData = await registerRes.json() as any;
    if (registerRes.status === 201) {
        console.log("[PASS] User registration succeeded.");
    } else {
        console.error("[FAIL] User registration failed:", registerData);
        process.exit(1);
    }

    // 3. Login User
    console.log(`\n--- Logging in user: ${testEmail} ---`);
    let loginRes = await fetch(`${BASE_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: testEmail, password: testPassword })
    });

    let loginData = await loginRes.json() as any;
    if (loginRes.status === 200 && loginData.data?.accessToken) {
        console.log("[PASS] Login succeeded.");
    } else {
        console.error("[FAIL] Login failed:", loginData);
        process.exit(1);
    }

    const token = loginData.data.accessToken;
    const authHeader = { "Authorization": `Bearer ${token}` };

    // 4. Create an API Key
    console.log("\n--- Creating a fresh API Key (Max Tokens: 5, Refill Rate: 1) ---");
    let createKeyRes = await fetch(`${BASE_URL}/api/apikey`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            ...authHeader
        },
        body: JSON.stringify({
            name: "Verification Key",
            maxTokens: 5,
            refillRate: 1
        })
    });

    let createKeyData = await createKeyRes.json() as any;
    if (createKeyRes.status === 201 && createKeyData.data?.apiKey?.apikey) {
        console.log("[PASS] API Key creation succeeded.");
    } else {
        console.error("[FAIL] API Key creation failed:", createKeyData);
        process.exit(1);
    }

    const apiKey = createKeyData.data.apiKey.apikey;
    console.log(`Generated API Key: ${apiKey}`);

    // 5. Test Rate Limiter (Max Tokens: 5)
    console.log("\n--- Testing Rate Limiter (Hitting /api/test-limit 7 times in rapid succession) ---");
    
    // We expect 5 successes and 2 rate-limited failures (429)
    let successCount = 0;
    let failCount = 0;

    for (let i = 1; i <= 7; i++) {
        const res = await fetch(`${BASE_URL}/api/test-limit`, {
            method: "GET",
            headers: { "x-api-key": apiKey }
        });

        const status = res.status;
        const limitHeader = res.headers.get("x-ratelimit-limit");
        const remainingHeader = res.headers.get("x-ratelimit-remaining");
        const retryHeader = res.headers.get("x-ratelimit-retry-after");

        console.log(`Request #${i}: Status = ${status}, Limit = ${limitHeader}, Remaining = ${remainingHeader}, Retry-After = ${retryHeader}`);

        if (status === 200) {
            successCount++;
        } else if (status === 429) {
            failCount++;
        } else {
            console.error(`[FAIL] Unexpected response status: ${status}`);
        }
    }

    console.log(`\nSummary: Successes = ${successCount}, Failures = ${failCount}`);

    if (successCount === 5 && failCount === 2) {
        console.log("\n[SUCCESS] Rate limiter successfully allowed exactly 5 requests and blocked 2 requests! No off-by-one errors.");
    } else {
        console.error(`\n[FAIL] Rate limiter did not behave as expected (Expected 5 successes, 2 failures).`);
        process.exit(1);
    }

    console.log("\n=== Integration Tests Completed Successfully ===");
    process.exit(0);
}

runTests().catch(err => {
    console.error("Test execution threw error:", err);
    process.exit(1);
});
