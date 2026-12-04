'use client';

import { useId, type ReactNode } from 'react';

export interface FormSectionProps {
  title: string;
  description?: ReactNode;
  children: ReactNode;
  columns?: 1 | 2;
  className?: string;
}

/**
 * Pure presentational grouping for form sections. Does not own or mutate form state;
 * consumers keep React Hook Form as the single source of truth.
 */
export function FormSection({
  title,
  description,
  children,
  columns = 1,
  className = '',
}: FormSectionProps) {
  const headingId = useId();

  return (
    <section
      aria-labelledby={headingId}
      className={`rounded-card border border-line bg-surface p-4 ${className}`.trim()}
    >
      <div className="mb-4 border-b border-line pb-3">
        <h2 id={headingId} className="m-0 text-subsection font-semibold text-fg">
          {title}
        </h2>
        {description ? (
          <p className="mt-1 mb-0 text-body text-fg-secondary">{description}</p>
        ) : null}
      </div>

      <div
        className={
          columns === 2 ? 'grid grid-cols-1 gap-4 md:grid-cols-2' : 'grid grid-cols-1 gap-4'
        }
      >
        {children}
      </div>
    </section>
  );
}
