'use client';

import { Skeleton, Spin } from 'antd';

export type LoadingVariant = 'skeleton' | 'spin';

export interface LoadingStateProps {
  variant?: LoadingVariant;
  label: string;
  rows?: number;
  className?: string;
}

/**
 * Accessible loading indicator using Skeleton or Spin from Ant Design without introducing empty
 * headings (`title={false}`) and honoring `prefers-reduced-motion` via theme tokens.
 */
export function LoadingState({
  variant = 'skeleton',
  label,
  rows = 3,
  className = '',
}: LoadingStateProps) {
  if (variant === 'spin') {
    return (
      <div
        role="status"
        aria-live="polite"
        className={`flex items-center gap-3 rounded-card border border-line bg-surface p-4 ${className}`.trim()}
      >
        <Spin />
        <span className="text-body text-fg-secondary">{label}</span>
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className={`rounded-card border border-line bg-surface p-4 ${className}`.trim()}
    >
      <span className="sr-only">{label}</span>
      <Skeleton active title={false} paragraph={{ rows }} />
    </div>
  );
}
