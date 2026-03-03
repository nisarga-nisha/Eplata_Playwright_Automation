// utils/testGmail.js
// Tests the Gmail API connection and verifies OTP detection

const { initializeGmailAPI, getOtpFromGmail } = require("../gmail/gmailOtpReader");

async function testGmailConnection() {
    try {
        console.log("Testing Gmail API connection...\n");
        await initializeGmailAPI();

        console.log("Checking for recent unread emails (last 5 minutes)...\n");

        try {
            const otp = await getOtpFromGmail({
                maxRetries: 3,
                retryDelay: 2000,
                maxAgeMinutes: 5,
            });

            console.log("TEST PASSED!");
            console.log(`Found OTP: ${otp}\n`);
        } catch (error) {
            if (error.message.includes("OTP not received")) {
                console.log("CONNECTION WORKS!");
                console.log("(No OTP emails in last 5 minutes – this is normal)\n");
                console.log("To test OTP extraction:");
                console.log("  1. Trigger a login on your app");
                console.log("  2. Run: npx playwright test tests/login.spec.js --headed\n");
            } else {
                throw error;
            }
        }
    } catch (error) {
        console.error("\nTEST FAILED!");
        console.error(`Error: ${error.message}\n`);

        if (error.message.includes("invalid_grant")) {
            console.error("FIX: Your refresh token has expired.");
            console.error("  1. Go to: https://developers.google.com/oauthplayground/");
            console.error("  2. Click Settings → Use your own OAuth credentials");
            console.error("  3. Enter your client_id and client_secret");
            console.error("  4. Select Gmail API v1 → gmail.readonly");
            console.error("  5. Authorize and copy the refresh token");
            console.error("  6. Update token.json with the new refresh token\n");
        }

        process.exit(1);
    }
}

testGmailConnection();