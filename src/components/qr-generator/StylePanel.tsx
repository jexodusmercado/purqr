'use client';

import { useState, type ReactNode } from 'react';
import { useQrStore } from '../../stores/qr-store';
import { Select } from '../ui/Select';
import { LogoUpload } from './LogoUpload';
import type {
  DotType,
  CornerSquareType,
  CornerDotType,
  GradientOptions,
  ErrorCorrectionLevel,
  QrShape,
} from '../../types/qr-options';

const DOT_TYPE_OPTIONS: { value: string; label: string }[] = [
  { value: 'square', label: 'Square' },
  { value: 'dots', label: 'Dots' },
  { value: 'rounded', label: 'Rounded' },
  { value: 'extra-rounded', label: 'Extra Rounded' },
  { value: 'classy', label: 'Classy' },
  { value: 'classy-rounded', label: 'Classy Rounded' },
];

const CORNER_SQUARE_TYPE_OPTIONS: { value: string; label: string }[] = [
  { value: 'square', label: 'Square' },
  { value: 'dot', label: 'Dot' },
  { value: 'extra-rounded', label: 'Extra Rounded' },
  { value: 'rounded', label: 'Rounded' },
  { value: 'dots', label: 'Dots' },
  { value: 'classy', label: 'Classy' },
  { value: 'classy-rounded', label: 'Classy Rounded' },
];

const CORNER_DOT_TYPE_OPTIONS: { value: string; label: string }[] = [
  { value: 'square', label: 'Square' },
  { value: 'dot', label: 'Dot' },
  { value: 'rounded', label: 'Rounded' },
  { value: 'dots', label: 'Dots' },
  { value: 'extra-rounded', label: 'Extra Rounded' },
  { value: 'classy', label: 'Classy' },
  { value: 'classy-rounded', label: 'Classy Rounded' },
];

const GRADIENT_TYPE_OPTIONS: { value: string; label: string }[] = [
  { value: 'linear', label: 'Linear' },
  { value: 'radial', label: 'Radial' },
];

const ERROR_CORRECTION_OPTIONS: { value: string; label: string }[] = [
  { value: 'L', label: 'L — Low (7% recovery)' },
  { value: 'M', label: 'M — Medium (15% recovery)' },
  { value: 'Q', label: 'Q — Quartile (25% recovery)' },
  { value: 'H', label: 'H — High (30% recovery, use with logo)' },
];

const QR_SHAPE_OPTIONS: { value: string; label: string }[] = [
  { value: 'square', label: 'Square' },
  { value: 'circle', label: 'Circle' },
];

const DEFAULT_GRADIENT: GradientOptions = {
  type: 'linear',
  rotation: 0,
  colorStops: [
    { offset: 0, color: '#000000' },
    { offset: 1, color: '#666666' },
  ],
};

const FIELD_LABEL_CLASS = 'text-sm font-medium text-ink-700';

interface SectionProps {
  title: string;
  defaultOpen?: boolean;
  openSignal?: boolean;
  children: ReactNode;
}

function Section({ title, defaultOpen = false, openSignal, children }: SectionProps) {
  const [open, setOpen] = useState(defaultOpen);
  const [prevSignal, setPrevSignal] = useState(openSignal);

  if (openSignal !== prevSignal) {
    setPrevSignal(openSignal);
    if (openSignal) setOpen(true);
  }

  return (
    <details
      open={open}
      onToggle={(e) => setOpen(e.currentTarget.open)}
      className="group rounded-md border border-armor-200 bg-armor-50/60"
    >
      <summary className="flex cursor-pointer select-none list-none items-center justify-between gap-2 px-3.5 py-2.5 text-sm font-semibold text-ink [&::-webkit-details-marker]:hidden">
        <span>{title}</span>
        <svg
          className={[
            'h-4 w-4 shrink-0 text-ink-400 transition-transform duration-150',
            open ? 'rotate-180' : '',
          ].join(' ')}
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 6l4 4 4-4" />
        </svg>
      </summary>
      <div className="flex flex-col gap-4 border-t border-armor-200 px-3.5 pb-4 pt-3.5">
        {children}
      </div>
    </details>
  );
}

interface ColorFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (color: string) => void;
}

function ColorField({ id, label, value, onChange }: ColorFieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className={FIELD_LABEL_CLASS}>
        {label}
      </label>
      <div className="flex items-center gap-2">
        <input
          id={id}
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-9 w-12 cursor-pointer rounded-sm border border-armor-300 bg-white p-1"
        />
        <span className="rounded-sm border border-armor-200 bg-white px-2 py-1 font-mono text-xs text-ink-600">
          {value.toUpperCase()}
        </span>
      </div>
    </div>
  );
}

interface RangeFieldProps {
  id: string;
  label: string;
  min: number;
  max: number;
  step?: number;
  value: number;
  display: string;
  onChange: (value: number) => void;
}

function RangeField({ id, label, min, max, step, value, display, onChange }: RangeFieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className={FIELD_LABEL_CLASS}>
          {label}
        </label>
        <span
          aria-hidden="true"
          className="min-w-[3rem] rounded-sm border border-armor-200 bg-white px-1.5 py-0.5 text-right font-mono text-[11px] text-ink-600"
        >
          {display}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full"
      />
    </div>
  );
}

interface CheckboxFieldProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  children: ReactNode;
  id?: string;
}

function CheckboxField({ checked, onChange, children, id }: CheckboxFieldProps) {
  return (
    <label htmlFor={id} className="flex cursor-pointer select-none items-center gap-2.5">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 rounded-sm border-armor-300"
      />
      <span className={FIELD_LABEL_CLASS}>{children}</span>
    </label>
  );
}

interface GradientControlsProps {
  label: string;
  gradient: GradientOptions | undefined;
  fallbackColor: string;
  onGradientChange: (gradient: GradientOptions | undefined) => void;
  onColorChange: (color: string) => void;
}

function GradientControls({
  label,
  gradient,
  fallbackColor,
  onGradientChange,
  onColorChange,
}: GradientControlsProps) {
  const enabled = gradient !== undefined;
  const section = label.replace(/\s*Color$/i, '');
  const sectionSlug = section.toLowerCase().replace(/\s+/g, '-');

  function handleToggle(checked: boolean) {
    if (checked) {
      onGradientChange({ ...DEFAULT_GRADIENT });
    } else {
      onGradientChange(undefined);
    }
  }

  function handleColorStop(index: 0 | 1, color: string) {
    if (!gradient) return;
    const colorStops = gradient.colorStops.map((stop, i) =>
      i === index ? { ...stop, color } : stop
    );
    onGradientChange({ ...gradient, colorStops });
  }

  return (
    <div className="flex flex-col gap-3">
      {!enabled && (
        <ColorField
          id={`${sectionSlug}-color`}
          label={label}
          value={fallbackColor}
          onChange={onColorChange}
        />
      )}

      <CheckboxField
        id={`${sectionSlug}-gradient-enabled`}
        checked={enabled}
        onChange={handleToggle}
      >
        Use {section} Gradient
      </CheckboxField>

      {enabled && gradient && (
        <div className="ml-3 flex flex-col gap-3 border-l-2 border-cobalt-200 pl-4">
          <Select
            id={`${sectionSlug}-gradient-type`}
            label={`${section} Gradient Type`}
            options={GRADIENT_TYPE_OPTIONS}
            value={gradient.type}
            onChange={(e) => onGradientChange({ ...gradient, type: e.target.value as 'linear' | 'radial' })}
          />
          <RangeField
            id={`${sectionSlug}-gradient-rotation`}
            label={`${section} Gradient Rotation (0–360°)`}
            min={0}
            max={360}
            value={gradient.rotation}
            display={`${gradient.rotation}°`}
            onChange={(rotation) => onGradientChange({ ...gradient, rotation })}
          />
          <ColorField
            id={`${sectionSlug}-gradient-start-color`}
            label={`${section} Gradient Start Color`}
            value={gradient.colorStops[0]?.color ?? '#000000'}
            onChange={(color) => handleColorStop(0, color)}
          />
          <ColorField
            id={`${sectionSlug}-gradient-end-color`}
            label={`${section} Gradient End Color`}
            value={gradient.colorStops[1]?.color ?? '#ffffff'}
            onChange={(color) => handleColorStop(1, color)}
          />
        </div>
      )}
    </div>
  );
}

export function StylePanel() {
  const store = useQrStore();

  return (
    <div className="flex flex-col gap-3" data-testid="customization-panel">

      <Section title="Dot Style" defaultOpen>
        <Select
          label="Dot Style"
          options={DOT_TYPE_OPTIONS}
          value={store.dotType}
          onChange={(e) => store.setDotType(e.target.value as DotType)}
        />
        <GradientControls
          label="Dot Color"
          gradient={store.dotGradient}
          fallbackColor={store.dotColor}
          onGradientChange={store.setDotGradient}
          onColorChange={store.setDotColor}
        />
      </Section>

      <Section title="Finder Patterns" defaultOpen>
        <Select
          label="Corner Square Style"
          options={CORNER_SQUARE_TYPE_OPTIONS}
          value={store.cornerSquareType}
          onChange={(e) => store.setCornerSquareType(e.target.value as CornerSquareType)}
        />
        <GradientControls
          label="Corner Square Color"
          gradient={store.cornerSquareGradient}
          fallbackColor={store.cornerSquareColor}
          onGradientChange={store.setCornerSquareGradient}
          onColorChange={store.setCornerSquareColor}
        />
        <Select
          label="Corner Dot Style"
          options={CORNER_DOT_TYPE_OPTIONS}
          value={store.cornerDotType}
          onChange={(e) => store.setCornerDotType(e.target.value as CornerDotType)}
        />
        <GradientControls
          label="Corner Dot Color"
          gradient={store.cornerDotGradient}
          fallbackColor={store.cornerDotColor}
          onGradientChange={store.setCornerDotGradient}
          onColorChange={store.setCornerDotColor}
        />
      </Section>

      <Section title="Background">
        <GradientControls
          label="Background Color"
          gradient={store.backgroundGradient}
          fallbackColor={store.backgroundColor}
          onGradientChange={store.setBackgroundGradient}
          onColorChange={store.setBackgroundColor}
        />
        <RangeField
          id="background-round"
          label="Background Rounding (0–1)"
          min={0}
          max={1}
          step={0.01}
          value={store.backgroundRound}
          display={store.backgroundRound.toFixed(2)}
          onChange={store.setBackgroundRound}
        />
        <Select
          label="QR Shape"
          options={QR_SHAPE_OPTIONS}
          value={store.shape}
          onChange={(e) => store.setShape(e.target.value as QrShape)}
        />
      </Section>

      <Section title="Logo Options" defaultOpen={!!store.logo} openSignal={!!store.logo}>
        <LogoUpload />
        {store.logo && (
          <>
            <RangeField
              id="image-size"
              label="Logo Size (0.1–0.5)"
              min={0.1}
              max={0.5}
              step={0.01}
              value={store.imageSize}
              display={store.imageSize.toFixed(2)}
              onChange={store.setImageSize}
            />
            <RangeField
              id="image-margin"
              label="Logo Margin (0–50px)"
              min={0}
              max={50}
              step={1}
              value={store.imageMargin}
              display={`${store.imageMargin}px`}
              onChange={store.setImageMargin}
            />
            <CheckboxField
              checked={store.hideBackgroundDots}
              onChange={store.setHideBackgroundDots}
            >
              Hide Background Dots Under Logo
            </CheckboxField>
          </>
        )}
      </Section>

      <Section title="Effects">
        <CheckboxField
          checked={store.shadow.enabled}
          onChange={(enabled) => store.setShadow({ ...store.shadow, enabled })}
        >
          Enable Drop Shadow
        </CheckboxField>

        {store.shadow.enabled && (
          <div className="ml-3 flex flex-col gap-3 border-l-2 border-cobalt-200 pl-4">
            <ColorField
              id="shadow-color"
              label="Shadow Color"
              value={store.shadow.color}
              onChange={(color) => store.setShadow({ ...store.shadow, color })}
            />
            <RangeField
              id="shadow-opacity"
              label="Opacity (0–1)"
              min={0}
              max={1}
              step={0.01}
              value={store.shadow.opacity}
              display={store.shadow.opacity.toFixed(2)}
              onChange={(opacity) => store.setShadow({ ...store.shadow, opacity })}
            />
            <RangeField
              id="shadow-blur"
              label="Blur (0–30)"
              min={0}
              max={30}
              step={1}
              value={store.shadow.blur}
              display={String(store.shadow.blur)}
              onChange={(blur) => store.setShadow({ ...store.shadow, blur })}
            />
            <RangeField
              id="shadow-offset-x"
              label="Offset X (-20 to 20)"
              min={-20}
              max={20}
              step={1}
              value={store.shadow.offsetX}
              display={String(store.shadow.offsetX)}
              onChange={(offsetX) => store.setShadow({ ...store.shadow, offsetX })}
            />
            <RangeField
              id="shadow-offset-y"
              label="Offset Y (-20 to 20)"
              min={-20}
              max={20}
              step={1}
              value={store.shadow.offsetY}
              display={String(store.shadow.offsetY)}
              onChange={(offsetY) => store.setShadow({ ...store.shadow, offsetY })}
            />
          </div>
        )}
      </Section>

      <Section title="Error Correction">
        <Select
          label="Error Correction Level"
          options={ERROR_CORRECTION_OPTIONS}
          value={store.errorCorrectionLevel}
          onChange={(e) => store.setErrorCorrectionLevel(e.target.value as ErrorCorrectionLevel)}
        />
      </Section>

    </div>
  );
}
