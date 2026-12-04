'use client';

import { Card, Skeleton } from 'antd';
import type { ReactNode } from 'react';

export interface StatCardProps {
  label: string;
  value: ReactNode | null | undefined;
  unit?: string;
  icon?: ReactNode;
  hint?: ReactNode;
  loading?: boolean;
  empty?: boolean;
  emptyText?: string;
  className?: string;
}

/**
 * Neutral indicator card for pre-formatted metrics. Performs no arithmetic and assumes no
 * positive/negative semantic polarity.
 */
export function StatCard({
  label,
  value,
  unit,
  icon,
  hint,
  loading = false,
  empty = false,
  emptyText = 'Sin datos',
  className,
}: StatCardProps) {
  const isEmpty = empty || value === null || value === undefined || value === '';

  return (
    <Card className={className}>
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-caption font-medium text-fg-secondary">{label}</span>
          {icon ? <span className="text-fg-muted">{icon}</span> : null}
        </div>

        {loading ? (
          <div role="status" aria-live="polite" aria-label={`Cargando ${label}`}>
            <Skeleton active title={false} paragraph={{ rows: 1, width: '60%' }} />
          </div>
        ) : isEmpty ? (
          <p className="m-0 text-section font-medium text-fg-muted">{emptyText}</p>
        ) : (
          <div className="flex flex-wrap items-baseline gap-1.5">
            <span className="text-page font-semibold tabular-nums text-fg">{value}</span>
            {unit ? <span className="text-caption text-fg-secondary">{unit}</span> : null}
          </div>
        )}

        {hint ? <p className="m-0 text-caption text-fg-muted">{hint}</p> : null}
      </div>
    </Card>
  );
}
