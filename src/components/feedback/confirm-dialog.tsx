'use client';

import { Modal } from 'antd';
import { TriangleAlert } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';

export type ConfirmDialogTone = 'default' | 'danger';

export interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: ReactNode;
  confirmLabel: string;
  cancelLabel?: string;
  tone?: ConfirmDialogTone;
  confirming?: boolean;
  onConfirm: () => void | Promise<unknown>;
  onCancel: () => void;
}

/**
 * Controlled confirmation dialog with explicit verbal labels, focus restoration, duplicate
 * submission protection, and non-dismissible state while confirming. Consumers control `open`.
 */
export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel = 'Cancelar',
  tone = 'default',
  confirming = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const [internalPending, setInternalPending] = useState(false);
  const pendingLockRef = useRef(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const isConfirming = confirming || internalPending;

  const handleOk = () => {
    if (isConfirming || pendingLockRef.current) return;
    pendingLockRef.current = true;

    let result: void | Promise<unknown>;
    try {
      result = onConfirm();
    } catch (error) {
      pendingLockRef.current = false;
      throw error;
    }

    if (result && typeof (result as PromiseLike<unknown>).then === 'function') {
      setInternalPending(true);
      Promise.resolve(result).finally(() => {
        pendingLockRef.current = false;
        if (mountedRef.current) {
          setInternalPending(false);
        }
      });
    } else {
      pendingLockRef.current = false;
    }
  };

  const handleCancel = () => {
    if (isConfirming) return;
    onCancel();
  };

  return (
    <Modal
      open={open}
      destroyOnHidden
      focusable={{ focusTriggerAfterClose: true }}
      title={
        <span className="inline-flex items-center gap-2">
          {tone === 'danger' ? (
            <TriangleAlert size={18} aria-hidden="true" className="shrink-0 text-error" />
          ) : null}
          <span>{title}</span>
        </span>
      }
      okText={confirmLabel}
      cancelText={cancelLabel}
      confirmLoading={isConfirming}
      okButtonProps={{ danger: tone === 'danger', disabled: isConfirming }}
      cancelButtonProps={{ disabled: isConfirming }}
      closable={!isConfirming}
      keyboard={!isConfirming}
      mask={{ closable: !isConfirming }}
      onOk={handleOk}
      onCancel={handleCancel}
    >
      <div className="text-body text-fg-secondary">{description}</div>
    </Modal>
  );
}
