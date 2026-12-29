import { memo } from 'react';
import { useTheme } from '../ThemeProvider';
import { ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import { EmptyState, ErrorState } from './EmptyState';
import { Pagination } from './Pagination';

export const DataTable = memo(function DataTable({
  columns = [],
  data = [],
  rowKey,
  loading = false,
  error = null,
  onRetry,
  emptyTitle = 'No records found',
  emptyMessage = 'There are no items to display right now.',
  emptyAction,
  onRowClick,
  sortKey,
  sortDirection = 'asc',
  onSort,
  pagination,
  className = '',
}) {
  const { colors, typography, radius } = useTheme();

  const getRowKey = (row, index) => {
    if (typeof rowKey === 'function') return rowKey(row, index);
    if (typeof rowKey === 'string' && row[rowKey] !== undefined) return row[rowKey];
    return row.id || row._id || `row-${index}`;
  };

  const handleHeaderClick = (col) => {
    if (!col.sortable || !onSort) return;
    const isCurrent = sortKey === col.key;
    const nextDir = isCurrent && sortDirection === 'asc' ? 'desc' : 'asc';
    onSort(col.key, nextDir);
  };

  // Render Loading Skeleton
  if (loading) {
    return (
      <div
        className={`w-full overflow-hidden rounded-2xl border ${className}`}
        style={{
          background: colors?.background?.card || '#131C2E',
          borderColor: colors?.border?.default || '#202B45',
        }}
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr style={{ background: '#162032', borderBottom: `1px solid ${colors?.border?.default || '#202B45'}` }}>
                {columns.map((col, idx) => (
                  <th
                    key={col.key || idx}
                    className="px-6 py-4 text-xs font-bold uppercase tracking-wider"
                    style={{ color: colors?.text?.secondary || '#94A3B8' }}
                  >
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: 5 }).map((_, rIdx) => (
                <tr
                  key={`skeleton-row-${rIdx}`}
                  className="border-b"
                  style={{ borderColor: colors?.border?.light || 'rgba(255,255,255,0.05)' }}
                >
                  {columns.map((col, cIdx) => (
                    <td key={`skeleton-cell-${rIdx}-${cIdx}`} className="px-6 py-4">
                      <div
                        className="animate-pulse"
                        style={{
                          height: '16px',
                          width: `${Math.max(40, 70 - cIdx * 10)}%`,
                          background: 'rgba(255, 255, 255, 0.06)',
                          borderRadius: '6px',
                        }}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // Render Error State
  if (error) {
    return (
      <div
        className={`w-full rounded-2xl border p-4 ${className}`}
        style={{
          background: colors?.background?.card || '#131C2E',
          borderColor: colors?.accent?.danger || '#EF4444',
        }}
      >
        <ErrorState
          title="Failed to load table data"
          description={typeof error === 'string' ? error : error?.message || 'A network error occurred.'}
          onRetry={onRetry}
        />
      </div>
    );
  }

  // Render Empty State
  if (!data || data.length === 0) {
    return (
      <div
        className={`w-full overflow-hidden rounded-2xl border ${className}`}
        style={{
          background: colors?.background?.card || '#131C2E',
          borderColor: colors?.border?.default || '#202B45',
        }}
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr style={{ background: '#162032', borderBottom: `1px solid ${colors?.border?.default || '#202B45'}` }}>
                {columns.map((col, idx) => (
                  <th
                    key={col.key || idx}
                    className="px-6 py-4 text-xs font-bold uppercase tracking-wider"
                    style={{ color: colors?.text?.secondary || '#94A3B8' }}
                  >
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
          </table>
        </div>
        <div className="p-8">
          <EmptyState
            title={emptyTitle}
            description={emptyMessage}
            action={emptyAction}
          />
        </div>
      </div>
    );
  }

  return (
    <div
      className={`w-full overflow-hidden rounded-2xl border ${className}`}
      style={{
        background: colors?.background?.card || '#131C2E',
        borderColor: colors?.border?.default || '#202B45',
        borderRadius: radius?.lg || '16px',
      }}
    >
      <div className="overflow-x-auto" style={{ WebkitOverflowScrolling: 'touch' }}>
        <table className="w-full text-left border-collapse">
          <thead>
            <tr
              style={{
                background: '#162032',
                borderBottom: `1px solid ${colors?.border?.default || '#202B45'}`,
              }}
            >
              {columns.map((col, idx) => {
                const alignClass =
                  col.align === 'right'
                    ? 'text-right'
                    : col.align === 'center'
                    ? 'text-center'
                    : 'text-left';

                const isSorted = sortKey === col.key;
                const SortIcon = isSorted
                  ? sortDirection === 'asc'
                    ? ArrowUp
                    : ArrowDown
                  : ArrowUpDown;

                return (
                  <th
                    key={col.key || idx}
                    onClick={() => handleHeaderClick(col)}
                    className={`px-6 py-3.5 text-xs font-bold uppercase tracking-wider select-none ${alignClass} ${col.className || ''}`}
                    style={{
                      color: colors?.text?.secondary || '#94A3B8',
                      fontFamily: typography?.fontFamily,
                      width: col.width,
                      cursor: col.sortable ? 'pointer' : 'default',
                    }}
                  >
                    <div
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        justifyContent: col.align === 'right' ? 'flex-end' : col.align === 'center' ? 'center' : 'flex-start',
                      }}
                    >
                      <span>{col.label}</span>
                      {col.sortable && (
                        <SortIcon
                          size={14}
                          style={{
                            color: isSorted ? (colors?.accent?.primary || '#22C55E') : (colors?.text?.muted || '#94A3B8'),
                            opacity: isSorted ? 1 : 0.4,
                          }}
                        />
                      )}
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody className="divide-y divide-[#202B45]/50">
            {data.map((row, rIdx) => {
              const rowId = getRowKey(row, rIdx);
              return (
                <tr
                  key={rowId}
                  onClick={() => onRowClick && onRowClick(row)}
                  className={`transition-colors duration-150 hover:bg-white/[0.03] even:bg-white/[0.015] ${
                    onRowClick ? 'cursor-pointer' : ''
                  }`}
                  style={{
                    borderBottom: `1px solid ${colors?.border?.default || '#202B45'}`,
                  }}
                >
                  {columns.map((col, cIdx) => {
                    const alignClass =
                      col.align === 'right'
                        ? 'text-right'
                        : col.align === 'center'
                        ? 'text-center'
                        : 'text-left';

                    const rawVal = row[col.key];
                    const content = col.render ? col.render(rawVal, row, rIdx) : rawVal;

                    return (
                      <td
                        key={`cell-${rowId}-${col.key || cIdx}`}
                        className={`px-6 py-4 text-xs font-medium ${alignClass} ${col.cellClassName || ''}`}
                        style={{
                          color: colors?.text?.primary || '#FFFFFF',
                          fontFamily: typography?.fontFamily,
                          width: col.width,
                        }}
                      >
                        {content === undefined || content === null ? '—' : content}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {pagination && (
        <Pagination
          currentPage={pagination.currentPage}
          totalPages={pagination.totalPages}
          totalItems={pagination.totalItems}
          pageSize={pagination.pageSize}
          pageSizeOptions={pagination.pageSizeOptions}
          onPageChange={pagination.onPageChange}
          onPageSizeChange={pagination.onPageSizeChange}
        />
      )}
    </div>
  );
});

export default DataTable;
