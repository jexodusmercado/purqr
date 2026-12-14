'use client';

import { useEffect } from 'react';
import { UrlInput } from './UrlInput';
import { SizeSelector } from './SizeSelector';
import { DownloadPanel } from './DownloadPanel';
import { StylePanel } from './StylePanel';
import { TemplatePanel } from './TemplatePanel';
import { QrPreview } from './QrPreview';
import { useQrStore } from '../../stores/qr-store';

export function QrGeneratorClient() {
  useEffect(() => {
    useQrStore.persist.rehydrate();
  }, []);

  return (
    <div className="md:grid md:grid-cols-2 md:gap-8">
      <div className="flex flex-col gap-6">
        <UrlInput />
        <TemplatePanel />
        <StylePanel />
        <SizeSelector />
        <DownloadPanel />
      </div>
      <div className="mt-8 md:mt-0 flex justify-center md:justify-start">
        <QrPreview />
      </div>
    </div>
  );
}
