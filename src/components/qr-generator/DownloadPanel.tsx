'use client';

import { useState } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { Button } from '../ui/Button';
import { useQrStore } from '../../stores/qr-store';
import { exportPng } from '../../lib/export-png';
import { exportSvg } from '../../lib/export-svg';
import { exportPdf } from '../../lib/export-pdf';
import { copyToClipboard } from '../../lib/copy-to-clipboard';
import type { QrConfig } from '../../types/qr-options';

type LoadingState = { png: boolean; svg: boolean; pdf: boolean; copy: boolean };

const QR_CONFIG_KEYS: (keyof QrConfig)[] = [
  'data', 'downloadSize', 'dotType', 'dotColor', 'dotGradient',
  'cornerSquareType', 'cornerSquareColor', 'cornerDotType', 'cornerDotColor',
  'backgroundColor', 'logo', 'errorCorrectionLevel',
  'cornerSquareGradient', 'cornerDotGradient', 'backgroundGradient',
  'backgroundRound', 'shape', 'imageSize', 'imageMargin',
  'hideBackgroundDots', 'shadow',
];

export function DownloadPanel() {
  const config = useQrStore(
    useShallow((s) => QR_CONFIG_KEYS.reduce((acc, k) => ({ ...acc, [k]: s[k] }), {} as QrConfig))
  );
  const isDisabled = config.data === '';
  const [loading, setLoading] = useState<LoadingState>({ png: false, svg: false, pdf: false, copy: false });
  const [exportError, setExportError] = useState<string | null>(null);
  const [copySuccess, setCopySuccess] = useState(false);

  async function handleExport(
    format: keyof LoadingState,
    fn: (config: QrConfig) => Promise<void>,
  ) {
    setExportError(null);
    setLoading((prev) => ({ ...prev, [format]: true }));
    try {
      await fn(config);
    } catch {
      setExportError(`${format.toUpperCase()} export failed. Please try again.`);
    } finally {
      setLoading((prev) => ({ ...prev, [format]: false }));
    }
  }

  async function handleCopy() {
    setExportError(null);
    setCopySuccess(false);
    setLoading((prev) => ({ ...prev, copy: true }));
    try {
      await copyToClipboard(config);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 1500);
    } catch {
      setExportError('Copy failed. Your browser may not support copying images.');
    } finally {
      setLoading((prev) => ({ ...prev, copy: false }));
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-500">
          Export
        </h2>
        <span className="font-mono text-[10px] uppercase tracking-wider text-ink-400">
          {config.downloadSize} × {config.downloadSize} px
        </span>
      </div>

      <div className="grid grid-cols-2 gap-x-2.5 gap-y-3">
        <div className="flex flex-col gap-1">
          <Button
            variant="primary"
            loading={loading.png}
            disabled={isDisabled}
            onClick={() => handleExport('png', exportPng)}
            className="w-full"
          >
            PNG
          </Button>
          <p className="text-center text-[10px] leading-tight text-ink-400">Raster · best for sharing</p>
        </div>
        <div className="flex flex-col gap-1">
          <Button
            variant="outline"
            loading={loading.svg}
            disabled={isDisabled}
            onClick={() => handleExport('svg', exportSvg)}
            className="w-full"
          >
            SVG
          </Button>
          <p className="text-center text-[10px] leading-tight text-ink-400">Vector · scales cleanly</p>
        </div>
        <div className="flex flex-col gap-1">
          <Button
            variant="outline"
            loading={loading.pdf}
            disabled={isDisabled}
            onClick={() => handleExport('pdf', exportPdf)}
            className="w-full"
          >
            PDF
          </Button>
          <p className="text-center text-[10px] leading-tight text-ink-400">Print-ready document</p>
        </div>
        <div className="flex flex-col gap-1">
          <Button
            variant="secondary"
            loading={loading.copy}
            disabled={isDisabled}
            onClick={handleCopy}
            className="w-full"
          >
            {copySuccess ? 'Copied!' : 'Copy'}
          </Button>
          <p className="text-center text-[10px] leading-tight text-ink-400">PNG to clipboard</p>
        </div>
      </div>

      {exportError && (
        <p
          className="rounded-md border border-crimson-100 bg-crimson-50 px-3 py-2 text-xs font-medium text-crimson-700"
          role="alert"
        >
          {exportError}
        </p>
      )}
      <p role="status" aria-live="polite" className="sr-only">
        {copySuccess ? 'Image copied to clipboard' : ''}
      </p>
    </div>
  );
}
