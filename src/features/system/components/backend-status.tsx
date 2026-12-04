'use client';

import { Button, Card, Tag, Typography } from 'antd';
import { CircleAlert, CircleCheck, LoaderCircle, RefreshCw, ServerOff } from 'lucide-react';
import type { ReactNode } from 'react';
import { ApiError } from '@/lib/api/errors';
import { useHealthLive } from '../queries/health-live';

type ConnectionState = 'checking' | 'available' | 'unavailable' | 'response_error';

interface StateView {
  label: string;
  color: 'processing' | 'success' | 'warning' | 'error';
  icon: ReactNode;
}

const VIEWS: Record<ConnectionState, StateView> = {
  checking: {
    label: 'Verificando conexión',
    color: 'processing',
    icon: (
      <LoaderCircle size={14} aria-hidden="true" className="mr-1 inline motion-safe:animate-spin" />
    ),
  },
  available: {
    label: 'Backend disponible',
    color: 'success',
    icon: <CircleCheck size={14} aria-hidden="true" className="mr-1 inline" />,
  },
  unavailable: {
    label: 'Backend no disponible',
    color: 'warning',
    icon: <ServerOff size={14} aria-hidden="true" className="mr-1 inline" />,
  },
  response_error: {
    label: 'Error de respuesta',
    color: 'error',
    icon: <CircleAlert size={14} aria-hidden="true" className="mr-1 inline" />,
  },
};

/**
 * Temporary connectivity check against `GET /api/v1/health/live`. It reflects the backend HTTP
 * process only; it is not a business indicator and not part of the final layout.
 */
export function BackendStatus() {
  const query = useHealthLive();

  const state: ConnectionState =
    query.isFetching || query.isPending
      ? 'checking'
      : query.isSuccess
        ? 'available'
        : query.error instanceof ApiError && query.error.isUnavailable
          ? 'unavailable'
          : 'response_error';

  const view = VIEWS[state];
  const error = query.error instanceof ApiError ? query.error : undefined;

  return (
    <Card title="Conexión con el backend">
      <div className="flex flex-col gap-4">
        <div aria-live="polite" className="flex flex-col gap-2">
          <div>
            <Tag color={view.color} icon={view.icon}>
              {view.label}
            </Tag>
          </div>
          {state === 'unavailable' || state === 'response_error' ? (
            <Typography.Paragraph className="mb-0">
              {error?.userMessage ?? 'No se pudo comprobar la conexión.'}
            </Typography.Paragraph>
          ) : null}
          {state === 'response_error' && error?.requestId !== undefined ? (
            <Typography.Text type="secondary">
              ID de solicitud: <code>{error.requestId}</code>
            </Typography.Text>
          ) : null}
        </div>

        <Typography.Paragraph type="secondary" className="mb-0">
          Este indicador solo refleja que el proceso HTTP del backend responde. No garantiza la
          disponibilidad de MySQL, de la autenticación ni de los módulos comerciales.
        </Typography.Paragraph>

        <div>
          <Button
            icon={<RefreshCw size={16} aria-hidden="true" />}
            loading={query.isFetching}
            onClick={() => {
              void query.refetch();
            }}
          >
            Volver a comprobar
          </Button>
        </div>
      </div>
    </Card>
  );
}
