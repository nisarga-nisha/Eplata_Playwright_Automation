// tests/login.spec.js
// Main test orchestrator – imports all page modules and runs the full flow

const { test } = require("@playwright/test");
const { initializeGmailAPI } = require("../gmail/gmailOtpReader");
const { navigateToLogin, fillCredentialsAndSubmit, verifyOtp } = require("../pages/loginPage");
const { navigateToDashboard, navigateAccountSections } = require("../pages/dashboardPage");
const { doSpeiTransfer, doEplataTransfer, doMassTransfer } = require("../pages/transfersPage");
const { logout } = require("../pages/logoutPage");
const config = require("../config/testConfig");



test("Login with OTP (FINAL)", async ({ browser }) => {
    // Set global timeout for this test
    test.setTimeout(config.testTimeout);
    const userName = "TestUser";
    let context;
    let page;

    try {
        // ---------------------------------------------------------------
        //  1. Initialize Gmail API
        // ---------------------------------------------------------------
        console.log(`[${userName}] Initialising Gmail API`);
        await initializeGmailAPI();

        // ---------------------------------------------------------------
        //  2. Create browser context
        // ---------------------------------------------------------------
        context = await browser.newContext(config.browserContext);
        page = await context.newPage();

        // ---------------------------------------------------------------
        //  3. Login
        // ---------------------------------------------------------------
        await navigateToLogin(page, config.loginUrl);
        await fillCredentialsAndSubmit(
            page,
            config.credentials.email,
            config.credentials.password
        );
        await verifyOtp(page);

        // ---------------------------------------------------------------
        //  4. Dashboard
        // ---------------------------------------------------------------
        await navigateToDashboard(page);
        await navigateAccountSections(page);

        // ---------------------------------------------------------------
        //  5. Transfers
        // ---------------------------------------------------------------
        await doSpeiTransfer(page, userName);
        await doEplataTransfer(page, userName);
        await doMassTransfer(page, userName);

        // ---------------------------------------------------------------
        //  6. Logout
        // ---------------------------------------------------------------
        await logout(page, userName);

        // ---------------------------------------------------------------
        //  Test complete
        // ---------------------------------------------------------------
        console.log(`[${userName}] ========================================`);
        console.log(`[${userName}] TEST COMPLETED SUCCESSFULLY`);
        console.log(`[${userName}] ========================================`);

    } catch (error) {
        console.error(`[${userName}] TEST FAILED: ${error.message}`);
        console.error(error.stack);
        throw error;

    } finally {
        // ---------------------------------------------------------------
        //  Cleanup
        // ---------------------------------------------------------------
        console.log(`[${userName}] Starting cleanup...`);

        try {
            if (page && !page.isClosed()) {
                await page.close();
                console.log(`[${userName}] Page closed`);
            }
        } catch (e) {
            console.log(`[${userName}] Page close error: ${e.message}`);
        }

        try {
            if (context) {
                await context.close();
                console.log(`[${userName}] Context closed`);
            }
        } catch (e) {
            console.log(`[${userName}] Context close error: ${e.message}`);
        }

        console.log(`[${userName}] Cleanup completed`);
    }
});