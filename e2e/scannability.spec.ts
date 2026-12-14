import { test, expect } from '@playwright/test';
import {
  LOGO_PNG,
  TEST_URL,
  countPixels,
  decodePng,
  downloadExport,
  enterUrl,
  isBlue,
  openApp,
  summarizePreview,
} from './helpers';

test.describe('Scannability journey', () => {
  test.beforeEach(async ({ page }) => {
    await openApp(page);
    await enterUrl(page);
  });

  test('the default Design decodes to the entered URL', async ({ page }) => {
    const { buffer } = await downloadExport(page, 'PNG');
    const decoded = decodePng(buffer);
    expect(decoded.width).toBe(1024);
    expect(decoded.height).toBe(1024);
    expect(decoded.payload).toBe(TEST_URL);
  });

  test('a heavily customized Design still decodes to the entered URL and keeps its colors', async ({ page }) => {
    await page.getByLabel('Download Size', { exact: true }).selectOption('512');
    await page.getByRole('button', { name: 'Ocean Dots', exact: true }).click();
    await page.locator('input[type="file"]').setInputFiles(LOGO_PNG);
    await page.locator('summary', { hasText: 'Effects' }).click();
    await page.getByLabel('Enable Drop Shadow', { exact: true }).check();

    await expect.poll(async () => (await summarizePreview(page)).images.length).toBe(1);
    await expect.poll(async () => (await summarizePreview(page)).filter?.dropShadow).toBeTruthy();
    await expect.poll(async () => (await summarizePreview(page)).dot?.childTags).toContain('circle');
    await expect.poll(async () => (await summarizePreview(page)).dot?.childCount).toBeGreaterThan(400);

    const { buffer } = await downloadExport(page, 'PNG');
    const decoded = decodePng(buffer);
    expect(decoded.width).toBe(512);
    expect(decoded.height).toBe(512);
    expect(decoded.payload).toBe(TEST_URL);
    expect(countPixels(decoded, isBlue)).toBeGreaterThan(1000);
  });
});
