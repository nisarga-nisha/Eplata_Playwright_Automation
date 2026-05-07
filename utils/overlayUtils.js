// utils/overlayUtils.js
// Shared overlay helper functions used across all page modules

/**
 * Forcefully removes overlay elements from the DOM
 */
async function removeOverlay(page) {
    try {
        if (!page || page.isClosed()) return;

        await page.evaluate(() => {
            document
                .querySelectorAll(
                    ".alert-overlay, app-alert, .loading-overlay, .cdk-overlay-backdrop, .modal-backdrop"
                )
                .forEach((el) => el.remove());
        });
        console.log("[Overlay] Removed overlays via DOM manipulation");
    } catch (e) {
        console.log("[Overlay] Failed to remove overlay:", e.message);
    }
}

/**
 * Waits for the loading overlay to disappear naturally
 */
async function waitForOverlayToDisappear(page, timeout = 15000) {
    try {
        if (!page || page.isClosed()) return false;

        await page
            .waitForSelector(".loading-overlay", { state: "visible", timeout: 2000 })
            .catch(() => {});

        await page.waitForSelector(".loading-overlay", { state: "hidden", timeout });
        console.log("[Overlay] Loading overlay disappeared naturally");
        return true;
    } catch (e) {
        console.log("[Overlay] No loading overlay detected or already gone");
        return false;
    }
}

/**
 * Combined: waits naturally then force-removes any remaining overlay
 */
async function ensureNoOverlay(page) {
    if (!page || page.isClosed()) return;
    await waitForOverlayToDisappear(page, 10000);
    await removeOverlay(page);
    await page.waitForTimeout(500);
}

module.exports = { removeOverlay, waitForOverlayToDisappear, ensureNoOverlay };