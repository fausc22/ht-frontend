'use client';

import { Drawer, Grid } from 'antd';
import type { ReactNode } from 'react';
import { LoadingState } from '../feedback/loading-state';

export interface DetailDrawerProps {
  open: boolean;
  title: string;
  context?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  loading?: boolean;
  onClose: () => void;
  width?: number | string;
}

/**
 * Lateral detail inspection drawer. Expands to full viewport width below `md` and adapts to
 * `min(480px, 100vw)` on desktop by default. Focus returns to the trigger element on close.
 */
export function DetailDrawer({
  open,
  title,
  context,
  children,
  footer,
  loading = false,
  onClose,
  width = 'min(480px, 100vw)',
}: DetailDrawerProps) {
  const screens = Grid.useBreakpoint();
  const drawerSize = screens.md === false ? '100vw' : width;

  return (
    <Drawer
      open={open}
      title={title}
      size={drawerSize}
      destroyOnHidden
      focusable={{ focusTriggerAfterClose: true }}
      onClose={onClose}
      footer={footer}
    >
      {context ? (
        <div className="mb-4 border-b border-line pb-3 text-caption text-fg-secondary">
          {context}
        </div>
      ) : null}

      {loading ? <LoadingState variant="skeleton" label="Cargando detalle" rows={4} /> : children}
    </Drawer>
  );
}
