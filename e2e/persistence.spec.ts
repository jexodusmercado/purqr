import { test, expect } from '@playwright/test';
import {
  LOGO_PNG,
  TEST_URL,
  enterUrl,
  openApp,
  summarizePreview,
} from './helpers';

test.describe('Persistence journey', () => {
  test('a returning user reloads into the saved URL, Customization, logo, and Design without hydration errors', async ({
    page,
  }) => {
    const consoleMessages: string[] = [];
    const pageErrors: string[] = [];
    page.on('console', (message) => consoleMessages.push(`${message.type()}: ${message.text()}`));
    page.on('pageerror', (error) => pageErrors.push(error.message));

    await openApp(page);
    await enterUrl(page);
    await page.getByRole('button', { name: 'Glossy Purple', exact: true }).click();
    await page.getByLabel('Dot Gradient Start Color', { exact: true }).fill('#112233');
    await page.getByLabel('Download Size', { exact: true }).selectOption('512');
    await page.locator('input[type="file"]').setInputFiles(LOGO_PNG);
    await expect.poll(async () => (await summarizePreview(page)).images.length).toBe(1);
    await expect.poll(async () => (await summarizePreview(page)).cornerSquare?.fill).toContain('url(');

    const beforeReload = await summarizePreview(page);
    expect(beforeReload.gradients.filter((gradient) => gradient.id.startsWith('dot-color'))).toHaveLength(1);

    await page.reload();

    await expect(page.getByLabel('URL', { exact: true })).toHaveValue(TEST_URL);
    await expect(page.getByLabel('Dot Style', { exact: true })).toHaveValue('extra-rounded');
    await expect(page.getByLabel('Download Size', { exact: true })).toHaveValue('512');
    await expect(page.getByLabel('Use Dot Gradient', { exact: true })).toBeChecked();
    await expect(page.getByLabel('Dot Gradient Start Color', { exact: true })).toHaveValue('#112233');
    await expect(page.getByLabel('Use Corner Square Gradient', { exact: true })).toBeChecked();
    await expect(page.getByLabel('Use Corner Dot Gradient', { exact: true })).toBeChecked();
    await expect(page.getByRole('img', { name: 'Logo preview' })).toBeVisible();
    await expect(page.getByLabel('Error Correction Level', { exact: true })).toHaveValue('H');

    await expect.poll(async () => (await summarizePreview(page)).images.length).toBe(1);
    const afterReload = await summarizePreview(page);
    expect(afterReload.dot?.childTags).toEqual(beforeReload.dot?.childTags);
    expect(afterReload.dot?.childCount).toBe(beforeReload.dot?.childCount);
    expect(afterReload.cornerSquare?.childTags).toEqual(beforeReload.cornerSquare?.childTags);
    expect(afterReload.cornerDot?.childTags).toEqual(beforeReload.cornerDot?.childTags);
    expect(afterReload.gradients.map((gradient) => gradient.stops)).toEqual(
      beforeReload.gradients.map((gradient) => gradient.stops),
    );
    expect(afterReload.images[0].href).toBe(beforeReload.images[0].href);

    const hydrationProblems = [...consoleMessages, ...pageErrors].filter((message) =>
      /hydrat|did not match|mismatch/i.test(message),
    );
    expect(hydrationProblems).toEqual([]);
  });
});
