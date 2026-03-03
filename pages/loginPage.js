// pages/loginPage.js
// All actions related to the login and OTP verification screens

const { ensureNoOverlay } = require("../utils/overlayUtils");
const { dismissBackdrops } = require("../utils/waitUtils");

/**
 * Navigates to the login URL and waits for the page to settle
 */
async function navigateToLogin(page, loginUrl) {
    console.log("[Login] Navigating to login page");
    await page.goto(loginUrl, { waitUntil: "networkidle" });
    console.log(`[Login] Page Title: ${await page.title()}`);
    await ensureNoOverlay(page);
    await dismissBackdrops(page);

    // Close initial popup if present
    const cerrarButton = page.getByRole("button", { name: "Cerrar" });
    if (await cerrarButton.isVisible().catch(() => false)) {
        await cerrarButton.click();
        console.log("[Login] Closed initial popup");
    }
}

/**
 * Fills in email + password and clicks the login button
 */
async function fillCredentialsAndSubmit(page, email, password) {
    console.log("[Login] Typing credentials");
    await page.locator('[formcontrolname="email"]').fill(email);
    await page.locator('[formcontrolname="password"]').fill(password);
    console.log("[Login] Credentials entered");

    await page.getByRole("button", { name: "Ingresar" }).click();
    console.log("[Login] Login button clicked");

    await ensureNoOverlay(page);
}

/**
 * Waits for all OTP input fields to be filled, then clicks Verificar
 */
async function verifyOtp(page) {
    // Wait for first OTP input to appear
    await page
        .locator("//input[@id='mat-input-7']")
        .first()
        .waitFor({ timeout: 35000 });
    console.log("[Login] OTP input boxes visible – waiting for all fields to be filled...");

    // Wait until every OTP input has a value (manual or auto)
    await page.waitForFunction(
        () => {
            const inputs = document.querySelectorAll("input[id*='mat-input']");
            return Array.from(inputs).every((input) => input.value.trim() !== "");
        },
        { timeout: 120000 }
    );

    console.log("[Login] All OTP fields filled – clicking Verificar...");
    await page.getByRole("button", { name: "Verificar" }).click();
    console.log("[Login] TOTP verified");

    await ensureNoOverlay(page);
}

module.exports = { navigateToLogin, fillCredentialsAndSubmit, verifyOtp };