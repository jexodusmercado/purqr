import { test, expect, type Page } from '@playwright/test';
import {
  downloadExport,
  expectAngle,
  enterUrl,
  gradientAngle,
  openApp,
  summarizePreview,
  summarizeSvgText,
} from './helpers';

async function dotClip(page: Page) {
  return (await summarizePreview(page)).dot;
}

async function gradientById(page: Page, idPart: string) {
  const info = await summarizePreview(page);
  return info.gradients.find((gradient) => gradient.id.startsWith(idPart)) ?? null;
}

test.describe('Customize journey — control identity', () => {
  test.beforeEach(async ({ page }) => {
    await openApp(page);
    await enterUrl(page);
  });

  test('every style control has a unique id and accessible label, including all gradients', async ({ page }) => {
    for (const section of ['Dot', 'Corner Square', 'Corner Dot', 'Background']) {
      await page.getByLabel(`Use ${section} Gradient`, { exact: true }).check();
    }

    const controlData = await page.getByTestId('style-panel').evaluate((root) => {
      const controls = Array.from(root.querySelectorAll<HTMLElement>('input, select, textarea')).filter(
        (control) => control.id,
      );
      const labels = Array.from(root.querySelectorAll('label[for]')).map((label) => ({
        text: (label.textContent ?? '').trim(),
        target: (label as HTMLLabelElement).control?.id ?? null,
      }));
      return {
        ids: controls.map((control) => control.id),
        labels,
      };
    });

    expect(new Set(controlData.ids).size).toBe(controlData.ids.length);

    const sections = [
      { name: 'Dot', prefix: 'dot' },
      { name: 'Corner Square', prefix: 'corner-square' },
      { name: 'Corner Dot', prefix: 'corner-dot' },
      { name: 'Background', prefix: 'background' },
    ];

    for (const section of sections) {
      const expectedLabels = [
        { text: `Use ${section.name} Gradient`, target: `${section.prefix}-gradient-enabled` },
        { text: `${section.name} Gradient Type`, target: `${section.prefix}-gradient-type` },
        { text: `${section.name} Gradient Rotation (0–360°)`, target: `${section.prefix}-gradient-rotation` },
        { text: `${section.name} Gradient Start Color`, target: `${section.prefix}-gradient-start-color` },
        { text: `${section.name} Gradient End Color`, target: `${section.prefix}-gradient-end-color` },
      ];
      for (const expected of expectedLabels) {
        expect(controlData.labels).toContainEqual(expected);
      }
    }

    await page.getByText('Corner Square Gradient Type', { exact: true }).click();
    await expect(page.locator('#corner-square-gradient-type')).toBeFocused();
  });
});

test.describe('Customize journey — Preview follows Customization', () => {
  test.beforeEach(async ({ page }) => {
    await openApp(page);
    await enterUrl(page);
  });

  test('dot style and color update the Preview', async ({ page }) => {
    await page.getByLabel('Dot Style', { exact: true }).selectOption('dots');
    await expect.poll(async () => (await dotClip(page))?.childTags).toContain('circle');

    await page.getByLabel('Dot Style', { exact: true }).selectOption('classy');
    await expect.poll(async () => (await dotClip(page))?.childTags).toContain('path');

    await page.getByLabel('Dot Color', { exact: true }).fill('#ff0000');
    await expect.poll(async () => (await dotClip(page))?.fill).toBe('#ff0000');
  });

  test('corner square and corner dot styles and colors update the Preview', async ({ page }) => {
    await page.getByLabel('Corner Square Style', { exact: true }).selectOption('dot');
    await expect
      .poll(async () => (await summarizePreview(page)).cornerSquare?.childTags)
      .toContain('path');

    await page.getByLabel('Corner Dot Style', { exact: true }).selectOption('dot');
    await expect
      .poll(async () => (await summarizePreview(page)).cornerDot?.childTags)
      .toContain('circle');

    await page.getByLabel('Corner Square Color', { exact: true }).fill('#00aa00');
    await expect.poll(async () => (await summarizePreview(page)).cornerSquare?.fill).toBe('#00aa00');

    await page.getByLabel('Corner Dot Color', { exact: true }).fill('#0000ff');
    await expect.poll(async () => (await summarizePreview(page)).cornerDot?.fill).toBe('#0000ff');
  });

  test('background color, rounding, and QR shape update the Preview', async ({ page }) => {
    await page.getByLabel('Background Color', { exact: true }).fill('#ffee00');
    await expect.poll(async () => (await summarizePreview(page)).background?.fill).toBe('#ffee00');

    await page.getByLabel('Background Rounding (0–1)', { exact: true }).fill('0.5');
    await expect.poll(async () => (await summarizePreview(page)).background?.clipRx).toBe('75');

    const squareDotCount = (await summarizePreview(page)).dot?.childCount ?? 0;
    await page.getByLabel('QR Shape', { exact: true }).selectOption('circle');
    await expect.poll(async () => (await summarizePreview(page)).dot?.childCount).toBeGreaterThan(squareDotCount);
  });

  test('error correction level updates the Preview', async ({ page }) => {
    await page.getByLabel('Error Correction Level', { exact: true }).selectOption('L');
    await expect.poll(async () => (await summarizePreview(page)).dot?.childCount).toBe(237);

    await page.getByLabel('Error Correction Level', { exact: true }).selectOption('H');
    await expect.poll(async () => (await summarizePreview(page)).dot?.childCount).toBe(451);
  });

  test('each gradient toggles on and off and uses its configured colors', async ({ page }) => {
    const sections = [
      { name: 'Dot', prefix: 'dot', flatLabel: 'Dot Color', flatColor: '#ff0000', gradientPart: 'dot-color' },
      {
        name: 'Corner Square',
        prefix: 'corner-square',
        flatLabel: 'Corner Square Color',
        flatColor: '#00ff00',
        gradientPart: 'corners-square-color',
      },
      {
        name: 'Corner Dot',
        prefix: 'corner-dot',
        flatLabel: 'Corner Dot Color',
        flatColor: '#0000ff',
        gradientPart: 'corners-dot-color',
      },
      {
        name: 'Background',
        prefix: 'background',
        flatLabel: 'Background Color',
        flatColor: '#ffff00',
        gradientPart: 'background-color',
      },
    ];

    for (const section of sections) {
      await test.step(section.name, async () => {
        await page.getByLabel(section.flatLabel, { exact: true }).fill(section.flatColor);
        await page.getByLabel(`Use ${section.name} Gradient`, { exact: true }).check();

        await expect
          .poll(async () => (await gradientById(page, section.gradientPart)) !== null)
          .toBe(true);
        await page.getByLabel(`${section.name} Gradient Start Color`, { exact: true }).fill('#112233');
        await page.getByLabel(`${section.name} Gradient End Color`, { exact: true }).fill('#445566');
        await expect
          .poll(async () => (await gradientById(page, section.gradientPart))?.stops)
          .toEqual([
            { offset: '0%', color: '#112233' },
            { offset: '100%', color: '#445566' },
          ]);

        await page.getByLabel(`Use ${section.name} Gradient`, { exact: true }).uncheck();
        await expect
          .poll(async () => (await gradientById(page, section.gradientPart)) === null)
          .toBe(true);
        const info = await summarizePreview(page);
        const fill =
          section.name === 'Dot'
            ? info.dot?.fill
            : section.name === 'Corner Square'
              ? info.cornerSquare?.fill
              : section.name === 'Corner Dot'
                ? info.cornerDot?.fill
                : info.background?.fill;
        expect(fill).toBe(section.flatColor);
      });
    }
  });

  test('re-enabling a gradient starts from the current gradient defaults instead of a stale design', async ({ page }) => {
    await page.getByLabel('Use Dot Gradient', { exact: true }).check();
    await page.getByLabel('Dot Gradient Start Color', { exact: true }).fill('#ff0000');
    await page.getByLabel('Dot Gradient End Color', { exact: true }).fill('#00ff00');
    await expect.poll(async () => (await gradientById(page, 'dot-color'))?.stops).toEqual([
      { offset: '0%', color: '#ff0000' },
      { offset: '100%', color: '#00ff00' },
    ]);

    await page.getByLabel('Use Dot Gradient', { exact: true }).uncheck();
    await page.getByLabel('Dot Color', { exact: true }).fill('#0000ff');
    await expect.poll(async () => (await dotClip(page))?.fill).toBe('#0000ff');

    await page.getByLabel('Use Dot Gradient', { exact: true }).check();
    await expect.poll(async () => (await gradientById(page, 'dot-color'))?.stops).toEqual([
      { offset: '0%', color: '#000000' },
      { offset: '100%', color: '#666666' },
    ]);
    expect((await dotClip(page))?.fill).toContain('url(');
  });

  test('rapid consecutive Customization changes settle on the final Design', async ({ page }) => {
    const squareDotCount = (await summarizePreview(page)).dot?.childCount ?? 0;

    await page.getByLabel('Dot Style', { exact: true }).selectOption('dots');
    await page.getByLabel('Corner Dot Style', { exact: true }).selectOption('dot');
    await page.getByLabel('QR Shape', { exact: true }).selectOption('circle');
    await page.getByLabel('Use Background Gradient', { exact: true }).check();
    await page.getByLabel('Background Gradient Start Color', { exact: true }).fill('#123456');
    await page.getByLabel('Use Dot Gradient', { exact: true }).check();
    await page.getByLabel('Use Dot Gradient', { exact: true }).uncheck();
    await page.getByLabel('Dot Color', { exact: true }).fill('#abcdef');

    await expect.poll(async () => (await summarizePreview(page)).dot?.childCount).toBeGreaterThan(squareDotCount);
    await expect.poll(async () => (await dotClip(page))?.childTags).toContain('circle');
    await expect.poll(async () => (await summarizePreview(page)).cornerDot?.childTags).toContain('circle');
    await expect.poll(async () => (await dotClip(page))?.fill).toBe('#abcdef');
    await expect.poll(async () => (await gradientById(page, 'background-color'))?.stops[0]?.color).toBe('#123456');
    await expect.poll(async () => (await gradientById(page, 'dot-color')) === null).toBe(true);
  });
});

test.describe('Customize journey — drop shadow', () => {
  test.beforeEach(async ({ page }) => {
    await openApp(page);
    await enterUrl(page);
    await page.locator('summary', { hasText: 'Effects' }).click();
    await page.getByLabel('Enable Drop Shadow', { exact: true }).check();
    await expect.poll(async () => (await summarizePreview(page)).filter?.dropShadow).toBeTruthy();
  });

  test('shadow applies to the QR content rather than the background and follows each control', async ({ page }) => {
    const info = await summarizePreview(page);
    expect(info.filter?.dropShadow).toEqual({
      dx: '3',
      dy: '3',
      stdDeviation: '10',
      'flood-color': '#000000',
      'flood-opacity': '0.3',
    });
    expect(info.filteredGroup?.containsBackground).toBe(false);
    expect(info.filteredGroup?.childClipPaths.some((clip) => clip.includes('clip-path-dot-color'))).toBe(true);

    await page.getByLabel('Shadow Color', { exact: true }).fill('#ff0000');
    await page.getByLabel('Opacity (0–1)', { exact: true }).fill('0.8');
    await page.getByLabel('Blur (0–30)', { exact: true }).fill('5');
    await page.getByLabel('Offset X (-20 to 20)', { exact: true }).fill('-7');
    await page.getByLabel('Offset Y (-20 to 20)', { exact: true }).fill('9');

    await expect.poll(async () => (await summarizePreview(page)).filter?.dropShadow).toEqual({
      dx: '-7',
      dy: '9',
      stdDeviation: '5',
      'flood-color': '#ff0000',
      'flood-opacity': '0.8',
    });

    await page.getByLabel('Enable Drop Shadow', { exact: true }).uncheck();
    await expect.poll(async () => (await summarizePreview(page)).filter).toBeNull();
    await expect
      .poll(async () => (await summarizePreview(page)).filteredGroup)
      .toBeNull();
  });
});

test.describe('Customize journey — gradient rotation', () => {
  test.beforeEach(async ({ page }) => {
    await openApp(page);
    await enterUrl(page);
    await page.getByLabel('Use Dot Gradient', { exact: true }).check();
  });

  test('rotation renders at the displayed angle and 0° matches 360°', async ({ page }) => {
    const endpoint = page.getByLabel('Dot Gradient Rotation (0–360°)', { exact: true });
    const directions: Record<number, Record<string, string>> = {};

    for (const angle of [0, 45, 90, 180, 360]) {
      await endpoint.fill(String(angle));
      await expect
        .poll(async () => {
          const gradient = await gradientById(page, 'dot-color');
          return gradient ? Math.round(gradientAngle(gradient.attrs)) : null;
        })
        .toBe(angle % 360 === 0 ? 0 : angle);
      const gradient = await gradientById(page, 'dot-color');
      directions[angle] = gradient?.attrs ?? {};
      expectAngle(gradientAngle(directions[angle]), angle);
    }

    const endpointAttrs = (attrs: Record<string, string>) => ({
      x1: attrs.x1,
      y1: attrs.y1,
      x2: attrs.x2,
      y2: attrs.y2,
    });
    expect(endpointAttrs(directions[360])).toEqual(endpointAttrs(directions[0]));

    await endpoint.fill('45');
    await expect
      .poll(async () => Math.round(gradientAngle((await gradientById(page, 'dot-color'))!.attrs)))
      .toBe(45);
    const previewGradient = await gradientById(page, 'dot-color');
    const { buffer } = await downloadExport(page, 'SVG');
    const exported = await summarizeSvgText(page, buffer.toString('utf8'));
    const exportedGradient = exported.gradients.find((gradient) => gradient.id.startsWith('dot-color'));
    expect(exportedGradient).toBeTruthy();
    expectAngle(gradientAngle(exportedGradient!.attrs), 45);
    expect(gradientAngle(exportedGradient!.attrs)).toBeCloseTo(gradientAngle(previewGradient!.attrs), 1);
  });
});
