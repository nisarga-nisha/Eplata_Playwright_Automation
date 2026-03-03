// pages/logoutPage.js
// Logout flow

const { ensureNoOverlay } = require("../utils/overlayUtils");

/**
 * Logs out the current user and waits to confirm we're back at the login page
 */
async function logout(page, userName) {
    try {
        console.log(`[${userName}] Starting logout process...`);

        if (page.isClosed()) return;

        await page.waitForTimeout(2000);
        await ensureNoOverlay(page);

        await page
            .getByLabel("Perfil de usuario")
            .click({ timeout: 10000, force: true });
        await page.waitForTimeout(1000);

        await page
            .getByRole("button", { name: "Cerrar Sesión" })
            .click({ timeout: 5000 });
        console.log(`[${userName}] Logout button clicked`);

        await page.waitForTimeout(1000);
        await page
            .getByRole("button", { name: "Cerrar" })
            .click({ timeout: 5000 });
        console.log(`[${userName}] Confirmation dialog closed`);

        await page.waitForTimeout(2000);
        await page
            .waitForURL("**/auth/login", { timeout: 10000 })
            .catch(() => {});
        await page
            .waitForLoadState("networkidle", { timeout: 10000 })
            .catch(() => {});

        const emailVisible = await page
            .locator('[formcontrolname="email"]')
            .isVisible({ timeout: 5000 })
            .catch(() => false);

        if (emailVisible) {
            console.log(`[${userName}] LOGGED OUT SUCCESSFULLY – back at login page`);
        } else {
            console.log(`[${userName}] Logout completed but login page verification uncertain`);
        }

        await page.waitForTimeout(1000);
    } catch (e) {
        console.log(`[${userName}] Logout process failed or incomplete: ${e.message}`);
    }
}

module.exports = { logout };