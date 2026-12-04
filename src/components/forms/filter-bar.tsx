'use client';

import { Button, Drawer, Tag } from 'antd';
import { SlidersHorizontal } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { BREAKPOINTS } from '@/theme/tokens';

export interface FilterBarProps {
  children: ReactNode;
  activeCount?: number;
  onApply?: () => void;
  onClear?: () => void;
  applyLabel?: string;
  clearLabel?: string;
  mobileTriggerLabel?: string;
  drawerTitle?: string;
  ariaLabel?: string;
  className?: string;
}

function useIsBelowMd(): boolean {
  const [isBelowMd, setIsBelowMd] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    const mql = window.matchMedia(`(max-width: ${BREAKPOINTS.md - 1}px)`);
    const update = () => setIsBelowMd(mql.matches);
    update();

    if (typeof mql.addEventListener === 'function') {
      mql.addEventListener('change', update);
      return () => mql.removeEventListener('change', update);
    }
    mql.addListener(update);
    return () => mql.removeListener(update);
  }, []);

  return isBelowMd;
}

/**
 * Responsive filter container. Renders controls inline on `md+` and inside a full-width
 * `Drawer` below `md`. Does not read or mutate the URL nor know domain fields.
 */
export function FilterBar({
  children,
  activeCount,
  onApply,
  onClear,
  applyLabel = 'Aplicar',
  clearLabel = 'Limpiar',
  mobileTriggerLabel = 'Filtros',
  drawerTitle = 'Filtros',
  ariaLabel = 'Filtros',
  className = '',
}: FilterBarProps) {
  const isBelowMd = useIsBelowMd();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const hasCount = typeof activeCount === 'number' && activeCount > 0;

  if (isBelowMd) {
    return (
      <section
        aria-label={ariaLabel}
        className={`flex flex-wrap items-center gap-2 ${className}`.trim()}
      >
        <Button
          icon={<SlidersHorizontal size={16} aria-hidden="true" />}
          onClick={() => setDrawerOpen(true)}
          className="min-h-11"
        >
          {hasCount ? `${mobileTriggerLabel} (${activeCount})` : mobileTriggerLabel}
        </Button>

        {onClear && hasCount ? (
          <Button onClick={onClear} className="min-h-11">
            {clearLabel}
          </Button>
        ) : null}

        <Drawer
          open={drawerOpen}
          title={drawerTitle}
          size="100vw"
          destroyOnHidden
          focusable={{ focusTriggerAfterClose: true }}
          onClose={() => setDrawerOpen(false)}
          footer={
            onApply || onClear ? (
              <div className="flex items-center justify-end gap-2">
                {onClear ? <Button onClick={onClear}>{clearLabel}</Button> : null}
                {onApply ? (
                  <Button
                    type="primary"
                    onClick={() => {
                      onApply();
                      setDrawerOpen(false);
                    }}
                  >
                    {applyLabel}
                  </Button>
                ) : null}
              </div>
            ) : undefined
          }
        >
          <div className="flex flex-col gap-4">{children}</div>
        </Drawer>
      </section>
    );
  }

  return (
    <section
      aria-label={ariaLabel}
      className={`flex flex-wrap items-end justify-between gap-3 rounded-card border border-line bg-surface p-3 ${className}`.trim()}
    >
      <div className="flex flex-1 flex-wrap items-end gap-3">{children}</div>

      {hasCount || onClear || onApply ? (
        <div className="flex flex-wrap items-center gap-2">
          {hasCount ? (
            <Tag color="processing">
              {activeCount} {activeCount === 1 ? 'activo' : 'activos'}
            </Tag>
          ) : null}
          {onClear ? <Button onClick={onClear}>{clearLabel}</Button> : null}
          {onApply ? <Button onClick={onApply}>{applyLabel}</Button> : null}
        </div>
      ) : null}
    </section>
  );
}
