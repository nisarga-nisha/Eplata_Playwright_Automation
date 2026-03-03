// pages/dashboardPage.js
// Actions for navigating the dashboard after login

const { ensureNoOverlay } = require("../utils/overlayUtils");
const { waitForNetwork } = require("../utils/waitUtils");

/**
 * Handles post-login navigation to the dashboard.
 * Clicks "Continuar al dashboard" if it appears.
 */
async function navigateToDashboard(page) {
    await waitForNetwork(page, 10000);
    await page.waitForTimeout(5000);

    try {
        await page
            .getByRole("button", { name: "Continuar al dashboard" })
            .click({ timeout: 10000 });
        console.log("[Dashboard] Clicked 'Continuar al dashboard' button");
        await waitForNetwork(page, 10000);
    } catch (e) {
        console.log("[Dashboard] Dashboard button not found, continuing...");
    }

    await page.waitForTimeout(5000);
    console.log("[Dashboard] On dashboard");
}

/**
 * Navigates through account balance sub-sections:
 * account_balance icon → Saldo y perfil → Estados de cuenta
 */
async function navigateAccountSections(page) {
    // Account balance icon
    try {
        await page
            .locator('a:has-text("account_balance")')
            .first()
            .click({ timeout: 10000, force: true });
        console.log("[Dashboard] Clicked account balance icon");
        await page.waitForTimeout(2000);
    } catch (e) {
        console.log(`[Dashboard] Account balance click failed: ${e.message}`);
    }

    // Saldo y perfil
    try {
        await page
            .getByRole("link", { name: "Saldo y perfil" })
            .click({ timeout: 5000 });
        await page.waitForTimeout(1500);
        console.log("[Dashboard] Navigated to Saldo y perfil");
    } catch (e) {
        console.log("[Dashboard] Saldo y perfil not found");
    }

    // Estados de cuenta
    try {
        await page
            .getByRole("link", { name: "Estados de cuenta" })
            .click({ timeout: 5000 });
        await page.waitForTimeout(1500);
        console.log("[Dashboard] Navigated to Estados de cuenta");
    } catch (e) {
        console.log("[Dashboard] Estados de cuenta not found");
    }
}

/**
 * Attempts to return to the home/dashboard view
 */
async function goBackToDashboard(page) {
    try {
        const backButton = page
            .locator(
                'button:has-text("Volver"), button:has-text("Atrás"), mat-icon:has-text("arrow_back")'
            )
            .first();
        if (await backButton.isVisible({ timeout: 2000 }).catch(() => false)) {
            await backButton.click();
            await page.waitForTimeout(2000);
            console.log("[Dashboard] Clicked back button");
        }
    } catch (e) {
        console.log("[Dashboard] No back button found");
    }

    try {
        const homeLink = page
            .locator(
                'a:has-text("home"), a[href*="dashboard"], mat-icon:has-text("home")'
            )
            .first();
        if (await homeLink.isVisible({ timeout: 2000 }).catch(() => false)) {
            await homeLink.click({ force: true });
            await page.waitForTimeout(2000);
            await page.waitForLoadState("networkidle", { timeout: 10000 }).catch(() => {});
            console.log("[Dashboard] Clicked home/dashboard link");
        }
    } catch (e) {
        console.log("[Dashboard] No home link found");
    }
}

module.exports = { navigateToDashboard, navigateAccountSections, goBackToDashboard };