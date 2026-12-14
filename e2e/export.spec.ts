import { test, expect, type Page } from '@playwright/test';
import {
  LOGO_PNG,
  TEST_URL,
  countPixels,
  decodePng,
  downloadExport,
  enterUrl,
  expectAngle,
  extractPdfImage,
  gradientAngle,
  gradientById,
  isRed,
  openApp,
  openSection,
  readPdfMediaBox,
  summarizePreview,
  summarizeSvgText,
} from './helpers';


test.describe('Export journey', () => {
  test.beforeEach(async ({ page }) => {
    await openApp(page);
    await enterUrl(page);
  });

  test('download size drives PNG dimensions and PDF page size', async ({ page }) => {
    for (const size of [256, 512]) {
      await test.step(`${size}px`, async () => {
        await page.getByLabel('Download Size', { exact: true }).selectOption(String(size));

        const png = await downloadExport(page, 'PNG');
        const decoded = decodePng(png.buffer);
        expect(decoded.width).toBe(size);
        expect(decoded.height).toBe(size);
        expect(decoded.payload).toBe(TEST_URL);

        const pdf = await downloadExport(page, 'PDF');
        expect(pdf.filename).toMatch(/^qr-code\.pdf$/);
        const pdfText = pdf.buffer.toString('latin1');
        expect(pdfText.startsWith('%PDF-')).toBe(true);
        expect(pdfText.trimEnd().endsWith('%%EOF')).toBe(true);
        const box = readPdfMediaBox(pdf.buffer);
        expect(box.width).toBeCloseTo(size * 0.75, 2);
        expect(box.height).toBeCloseTo(size * 0.75, 2);
      });
    }
  });

  test('SVG Export contains the current colors, gradients, shape, logo, and shadow', async ({ page }) => {
    await page.getByLabel('Dot Style', { exact: true }).selectOption('dots');
    await page.getByLabel('Use Dot Gradient', { exact: true }).check();
    await page.getByLabel('Dot Gradient Start Color', { exact: true }).fill('#123456');
    await page.getByLabel('Dot Gradient End Color', { exact: true }).fill('#abcdef');
    await page.getByLabel('Dot Gradient Rotation (0–360°)', { exact: true }).fill('45');
    await page.getByLabel('Corner Square Style', { exact: true }).selectOption('dot');
    await page.getByLabel('Corner Square Color', { exact: true }).fill('#00ff00');
    await page.getByLabel('Corner Dot Style', { exact: true }).selectOption('dot');
    await page.getByLabel('Corner Dot Color', { exact: true }).fill('#0000ff');
    await openSection(page, 'Background');
    await page.getByLabel('Background Color', { exact: true }).fill('#ffee00');
    await page.getByLabel('Background Rounding (0–1)', { exact: true }).fill('0.5');
    await page.getByLabel('QR Shape', { exact: true }).selectOption('circle');
    await page.locator('input[type="file"]').setInputFiles(LOGO_PNG);
    await openSection(page, 'Effects');
    await page.getByLabel('Enable Drop Shadow', { exact: true }).check();
    await page.getByLabel('Shadow Color', { exact: true }).fill('#ff0000');
    await page.getByLabel('Opacity (0–1)', { exact: true }).fill('0.8');
    await page.getByLabel('Blur (0–30)', { exact: true }).fill('6');
    await page.getByLabel('Offset X (-20 to 20)', { exact: true }).fill('5');
    await page.getByLabel('Offset Y (-20 to 20)', { exact: true }).fill('-4');

    await expect.poll(async () => (await summarizePreview(page)).images.length).toBe(1);
    await expect.poll(async () => (await summarizePreview(page)).filter?.dropShadow).toBeTruthy();

    const preview = await summarizePreview(page);
    const previewGradient = preview.gradients.find((gradient) => gradient.id.startsWith('dot-color'));
    expect(previewGradient).toBeTruthy();
    expectAngle(gradientAngle(previewGradient!.attrs), 45);
    expect(preview.filter?.dropShadow?.['dx']).toBe('5');
    expect(preview.filteredGroup?.containsBackground).toBe(false);

    const { buffer } = await downloadExport(page, 'SVG');
    const svg = buffer.toString('utf8');
    expect(svg).toContain('data:image/png');
    const summary = await summarizeSvgText(page, svg);

    expect(summary.width).toBe(1024);
    expect(summary.height).toBe(1024);
    expect(summary.dot?.childTags).toContain('circle');
    expect(summary.dot?.childCount).toBeGreaterThan(400);
    expect(summary.dot?.fill).toContain('url(');
    expect(summary.cornerSquare?.fill).toBe('#00ff00');
    expect(summary.cornerDot?.fill).toBe('#0000ff');
    expect(summary.background?.fill).toBe('#ffee00');
    expect(summary.background?.clipRx).toBe('256');

    const dotGradient = summary.gradients.find((gradient) => gradient.id.startsWith('dot-color'));
    expect(dotGradient).toBeTruthy();
    expect(dotGradient!.stops).toEqual([
      { offset: '0%', color: '#123456' },
      { offset: '100%', color: '#abcdef' },
    ]);
    expectAngle(gradientAngle(dotGradient!.attrs), 45);
    expect(gradientAngle(dotGradient!.attrs)).toBeCloseTo(gradientAngle(previewGradient!.attrs), 1);

    expect(summary.images).toHaveLength(1);
    expect(summary.images[0].href).toContain('data:image/png');
    expect(summary.filter?.dropShadow).toEqual({
      dx: '5',
      dy: '-4',
      stdDeviation: '6',
      'flood-color': '#ff0000',
      'flood-opacity': '0.8',
    });
    expect(summary.filteredGroup?.containsBackground).toBe(false);
    expect(summary.filteredGroup?.childClipPaths.some((clip) => clip.includes('clip-path-dot-color'))).toBe(true);
  });

  test('Copy places a PNG of the current Design on the clipboard and shows success feedback', async ({ page }) => {
    await page.getByLabel('Download Size', { exact: true }).selectOption('256');
    await page.getByLabel('Dot Color', { exact: true }).fill('#ff0000');

    await page.getByRole('button', { name: 'Copy', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Copied!', exact: true })).toBeVisible();

    const clipboardBytes = await page.evaluate(async () => {
      const items = await navigator.clipboard.read();
      const blob = await items[0].getType('image/png');
      return Array.from(new Uint8Array(await blob.arrayBuffer()));
    });
    const buffer = Buffer.from(clipboardBytes);
    const decoded = decodePng(buffer);
    expect(decoded.width).toBe(256);
    expect(decoded.height).toBe(256);
    expect(decoded.payload).toBe(TEST_URL);
    expect(countPixels(decoded, isRed)).toBeGreaterThan(1000);
  });

  test('an Export failure shows an error message instead of doing nothing', async ({ page }) => {
    await page.evaluate(() => {
      URL.createObjectURL = () => {
        throw new Error('forced export failure');
      };
    });

    await page.getByRole('button', { name: 'PNG', exact: true }).click();
    await expect(page.getByRole('alert').filter({ hasText: 'PNG export failed' })).toBeVisible();
  });

  test('SVG, PDF, and Copy failures also show an error message', async ({ page }) => {
    await test.step('SVG', async () => {
      await page.evaluate(() => {
        URL.createObjectURL = () => {
          throw new Error('forced SVG failure');
        };
      });
      await page.getByRole('button', { name: 'SVG', exact: true }).click();
      await expect(page.getByRole('alert').filter({ hasText: 'SVG export failed' })).toBeVisible();
    });

    await page.reload();
    await expect(page.getByRole('button', { name: 'PDF', exact: true })).toBeEnabled();
    await test.step('PDF', async () => {
      await page.evaluate(() => {
        HTMLCanvasElement.prototype.toBlob = () => {
          throw new Error('forced PDF failure');
        };
      });
      await page.getByRole('button', { name: 'PDF', exact: true }).click();
      await expect(page.getByRole('alert').filter({ hasText: 'PDF export failed' })).toBeVisible();
    });

    await page.reload();
    await expect(page.getByRole('button', { name: 'Copy', exact: true })).toBeEnabled();
    await test.step('Copy', async () => {
      await page.evaluate(() => {
        Object.defineProperty(navigator.clipboard, 'write', {
          configurable: true,
          value: () => Promise.reject(new Error('forced clipboard failure')),
        });
      });
      await page.getByRole('button', { name: 'Copy', exact: true }).click();
      await expect(page.getByRole('alert').filter({ hasText: 'Copy failed' })).toBeVisible();
    });
  });
});

test.describe('Export journey — drop shadow', () => {
  test.beforeEach(async ({ page }) => {
    await openApp(page);
    await enterUrl(page);
    await page.getByLabel('Download Size', { exact: true }).selectOption('256');
    await openSection(page, 'Effects');
    await page.getByLabel('Enable Drop Shadow', { exact: true }).check();
    await page.getByLabel('Shadow Color', { exact: true }).fill('#ff0000');
    await page.getByLabel('Opacity (0–1)', { exact: true }).fill('1');
    await page.getByLabel('Blur (0–30)', { exact: true }).fill('0');
    await page.getByLabel('Offset X (-20 to 20)', { exact: true }).fill('12');
    await page.getByLabel('Offset Y (-20 to 20)', { exact: true }).fill('12');
    await expect.poll(async () => (await summarizePreview(page)).filter?.dropShadow).toBeTruthy();
  });

  test('PNG and PDF Exports rasterize the configured shadow', async ({ page }) => {
    const png = await downloadExport(page, 'PNG');
    const decoded = decodePng(png.buffer);
    expect(decoded.width).toBe(256);
    expect(decoded.height).toBe(256);
    expect(countPixels(decoded, isRed)).toBeGreaterThan(1000);

    const pdf = await downloadExport(page, 'PDF');
    const image = extractPdfImage(pdf.buffer);
    expect(image.width).toBe(256);
    expect(image.height).toBe(256);
    expect(countPixels(image, isRed)).toBeGreaterThan(1000);
    const box = readPdfMediaBox(pdf.buffer);
    expect(box.width).toBeCloseTo(192, 2);
    expect(box.height).toBeCloseTo(192, 2);
  });

  test('disabling the shadow removes it from the Preview and later Exports', async ({ page }) => {
    await page.getByLabel('Enable Drop Shadow', { exact: true }).uncheck();
    await expect.poll(async () => (await summarizePreview(page)).filter).toBeNull();

    const svg = await downloadExport(page, 'SVG');
    const summary = await summarizeSvgText(page, svg.buffer.toString('utf8'));
    expect(summary.filter).toBeNull();
    expect(svg.buffer.toString('utf8')).not.toContain('purqr-shadow');

    const png = await downloadExport(page, 'PNG');
    const decoded = decodePng(png.buffer);
    expect(countPixels(decoded, isRed)).toBe(0);

    const pdf = await downloadExport(page, 'PDF');
    const image = extractPdfImage(pdf.buffer);
    expect(countPixels(image, isRed)).toBe(0);
  });
});
