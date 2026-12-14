'use client';

import { useState } from 'react';
import { Input } from '../ui/Input';
import { useQrStore } from '../../stores/qr-store';
import { validateUrl } from '../../lib/url-validator';

type Validation = {
  message: string;
  isError: boolean;
};

export function UrlInput() {
  const data = useQrStore((s) => s.data);
  const setData = useQrStore((s) => s.setData);
  const [validation, setValidation] = useState<Validation>({ message: '', isError: false });

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setData(e.target.value);
  }

  function handleBlur() {
    const { isValid, message } = validateUrl(data);
    setValidation({ message, isError: !isValid && message !== '' });
  }

  return (
    <Input
      label="URL"
      placeholder="https://example.com"
      value={data}
      onChange={handleChange}
      onBlur={handleBlur}
      error={validation.isError ? validation.message : undefined}
      helperText={!validation.isError ? validation.message : undefined}
    />
  );
}
