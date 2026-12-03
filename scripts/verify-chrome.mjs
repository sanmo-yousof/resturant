import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const OUT_DIR =
  'C:\\Users\\Yousuf\\.gemini\\antigravity\\brain\\ec5075ae-4ef2-4dc5-81c8-c1652016928c\\scratch\\qa';
fs.mkdirSync(OUT_DIR, { recursive: true });

const URL = 'http://127.0.0.1:4173';

async function main() {
  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
  });

  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  const consoleErrors = [];
  const pageErrors = [];
  const failedRequests = [];

  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('pageerror', (err) => pageErrors.push(err.message));
  page.on('response', (res) => {
    if (res.status() >= 400) failedRequests.push(`${res.status()} ${res.url()}`);
  });

  await page.goto(URL, { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);

  // 1. Hero & layout overflow check
  const desktopOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );
  await page.screenshot({ path: path.join(OUT_DIR, '01-hero.png') });

  // 2. Scroll-driven animation check (#anatomy)
  const trackBounds = await page.locator('#anatomy').evaluate((el) => {
    const r = el.getBoundingClientRect();
    return { top: r.top + window.scrollY, height: r.height };
  });

  const scrollSpan = trackBounds.height - 900;

  // Start of track (0%)
  await page.evaluate((y) => window.scrollTo(0, y), trackBounds.top);
  await page.waitForTimeout(450);
  const frameStart = await page.locator('.anatomy-telemetry').innerText();

  // Mid track (50%)
  await page.evaluate((y) => window.scrollTo(0, y), trackBounds.top + scrollSpan * 0.5);
  await page.waitForTimeout(550);
  const frameMid = await page.locator('.anatomy-telemetry').innerText();
  await page.screenshot({ path: path.join(OUT_DIR, '02-anatomy-mid.png') });

  // End track (98%)
  await page.evaluate((y) => window.scrollTo(0, y), trackBounds.top + scrollSpan * 0.98);
  await page.waitForTimeout(550);
  const frameEnd = await page.locator('.anatomy-telemetry').innerText();
  await page.screenshot({ path: path.join(OUT_DIR, '03-anatomy-end.png') });

  // Reverse scroll UP back to 25%
  await page.evaluate((y) => window.scrollTo(0, y), trackBounds.top + scrollSpan * 0.25);
  await page.waitForTimeout(550);
  const frameReverse = await page.locator('.anatomy-telemetry').innerText();

  // 3. Signature Menu (#menu)
  await page.locator('#menu').scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  const tabNames = ['The Ember Classic', 'Black Garlic & Char', 'Smoked Wagyu Truffle'];
  const tabImgOk = {};
  for (const name of tabNames) {
    await page.getByRole('tab', { name: new RegExp(name, 'i') }).click();
    await page.waitForTimeout(250);
    tabImgOk[name] = await page.locator('.showcase-image').evaluate(
      (img) => img instanceof HTMLImageElement && img.complete && img.naturalWidth > 0,
    );
  }
  await page.screenshot({ path: path.join(OUT_DIR, '04-menu.png') });

  // Test Order Drawer
  await page.getByRole('button', { name: /Add to Order/i }).click();
  await page.waitForTimeout(250);
  await page.getByRole('button', { name: /Increase quantity/i }).click();
  await page.waitForTimeout(150);
  const orderText = await page.locator('.modal-panel').innerText();
  await page.getByRole('button', { name: /Close order tray/i }).click();

  // 4. 360° Atelier (#atelier)
  await page.locator('#atelier').scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  const angleBefore = await page.locator('.turntable-hud').innerText();
  const box = await page.locator('.turntable-viewport').boundingBox();
  if (box) {
    await page.mouse.move(box.x + box.width * 0.3, box.y + box.height * 0.5);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * 0.8, box.y + box.height * 0.5, { steps: 12 });
    await page.mouse.up();
  }
  await page.waitForTimeout(350);
  const angleAfterDrag = await page.locator('.turntable-hud').innerText();
  await page.getByRole('button', { name: /02 · Cave-Aged Cheddar Fold/i }).click();
  await page.waitForTimeout(280);
  const pinCardTitle = await page.locator('.atelier-pin-card h3').innerText();
  await page.screenshot({ path: path.join(OUT_DIR, '05-atelier.png') });

  // 5. Reservation Modal (#reserve)
  await page.locator('#reserve').scrollIntoViewIfNeeded();
  await page.getByRole('button', { name: /Reserve a Table/i }).click();
  await page.waitForTimeout(200);
  await page.getByLabel('Guest Name').fill('Elena Vance');
  await page.getByRole('button', { name: /Confirm Table Request/i }).click();
  await page.waitForTimeout(200);
  const reservationConfirm = await page.locator('.modal-panel').innerText();
  await page.screenshot({ path: path.join(OUT_DIR, '06-reservation.png') });
  await page.getByRole('button', { name: /Return to Ember/i }).click();

  // 6. Tablet (768x1024) & Mobile (390x844)
  await page.setViewportSize({ width: 768, height: 1024 });
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(350);
  const tabletOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );
  await page.screenshot({ path: path.join(OUT_DIR, '07-tablet-hero.png') });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(350);
  const mobileOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );
  await page.screenshot({ path: path.join(OUT_DIR, '08-mobile-hero.png') });

  await page.locator('#anatomy').scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollBy(0, 600));
  await page.waitForTimeout(450);
  await page.screenshot({ path: path.join(OUT_DIR, '09-mobile-anatomy.png') });

  console.log(
    JSON.stringify(
      {
        consoleErrors,
        pageErrors,
        failedRequests,
        desktopOverflow,
        tabletOverflow,
        mobileOverflow,
        frameStart: frameStart.split('\n')[0],
        frameMid: frameMid.split('\n')[0],
        frameEnd: frameEnd.split('\n')[0],
        frameReverse: frameReverse.split('\n')[0],
        tabImgOk,
        orderSubtotalDetected: orderText.includes('$68'),
        angleBefore: angleBefore.split('\n').pop(),
        angleAfterDrag: angleAfterDrag.split('\n').pop(),
        pinCardTitle,
        reservationConfirmed: /reservation held/i.test(reservationConfirm),
      },
      null,
      2,
    ),
  );

  await browser.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
