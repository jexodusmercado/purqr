import { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
}

export function Card({ children, className = '' }: CardProps) {
  return (
    <div
      className={[
        'p-5 border border-armor-300 rounded-md bg-white shadow-panel',
        className,
      ].join(' ')}
    >
      {children}
    </div>
  );
}
