import { test, expect, type Page } from '@playwright/test';
import {
  LOGO_PNG,
  TEST_URL,
  downloadExport,
  enterUrl,
  expectAngle,
  gradientAngle,
  openApp,
  summarizePreview,
  summarizeSvgText,
} from './helpers';

type TemplateExpectation = {
  name: string;
  dotType: string;
  dotColor?: string;
  dotGradient?: [string, string];
  cornerSquareColor: string;
  cornerDotColor: string;
  cornerSquareGradient?: [string, string];
  cornerDotGradient?: [string, string];
  backgroundColor: string;
  shape: 'square' | 'circle';
  shadow: boolean;
  shadowConfig?: Record<string, string>;
  angle?: number;
};

const TEMPLATES: TemplateExpectation[] = [
  {
    name: 'Classic',
    dotType: 'square',
    dotColor: '#000000',
    cornerSquareColor: '#000000',
    cornerDotColor: '#000000',
    backgroundColor: '#ffffff',
    shape: 'square',
    shadow: false,
  },
  {
    name: 'Rounded Modern',
    dotType: 'rounded',
    dotGradient: ['#1a1aff', '#00ccff'],
    cornerSquareColor: '#1a1aff',
    cornerDotColor: '#00ccff',
    backgroundColor: '#ffffff',
    shape: 'square',
    shadow: false,
    angle: 45,
  },
  {
    name: 'Sunset Gradient',
    dotType: 'classy-rounded',
    dotGradient: ['#ff6600', '#ff0066'],
    cornerSquareColor: '#ff6600',
    cornerDotColor: '#ff0066',
    backgroundColor: '#fff9f0',
    shape: 'square',
    shadow: false,
    angle: 135,
  },
  {
    name: 'Ocean Dots',
    dotType: 'dots',
    dotGradient: ['#0099ff', '#003399'],
    cornerSquareColor: '#0099ff',
    cornerDotColor: '#003399',
    backgroundColor: '#f0f8ff',
    shape: 'circle',
    shadow: false,
  },
  {
    name: 'Elegant Shadow',
    dotType: 'classy',
    dotColor: '#1a1a1a',
    cornerSquareColor: '#1a1a1a',
    cornerDotColor: '#1a1a1a',
    backgroundColor: '#ffffff',
    shape: 'square',
    shadow: true,
    shadowConfig: {
      dx: '4',
      dy: '4',
      stdDeviation: '12',
      'flood-color': '#000000',
      'flood-opacity': '0.25',
    },
  },
  {
    name: 'Neon',
    dotType: 'dots',
    dotColor: '#00ff88',
    cornerSquareColor: '#00ff88',
    cornerDotColor: '#00ff88',
    backgroundColor: '#111111',
    shape: 'circle',
    shadow: false,
  },
  {
    name: 'Purple Glow',
    dotType: 'rounded',
    dotGradient: ['#8800ff', '#cc44ff'],
    cornerSquareColor: '#8800ff',
    cornerDotColor: '#cc44ff',
    backgroundColor: '#1a0033',
    shape: 'square',
    shadow: true,
    shadowConfig: {
      dx: '0',
      dy: '0',
      stdDeviation: '20',
      'flood-color': '#8800ff',
      'flood-opacity': '0.5',
    },
    angle: 135,
  },
  {
    name: 'Glossy Purple',
    dotType: 'extra-rounded',
    dotGradient: ['#B07AEA', '#6B21A8'],
    cornerSquareColor: '#7C3AED',
    cornerSquareGradient: ['#B07AEA', '#6B21A8'],
    cornerDotColor: '#7C3AED',
    cornerDotGradient: ['#C4A0F0', '#7C3AED'],
    backgroundColor: '#ffffff',
    shape: 'square',
    shadow: false,
  },
];

async function applyTemplate(page: Page, name: string): Promise<void> {
  await page.getByRole('button', { name, exact: true }).click();
}

test.describe('Template journey', () => {
  test.beforeEach(async ({ page }) => {
    await openApp(page);
    await enterUrl(page);
  });

  test('every Template updates the controls, Preview, and Design', async ({ page }) => {
    for (const template of TEMPLATES) {
      await test.step(template.name, async () => {
        await applyTemplate(page, template.name);
        await expect(page.getByLabel('Dot Style', { exact: true })).toHaveValue(template.dotType);
        await expect(page.getByLabel('QR Shape', { exact: true })).toHaveValue(template.shape);
        await expect(page.getByLabel('Enable Drop Shadow', { exact: true })).toBeChecked({
          checked: template.shadow,
        });

        if (template.dotGradient) {
          await expect(page.getByLabel('Use Dot Gradient', { exact: true })).toBeChecked();
          await expect(page.getByLabel('Dot Gradient Start Color', { exact: true })).toHaveValue(
            template.dotGradient[0].toLowerCase(),
          );
          await expect(page.getByLabel('Dot Gradient End Color', { exact: true })).toHaveValue(
            template.dotGradient[1].toLowerCase(),
          );
          await expect.poll(async () => (await summarizePreview(page)).dot?.fill).toContain('url(');
        } else {
          await expect(page.getByLabel('Use Dot Gradient', { exact: true })).not.toBeChecked();
          await expect(page.getByLabel('Dot Color', { exact: true })).toHaveValue(template.dotColor!);
          await expect.poll(async () => (await summarizePreview(page)).dot?.fill).toBe(template.dotColor);
        }

        if (template.cornerSquareGradient) {
          await expect(page.getByLabel('Use Corner Square Gradient', { exact: true })).toBeChecked();
          await expect
            .poll(async () => (await summarizePreview(page)).cornerSquare?.fill)
            .toContain('url(');
        } else {
          await expect(page.getByLabel('Use Corner Square Gradient', { exact: true })).not.toBeChecked();
          await expect(page.getByLabel('Corner Square Color', { exact: true })).toHaveValue(
            template.cornerSquareColor.toLowerCase(),
          );
          await expect.poll(async () => (await summarizePreview(page)).cornerSquare?.fill).toBe(
            template.cornerSquareColor.toLowerCase(),
          );
        }

        if (template.cornerDotGradient) {
          await expect(page.getByLabel('Use Corner Dot Gradient', { exact: true })).toBeChecked();
          await expect
            .poll(async () => (await summarizePreview(page)).cornerDot?.fill)
            .toContain('url(');
        } else {
          await expect(page.getByLabel('Use Corner Dot Gradient', { exact: true })).not.toBeChecked();
          await expect(page.getByLabel('Corner Dot Color', { exact: true })).toHaveValue(
            template.cornerDotColor.toLowerCase(),
          );
          await expect.poll(async () => (await summarizePreview(page)).cornerDot?.fill).toBe(
            template.cornerDotColor.toLowerCase(),
          );
        }

        await expect(page.getByLabel('Use Background Gradient', { exact: true })).not.toBeChecked();
        await expect(page.getByLabel('Background Color', { exact: true })).toHaveValue(
          template.backgroundColor.toLowerCase(),
        );
        await expect.poll(async () => (await summarizePreview(page)).background?.fill).toBe(
          template.backgroundColor.toLowerCase(),
        );

        if (template.shadow) {
          await expect.poll(async () => (await summarizePreview(page)).filter?.dropShadow).toBeTruthy();
          await expect
            .poll(async () => (await summarizePreview(page)).filteredGroup?.containsBackground)
            .toBe(false);
        } else {
          await expect.poll(async () => (await summarizePreview(page)).filter).toBeNull();
        }

        if (template.angle !== undefined) {
          const dotGradient = (await summarizePreview(page)).gradients.find((gradient) =>
            gradient.id.startsWith('dot-color'),
          );
          expect(dotGradient).toBeTruthy();
          expectAngle(gradientAngle(dotGradient!.attrs), template.angle);
        }
      });
    }
  });

  test('switching from Glossy Purple to another Template clears the purple corner gradients everywhere', async ({ page }) => {
    await applyTemplate(page, 'Glossy Purple');
    await expect.poll(async () => (await summarizePreview(page)).cornerSquare?.fill).toContain('url(');
    await expect.poll(async () => (await summarizePreview(page)).cornerDot?.fill).toContain('url(');
    await expect(page.getByLabel('Corner Square Gradient Start Color', { exact: true })).toHaveValue('#b07aea');
    await expect(page.getByLabel('Corner Dot Gradient Start Color', { exact: true })).toHaveValue('#c4a0f0');

    for (const target of ['Rounded Modern', 'Classic']) {
      await applyTemplate(page, target);
      await expect(page.getByLabel('Use Corner Square Gradient', { exact: true })).not.toBeChecked();
      await expect(page.getByLabel('Use Corner Dot Gradient', { exact: true })).not.toBeChecked();
      await expect.poll(async () => (await summarizePreview(page)).cornerSquare?.fill).not.toContain('url(');
      await expect.poll(async () => (await summarizePreview(page)).cornerDot?.fill).not.toContain('url(');

      const info = await summarizePreview(page);
      expect(info.gradients.some((gradient) => gradient.id.includes('corners-square-color'))).toBe(false);
      expect(info.gradients.some((gradient) => gradient.id.includes('corners-dot-color'))).toBe(false);

      const { buffer } = await downloadExport(page, 'SVG');
      const svg = buffer.toString('utf8');
      for (const purple of ['#B07AEA', '#6B21A8', '#C4A0F0', '#7C3AED']) {
        expect(svg.toUpperCase()).not.toContain(purple);
      }
      expect(svg).not.toMatch(/<(?:linear|radial)Gradient[^>]*id="corners-(?:square|dot)-color-/);
    }
  });

  test('applying a Template preserves URL, download size, logo, and error correction', async ({ page }) => {
    const preservedUrl = `${TEST_URL}/preserved`;
    await page.getByLabel('URL', { exact: true }).fill(preservedUrl);
    await page.getByLabel('Download Size', { exact: true }).selectOption('512');
    await page.locator('input[type="file"]').setInputFiles(LOGO_PNG);
    await expect.poll(async () => (await summarizePreview(page)).images.length).toBe(1);
    await expect(page.getByLabel('Error Correction Level', { exact: true })).toHaveValue('H');

    await applyTemplate(page, 'Purple Glow');

    await expect(page.getByLabel('URL', { exact: true })).toHaveValue(preservedUrl);
    await expect(page.getByLabel('Download Size', { exact: true })).toHaveValue('512');
    await expect(page.getByLabel('Error Correction Level', { exact: true })).toHaveValue('H');
    await expect.poll(async () => (await summarizePreview(page)).images.length).toBe(1);
    await expect.poll(async () => (await summarizePreview(page)).filter?.dropShadow).toBeTruthy();

    const { buffer } = await downloadExport(page, 'SVG');
    const summary = await summarizeSvgText(page, buffer.toString('utf8'));
    expect(summary.images.length).toBe(1);
    expect(summary.images[0].href).toContain('data:image/png');
    expect(summary.filter?.dropShadow).toBeTruthy();
  });

  test('Templates with and without a logo keep Preview and SVG Export consistent', async ({ page }) => {
    await applyTemplate(page, 'Elegant Shadow');
    await expect.poll(async () => (await summarizePreview(page)).filter?.dropShadow).toBeTruthy();
    const firstSvg = await downloadExport(page, 'SVG');
    const firstSummary = await summarizeSvgText(page, firstSvg.buffer.toString('utf8'));
    expect(firstSummary.images).toHaveLength(0);
    expect(firstSummary.filter?.dropShadow).toBeTruthy();

    await page.locator('input[type="file"]').setInputFiles(LOGO_PNG);
    await applyTemplate(page, 'Purple Glow');
    await expect.poll(async () => (await summarizePreview(page)).images.length).toBe(1);
    const withLogoSvg = await downloadExport(page, 'SVG');
    const withLogoSummary = await summarizeSvgText(page, withLogoSvg.buffer.toString('utf8'));
    expect(withLogoSummary.images).toHaveLength(1);
    expect(withLogoSummary.filter?.dropShadow).toBeTruthy();
    expect(withLogoSummary.gradients.some((gradient) => gradient.id.startsWith('dot-color'))).toBe(true);

    await page.getByRole('button', { name: 'Remove', exact: true }).click();
    await applyTemplate(page, 'Rounded Modern');
    await expect.poll(async () => (await summarizePreview(page)).images.length).toBe(0);
    const withoutLogoSvg = await downloadExport(page, 'SVG');
    const withoutLogoSummary = await summarizeSvgText(page, withoutLogoSvg.buffer.toString('utf8'));
    expect(withoutLogoSummary.images).toHaveLength(0);
    expect(withoutLogoSummary.filter).toBeNull();
    expect(withoutLogoSummary.gradients.some((gradient) => gradient.id.startsWith('dot-color'))).toBe(true);
  });
});
