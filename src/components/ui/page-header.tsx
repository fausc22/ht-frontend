'use client';

import { Button } from 'antd';
import type { ReactNode } from 'react';

export interface PageHeaderAction {
  key?: string;
  label: string;
  icon?: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  loading?: boolean;
  danger?: boolean;
}

export interface PageHeaderProps {
  title: string;
  description?: ReactNode;
  context?: ReactNode;
  breadcrumbs?: ReactNode;
  primaryAction?: PageHeaderAction;
  secondaryActions?: readonly PageHeaderAction[];
  className?: string;
}

export function PageHeader({
  title,
  description,
  context,
  breadcrumbs,
  primaryAction,
  secondaryActions = [],
  className = '',
}: PageHeaderProps) {
  const hasActions = Boolean(primaryAction) || secondaryActions.length > 0;

  return (
    <header className={`flex flex-col gap-3 border-b border-line pb-4 ${className}`.trim()}>
      {breadcrumbs ? (
        <nav aria-label="Ruta de navegación" className="text-caption text-fg-secondary">
          {breadcrumbs}
        </nav>
      ) : null}

      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div className="flex min-w-0 flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="m-0 text-page font-semibold text-fg">{title}</h1>
            {context ? (
              <div className="flex flex-wrap items-center gap-2 text-caption text-fg-secondary">
                {context}
              </div>
            ) : null}
          </div>
          {description ? (
            <p className="m-0 max-w-3xl text-body text-fg-secondary">{description}</p>
          ) : null}
        </div>

        {hasActions ? (
          <div className="flex flex-wrap items-center gap-2 md:shrink-0 md:justify-end">
            {secondaryActions.map((action, idx) => (
              <Button
                key={action.key ?? `${action.label}-${idx}`}
                icon={action.icon}
                disabled={action.disabled || action.loading}
                loading={action.loading}
                danger={action.danger}
                onClick={action.onClick}
              >
                {action.label}
              </Button>
            ))}
            {primaryAction ? (
              <Button
                type="primary"
                icon={primaryAction.icon}
                disabled={primaryAction.disabled || primaryAction.loading}
                loading={primaryAction.loading}
                danger={primaryAction.danger}
                onClick={primaryAction.onClick}
              >
                {primaryAction.label}
              </Button>
            ) : null}
          </div>
        ) : null}
      </div>
    </header>
  );
}
