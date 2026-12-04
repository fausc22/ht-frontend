'use client';

import { Empty } from 'antd';
import { Inbox, SearchX } from 'lucide-react';
import type { ReactNode } from 'react';

export type EmptyStateKind = 'empty' | 'filtered';

export interface EmptyStateProps {
  kind?: EmptyStateKind;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}

/**
 * Differentiates initial absence of records (`empty`) from zero matches under active filters
 * (`filtered`) with explicit Spanish copy and optional recovery action.
 */
export function EmptyState({
  kind = 'empty',
  title,
  description,
  action,
  className = '',
}: EmptyStateProps) {
  const Icon = kind === 'filtered' ? SearchX : Inbox;

  return (
    <div
      className={`rounded-card border border-line bg-surface p-6 text-center ${className}`.trim()}
    >
      <Empty
        image={
          <span
            aria-hidden="true"
            className="mx-auto inline-flex size-12 items-center justify-center rounded-full border border-line bg-canvas text-fg-muted"
          >
            <Icon size={24} aria-hidden="true" />
          </span>
        }
        styles={{ image: { height: 48, marginBottom: 12 } }}
        description={
          <div className="flex flex-col items-center gap-1">
            <p className="m-0 text-subsection font-medium text-fg">{title}</p>
            {description ? (
              <p className="m-0 max-w-md text-body text-fg-secondary">{description}</p>
            ) : null}
          </div>
        }
      >
        {action}
      </Empty>
    </div>
  );
}
