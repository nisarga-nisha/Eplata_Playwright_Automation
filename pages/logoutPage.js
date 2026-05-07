// pages/logoutPage.js

const { ensureNoOverlay } = require("../utils/overlayUtils");

async function closeResumenIfOpen(page, userName) {

    try {

        const resumenModal = page.locator("text=Resumen");

        const isVisible = await resumenModal.isVisible({ timeout: 3000 }).catch(() => false);

        if (isVisible) {

            console.log(`[${userName}] Resumen modal detected, closing it`);

            const cancelButton = page.getByRole("button", { name: /cancelar/i });

            await cancelButton.click({ timeout: 5000 });

            await resumenModal.waitFor({ state: "hidden", timeout: 8000 });

            console.log(`[${userName}] Resumen modal closed`);
        }

    } catch (error) {

        console.log(`[${userName}] Could not close Resumen modal: ${error.message}`);
    }
}

/**
 * Logout flow
 */
async function logout(page, userName) {

    try {

        console.log(`[${userName}] Starting logout process`);

        if (!page || page.isClosed()) return;

        // STEP 1: Close Resumen modal if open
        await closeResumenIfOpen(page, userName);

        await ensureNoOverlay(page);

        // STEP 2: Click profile icon
        const profileButton = page.getByLabel("Perfil de usuario");

        await profileButton.waitFor({ state: "visible", timeout: 10000 });

        await profileButton.click({ force: true });

        console.log(`[${userName}] Profile clicked`);

        // STEP 3: Click logout
        const logoutButton = page.locator("text=Cerrar Sesión").first();

        await logoutButton.waitFor({ state: "visible", timeout: 8000 });

        await logoutButton.click({ force: true });

        console.log(`[${userName}] Logout clicked`);

        // STEP 4: Handle confirmation dialog
        const closeButton = page.getByRole("button", { name: /cerrar/i });

        const dialogVisible = await closeButton.isVisible().catch(() => false);

        if (dialogVisible) {

            await closeButton.click();

            console.log(`[${userName}] Confirmation dialog closed`);
        }

        // STEP 5: Wait for login page
        await page.waitForURL("**/auth/login", { timeout: 15000 }).catch(() => {});

        await page.waitForLoadState("networkidle");

        // STEP 6: Verify logout
        const emailField = page.locator('[formcontrolname="email"]');

        const emailVisible = await emailField.isVisible({ timeout: 5000 }).catch(() => false);

        if (emailVisible) {

            console.log(`[${userName}] Logout successful`);

        } else {

            console.log(`[${userName}]  Logout not fully verified`);
        }

    } catch (error) {

        console.log(`[${userName}] Logout failed: ${error.message}`);
    }
}

module.exports = { logout };