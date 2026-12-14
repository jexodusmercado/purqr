'use client';

import { useEffect } from 'react';

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function Error({ error, reset }: ErrorProps) {
  useEffect(() => {
    console.error('Application error:', error);
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-md rounded-md border border-armor-300 bg-white p-8 text-center shadow-panel">
        <span className="chamfer mx-auto mb-4 inline-flex h-6 items-center bg-crimson px-2 font-mono text-[11px] font-bold tracking-wider text-white">
          ERROR
        </span>
        <h2 className="mb-2 text-xl font-semibold text-ink">Something went wrong</h2>
        <p className="mb-6 text-sm text-ink-500">
          An unexpected error occurred. Please try again.
        </p>
        <button
          onClick={reset}
          className="rounded-md border border-cobalt-700/30 bg-cobalt px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-cobalt-600"
        >
          Try again
        </button>
      </div>
    </div>
  );
}
