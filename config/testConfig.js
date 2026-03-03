// config/testConfig.js
// Central place for all test configuration, URLs, and credentials

const config = {
    // App URLs
    baseUrl: "https://main.d36le5xjrf00ot.amplifyapp.com",
    loginUrl: "https://main.d36le5xjrf00ot.amplifyapp.com/auth/login",

    // Test credentials (prefer env vars in CI)
    credentials: {
        email: process.env.TEST_EMAIL || "nnisarga871+customer02@gmail.com",
        password: process.env.TEST_PASSWORD || "Test@12345",
    },

    // Browser context settings
    browserContext: {
        permissions: ["geolocation"],
        geolocation: { latitude: 19.4326, longitude: -99.1332 },
        locale: "en-US",
    },

    // Global test timeout (4 minutes)
    testTimeout: 4 * 60 * 1000,

    // OTP / Gmail settings
    gmail: {
        maxRetries: 20,
        retryDelay: 5000,
        maxAgeMinutes: 2,
    },

    // File paths
    massTransferFilePath: "C:\\Users\\Orcon\\Downloads\\layout 9.xlsx",
};

module.exports = config;