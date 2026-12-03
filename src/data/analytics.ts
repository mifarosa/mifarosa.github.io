// GoatCounter site code: the "mifarosa" in https://mifarosa.goatcounter.com.
// Change it here if the account was registered under a different code.
export const goatcounterCode = 'mifarosa';

export const goatcounterUrl = `https://${goatcounterCode}.goatcounter.com`;

// Admin backend (worker/): GitHub sign-in for /admin and /admin/cms, and the stats proxy.
export const adminApiUrl = 'https://fancy-wildflower-a41a.m-farukgul.workers.dev';

// Google Analytics 4 Measurement ID ('G-…', from analytics.google.com → Admin → Data streams).
// Empty keeps GA and its cookie banner off. GA only sets cookies after the visitor accepts.
export const gaMeasurementId = 'G-QL10J20QC5';

// Terminal bridge on the owner's VPS (server/terminal/): the admin Terminal and Durum tabs.
// Empty hides both tabs' connection and shows the setup hint instead.
export const terminalServerUrl = 'https://term.mifarosa.com';

// Extra addresses checked on the Durum tab besides the apps in src/content/projects/
// (e.g. the notification server). Name + URL.
export const statusExtraChecks: { name: string; url: string }[] = [];
