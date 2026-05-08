// authorize.js  (run once to generate token.json)
const { google } = require("googleapis");
const fs = require("fs");
const path = require("path");
const readline = require("readline");
const dotenv = require("dotenv");

dotenv.config({ path: path.join(__dirname, ".env") });

const { CLIENT_ID, CLIENT_SECRET, REDIRECT_URI } = process.env;

const SCOPES = [
    "https://www.googleapis.com/auth/gmail.readonly",
    "https://www.googleapis.com/auth/gmail.modify",
];

const TOKEN_PATH = path.join(__dirname, "token.json");

async function authorize() {
    if (!CLIENT_ID || !CLIENT_SECRET || !REDIRECT_URI) {
        console.error("Missing CLIENT_ID, CLIENT_SECRET, or REDIRECT_URI in .env");
        process.exit(1);
    }

    console.log("CLIENT_ID loaded:", CLIENT_ID);

    const oAuth2Client = new google.auth.OAuth2(
        CLIENT_ID,
        CLIENT_SECRET,
        REDIRECT_URI
    );

    // Re-use existing token if still valid
    if (fs.existsSync(TOKEN_PATH)) {
        const savedTokens = JSON.parse(fs.readFileSync(TOKEN_PATH, "utf8"));
        oAuth2Client.setCredentials(savedTokens);
        try {
            await oAuth2Client.getAccessToken();
            console.log("Existing token is still valid – no need to re-authorise.");
            return;
        } catch (e) {
            console.warn(" Existing token is invalid or expired – re-authorising...");
        }
    }

    const authUrl = oAuth2Client.generateAuthUrl({
        access_type: "offline",
        prompt: "consent",
        scope: SCOPES,
    });

    console.log("\n=== Google OAuth2 Authorization ===\n");
    console.log("1. Open the following URL in a browser:");
    console.log(authUrl);
    console.log("\n2. Grant access and copy the authorization code that Google returns.\n");

    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    const code = await new Promise((resolve) =>
        rl.question("Paste the code here: ", resolve)
    );
    rl.close();

    try {
        const { tokens } = await oAuth2Client.getToken(code.trim());
        fs.writeFileSync(TOKEN_PATH, JSON.stringify(tokens, null, 2));
        console.log(`Token saved to ${TOKEN_PATH}`);
    } catch (err) {
        console.error(" Failed to retrieve token:", err.message);
    }
}

authorize();