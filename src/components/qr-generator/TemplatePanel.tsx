'use client';

import { useState } from 'react';
import { useQrStore } from '../../stores/qr-store';
import { QR_TEMPLATES } from '../../lib/qr-templates';
import type { QrConfig } from '../../types/qr-options';

const TEMPLATE_KEYS = Array.from(
  new Set(QR_TEMPLATES.flatMap((template) => Object.keys(template.overrides))),
) as (keyof QrConfig)[];

function serializeTemplateState(state: QrConfig): string {
  return JSON.stringify(TEMPLATE_KEYS.map((key) => state[key] ?? null));
}

export function TemplatePanel() {
  const store = useQrStore();
  const applyTemplate = useQrStore((s) => s.applyTemplate);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [appliedSnapshot, setAppliedSnapshot] = useState<string | null>(null);

  const currentSnapshot = serializeTemplateState(store);
  const activeTemplate =
    activeId && appliedSnapshot === currentSnapshot
      ? QR_TEMPLATES.find((template) => template.id === activeId)
      : undefined;

  function handleApply(id: string, overrides: Partial<QrConfig>) {
    applyTemplate(overrides);
    setAppliedSnapshot(serializeTemplateState(useQrStore.getState()));
    setActiveId(id);
  }

  return (
    <div className="flex flex-col gap-2.5">
      <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-500">
        Templates
      </span>
      <div className="-mx-1 flex gap-2.5 overflow-x-auto px-1 pb-2">
        {QR_TEMPLATES.map((template) => {
          const primaryColor =
            template.overrides.dotGradient?.colorStops?.[0]?.color ??
            template.overrides.dotColor ??
            '#000000';
          const secondaryColor =
            template.overrides.dotGradient?.colorStops?.[1]?.color ??
            template.overrides.backgroundColor ??
            '#ffffff';
          const isActive = activeTemplate?.id === template.id;

          return (
            <button
              key={template.id}
              type="button"
              onClick={() => handleApply(template.id, template.overrides)}
              aria-pressed={isActive}
              className={[
                'flex flex-shrink-0 cursor-pointer flex-col items-center gap-1.5 rounded-md border p-2 transition-colors',
                isActive
                  ? 'border-cobalt bg-cobalt-50 ring-2 ring-cobalt/25'
                  : 'border-armor-300 bg-white hover:border-cobalt-300 hover:bg-cobalt-50/50',
              ].join(' ')}
              title={template.description}
            >
              <div
                className="h-11 w-11 rounded-sm border border-armor-300"
                style={{
                  background: `linear-gradient(135deg, ${primaryColor} 50%, ${secondaryColor} 50%)`,
                }}
                aria-hidden="true"
              />
              <span
                className={[
                  'w-16 text-center text-[11px] font-medium leading-tight',
                  isActive ? 'text-cobalt-700' : 'text-ink-600',
                ].join(' ')}
              >
                {template.name}
              </span>
            </button>
          );
        })}
      </div>
      <p className="min-h-[2rem] text-xs leading-snug text-ink-500">
        {activeTemplate
          ? activeTemplate.description
          : 'Choose a Template to start, then refine it in Customization.'}
      </p>
    </div>
  );
}
