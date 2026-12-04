'use client';

import { Tag } from 'antd';
import { CircleAlert, CircleCheck, Clock, Info, MinusCircle } from 'lucide-react';
import type { ReactNode } from 'react';

export type StatusTone = 'neutral' | 'info' | 'success' | 'warning' | 'error';

export interface StatusBadgeProps {
  tone: StatusTone;
  children: ReactNode;
  icon?: ReactNode;
  className?: string;
}

const TONE_CONFIG: Record<
  StatusTone,
  { color: 'processing' | 'success' | 'warning' | 'error' | undefined; defaultIcon: ReactNode }
> = {
  neutral: {
    color: undefined,
    defaultIcon: <MinusCircle size={14} aria-hidden="true" />,
  },
  info: {
    color: 'processing',
    defaultIcon: <Info size={14} aria-hidden="true" />,
  },
  success: {
    color: 'success',
    defaultIcon: <CircleCheck size={14} aria-hidden="true" />,
  },
  warning: {
    color: 'warning',
    defaultIcon: <Clock size={14} aria-hidden="true" />,
  },
  error: {
    color: 'error',
    defaultIcon: <CircleAlert size={14} aria-hidden="true" />,
  },
};

/**
 * Semantic status pill with mandatory label and supporting icon.
 * Does not hardcode business states: modules map domain status to `tone` and `children`.
 */
export function StatusBadge({ tone, children, icon, className }: StatusBadgeProps) {
  const config = TONE_CONFIG[tone];

  return (
    <Tag color={config.color} icon={icon ?? config.defaultIcon} className={className}>
      {children}
    </Tag>
  );
}
