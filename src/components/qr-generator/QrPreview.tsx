'use client';

import { useEffect, useRef, useState } from 'react';
import { useQrStore } from '../../stores/qr-store';
import { buildLibraryOptions, createQrInstance } from '../../lib/qr-engine';
import { buildShadowExtension } from '../../lib/qr-extension';

const PREVIEW_SIZE = 300;

export function QrPreview() {
  const containerRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const renderIdRef = useRef(0);
  const [renderError, setRenderError] = useState<string | null>(null);

  const store = useQrStore();

  const {
    data,
    dotType,
    dotColor,
    dotGradient,
    cornerSquareType,
    cornerSquareColor,
    cornerDotType,
    cornerDotColor,
    backgroundColor,
    logo,
    errorCorrectionLevel,
    cornerSquareGradient,
    cornerDotGradient,
    backgroundGradient,
    backgroundRound,
    shape,
    imageSize,
    imageMargin,
    hideBackgroundDots,
    shadow,
  } = store;

  useEffect(() => {
    const renderId = ++renderIdRef.current;
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    if (!data) {
      if (containerRef.current) {
        containerRef.current.innerHTML = '';
      }
      setRenderError(null);
      return;
    }

    timeoutRef.current = setTimeout(async () => {
      const container = containerRef.current;
      if (!container || renderId !== renderIdRef.current) return;

      try {
        const options = { ...buildLibraryOptions(store, PREVIEW_SIZE), type: 'svg' };
        container.innerHTML = '';
        const instance = await createQrInstance(container, options);
        if (renderId !== renderIdRef.current) {
          container.innerHTML = '';
          return;
        }
        if (shadow.enabled) {
          const ext = buildShadowExtension(shadow);
          if (ext) instance.applyExtension(ext);
        }
        setRenderError(null);
      } catch {
        if (renderId === renderIdRef.current && containerRef.current) {
          containerRef.current.innerHTML = '';
          setRenderError('Preview failed. Check your logo or try again.');
        }
      }
    }, 150);

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    data,
    dotType,
    dotColor,
    dotGradient,
    cornerSquareType,
    cornerSquareColor,
    cornerDotType,
    cornerDotColor,
    backgroundColor,
    logo,
    errorCorrectionLevel,
    cornerSquareGradient,
    cornerDotGradient,
    backgroundGradient,
    backgroundRound,
    shape,
    imageSize,
    imageMargin,
    hideBackgroundDots,
    shadow,
  ]);

  useEffect(() => {
    const container = containerRef.current;
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      if (container) {
        container.innerHTML = '';
      }
    };
  }, []);

  return (
    <div
      style={{ width: `${PREVIEW_SIZE}px`, height: `${PREVIEW_SIZE}px` }}
      className="qr-preview-scaler relative flex-shrink-0"
    >
      <div
        ref={containerRef}
        data-testid="qr-preview"
        role={data ? 'img' : undefined}
        aria-label={data ? 'QR code preview' : undefined}
        style={{ width: `${PREVIEW_SIZE}px`, height: `${PREVIEW_SIZE}px` }}
        className="absolute inset-0"
      />
      {!data && !renderError && (
        <div className="absolute inset-0 flex items-center justify-center rounded-sm border border-dashed border-armor-300 bg-armor-100 px-4 text-center text-sm text-ink-500">
          Enter a URL to generate a QR code
        </div>
      )}
      {renderError && (
        <div
          role="alert"
          className="absolute inset-0 flex items-center justify-center rounded-sm border border-crimson-100 bg-crimson-50 px-4 text-center text-sm text-crimson-700"
        >
          {renderError}
        </div>
      )}
    </div>
  );
}
