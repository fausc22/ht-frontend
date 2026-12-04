'use client';

import { Alert, Button } from 'antd';
import { RefreshCw } from 'lucide-react';

export interface ErrorStateProps {
  title?: string;
  /** Must already be sanitized/safe text for the user — never raw HTML or stack traces. */
  message: string;
  requestId?: string;
  onRetry?: () => void;
  retryLabel?: string;
  className?: string;
}

/**
 * Safe error state banner/panel with optional correlation ID and retry button.
 */
export function ErrorState({
  title = 'No se pudieron cargar los datos',
  message,
  requestId,
  onRetry,
  retryLabel = 'Reintentar',
  className,
}: ErrorStateProps) {
  return (
    <Alert
      type="error"
      showIcon
      className={className}
      title={title}
      description={
        <div className="flex flex-col gap-2">
          <p className="m-0 text-body text-fg">{message}</p>
          {requestId ? (
            <p className="m-0 text-caption text-fg-secondary">
              ID de solicitud: <code className="font-mono">{requestId}</code>
            </p>
          ) : null}
          {onRetry ? (
            <div className="pt-1">
              <Button icon={<RefreshCw size={16} aria-hidden="true" />} onClick={onRetry}>
                {retryLabel}
              </Button>
            </div>
          ) : null}
        </div>
      }
    />
  );
}
