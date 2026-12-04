'use client';

import { Button, Dropdown, type MenuProps } from 'antd';
import { ChevronDown } from 'lucide-react';
import { useEffect, type ReactNode } from 'react';

export interface ToolbarAction {
  key: string;
  label: string;
  icon?: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  loading?: boolean;
  danger?: boolean;
  emphasis?: 'primary' | 'default';
  overflow?: boolean;
}

export interface ActionToolbarProps {
  actions: readonly ToolbarAction[];
  trailing?: ReactNode;
  ariaLabel?: string;
  overflowLabel?: string;
  className?: string;
}

/**
 * Windows Forms inspired action bar. Keeps at most one visually primary action and moves
 * secondary actions flagged with `overflow` into an accessible menu below `md`.
 */
export function ActionToolbar({
  actions,
  trailing,
  ariaLabel = 'Barra de acciones',
  overflowLabel = 'Más acciones',
  className = '',
}: ActionToolbarProps) {
  const primaryIndices = actions.reduce<number[]>((acc, action, idx) => {
    if (action.emphasis === 'primary') acc.push(idx);
    return acc;
  }, []);
  const firstPrimaryIdx = primaryIndices[0] ?? -1;

  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' && primaryIndices.length > 1) {
      console.warn(
        `ActionToolbar received ${primaryIndices.length} primary actions; only the first ("${actions[firstPrimaryIdx]?.label ?? ''}") is rendered as primary.`,
      );
    }
  }, [actions, firstPrimaryIdx, primaryIndices.length]);

  const overflowActions = actions.filter((action) => action.overflow);

  const menuItems: NonNullable<MenuProps['items']> = overflowActions.map((action) => ({
    key: action.key,
    label: action.label,
    icon: action.icon,
    disabled: action.disabled || action.loading,
    danger: action.danger,
    onClick: () => action.onClick?.(),
  }));

  return (
    <div
      role="toolbar"
      aria-label={ariaLabel}
      className={`flex flex-wrap items-center justify-between gap-2 ${className}`.trim()}
    >
      <div className="flex flex-wrap items-center gap-2">
        {actions.map((action, idx) => {
          const isPrimary = idx === firstPrimaryIdx;
          const visibilityClass = action.overflow ? 'hidden md:inline-flex' : 'inline-flex';
          return (
            <Button
              key={action.key}
              type={isPrimary ? 'primary' : 'default'}
              icon={action.icon}
              disabled={action.disabled || action.loading}
              loading={action.loading}
              danger={action.danger}
              onClick={action.onClick}
              className={visibilityClass}
            >
              {action.label}
            </Button>
          );
        })}

        {overflowActions.length > 0 ? (
          <Dropdown menu={{ items: menuItems }} trigger={['click']}>
            <Button className="inline-flex md:hidden">
              {overflowLabel}
              <ChevronDown size={16} aria-hidden="true" />
            </Button>
          </Dropdown>
        ) : null}
      </div>

      {trailing ? <div className="flex flex-wrap items-center gap-2">{trailing}</div> : null}
    </div>
  );
}
