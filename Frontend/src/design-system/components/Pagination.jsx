import { memo } from 'react';
import { useTheme } from '../ThemeProvider';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export const Pagination = memo(function Pagination({
  currentPage = 1,
  totalPages = 1,
  totalItems,
  pageSize,
  pageSizeOptions = [10, 25, 50],
  onPageChange,
  onPageSizeChange,
  className = '',
}) {
  const { colors, typography } = useTheme();

  if (totalPages <= 1 && !totalItems) return null;

  // Calculate page range for "Showing X to Y of Z"
  const startItem = totalItems && pageSize ? (currentPage - 1) * pageSize + 1 : null;
  const endItem = totalItems && pageSize ? Math.min(currentPage * pageSize, totalItems) : null;

  // Generate page numbers with ellipses
  const getPageNumbers = () => {
    const pages = [];
    const maxVisible = 5;

    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      const start = Math.max(2, currentPage - 1);
      const end = Math.min(totalPages - 1, currentPage + 1);

      if (start > 2) pages.push('...');
      for (let i = start; i <= end; i++) pages.push(i);
      if (end < totalPages - 1) pages.push('...');

      pages.push(totalPages);
    }
    return pages;
  };

  return (
    <div
      className={`flex flex-col sm:flex-row items-center justify-between gap-4 px-4 py-3 border-t ${className}`}
      style={{
        borderColor: colors?.border?.default || '#202B45',
        fontFamily: typography?.fontFamily,
      }}
    >
      {/* Left: Summary and Page Size Selector */}
      <div className="flex items-center gap-4 text-xs select-none" style={{ color: colors?.text?.secondary || '#94A3B8' }}>
        {totalItems ? (
          <span>
            Showing <strong style={{ color: colors?.text?.primary || '#FFFFFF' }}>{startItem}</strong> to{' '}
            <strong style={{ color: colors?.text?.primary || '#FFFFFF' }}>{endItem}</strong> of{' '}
            <strong style={{ color: colors?.text?.primary || '#FFFFFF' }}>{totalItems}</strong> entries
          </span>
        ) : (
          <span>
            Page <strong style={{ color: colors?.text?.primary || '#FFFFFF' }}>{currentPage}</strong> of{' '}
            <strong style={{ color: colors?.text?.primary || '#FFFFFF' }}>{totalPages}</strong>
          </span>
        )}

        {onPageSizeChange && pageSize && (
          <div className="flex items-center gap-1.5 ml-2">
            <span>Show</span>
            <select
              value={pageSize}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              aria-label="Select items per page"
              style={{
                background: colors?.background?.elevated || '#1A2438',
                border: `1px solid ${colors?.border?.default || '#202B45'}`,
                borderRadius: '8px',
                color: colors?.text?.primary || '#FFFFFF',
                padding: '2px 6px',
                fontSize: '12px',
                outline: 'none',
                cursor: 'pointer',
              }}
            >
              {pageSizeOptions.map((opt) => (
                <option key={opt} value={opt} style={{ background: '#0F172A', color: '#FFFFFF' }}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Right: Navigation Controls */}
      <div className="flex items-center gap-1.5">
        <button
          onClick={() => currentPage > 1 && onPageChange && onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          aria-label="Previous page"
          className="p-1.5 rounded-lg border transition-all flex items-center justify-center select-none"
          style={{
            background: 'rgba(255, 255, 255, 0.04)',
            borderColor: colors?.border?.light || 'rgba(255, 255, 255, 0.08)',
            color: currentPage <= 1 ? (colors?.text?.disabled || '#64748B') : (colors?.text?.primary || '#FFFFFF'),
            cursor: currentPage <= 1 ? 'not-allowed' : 'pointer',
            opacity: currentPage <= 1 ? 0.4 : 1,
            minWidth: '32px',
            minHeight: '32px',
          }}
        >
          <ChevronLeft size={16} />
        </button>

        <div className="hidden sm:flex items-center gap-1">
          {getPageNumbers().map((p, idx) => {
            if (p === '...') {
              return (
                <span
                  key={`ellipsis-${idx}`}
                  className="px-2 text-xs select-none"
                  style={{ color: colors?.text?.muted || '#94A3B8' }}
                >
                  …
                </span>
              );
            }

            const isActive = p === currentPage;
            return (
              <button
                key={`page-${p}`}
                onClick={() => onPageChange && onPageChange(p)}
                aria-label={`Go to page ${p}`}
                aria-current={isActive ? 'page' : undefined}
                className="w-8 h-8 rounded-lg text-xs font-bold transition-all flex items-center justify-center select-none"
                style={{
                  background: isActive
                    ? (colors?.accent?.primary || '#22C55E')
                    : 'transparent',
                  color: isActive
                    ? '#FFFFFF'
                    : (colors?.text?.secondary || '#94A3B8'),
                  border: isActive
                    ? '1px solid rgba(255, 255, 255, 0.1)'
                    : '1px solid transparent',
                  cursor: 'pointer',
                }}
              >
                {p}
              </button>
            );
          })}
        </div>

        <button
          onClick={() => currentPage < totalPages && onPageChange && onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages}
          aria-label="Next page"
          className="p-1.5 rounded-lg border transition-all flex items-center justify-center select-none"
          style={{
            background: 'rgba(255, 255, 255, 0.04)',
            borderColor: colors?.border?.light || 'rgba(255, 255, 255, 0.08)',
            color: currentPage >= totalPages ? (colors?.text?.disabled || '#64748B') : (colors?.text?.primary || '#FFFFFF'),
            cursor: currentPage >= totalPages ? 'not-allowed' : 'pointer',
            opacity: currentPage >= totalPages ? 0.4 : 1,
            minWidth: '32px',
            minHeight: '32px',
          }}
        >
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
});

export default Pagination;
