// utils/waitUtils.js
// Reusable wait and timing utility functions

/**
 * Simple promise-based delay
 */
function delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Waits for page network to go idle, with a safe catch
 */
async function waitForNetwork(page, timeout = 10000) {
    await page.waitForLoadState("networkidle", { timeout }).catch(() => {});
}

/**
 * Dismisses all visible MUI backdrops on the page
 */
async function dismissBackdrops(page) {
    const backdrops = page.locator(".MuiBackdrop-root");
    const count = await backdrops.count();
    for (let i = 0; i < count; i++) {
        await backdrops.nth(i).waitFor({ state: "hidden" });
    }
}

module.exports = { delay, waitForNetwork, dismissBackdrops };