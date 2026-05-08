// gmail/gmailOtpReader.js
const { google } = require("googleapis");
const fs = require("fs");
const path = require("path");
const dotenv = require("dotenv");

dotenv.config({ path: path.join(process.cwd(), ".env") });

const TOKEN_PATH = path.join(process.cwd(), "token.json");

let gmailClient;

/* =========================================================
INITIALIZE GMAIL API
   ========================================================= */
async function initializeGmailAPI() {
    const { CLIENT_ID, CLIENT_SECRET, REDIRECT_URI } = process.env;

    if (!CLIENT_ID || !CLIENT_SECRET || !REDIRECT_URI) {
        throw new Error(" Missing CLIENT_ID, CLIENT_SECRET, or REDIRECT_URI in .env");
    }

    if (!fs.existsSync(TOKEN_PATH)) {
        throw new Error( `token.json not found at ${TOKEN_PATH}. Run 'node authorize.js' first.` );
    }

    const oAuth2Client = new google.auth.OAuth2(
        CLIENT_ID,
        CLIENT_SECRET,
        REDIRECT_URI
    );

    const token = JSON.parse(fs.readFileSync(TOKEN_PATH, "utf8"));
    oAuth2Client.setCredentials(token);

    gmailClient = google.gmail({ version: "v1", auth: oAuth2Client });
    console.log(" Gmail API initialized successfully");
}

/* =========================================================
   FETCH OTP FROM GMAIL
   ========================================================= */
async function getOtpFromGmail({
    maxRetries = 10,
    retryDelay = 3000,
    maxAgeMinutes = 5,
} = {}) {
    if (!gmailClient) {
        throw new Error("Gmail API not initialized. Call initializeGmailAPI() first.");
    }

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
        console.log(`[Gmail] Attempt ${attempt}/${maxRetries}`);

        const response = await gmailClient.users.messages.list({
            userId: "me",
            q: `is:unread newer_than:${maxAgeMinutes}m`,
            maxResults: 5,
        });

        const messages = response?.data?.messages;
        if (!messages || messages.length === 0) {
            console.log("[Gmail] No OTP email found yet...");
            await _delay(retryDelay);
            continue;
        }

        for (const msg of messages) {
            const message = await gmailClient.users.messages.get({
                userId: "me",
                id: msg.id,
            });

            const headers = message.data.payload.headers;
            const subject =
                headers.find((h) => h.name === "Subject")?.value || "";

            console.log(`[Gmail] Checking email subject: ${subject}`);

            const otpMatch = subject.match(/\b\d{6}\b/);
            if (otpMatch) {
                const otp = otpMatch[0];
                console.log(`[Gmail]  OTP FOUND: ${otp}`);

                // Mark as read so it's not picked up again
                await gmailClient.users.messages.modify({
                    userId: "me",
                    id: msg.id,
                    requestBody: { removeLabelIds: ["UNREAD"] },
                });

                return otp;
            }
        }

        await _delay(retryDelay);
    }

    throw new Error("[Gmail] OTP not received within time limit");
}

function _delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

module.exports = { initializeGmailAPI, getOtpFromGmail };