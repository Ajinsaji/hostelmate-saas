export function PageContainer({
  children,
  className = "",
  title,
  subtitle,
  action,
  actions,
  style = {},
}) {
  const headerAction = action || actions;

  return (
    <div 
      className={`w-full flex-1 min-w-0 ${className}`}
      style={{ 
        boxSizing: 'border-box',
        ...style,
      }}
    >
      {(title || headerAction) && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#202B45] mb-6">
          <div>
            {title && (
              <h2 className="text-xl lg:text-2xl font-bold text-white tracking-tight m-0">
                {title}
              </h2>
            )}
            {subtitle && (
              <p className="text-sm text-[#94A3B8] mt-1 m-0">
                {subtitle}
              </p>
            )}
          </div>
          {headerAction && (
            <div className="flex items-center gap-3 shrink-0 flex-wrap">
              {headerAction}
            </div>
          )}
        </div>
      )}
      {children}
    </div>
  );
}
