// Auto demo test using Playwright
// Run with: npm test

import { test, expect } from '@playwright/test';
import * as path from 'path';

// Resolve absolute file URL for index.html
const indexPath = path.resolve('C:/Users/두드림/Desktop/2D_3D_Report1/index.html');
const indexUrl = `file://${indexPath}?devMode=1`;

test.describe('Device demo UI', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(indexUrl);
    // Wait for demo UI to be ready
    await page.waitForSelector('.device-mode-switch-group', { state: 'visible' });
  });

  test('Buttons are visible in dev‑mode', async ({ page }) => {
    const btnDesktop = page.locator('button[data-mode="desktop"]');
    const btnLaptop = page.locator('button[data-mode="laptop"]');
    const btnMobile = page.locator('button[data-mode="mobile"]');
    await expect(btnDesktop).toBeVisible();
    await expect(btnLaptop).toBeVisible();
    await expect(btnMobile).toBeVisible();
  });

  test('Desktop button sets correct size', async ({ page }) => {
    await page.click('button[data-mode="desktop"]');
    const demo = page.locator('#demo-device');
    await expect(demo).toHaveCSS('width', '1440px');
    await expect(demo).toHaveCSS('height', '900px');
    await expect(demo).toHaveText('DESKTOP');
  });

  test('Laptop button sets correct size', async ({ page }) => {
    await page.click('button[data-mode="laptop"]');
    const demo = page.locator('#demo-device');
    await expect(demo).toHaveCSS('width', '1024px');
    await expect(demo).toHaveCSS('height', '768px');
    await expect(demo).toHaveText('LAPTOP');
  });

  test('Mobile button sets correct size', async ({ page }) => {
    await page.click('button[data-mode="mobile"]');
    const demo = page.locator('#demo-device');
    await expect(demo).toHaveCSS('width', '360px');
    await expect(demo).toHaveCSS('height', '800px');
    await expect(demo).toHaveText('MOBILE');
  });
});
