// Captures the README screenshots and puts each one in the same rounded gray
// frame. To reuse it in another Vite project, copy this file and edit SHOTS.
/* global document, Image -- used inside page.evaluate, which runs in Chrome */
import { writeFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';

const SHOTS = [{ path: '/', out: 'public/screenshots/overview.webp' }];

// The captured window, 16:9, and how far into its animations the page is frozen
const VIEWPORT = { width: 1440, height: 810 };
const MOTION_TIME_MS = 1500;

const FRAME = {
  width: 1600,
  height: 900,
  padding: 100,
  radius: 24,
  outerRadius: 48,
  background: '#f2f2f2',
  shadow: 'rgb(40 30 30 / 18%)',
  shadowBlur: 60,
  shadowOffset: 22,
};

async function capture(browser, url) {
  const page = await browser.newPage({
    viewport: VIEWPORT,
    deviceScaleFactor: 1.25,
  });
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.evaluate((time) => {
    for (const animation of document.getAnimations()) {
      animation.pause();
      animation.currentTime = time;
    }
    return document.fonts.ready;
  }, MOTION_TIME_MS);
  const shot = await page.screenshot();
  await page.close();
  return shot;
}

async function frame(browser, shot) {
  const page = await browser.newPage();
  const dataUrl = await page.evaluate(
    async ({ source, style }) => {
      const image = new Image();
      image.src = source;
      await image.decode();

      const { width, height, padding } = style;
      const canvas = document.createElement('canvas');
      canvas.width = width + 2 * padding;
      canvas.height = height + 2 * padding;
      const context = canvas.getContext('2d');
      const roundedRect = (x, y, w, h, radius) => {
        context.beginPath();
        context.roundRect(x, y, w, h, radius);
      };

      roundedRect(0, 0, canvas.width, canvas.height, style.outerRadius);
      context.clip();
      context.fillStyle = style.background;
      context.fill();

      roundedRect(padding, padding, width, height, style.radius);
      context.shadowColor = style.shadow;
      context.shadowBlur = style.shadowBlur;
      context.shadowOffsetY = style.shadowOffset;
      context.fill();
      context.shadowColor = 'transparent';

      context.clip();
      context.imageSmoothingQuality = 'high';
      context.drawImage(image, padding, padding, width, height);
      return canvas.toDataURL('image/webp', 0.9);
    },
    {
      source: `data:image/png;base64,${shot.toString('base64')}`,
      style: FRAME,
    },
  );
  await page.close();
  return Buffer.from(dataUrl.split(',')[1], 'base64');
}

const server = await createServer({ server: { port: 0, strictPort: false } });
await server.listen();
let browser;
try {
  // Uses the Chrome already on this computer; CHROME_PATH points at another one.
  browser = await chromium.launch(
    process.env.CHROME_PATH
      ? { executablePath: process.env.CHROME_PATH }
      : { channel: 'chrome' },
  );
  for (const { path, out } of SHOTS) {
    const url = new URL(path, server.resolvedUrls.local[0]).href;
    await writeFile(out, await frame(browser, await capture(browser, url)));
    console.log(`Wrote ${out}`);
  }
} finally {
  await browser?.close();
  await server.close();
}
