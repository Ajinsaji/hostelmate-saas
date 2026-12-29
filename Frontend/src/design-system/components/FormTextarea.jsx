import { useTheme } from '../ThemeProvider';
import { AlertCircle } from 'lucide-react';

export function FormTextarea({
  label,
  error,
  helperText,
  required = false,
  placeholder,
  rows = 4,
  maxLength,
  value,
  onChange,
  disabled = false,
  className = '',
  id,
  ...props
}) {
  const { colors, spacing, radius, typography } = useTheme();
  const textareaId = id || (label ? `textarea-${label.toLowerCase().replace(/\s+/g, '-')}` : undefined);
  const currentLength = typeof value === 'string' ? value.length : 0;

  return (
    <div className={`flex flex-col gap-1.5 w-full ${className}`}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        {label && (
          <label
            htmlFor={textareaId}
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

        {maxLength && (
          <span style={{ fontSize: '11px', color: colors?.text?.muted || '#94A3B8' }}>
            {currentLength} / {maxLength}
          </span>
        )}
      </div>

      <textarea
        id={textareaId}
        rows={rows}
        maxLength={maxLength}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${textareaId}-error` : helperText ? `${textareaId}-helper` : undefined}
        style={{
          width: '100%',
          background: colors?.background?.elevated || '#1A2438',
          border: `1px solid ${error ? (colors?.accent?.danger || '#EF4444') : (colors?.border?.default || '#202B45')}`,
          borderRadius: radius?.md || '12px',
          color: colors?.text?.primary || '#FFFFFF',
          padding: `${spacing?.sm || '10px'} ${spacing?.md || '14px'}`,
          fontSize: typography?.sizes?.sm || '14px',
          fontFamily: typography?.fontFamily,
          outline: 'none',
          resize: 'vertical',
          transition: 'border-color 150ms ease, box-shadow 150ms ease',
          cursor: disabled ? 'not-allowed' : 'text',
          opacity: disabled ? 0.6 : 1,
          boxSizing: 'border-box',
          minHeight: '80px',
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
      />

      {error ? (
        <span
          id={`${textareaId}-error`}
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
          id={`${textareaId}-helper`}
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

export default FormTextarea;
