import { test, expect, type Page } from '@playwright/test';
import {
  INVALID_PNG,
  INVALID_TXT,
  LOGO_JPEG,
  LOGO_PNG,
  LOGO_SVG,
  OVERSIZED_PNG,
  downloadExport,
  enterUrl,
  openApp,
  openSection,
  summarizePreview,
  summarizeSvgText,
} from './helpers';

async function uploadLogo(page: Page, files: string | { name: string; mimeType: string; buffer: Buffer }) {
  await page.locator('input[type="file"]').setInputFiles(files);
}

test.describe('Logo journey', () => {
  test.beforeEach(async ({ page }) => {
    await openApp(page);
    await enterUrl(page);
    await openSection(page, 'Logo Options');
  });

  test('a valid PNG logo renders in the Preview, sets error correction H, and shows its name', async ({ page }) => {
    await uploadLogo(page, LOGO_PNG);

    await expect.poll(async () => (await summarizePreview(page)).images.length).toBe(1);
    const image = (await summarizePreview(page)).images[0];
    expect(image.href).toContain('data:image/png');
    await expect(page.getByRole('img', { name: 'Logo preview' })).toBeVisible();
    await expect(page.getByText('logo.png', { exact: true })).toBeVisible();
    await expect(page.getByLabel('Error Correction Level', { exact: true })).toHaveValue('H');
  });

  test('a valid JPEG logo renders in the Preview', async ({ page }) => {
    await uploadLogo(page, LOGO_JPEG);

    await expect.poll(async () => (await summarizePreview(page)).images.length).toBe(1);
    const image = (await summarizePreview(page)).images[0];
    expect(image.href).toContain('data:image/png');
    await expect(page.getByText('logo.jpg', { exact: true })).toBeVisible();
    await expect(page.getByLabel('Error Correction Level', { exact: true })).toHaveValue('H');
  });

  test('a valid SVG logo renders in the Preview', async ({ page }) => {
    await uploadLogo(page, LOGO_SVG);

    await expect.poll(async () => (await summarizePreview(page)).images.length).toBe(1);
    const image = (await summarizePreview(page)).images[0];
    expect(image.href).toContain('data:image/svg+xml');
    await expect(page.getByText('logo.svg', { exact: true })).toBeVisible();
    await expect(page.getByLabel('Error Correction Level', { exact: true })).toHaveValue('H');
  });

  test('logo size, logo margin, and hide-background-dots update the Preview', async ({ page }) => {
    await uploadLogo(page, LOGO_PNG);
    await expect.poll(async () => (await summarizePreview(page)).images.length).toBe(1);

    const initialImage = (await summarizePreview(page)).images[0];
    const initialWidth = Number.parseFloat(initialImage.width ?? '0');
    const initialX = Number.parseFloat(initialImage.x ?? '0');
    const initialDotCount = (await summarizePreview(page)).dot?.childCount ?? 0;

    await page.getByLabel('Logo Size (0.1–0.5)', { exact: true }).fill('0.2');
    await expect
      .poll(async () => Number.parseFloat((await summarizePreview(page)).images[0]?.width ?? '0'))
      .not.toBe(initialWidth);

    await page.getByLabel('Logo Margin (0–50px)', { exact: true }).fill('10');
    await expect
      .poll(async () => Number.parseFloat((await summarizePreview(page)).images[0]?.x ?? '0'))
      .not.toBe(initialX);

    await page.getByLabel('Hide Background Dots Under Logo', { exact: true }).uncheck();
    await expect.poll(async () => (await summarizePreview(page)).dot?.childCount).toBeGreaterThan(initialDotCount);
  });

  test('Remove clears the logo from the Preview and subsequent Export', async ({ page }) => {
    await uploadLogo(page, LOGO_PNG);
    await expect.poll(async () => (await summarizePreview(page)).images.length).toBe(1);

    await page.getByRole('button', { name: 'Remove', exact: true }).click();

    await expect.poll(async () => (await summarizePreview(page)).images.length).toBe(0);
    await expect(page.getByRole('img', { name: 'Logo preview' })).toHaveCount(0);

    const { buffer } = await downloadExport(page, 'SVG');
    const summary = await summarizeSvgText(page, buffer.toString('utf8'));
    expect(summary.images).toHaveLength(0);
    expect(buffer.toString('utf8')).not.toContain('<image');
  });

  test('invalid and oversized uploads show errors and leave the Design unchanged', async ({ page }) => {
    await page.getByLabel('Dot Color', { exact: true }).fill('#ff0000');
    await uploadLogo(page, LOGO_PNG);
    await expect.poll(async () => (await summarizePreview(page)).images.length).toBe(1);
    const originalHref = (await summarizePreview(page)).images[0].href;

    await uploadLogo(page, INVALID_TXT);
    await expect(page.getByRole('alert').filter({ hasText: 'Unsupported file type' })).toBeVisible();

    await uploadLogo(page, INVALID_PNG);
    await expect(page.getByRole('alert').filter({ hasText: 'does not match its declared type' })).toBeVisible();

    await uploadLogo(page, OVERSIZED_PNG);
    await expect(page.getByRole('alert').filter({ hasText: 'exceeds 2 MB limit' })).toBeVisible();

    await expect(page.getByLabel('URL', { exact: true })).toHaveValue('https://example.com/purqr-e2e');
    await expect(page.getByLabel('Dot Color', { exact: true })).toHaveValue('#ff0000');
    const remainingImage = (await summarizePreview(page)).images[0];
    expect(remainingImage.href).toBe(originalHref);
    await expect(page.getByLabel('Error Correction Level', { exact: true })).toHaveValue('H');
  });
});
