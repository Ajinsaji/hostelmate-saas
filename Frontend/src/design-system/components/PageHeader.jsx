import { memo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../ThemeProvider';
import { ChevronLeft } from 'lucide-react';

export const PageHeader = memo(function PageHeader({
  title,
  subtitle,
  breadcrumbs = [],
  backTo,
  onBack,
  actions,
  badge,
  className = '',
}) {
  const { colors, typography } = useTheme();
  const navigate = useNavigate();

  const handleBack = () => {
    if (typeof onBack === 'function') return onBack();
    if (typeof backTo === 'number') return navigate(backTo);
    if (typeof backTo === 'string') return navigate(backTo);
    navigate(-1);
  };

  return (
    <div
      className={`w-full mb-6 ${className}`}
      style={{
        fontFamily: typography?.fontFamily,
      }}
    >
      {/* Breadcrumbs */}
      {breadcrumbs.length > 0 && (
        <nav
          aria-label="Breadcrumbs"
          className="flex flex-wrap items-center gap-1.5 text-xs mb-2 select-none"
          style={{ color: colors?.text?.muted || '#94A3B8' }}
        >
          {breadcrumbs.map((b, idx) => (
            <span key={`${b.label}-${idx}`} className="flex items-center gap-1.5">
              {b.to ? (
                <button
                  type="button"
                  onClick={() => navigate(b.to)}
                  className="p-0 border-0 bg-transparent text-xs cursor-pointer hover:underline"
                  style={{
                    color: colors?.text?.muted || '#94A3B8',
                    fontFamily: 'inherit',
                  }}
                >
                  {b.label}
                </button>
              ) : (
                <span
                  style={{
                    color:
                      idx === breadcrumbs.length - 1
                        ? (colors?.text?.primary || '#FFFFFF')
                        : (colors?.text?.secondary || '#94A3B8'),
                    fontWeight: idx === breadcrumbs.length - 1 ? 600 : 400,
                  }}
                >
                  {b.label}
                </span>
              )}
              {idx < breadcrumbs.length - 1 && (
                <span style={{ color: colors?.text?.disabled || '#64748B' }}>/</span>
              )}
            </span>
          ))}
        </nav>
      )}

      {/* Main Title Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          {(backTo !== undefined || typeof onBack === 'function') && (
            <button
              type="button"
              aria-label="Go back"
              onClick={handleBack}
              className="p-2 rounded-xl border transition-all flex items-center justify-center shrink-0 hover:bg-white/5"
              style={{
                background: colors?.background?.elevated || '#1A2438',
                borderColor: colors?.border?.default || '#202B45',
                color: colors?.text?.primary || '#FFFFFF',
              }}
            >
              <ChevronLeft size={18} />
            </button>
          )}

          <div className="min-w-0">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1
                className="text-xl sm:text-2xl font-extrabold tracking-tight m-0 truncate"
                style={{
                  color: colors?.text?.primary || '#FFFFFF',
                  fontFamily: typography?.fontFamily,
                }}
              >
                {title}
              </h1>
              {badge && <div>{badge}</div>}
            </div>

            {subtitle && (
              <p
                className="text-xs sm:text-sm mt-1 m-0"
                style={{
                  color: colors?.text?.secondary || '#94A3B8',
                  fontFamily: typography?.fontFamily,
                }}
              >
                {subtitle}
              </p>
            )}
          </div>
        </div>

        {actions && (
          <div className="flex items-center gap-2.5 shrink-0 self-start sm:self-auto">
            {actions}
          </div>
        )}
      </div>
    </div>
  );
});

export default PageHeader;
