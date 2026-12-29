import { useTheme } from '../ThemeProvider';
import { ChevronDown, AlertCircle } from 'lucide-react';

export function FormSelect({
  label,
  error,
  helperText,
  required = false,
  placeholder = 'Select an option...',
  options = [],
  value,
  onChange,
  disabled = false,
  className = '',
  id,
  ...props
}) {
  const { colors, spacing, radius, typography } = useTheme();
  const selectId = id || (label ? `select-${label.toLowerCase().replace(/\s+/g, '-')}` : undefined);

  return (
    <div className={`flex flex-col gap-1.5 w-full ${className}`}>
      {label && (
        <label
          htmlFor={selectId}
          style={{
            fontSize: typography?.sizes?.sm || '14px',
            fontWeight: typography?.weights?.semibold || 600,
            color: colors?.text?.secondary || '#94A3B8',
            fontFamily: typography?.fontFamily,
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
          }}
        >
          <span>{label}</span>
          {required && <span style={{ color: colors?.accent?.danger || '#EF4444' }}>*</span>}
        </label>
      )}

      <div style={{ position: 'relative', width: '100%', display: 'flex', alignItems: 'center' }}>
        <select
          id={selectId}
          value={value ?? ''}
          onChange={onChange}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${selectId}-error` : helperText ? `${selectId}-helper` : undefined}
          style={{
            width: '100%',
            appearance: 'none',
            WebkitAppearance: 'none',
            background: colors?.background?.elevated || '#1A2438',
            border: `1px solid ${error ? (colors?.accent?.danger || '#EF4444') : (colors?.border?.default || '#202B45')}`,
            borderRadius: radius?.md || '12px',
            color: value ? (colors?.text?.primary || '#FFFFFF') : (colors?.text?.muted || '#94A3B8'),
            padding: `${spacing?.sm || '10px'} ${spacing?.md || '14px'}`,
            paddingRight: '38px',
            fontSize: typography?.sizes?.sm || '14px',
            fontFamily: typography?.fontFamily,
            outline: 'none',
            transition: 'border-color 150ms ease, box-shadow 150ms ease',
            cursor: disabled ? 'not-allowed' : 'pointer',
            opacity: disabled ? 0.6 : 1,
            boxSizing: 'border-box',
          }}
          onFocus={(e) => {
            if (!disabled && !error) {
              e.currentTarget.style.borderColor = colors?.accent?.primary || '#22C55E';
              e.currentTarget.style.boxShadow = '0 0 0 3px rgba(34, 197, 94, 0.15)';
            }
          }}
          onBlur={(e) => {
            if (!disabled && !error) {
              e.currentTarget.style.borderColor = colors?.border?.default || '#202B45';
              e.currentTarget.style.boxShadow = 'none';
            }
          }}
          {...props}
        >
          {placeholder && (
            <option value="" disabled style={{ background: '#0F172A', color: '#64748B' }}>
              {placeholder}
            </option>
          )}
          {options.map((opt, idx) => {
            const optVal = typeof opt === 'object' ? opt.value : opt;
            const optLabel = typeof opt === 'object' ? opt.label : opt;
            const optDisabled = typeof opt === 'object' ? opt.disabled : false;
            return (
              <option
                key={`${optVal}-${idx}`}
                value={optVal}
                disabled={optDisabled}
                style={{ background: '#0F172A', color: '#FFFFFF' }}
              >
                {optLabel}
              </option>
            );
          })}
        </select>

        <div
          style={{
            position: 'absolute',
            right: '14px',
            color: colors?.text?.muted || '#94A3B8',
            pointerEvents: 'none',
            display: 'flex',
            alignItems: 'center',
          }}
        >
          <ChevronDown size={16} />
        </div>
      </div>

      {error ? (
        <span
          id={`${selectId}-error`}
          style={{
            fontSize: typography?.sizes?.xs || '12px',
            color: colors?.accent?.danger || '#EF4444',
            fontFamily: typography?.fontFamily,
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            marginTop: '2px',
          }}
        >
          <AlertCircle size={13} style={{ flexShrink: 0 }} />
          <span>{error}</span>
        </span>
      ) : helperText ? (
        <span
          id={`${selectId}-helper`}
          style={{
            fontSize: typography?.sizes?.xs || '12px',
            color: colors?.text?.muted || '#94A3B8',
            fontFamily: typography?.fontFamily,
            marginTop: '2px',
          }}
        >
          {helperText}
        </span>
      ) : null}
    </div>
  );
}

export default FormSelect;
