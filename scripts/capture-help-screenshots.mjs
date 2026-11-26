// scripts/capture-help-screenshots.mjs
// ==============================================================================
// Automated Help Book Screenshot Capture Script for GraceOS
// Launches http://localhost:3000, signs in, navigates key modules, and saves
// 1440x900 PNG screenshots to docs/screenshots/*.png.
// ==============================================================================

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const SCREENSHOTS_DIR = path.join(ROOT_DIR, 'docs', 'screenshots');
const BASE_URL = process.env.GRACEOS_URL || 'http://localhost:3000';

const DEMO_USERNAME = process.env.GRACEOS_USER || 'pastor';
const DEMO_PASSWORD = process.env.GRACEOS_PASS || 'grace2026';

async function loadPlaywright() {
  try {
    const pw = await import('playwright');
    return pw.chromium;
  } catch {
    console.error('\n[GraceOS Screenshot Generator] Playwright is not installed in this environment.');
    console.error('To capture live screenshots automatically:');
    console.error('  1. Install Playwright:  npm install -D playwright && npx playwright install chromium');
    console.error('  2. Start the dev server: npm run dev');
    console.error('  3. Run this script:      npm run docs:screenshots\n');
    process.exit(0);
  }
}

async function safeClick(page, selectors) {
  for (const selector of selectors) {
    const locator = page.locator(selector).first();
    if (await locator.count() > 0 && await locator.isVisible()) {
      await locator.click();
      await page.waitForTimeout(700);
      return true;
    }
  }
  return false;
}

async function run() {
  const chromium = await loadPlaywright();
  fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true });

  console.log(`[GraceOS] Launching headless Chromium at ${BASE_URL} (1440x900)...`);
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  try {
    await page.goto(BASE_URL, { waitUntil: 'networkidle', timeout: 25000 });
  } catch (err) {
    console.error(`[GraceOS] Could not reach ${BASE_URL}. Make sure "npm run dev" is running first.`);
    await browser.close();
    process.exit(1);
  }

  // 1. Login Screen
  await page.waitForTimeout(800);
  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, 'login.png') });
  console.log('✓ Saved docs/screenshots/login.png');

  // Attempt login if login form is visible
  const userInput = page.locator('input[type="text"], input[name="username"], input[placeholder*="Username" i], input[placeholder*="Email" i]').first();
  const passInput = page.locator('input[type="password"]').first();
  if (await userInput.count() > 0 && await passInput.count() > 0) {
    await userInput.fill(DEMO_USERNAME);
    await passInput.fill(DEMO_PASSWORD);
    const submitBtn = page.locator('button[type="submit"]').first();
    if (await submitBtn.count() > 0) {
      await submitBtn.click();
      await page.waitForTimeout(1400);
    }
  }

  // 2. Dashboard
  await safeClick(page, ['button:has-text("Dashboard")', 'a:has-text("Dashboard")']);
  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, 'dashboard.png') });
  console.log('✓ Saved docs/screenshots/dashboard.png');

  // 3. Members Directory
  await safeClick(page, ['button:has-text("Members")', 'a:has-text("Members")']);
  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, 'members.png') });
  console.log('✓ Saved docs/screenshots/members.png');

  // 4. Finance & 80G
  await safeClick(page, ['button:has-text("Finance")', 'a:has-text("Finance")']);
  await safeClick(page, ['button:has-text("80G")']);
  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, 'finance-80g.png') });
  console.log('✓ Saved docs/screenshots/finance-80g.png');

  // 5. 24/7 Prayer Map
  await safeClick(page, ['button:has-text("Prayer")', 'a:has-text("Prayer")']);
  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, 'prayer-map.png') });
  console.log('✓ Saved docs/screenshots/prayer-map.png');

  // 6. Broadcast Hub -> Special Wishes
  await safeClick(page, ['button:has-text("Broadcast")', 'a:has-text("Broadcast")']);
  await safeClick(page, ['button:has-text("Special Wishes")']);
  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, 'special-wishes.png') });
  console.log('✓ Saved docs/screenshots/special-wishes.png');

  // 7. Reports -> Certificates (Bulk Mode)
  await safeClick(page, ['button:has-text("Reports")', 'a:has-text("Reports")']);
  await safeClick(page, ['button:has-text("Certificates")']);
  await safeClick(page, ['button:has-text("Bulk Mode")']);
  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, 'bulk-certificates.png') });
  console.log('✓ Saved docs/screenshots/bulk-certificates.png');

  // 8. Settings -> Advanced Backup & Cloud Hub -> Supabase Live DB
  await safeClick(page, ['button:has-text("Settings")', 'a:has-text("Settings")']);
  await safeClick(page, ['button:has-text("Advanced Backup & Cloud Hub")']);
  await safeClick(page, ['button:has-text("Supabase Live DB")', 'button:has-text("Supabase")']);
  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, 'cloud-setup.png') });
  console.log('✓ Saved docs/screenshots/cloud-setup.png');

  await browser.close();
  console.log('\n[GraceOS] All Help Book screenshots captured in docs/screenshots/!');
}

run().catch((err) => {
  console.error('[GraceOS Screenshot Generator Error]:', err);
  process.exit(1);
});
