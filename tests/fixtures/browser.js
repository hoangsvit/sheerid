import { chromium, firefox } from 'playwright-core';
import { listInstalled } from 'camoufox';
import { launchPath } from 'camoufox/dist/pkgman.js';

const engine = process.env.WORKBENCH_TEST_BROWSER;
if (engine && !['chromium', 'camoufox'].includes(engine)) {
  throw new Error('WORKBENCH_TEST_BROWSER must be chromium or camoufox');
}

let executablePath;
if (engine !== 'chromium') {
  const active = listInstalled().find(build => build.isActive);
  if (active) executablePath = launchPath(active.path);
  if (engine === 'camoufox' && !executablePath) {
    throw new Error('Camoufox was requested for browser tests. Run npm run browser:install first.');
  }
}

export const browserAvailable = engine === 'chromium' || Boolean(executablePath);
export const launchBrowser = () => engine === 'chromium'
  ? chromium.launch({ channel: 'chrome', executablePath: process.env.WORKBENCH_TEST_CHROME_PATH, headless: true })
  : firefox.launch({ executablePath, headless: true });
