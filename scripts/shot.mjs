import { chromium } from 'playwright';
import path from 'node:path';

const outDir = path.resolve('public/screenshots');

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

async function shot(name) {
  await page.screenshot({ path: path.join(outDir, name), fullPage: false });
  console.log('saved', name);
}

// ---- Snapshot CEO ----
await page.goto('https://snapshot-ceo.vercel.app', { waitUntil: 'networkidle' });
await page.waitForTimeout(800);
await shot('snapshotceo-01-landing.png');

// pick a focus + difficulty then start
try {
  await page.getByText('Interchangeable Lens', { exact: false }).first().click({ timeout: 3000 });
} catch {}
try {
  await page.getByText('Normal', { exact: true }).first().click({ timeout: 3000 });
} catch {}
await page.waitForTimeout(400);
await shot('snapshotceo-02-setup.png');

try {
  await page.getByText('Start Free Trial', { exact: false }).first().click({ timeout: 5000 });
  await page.waitForTimeout(1500);
  await shot('snapshotceo-03-dashboard.png');
} catch (e) {
  console.log('could not advance snapshot ceo', e.message);
}

// try scrolling / waiting a bit more in case of animations, capture another state
await page.waitForTimeout(1500);
await shot('snapshotceo-04-dashboard2.png');

await page.close();

// try one more Snapshot CEO state: after ending a turn
try {
  await page.getByText('End Turn', { exact: false }).first().click({ timeout: 3000 });
  await page.waitForTimeout(1200);
  await shot('snapshotceo-05-after-turn.png');
} catch (e) {
  console.log('could not end turn', e.message);
}

// ---- Cricket Dynasty (cricket-sim) ----
const page2 = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page2.goto('https://cricket-sim-lyart.vercel.app', { waitUntil: 'networkidle' });
await page2.waitForTimeout(3000); // let splash screen pass
await page2.screenshot({ path: path.join(outDir, 'cricketdynasties-01-menu.png') });
console.log('saved cricketdynasties-01-menu.png');

try {
  await page2.getByText('Quick Match', { exact: false }).first().click({ timeout: 3000 });
  await page2.waitForTimeout(1200);
  await page2.screenshot({ path: path.join(outDir, 'cricketdynasties-02-quickmatch.png') });
  console.log('saved cricketdynasties-02-quickmatch.png');
} catch (e) {
  console.log('quick match click failed', e.message);
}

try {
  // try to find a "start" / "play" style button to advance further into the match
  const candidates = ['Start Match', 'Play', 'Start', 'Continue', 'Toss'];
  for (const label of candidates) {
    const el = page2.getByText(label, { exact: false }).first();
    if (await el.count()) {
      await el.click({ timeout: 2000 });
      await page2.waitForTimeout(1200);
      break;
    }
  }
  await page2.screenshot({ path: path.join(outDir, 'cricketdynasties-03-match.png') });
  console.log('saved cricketdynasties-03-match.png');
} catch (e) {
  console.log('match advance failed', e.message);
}

await browser.close();
