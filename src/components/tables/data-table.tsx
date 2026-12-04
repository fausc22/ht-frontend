'use client';

import { Checkbox, Pagination, Spin, Table, type TableColumnsType, type TableProps } from 'antd';
import { useEffect, useState, type ReactNode } from 'react';
import { EmptyState } from '../feedback/empty-state';
import { ErrorState } from '../feedback/error-state';
import { LoadingState } from '../feedback/loading-state';
import { BREAKPOINTS } from '@/theme/tokens';

export interface DataTableColumn<T> {
  id: string;
  header: ReactNode;
  cell: (row: T) => ReactNode;
  align?: 'start' | 'end';
  width?: number | string;
  sortable?: boolean;
  priority?: 'primary' | 'secondary';
}

export interface DataTablePagination {
  page: number;
  pageSize: number;
  total: number;
  pageSizeOptions?: number[];
  onChange: (page: number, pageSize: number) => void;
}

export interface DataTableSort {
  columnId: string | null;
  direction: 'asc' | 'desc' | null;
  onChange: (columnId: string | null, direction: 'asc' | 'desc' | null) => void;
}

export interface DataTableSelection {
  selectedIds: readonly string[];
  onChange: (ids: string[]) => void;
}

export interface DataTableError {
  message: string;
  requestId?: string;
  onRetry?: () => void;
}

export interface DataTableEmpty {
  kind: 'empty' | 'filtered';
  title: string;
  description?: string;
}

export interface DataTableMobileConfig<T> {
  mode: 'scroll' | 'priority' | 'cards';
  renderCard?: (row: T) => ReactNode;
}

export interface DataTableProps<T> {
  rows: readonly T[];
  columns: readonly DataTableColumn<T>[];
  getRowId: (row: T) => string;
  loading?: boolean;
  error?: DataTableError | null;
  empty?: DataTableEmpty;
  pagination?: DataTablePagination;
  sort?: DataTableSort;
  selection?: DataTableSelection;
  rowActions?: (row: T) => ReactNode;
  stickyHeader?: boolean;
  mobile?: DataTableMobileConfig<T>;
  ariaLabel?: string;
  className?: string;
}

interface InternalRow<T> {
  __rowId: string;
  __data: T;
}

function useIsBelowMd(): boolean {
  const [isBelowMd, setIsBelowMd] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    const query = `(max-width: ${BREAKPOINTS.md - 1}px)`;
    const mql = window.matchMedia(query);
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

function resolveRowIds<T>(rows: readonly T[], getRowId: (row: T) => string): string[] {
  const seen = new Set<string>();
  return rows.map((row) => {
    const id = getRowId(row);
    if (process.env.NODE_ENV !== 'production') {
      if (typeof id !== 'string' || id.trim() === '') {
        throw new Error('DataTable: getRowId(row) must return a non-empty string.');
      }
      if (seen.has(id)) {
        throw new Error(`DataTable: duplicate row id "${id}" returned by getRowId.`);
      }
    }
    seen.add(id);
    return id;
  });
}

/**
 * Controlled enterprise table built on top of Ant Design `Table`.
 *
 * Does not sort, filter, or paginate in memory: `rows` must contain the current server page.
 * Header selection affects only the visible `rows` while preserving IDs from other pages.
 * The consumer owns `selectedIds` and must clear that selection when the active company
 * or the query context changes; this table does not know either of those.
 */
export function DataTable<T>({
  rows,
  columns,
  getRowId,
  loading = false,
  error = null,
  empty,
  pagination,
  sort,
  selection,
  rowActions,
  stickyHeader = false,
  mobile,
  ariaLabel,
  className = '',
}: DataTableProps<T>) {
  const isBelowMd = useIsBelowMd();
  const rowIds = resolveRowIds(rows, getRowId);
  const internalRows: InternalRow<T>[] = rows.map((row, idx) => ({
    __rowId: rowIds[idx] ?? '',
    __data: row,
  }));

  const requestedMode = mobile?.mode ?? 'scroll';
  const effectiveMobileMode =
    requestedMode === 'cards' && typeof mobile?.renderCard !== 'function'
      ? 'scroll'
      : requestedMode;

  const visibleIdSet = new Set(rowIds);
  const selectedSet = new Set(selection?.selectedIds ?? []);
  const visibleSelectedIds = rowIds.filter((id) => selectedSet.has(id));
  const allVisibleSelected = rowIds.length > 0 && visibleSelectedIds.length === rowIds.length;
  const someVisibleSelected =
    visibleSelectedIds.length > 0 && visibleSelectedIds.length < rowIds.length;

  const toggleRowSelection = (rowId: string, checked: boolean) => {
    if (!selection) return;
    if (checked) {
      const next = selectedSet.has(rowId)
        ? [...selection.selectedIds]
        : [...selection.selectedIds, rowId];
      selection.onChange(next);
      return;
    }
    selection.onChange(selection.selectedIds.filter((id) => id !== rowId));
  };

  const toggleVisiblePageSelection = (checked: boolean) => {
    if (!selection) return;
    if (checked) {
      const merged = new Set(selection.selectedIds);
      for (const id of rowIds) merged.add(id);
      selection.onChange(Array.from(merged));
      return;
    }
    selection.onChange(selection.selectedIds.filter((id) => !visibleIdSet.has(id)));
  };

  if (error) {
    return (
      <div className={className}>
        <ErrorState message={error.message} requestId={error.requestId} onRetry={error.onRetry} />
      </div>
    );
  }

  const renderPagination = () => {
    if (!pagination) return null;
    return (
      <div className="mt-3 flex justify-end">
        <Pagination
          current={pagination.page}
          pageSize={pagination.pageSize}
          total={pagination.total}
          pageSizeOptions={pagination.pageSizeOptions}
          showSizeChanger={
            pagination.pageSizeOptions ? pagination.pageSizeOptions.length > 0 : true
          }
          showTotal={(total, range) => `${range[0]}–${range[1]} de ${total}`}
          onChange={pagination.onChange}
        />
      </div>
    );
  };

  if (isBelowMd && effectiveMobileMode === 'cards' && mobile?.renderCard) {
    if (loading && rows.length === 0) {
      return (
        <div className={className}>
          <LoadingState variant="skeleton" label="Cargando registros" rows={4} />
        </div>
      );
    }

    if (!loading && rows.length === 0) {
      return (
        <div className={className}>
          <EmptyState
            kind={empty?.kind ?? 'empty'}
            title={empty?.title ?? 'Sin registros'}
            description={empty?.description}
          />
          {renderPagination()}
        </div>
      );
    }

    return (
      <section aria-label={ariaLabel ?? 'Listado de registros'} className={className}>
        {selection ? (
          <div className="mb-2 flex min-h-11 items-center justify-between rounded-control border border-line bg-surface px-3 py-2">
            <Checkbox
              checked={allVisibleSelected}
              indeterminate={someVisibleSelected}
              onChange={(event) => toggleVisiblePageSelection(event.target.checked)}
            >
              Seleccionar página visible ({rowIds.length})
            </Checkbox>
          </div>
        ) : null}

        <Spin spinning={loading} description={loading ? 'Actualizando registros…' : undefined}>
          <ul className="m-0 flex list-none flex-col gap-3 p-0">
            {internalRows.map((item) => {
              const isSelected = selectedSet.has(item.__rowId);
              const actionsNode = rowActions?.(item.__data);
              return (
                <li key={item.__rowId} className="rounded-card border border-line bg-surface p-3">
                  {selection || actionsNode ? (
                    <div className="mb-2 flex min-h-11 items-center justify-between gap-2 border-b border-line pb-2">
                      {selection ? (
                        <Checkbox
                          checked={isSelected}
                          aria-label={`Seleccionar registro ${item.__rowId}`}
                          onChange={(event) =>
                            toggleRowSelection(item.__rowId, event.target.checked)
                          }
                        />
                      ) : (
                        <span />
                      )}
                      {actionsNode ? (
                        <div className="flex flex-wrap items-center justify-end gap-1">
                          {actionsNode}
                        </div>
                      ) : null}
                    </div>
                  ) : null}
                  {mobile.renderCard?.(item.__data)}
                </li>
              );
            })}
          </ul>
        </Spin>

        {renderPagination()}
      </section>
    );
  }

  if (loading && rows.length === 0) {
    return (
      <div className={className}>
        <LoadingState variant="skeleton" label="Cargando registros" rows={4} />
      </div>
    );
  }

  const visibleColumns =
    isBelowMd && effectiveMobileMode === 'priority'
      ? columns.filter((col) => col.priority !== 'secondary')
      : columns;

  const antdColumns: TableColumnsType<InternalRow<T>> = visibleColumns.map((col) => ({
    key: col.id,
    title: col.header,
    align: col.align === 'end' ? 'right' : col.align === 'start' ? 'left' : undefined,
    width: col.width,
    sorter: col.sortable ? true : undefined,
    sortOrder:
      sort && sort.columnId === col.id
        ? sort.direction === 'asc'
          ? 'ascend'
          : sort.direction === 'desc'
            ? 'descend'
            : null
        : null,
    render: (_value, record) => col.cell(record.__data),
  }));

  if (rowActions) {
    antdColumns.push({
      key: '__actions',
      title: 'Acciones',
      align: 'right',
      render: (_value, record) => (
        <div className="inline-flex items-center justify-end gap-1">
          {rowActions(record.__data)}
        </div>
      ),
    });
  }

  const rowSelection: TableProps<InternalRow<T>>['rowSelection'] = selection
    ? {
        selectedRowKeys: visibleSelectedIds,
        columnTitle: (
          <Checkbox
            checked={allVisibleSelected}
            indeterminate={someVisibleSelected}
            disabled={rowIds.length === 0}
            aria-label="Seleccionar todos los registros de la página visible"
            onChange={(event) => toggleVisiblePageSelection(event.target.checked)}
          />
        ),
        getCheckboxProps: (record) => ({
          'aria-label': `Seleccionar registro ${record.__rowId}`,
        }),
        onSelect: (record, selected) => {
          toggleRowSelection(record.__rowId, selected);
        },
        onSelectAll: (selected) => {
          toggleVisiblePageSelection(selected);
        },
      }
    : undefined;

  const handleTableChange: TableProps<InternalRow<T>>['onChange'] = (
    _antdPagination,
    _filters,
    sorter,
    extra,
  ) => {
    if (extra.action !== 'sort' || !sort) return;
    const activeSorter = Array.isArray(sorter) ? sorter[0] : sorter;
    const columnId = activeSorter?.columnKey != null ? String(activeSorter.columnKey) : null;
    const direction =
      activeSorter?.order === 'ascend' ? 'asc' : activeSorter?.order === 'descend' ? 'desc' : null;
    sort.onChange(direction ? columnId : null, direction);
  };

  const Container = ariaLabel ? 'section' : 'div';

  return (
    <Container className={className} {...(ariaLabel ? { 'aria-label': ariaLabel } : {})}>
      <Table<InternalRow<T>>
        rowKey="__rowId"
        columns={antdColumns}
        dataSource={internalRows}
        loading={loading}
        pagination={false}
        sticky={stickyHeader}
        scroll={{ x: 'max-content' }}
        rowSelection={rowSelection}
        onChange={handleTableChange}
        locale={{
          emptyText: (
            <EmptyState
              kind={empty?.kind ?? 'empty'}
              title={empty?.title ?? 'Sin registros'}
              description={empty?.description}
            />
          ),
        }}
      />
      {renderPagination()}
    </Container>
  );
}
