// pages/transfersPage.js
// All transfer flows: SPEI, Eplata, and Mass Transfers

const { ensureNoOverlay } = require("../utils/overlayUtils");
const { waitForNetwork } = require("../utils/waitUtils");
const { getOtpFromGmail } = require("../gmail/gmailOtpReader");
const config = require("../config/testConfig");

/* =========================================================
   SPEI TRANSFER
   ========================================================= */
async function doSpeiTransfer(page, userName) {
    try {
        console.log(`[${userName}] Starting SPEI section...`);

        await page
            .locator('a:has-text("sync_alt")')
            .first()
            .click({ timeout: 5000 });
        await page.waitForTimeout(1500);

        await page.getByRole("link", { name: "SPEI" }).click({ timeout: 5000 });
        await page.waitForTimeout(2000);
        console.log(`[${userName}] Navigated to SPEI`);

        await ensureNoOverlay(page);

        const accountSPEI = page.locator("text=CUENTA BÁSICA").first();
        if (await accountSPEI.isVisible({ timeout: 3000 }).catch(() => false)) {
            await accountSPEI.click();
            await page.waitForTimeout(2000);
            console.log(`[${userName}] Clicked SPEI account`);

            // Return to dashboard after viewing
            const { goBackToDashboard } = require("./dashboardPage");
            await goBackToDashboard(page);
            await ensureNoOverlay(page);
            await page.waitForTimeout(2000);
        }

        console.log(`[${userName}] SPEI section completed`);
    } catch (e) {
        console.log(`[${userName}] SPEI section skipped: ${e.message}`);
    }
}

/* =========================================================
   EPLATA TRANSFER
   ========================================================= */
async function doEplataTransfer(page, userName) {
    try {
        console.log(`[${userName}] Starting Eplata section...`);

        await page.waitForTimeout(2000);
        await ensureNoOverlay(page);

        await page
            .locator('a:has-text("sync_alt")')
            .first()
            .click({ timeout: 15000 });
        await page.waitForTimeout(2000);

        await page
            .getByRole("link", { name: "Transferencia eplata" })
            .click({ timeout: 15000 });
        await page.waitForTimeout(2000);
        console.log(`[${userName}] Navigated to Eplata transfer`);

        await ensureNoOverlay(page);

        const accountEplata = page.locator("text=CUENTA BÁSICA").first();
        if (await accountEplata.isVisible({ timeout: 3000 }).catch(() => false)) {
            await accountEplata.click();
            await page.waitForTimeout(1000);
            console.log(`[${userName}] Clicked Eplata account`);

            // Fill transfer form
            await page.getByText("****").click({ timeout: 5000 });
            await page.waitForTimeout(500);

            await page.getByText("Buscar en cuentas favoritas").click({ timeout: 5000 });
            await page.waitForTimeout(500);

            await page
                .getByRole("combobox", { name: "Buscar en cuentas favoritas" })
                .fill("nisha");
            await page.waitForTimeout(500);

            await page.getByText("nisha").click({ timeout: 5000 });
            await page.waitForTimeout(500);

            await page
                .getByRole("textbox", { name: "Importe (en MXN)" })
                .click({ timeout: 5000 });
            await page
                .getByRole("textbox", { name: "Importe (en MXN)" })
                .fill("$0.111");
            await page.waitForTimeout(500);

            await page.getByText("Concepto").click({ timeout: 5000 });
            await page
                .getByRole("textbox", { name: "Concepto" })
                .fill("send money");
            await page.waitForTimeout(500);

            // Trigger token email
            await page.getByRole("button", { name: "Solicitar" }).click({ timeout: 5000 });
            console.log(`[${userName}] Transfer requested – waiting for token input...`);

            // Wait for token field
            const tokenInput = page.getByLabel("Token", { exact: false });
            await tokenInput.waitFor({ timeout: 30000 });
            console.log(`[${userName}] Token input detected – waiting for email...`);

            await page.waitForTimeout(5000);

            // Fetch OTP from Gmail
            const transferOtp = await getOtpFromGmail(config.gmail);
            console.log(`[${userName}] Transfer OTP received: ${transferOtp}`);

            await tokenInput.fill(transferOtp);
            console.log(`[${userName}] Transfer OTP filled`);

            await page.getByRole("button", { name: "Enviar" }).click();
            await page.getByRole("button", { name: "Ir a inicio" }).click();
            await page.getByRole("button", { name: "Solicitar" }).click({ timeout: 5000 });

            console.log(`[${userName}] Eplata transfer flow completed`);
        } else {
            console.log(`[${userName}] CUENTA BÁSICA not found – current URL: ${page.url()}`);
        }
    } catch (e) {
        console.log(`[${userName}] Eplata section skipped: ${e.message}`);
        console.log(`[${userName}] URL at error: ${page.url()}`);
    }
}

/* =========================================================
MASS TRANSFERS
   ========================================================= */
async function doMassTransfer(page, userName) {
    try {
        console.log(`[${userName}] Starting Mass Transfers section...`);

        await page.waitForTimeout(2000);
        await ensureNoOverlay(page);

        await page
            .locator('a:has-text("sync_alt")')
            .first()
            .click({ timeout: 10000, force: true });
        await page.waitForTimeout(2000);

        await page
            .getByRole("link", { name: "Transferencias Masivas" })
            .click({ timeout: 10000 });
        await waitForNetwork(page, 15000);
        await page.waitForTimeout(2000);

        await page
            .getByRole("button", { name: "Crear transferencia masiva" })
            .click();
        await page.waitForTimeout(2000);
        await ensureNoOverlay(page);

        // Make file input visible and upload
        const fileInput = page.locator('input[type="file"]').first();
        await page.evaluate(() => {
            const input = document.querySelector('input[type="file"]');
            if (input) {
                input.removeAttribute("hidden");
                input.style.display = "block";
                input.style.visibility = "visible";
                input.style.opacity = "1";
                input.style.position = "fixed";
                input.style.top = "0";
                input.style.left = "0";
                input.style.zIndex = "9999";
            }
        });

        await fileInput.setInputFiles(config.massTransferFilePath);
        console.log(`[${userName}] Excel file uploaded`);

        await page.waitForTimeout(3000);

        const fileNameVisible = await page
            .locator("text=layout 9")
            .isVisible({ timeout: 5000 })
            .catch(() => false);
        console.log(`[${userName}] File visible on page: ${fileNameVisible}`);

        await page.waitForTimeout(3000);

        // Siguiente
        const siguienteBtn = page.getByRole("button", { name: "Siguiente" });
        await siguienteBtn.waitFor({ state: "visible", timeout: 15000 });
        await siguienteBtn.click();
        console.log(`[${userName}] Clicked Siguiente`);
        await waitForNetwork(page, 15000);
        await page.waitForTimeout(3000);

        // Procesar
        await page.getByRole("button", { name: "Procesar" }).click();
        console.log(`[${userName}] Clicked Procesar`);
        await waitForNetwork(page, 15000);
        await page.waitForTimeout(3000);

        // Select account
        await page.getByRole("combobox", { name: "Cuenta ordenante *" }).click();
        await page.waitForTimeout(1000);
        await page.getByRole("option", { name: "****" }).first().click();
        await page.waitForTimeout(1000);

        // Trigger OTP email
        await page.getByRole("button", { name: "Solicitar" }).click();
        console.log(`[${userName}] Solicitar clicked – waiting for token input...`);

        const massTokenInput = page.getByLabel("Token", { exact: false });
        await massTokenInput.waitFor({ timeout: 30000 });
        console.log(`[${userName}] Token input detected – waiting for email...`);

        await page.waitForTimeout(5000);

        // Fetch OTP
        const massTransferOtp = await getOtpFromGmail(config.gmail);
        console.log(`[${userName}] Mass transfer OTP received: ${massTransferOtp}`);

        await massTokenInput.fill(massTransferOtp);
        console.log(`[${userName}] Mass transfer OTP filled`);

        await page
            .getByRole("button", { name: "Realizar transferencias" })
            .click();
        console.log(`[${userName}] Realizar transferencias clicked`);

        await waitForNetwork(page, 15000);
        await page.waitForTimeout(3000);

        console.log(`[${userName}] Mass Transfers section COMPLETED`);
    } catch (e) {
        console.log(`[${userName}] Mass transfers failed: ${e.message}`);
        console.log(`[${userName}] URL at failure: ${page.url()}`);
    }
}

module.exports = { doSpeiTransfer, doEplataTransfer, doMassTransfer };