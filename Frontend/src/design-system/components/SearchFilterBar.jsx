import { memo } from 'react';
import { useTheme } from '../ThemeProvider';
import { Search, X, RotateCcw } from 'lucide-react';

export const SearchFilterBar = memo(function SearchFilterBar({
  searchValue = '',
  onSearchChange,
  searchPlaceholder = 'Search...',
  filters = [],
  selectedFilters = {},
  onFilterChange,
  onClearFilters,
  actions,
  children,
  className = '',
}) {
  const { colors, typography } = useTheme();

  const hasActiveFilters =
    Boolean(searchValue) ||
    Object.values(selectedFilters).some((val) => val !== '' && val !== undefined && val !== null && val !== 'ALL');

  const handleReset = () => {
    if (onSearchChange) onSearchChange('');
    if (onClearFilters) {
      onClearFilters();
    } else if (onFilterChange) {
      filters.forEach((f) => onFilterChange(f.key, ''));
    }
  };

  return (
    <div
      className={`flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 w-full ${className}`}
    >
      {/* Left: Search input and dynamic filter dropdowns */}
      <div className="flex flex-1 flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-wrap min-w-0">
        {/* Search input with instant clear */}
        {onSearchChange && (
          <div className="relative flex items-center min-w-[220px] sm:min-w-[280px] flex-1 sm:flex-initial">
            <Search
              size={16}
              className="absolute left-3.5 pointer-events-none"
              style={{ color: colors?.text?.muted || '#94A3B8' }}
            />
            <input
              type="text"
              value={searchValue}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={searchPlaceholder}
              className="w-full text-xs font-semibold py-2.5 pl-10 pr-9 rounded-xl border outline-none transition-all"
              style={{
                background: colors?.background?.elevated || '#1A2438',
                borderColor: colors?.border?.default || '#202B45',
                color: colors?.text?.primary || '#FFFFFF',
                fontFamily: typography?.fontFamily,
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = colors?.accent?.primary || '#22C55E';
                e.currentTarget.style.boxShadow = '0 0 0 3px rgba(34, 197, 94, 0.15)';
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = colors?.border?.default || '#202B45';
                e.currentTarget.style.boxShadow = 'none';
              }}
            />
            {searchValue && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="absolute right-3 p-1 rounded-full hover:bg-white/10 transition-colors"
                style={{ color: colors?.text?.muted || '#94A3B8' }}
              >
                <X size={14} />
              </button>
            )}
          </div>
        )}

        {/* Dropdown Filters */}
        {filters.length > 0 && (
          <div className="flex items-center gap-2 flex-wrap">
            {filters.map((filter) => (
              <div key={filter.key} className="min-w-[130px] flex-1 sm:flex-initial">
                <select
                  value={selectedFilters[filter.key] ?? ''}
                  onChange={(e) => onFilterChange && onFilterChange(filter.key, e.target.value)}
                  aria-label={filter.label}
                  className="w-full text-xs font-semibold py-2.5 px-3 rounded-xl border outline-none cursor-pointer transition-all"
                  style={{
                    background: colors?.background?.elevated || '#1A2438',
                    borderColor:
                      selectedFilters[filter.key] && selectedFilters[filter.key] !== '' && selectedFilters[filter.key] !== 'ALL'
                        ? (colors?.accent?.primary || '#22C55E')
                        : (colors?.border?.default || '#202B45'),
                    color: colors?.text?.primary || '#FFFFFF',
                    fontFamily: typography?.fontFamily,
                  }}
                >
                  <option value="" style={{ background: '#0F172A', color: '#94A3B8' }}>
                    {filter.label}
                  </option>
                  {(filter.options || []).map((opt) => {
                    const val = typeof opt === 'object' ? opt.value : opt;
                    const lbl = typeof opt === 'object' ? opt.label : opt;
                    return (
                      <option key={String(val)} value={val} style={{ background: '#0F172A', color: '#FFFFFF' }}>
                        {lbl}
                      </option>
                    );
                  })}
                </select>
              </div>
            ))}
          </div>
        )}

        {children}

        {/* Clear Filters Reset Button */}
        {hasActiveFilters && (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-2 rounded-xl transition-all select-none hover:bg-white/5"
            style={{
              color: colors?.text?.secondary || '#94A3B8',
              border: `1px solid ${colors?.border?.light || 'rgba(255,255,255,0.08)'}`,
            }}
          >
            <RotateCcw size={12} />
            <span>Reset</span>
          </button>
        )}
      </div>

      {/* Right: Actions slot (e.g. primary CTA button) */}
      {actions && (
        <div className="flex items-center gap-2.5 shrink-0 self-end sm:self-auto">
          {actions}
        </div>
      )}
    </div>
  );
});

export default SearchFilterBar;
