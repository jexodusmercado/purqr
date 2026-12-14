'use client';

import { useEffect, type ReactNode } from 'react';
import { UrlInput } from './UrlInput';
import { SizeSelector } from './SizeSelector';
import { DownloadPanel } from './DownloadPanel';
import { StylePanel } from './StylePanel';
import { TemplatePanel } from './TemplatePanel';
import { QrPreview } from './QrPreview';
import { Card } from '../ui/Card';
import { useQrStore } from '../../stores/qr-store';

interface StepSectionProps {
  step: string;
  title: string;
  action?: ReactNode;
  children: ReactNode;
}

function StepSection({ step, title, action, children }: StepSectionProps) {
  return (
    <Card className="p-4 sm:p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="chamfer inline-flex h-6 min-w-[1.75rem] items-center justify-center bg-cobalt px-1.5 font-mono text-[11px] font-bold tracking-wider text-white"
          >
            {step}
          </span>
          <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-ink">
            {title}
          </h2>
        </div>
        {action}
      </div>
      {children}
    </Card>
  );
}

export function QrGeneratorClient() {
  const data = useQrStore((s) => s.data);
  const resetToDefaults = useQrStore((s) => s.resetToDefaults);

  useEffect(() => {
    useQrStore.persist.rehydrate();
  }, []);

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-8 xl:grid-cols-[minmax(0,1fr)_380px]">
      <div className="lg:col-start-1 lg:row-start-1">
        <StepSection step="01" title="URL">
          <UrlInput />
        </StepSection>
      </div>

      <aside
        className="lg:sticky lg:top-6 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start"
        aria-label="Preview and Export"
      >
        <Card className="p-3 sm:p-5">
          <div className="mb-3 flex items-center justify-between gap-2 px-1 sm:px-0">
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full bg-cobalt"
              />
              <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-ink">
                Preview
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-ink-400">
              <span
                aria-hidden="true"
                className={[
                  'h-1.5 w-1.5 rounded-full',
                  data ? 'bg-sun' : 'bg-armor-400',
                ].join(' ')}
              />
              {data ? 'Live' : 'Idle'}
            </span>
          </div>

          <div className="preview-stage relative flex items-center justify-center overflow-hidden rounded-md p-2 sm:p-4">
            <span aria-hidden="true" className="pointer-events-none absolute left-1.5 top-1.5 h-3 w-3 border-l-2 border-t-2 border-sun" />
            <span aria-hidden="true" className="pointer-events-none absolute right-1.5 top-1.5 h-3 w-3 border-r-2 border-t-2 border-sun" />
            <span aria-hidden="true" className="pointer-events-none absolute bottom-1.5 left-1.5 h-3 w-3 border-b-2 border-l-2 border-sun" />
            <span aria-hidden="true" className="pointer-events-none absolute bottom-1.5 right-1.5 h-3 w-3 border-b-2 border-r-2 border-sun" />
            <QrPreview />
          </div>

          <div className="mt-4 border-t border-armor-200 pt-4">
            <DownloadPanel />
          </div>
        </Card>
      </aside>

      <div className="flex flex-col gap-5 lg:col-start-1 lg:row-start-2">
        <StepSection step="02" title="Template">
          <TemplatePanel />
        </StepSection>

        <StepSection
          step="03"
          title="Customization"
          action={
            <button
              type="button"
              onClick={resetToDefaults}
              className="rounded-sm border border-armor-300 bg-white px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-ink-500 transition-colors hover:border-crimson-100 hover:bg-crimson-50 hover:text-crimson-700"
            >
              Reset customization
            </button>
          }
        >
          <StylePanel />
        </StepSection>

        <StepSection step="04" title="Export Size">
          <SizeSelector />
        </StepSection>
      </div>
    </div>
  );
}
