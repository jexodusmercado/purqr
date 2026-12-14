import { expect, type Page } from '@playwright/test';
import fs from 'node:fs/promises';
import { PNG } from 'pngjs';
import jsQR from 'jsqr';

export const TEST_URL = 'https://example.com/purqr-e2e';
export const PREVIEW = '[data-testid="qr-preview"]';

export const LOGO_PNG = 'e2e/fixtures/logo.png';
export const LOGO_JPEG = 'e2e/fixtures/logo.jpg';
export const LOGO_SVG = 'e2e/fixtures/logo.svg';
export const INVALID_TXT = 'e2e/fixtures/invalid.txt';
export const INVALID_PNG = 'e2e/fixtures/invalid.png';

export const OVERSIZED_PNG = {
  name: 'oversized.png',
  mimeType: 'image/png',
  buffer: Buffer.alloc(2 * 1024 * 1024 + 1, 0x89),
};

export async function openApp(page: Page): Promise<void> {
  await page.goto('/');
  await expect(page.getByLabel('URL', { exact: true })).toBeVisible();
}

export function preview(page: Page) {
  return page.locator(PREVIEW);
}

export function previewSvg(page: Page) {
  return page.locator(`${PREVIEW} svg`);
}

export async function waitForPreview(page: Page): Promise<void> {
  await expect(previewSvg(page)).toBeVisible();
}

export async function enterUrl(page: Page, url = TEST_URL): Promise<void> {
  await page.getByLabel('URL', { exact: true }).fill(url);
  await waitForPreview(page);
}

export async function openSection(page: Page, name: string): Promise<void> {
  const summary = page.locator('summary', { hasText: name });
  const details = summary.locator('..');
  if ((await details.getAttribute('open')) === null) {
    await summary.click();
  }
  await expect(details).toHaveAttribute('open', '');
}

export async function downloadExport(
  page: Page,
  format: 'PNG' | 'SVG' | 'PDF',
): Promise<{ buffer: Buffer; filename: string }> {
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: format, exact: true }).click();
  const download = await downloadPromise;
  const path = await download.path();
  if (!path) throw new Error(`${format} download did not produce a file path`);
  return {
    buffer: await fs.readFile(path),
    filename: download.suggestedFilename(),
  };
}

export type DecodedPng = {
  width: number;
  height: number;
  data: Buffer;
  payload: string | null;
};

export function decodePng(buffer: Buffer): DecodedPng {
  const png = PNG.sync.read(buffer);
  const result = jsQR(new Uint8ClampedArray(png.data), png.width, png.height);
  return {
    width: png.width,
    height: png.height,
    data: png.data,
    payload: result?.data ?? null,
  };
}

export function countPixels(
  image: Pick<DecodedPng, 'data'>,
  predicate: (red: number, green: number, blue: number) => boolean,
): number {
  let count = 0;
  for (let index = 0; index < image.data.length; index += 4) {
    if (predicate(image.data[index], image.data[index + 1], image.data[index + 2])) {
      count += 1;
    }
  }
  return count;
}

export function isRed(red: number, green: number, blue: number): boolean {
  return red > 150 && green < 110 && blue < 110;
}

export function isBlue(red: number, green: number, blue: number): boolean {
  return blue > 120 && red < 120;
}

export function readPdfMediaBox(buffer: Buffer): { width: number; height: number } {
  const text = buffer.toString('latin1');
  const match = text.match(/\/MediaBox\s*\[\s*0\s+0\s+([\d.]+)\s+([\d.]+)\s*\]/);
  if (!match) throw new Error('PDF MediaBox not found');
  return { width: Number(match[1]), height: Number(match[2]) };
}

export function extractPdfImage(buffer: Buffer): {
  width: number;
  height: number;
  data: Buffer;
} {
  const text = buffer.toString('latin1');
  const imageIndex = text.indexOf('/Subtype /Image');
  if (imageIndex === -1) throw new Error('PDF image XObject not found');
  const header = text.slice(imageIndex, imageIndex + 400);
  const width = Number(header.match(/\/Width\s+(\d+)/)?.[1]);
  const height = Number(header.match(/\/Height\s+(\d+)/)?.[1]);
  const length = Number(header.match(/\/Length\s+(\d+)/)?.[1]);
  if (!width || !height || !length) throw new Error('PDF image dimensions not found');
  let start = text.indexOf('stream', imageIndex) + 'stream'.length;
  if (text[start] === '\r') start += 1;
  if (text[start] === '\n') start += 1;
  return {
    width,
    height,
    data: buffer.subarray(start, start + length),
  };
}

export function gradientAngle(attrs: Record<string, string>): number {
  const angle =
    (Math.atan2(
      Number(attrs.y2) - Number(attrs.y1),
      Number(attrs.x2) - Number(attrs.x1),
    ) *
      180) /
    Math.PI;
  return (angle + 360) % 360;
}

export function expectAngle(actual: number, expected: number): void {
  const normalized = ((actual - expected + 540) % 360) - 180;
  expect(Math.abs(normalized)).toBeLessThan(1.5);
}

type SvgSummary = {
  width: number | null;
  height: number | null;
  gradients: Array<{
    tag: string;
    id: string;
    attrs: Record<string, string>;
    stops: Array<{ offset: string; color: string }>;
  }>;
  background: {
    fill: string | null;
    clipPath: string | null;
    clipRx: string | null;
  } | null;
  dot: {
    fill: string | null;
    childTags: string[];
    childCount: number;
    firstChild: string | null;
  } | null;
  cornerSquare: {
    fill: string | null;
    childTags: string[];
    childCount: number;
  } | null;
  cornerDot: {
    fill: string | null;
    childTags: string[];
    childCount: number;
  } | null;
  images: Array<{
    href: string | null;
    x: string | null;
    y: string | null;
    width: string | null;
    height: string | null;
  }>;
  filter: {
    id: string | null;
    attrs: Record<string, string>;
    dropShadow: Record<string, string> | null;
  } | null;
  filteredGroup: {
    childTags: string[];
    childFills: string[];
    childClipPaths: string[];
    containsBackground: boolean;
  } | null;
};

async function summarizeMarkup(page: Page, markup: string): Promise<SvgSummary> {
  return page.evaluate((svgMarkup) => {
    const document = new DOMParser().parseFromString(svgMarkup, 'image/svg+xml');
    const svg = document.documentElement;
    const attributeMap = (element: Element | null): Record<string, string> => {
      if (!element) return {};
      return Object.fromEntries(Array.from(element.attributes).map((attr) => [attr.name, attr.value]));
    };
    const rectByClipPath = (needle: string): Element | null =>
      Array.from(svg.querySelectorAll('rect')).find(
        (child) => (child.getAttribute('clip-path') ?? '').includes(needle),
      ) ?? null;
    const clipPathByNeedle = (needle: string): Element | null =>
      Array.from(svg.querySelectorAll('clipPath')).find((clip) => (clip.getAttribute('id') ?? '').includes(needle)) ?? null;
    const describeClip = (clip: Element | null) => {
      if (!clip) return null;
      const children = Array.from(clip.children);
      return {
        childTags: children.map((child) => child.tagName.toLowerCase()),
        childCount: children.length,
        firstChild: children[0]?.outerHTML ?? null,
      };
    };
    const dotClip = clipPathByNeedle('clip-path-dot-color');
    const cornerSquareClip = clipPathByNeedle('clip-path-corners-square-color');
    const cornerDotClip = clipPathByNeedle('clip-path-corners-dot-color');
    const backgroundRect = rectByClipPath('clip-path-background-color-');
    const backgroundClip = clipPathByNeedle('clip-path-background-color-');
    const dotRect = rectByClipPath('clip-path-dot-color-');
    const cornerSquareRect = rectByClipPath('clip-path-corners-square-color-');
    const cornerDotRect = rectByClipPath('clip-path-corners-dot-color-');
    const filter = svg.querySelector('filter');
    const filteredGroup = Array.from(svg.children).find(
      (child) => child.tagName.toLowerCase() === 'g' && child.hasAttribute('filter'),
    ) ?? null;
    const filteredChildren = filteredGroup ? Array.from(filteredGroup.children) : [];
    const dotDescription = describeClip(dotClip);

    return {
      width: svg.getAttribute('width') ? Number(svg.getAttribute('width')) : null,
      height: svg.getAttribute('height') ? Number(svg.getAttribute('height')) : null,
      gradients: Array.from(svg.querySelectorAll('linearGradient, radialGradient')).map((gradient) => ({
        tag: gradient.tagName,
        id: gradient.getAttribute('id') ?? '',
        attrs: attributeMap(gradient),
        stops: Array.from(gradient.querySelectorAll('stop')).map((stop) => ({
          offset: stop.getAttribute('offset') ?? '',
          color: stop.getAttribute('stop-color') ?? '',
        })),
      })),
      background: backgroundRect
        ? {
            fill: backgroundRect.getAttribute('fill'),
            clipPath: backgroundRect.getAttribute('clip-path'),
            clipRx: backgroundClip?.querySelector('rect')?.getAttribute('rx') ?? null,
          }
        : null,
      dot: dotRect
        ? {
            fill: dotRect.getAttribute('fill'),
            childTags: dotDescription?.childTags ?? [],
            childCount: dotDescription?.childCount ?? 0,
            firstChild: dotDescription?.firstChild ?? null,
          }
        : null,
      cornerSquare: cornerSquareRect
        ? {
            fill: cornerSquareRect.getAttribute('fill'),
            childTags: describeClip(cornerSquareClip)?.childTags ?? [],
            childCount: describeClip(cornerSquareClip)?.childCount ?? 0,
          }
        : null,
      cornerDot: cornerDotRect
        ? {
            fill: cornerDotRect.getAttribute('fill'),
            childTags: describeClip(cornerDotClip)?.childTags ?? [],
            childCount: describeClip(cornerDotClip)?.childCount ?? 0,
          }
        : null,
      images: Array.from(svg.querySelectorAll('image')).map((image) => ({
        href: image.getAttribute('href'),
        x: image.getAttribute('x'),
        y: image.getAttribute('y'),
        width: image.getAttribute('width'),
        height: image.getAttribute('height'),
      })),
      filter: filter
        ? {
            id: filter.getAttribute('id'),
            attrs: attributeMap(filter),
            dropShadow: filter.querySelector('feDropShadow')
              ? attributeMap(filter.querySelector('feDropShadow'))
              : null,
          }
        : null,
      filteredGroup: filteredGroup
        ? {
            childTags: filteredChildren.map((child) => child.tagName.toLowerCase()),
            childFills: filteredChildren
              .map((child) => child.getAttribute('fill'))
              .filter((fill): fill is string => Boolean(fill)),
            childClipPaths: filteredChildren
              .map((child) => child.getAttribute('clip-path'))
              .filter((clip): clip is string => Boolean(clip)),
            containsBackground: filteredChildren.some((child) =>
              (child.getAttribute('clip-path') ?? '').includes('clip-path-background-color-'),
            ),
          }
        : null,
    };
  }, markup);
}

export async function summarizePreview(page: Page): Promise<SvgSummary> {
  const markup = await previewSvg(page).evaluate((svg) => svg.outerHTML);
  return summarizeMarkup(page, markup);
}

export async function summarizeSvgText(page: Page, markup: string): Promise<SvgSummary> {
  return summarizeMarkup(page, markup);
}

export async function gradientById(page: Page, idPart: string) {
  const info = await summarizePreview(page);
  return info.gradients.find((gradient) => gradient.id.startsWith(idPart)) ?? null;
}
