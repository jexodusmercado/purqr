import { test, expect } from '@playwright/test';
import {
  TEST_URL,
  decodePng,
  downloadExport,
  enterUrl,
  openApp,
  previewSvg,
} from './helpers';

test.describe('Generate journey', () => {
  test.beforeEach(async ({ page }) => {
    await openApp(page);
  });

  test('starts with clean storage and disabled Export actions', async ({ page }) => {
    await expect(page.getByLabel('URL', { exact: true })).toHaveValue('');
    await expect(page.getByText('Enter a URL to generate a QR code', { exact: true })).toBeVisible();
    await expect(previewSvg(page)).toHaveCount(0);
    await expect.poll(() => page.evaluate(() => localStorage.length)).toBe(0);

    for (const name of ['PNG', 'SVG', 'PDF', 'Copy']) {
      await expect(page.getByRole('button', { name, exact: true })).toBeDisabled();
    }
  });

  test('entering a URL renders the Preview and enables every Export action', async ({ page }) => {
    await enterUrl(page);

    await expect(previewSvg(page)).toHaveCount(1);
    await expect(previewSvg(page)).toHaveAttribute('viewBox', '0 0 300 300');

    for (const name of ['PNG', 'SVG', 'PDF', 'Copy']) {
      await expect(page.getByRole('button', { name, exact: true })).toBeEnabled();
    }
  });

  test('PNG Export matches the selected size and decodes to the entered URL', async ({ page }) => {
    await enterUrl(page);

    const { buffer, filename } = await downloadExport(page, 'PNG');
    expect(filename).toMatch(/^qr-code\.png$/);

    const decoded = decodePng(buffer);
    expect(decoded.width).toBe(1024);
    expect(decoded.height).toBe(1024);
    expect(decoded.payload).toBe(TEST_URL);
  });
});
