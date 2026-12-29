import { memo } from 'react';
import { useTheme } from '../ThemeProvider';

export const StatusBadge = memo(function StatusBadge({
  status = '',
  variant,
  label,
  children,
  showDot = true,
  size = 'md',
  className = '',
}) {
  const { colors, typography } = useTheme();
  const normalized = String(status || '').toLowerCase().trim().replace(/[-_]/g, ' ');

  const resolveConfig = () => {
    // Explicit variant override takes highest precedence
    if (variant) {
      switch (variant) {
        case 'success':
          return {
            text: colors?.accent?.success || '#22C55E',
            bg: 'rgba(34, 197, 94, 0.12)',
            border: 'rgba(34, 197, 94, 0.25)',
          };
        case 'warning':
          return {
            text: colors?.accent?.warning || '#F59E0B',
            bg: 'rgba(245, 158, 11, 0.12)',
            border: 'rgba(245, 158, 11, 0.25)',
          };
        case 'danger':
          return {
            text: colors?.accent?.danger || '#EF4444',
            bg: 'rgba(239, 68, 68, 0.12)',
            border: 'rgba(239, 68, 68, 0.25)',
          };
        case 'info':
          return {
            text: colors?.accent?.info || '#3B82F6',
            bg: 'rgba(59, 130, 246, 0.12)',
            border: 'rgba(59, 130, 246, 0.25)',
          };
        case 'neutral':
        default:
          return {
            text: colors?.text?.secondary || '#94A3B8',
            bg: 'rgba(255, 255, 255, 0.05)',
            border: colors?.border?.light || 'rgba(255, 255, 255, 0.1)',
          };
      }
    }

    // Auto-map based on status string
    switch (normalized) {
      case 'active':
      case 'activated':
      case 'approved':
      case 'paid':
      case 'occupied':
      case 'resolved':
      case 'present':
      case 'success':
      case 'completed':
        return {
          text: colors?.accent?.success || '#22C55E',
          bg: 'rgba(34, 197, 94, 0.12)',
          border: 'rgba(34, 197, 94, 0.25)',
        };

      case 'pending':
      case 'activation pending':
      case 'trial':
      case 'partial':
      case 'partially paid':
      case 'vacant':
      case 'in progress':
      case 'leave':
      case 'warning':
      case 'maintenance':
        return {
          text: colors?.accent?.warning || '#F59E0B',
          bg: 'rgba(245, 158, 11, 0.12)',
          border: 'rgba(245, 158, 11, 0.25)',
        };

      case 'expired':
      case 'overdue':
      case 'failed':
      case 'rejected':
      case 'suspended':
      case 'disabled':
      case 'absent':
      case 'danger':
      case 'error':
      case 'churn':
        return {
          text: colors?.accent?.danger || '#EF4444',
          bg: 'rgba(239, 68, 68, 0.12)',
          border: 'rgba(239, 68, 68, 0.25)',
        };

      case 'trash':
      case 'trashed':
      case 'archived':
      case 'hostel in trash':
        return {
          text: '#F59E0B',
          bg: 'rgba(245, 158, 11, 0.15)',
          border: 'rgba(245, 158, 11, 0.3)',
        };

      case 'guest meal':
      case 'extra meal':
      case 'info':
      case 'notice':
        return {
          text: colors?.accent?.info || '#3B82F6',
          bg: 'rgba(59, 130, 246, 0.12)',
          border: 'rgba(59, 130, 246, 0.25)',
        };

      default:
        return {
          text: colors?.text?.secondary || '#94A3B8',
          bg: 'rgba(255, 255, 255, 0.05)',
          border: colors?.border?.light || 'rgba(255, 255, 255, 0.1)',
        };
    }
  };

  const config = resolveConfig();
  const displayText = label || children || status || 'Unknown';

  const fontSz = size === 'sm' ? '10px' : size === 'lg' ? '13px' : '11px';
  const pd = size === 'sm' ? '2px 8px' : size === 'lg' ? '5px 12px' : '3px 10px';
  const dotSz = size === 'sm' ? '5px' : size === 'lg' ? '8px' : '6px';

  return (
    <span
      role="status"
      className={`inline-flex items-center gap-1.5 font-bold uppercase tracking-wider rounded-full select-none ${className}`}
      style={{
        color: config.text,
        background: config.bg,
        border: `1px solid ${config.border}`,
        padding: pd,
        fontSize: fontSz,
        fontFamily: typography?.fontFamily,
        whiteSpace: 'nowrap',
        boxSizing: 'border-box',
      }}
    >
      {showDot && (
        <span
          style={{
            width: dotSz,
            height: dotSz,
            borderRadius: '50%',
            background: config.text,
            flexShrink: 0,
            display: 'inline-block',
          }}
        />
      )}
      <span>{displayText}</span>
    </span>
  );
});

export default StatusBadge;
