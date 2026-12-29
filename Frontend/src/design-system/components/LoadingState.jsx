import { memo } from 'react';
import { useTheme } from '../ThemeProvider';
import { Loader2 } from 'lucide-react';

export const LoadingState = memo(function LoadingState({
  message = 'Loading...',
  fullPage = false,
  size = 'md',
  className = '',
}) {
  const { colors, typography } = useTheme();

  const containerStyle = fullPage
    ? {
        position: 'fixed',
        inset: 0,
        background: 'rgba(11, 18, 32, 0.85)',
        backdropFilter: 'blur(8px)',
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
      }
    : {
        position: 'relative',
        padding: size === 'sm' ? '24px 16px' : '48px 16px',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
      };

  const spinnerSize = size === 'sm' ? 24 : size === 'lg' ? 44 : 32;

  return (
    <div
      role="status"
      aria-live="polite"
      className={className}
      style={containerStyle}
    >
      <div className="relative flex items-center justify-center">
        {/* Pulsing ring */}
        <div
          className="absolute inset-0 rounded-full opacity-20 animate-ping"
          style={{
            background: colors?.accent?.primary || '#22C55E',
            width: `${spinnerSize + 8}px`,
            height: `${spinnerSize + 8}px`,
            margin: '-4px',
          }}
        />

        {/* Spinning indicator */}
        <Loader2
          size={spinnerSize}
          className="animate-spin"
          style={{ color: colors?.accent?.primary || '#22C55E' }}
        />
      </div>

      {message && (
        <p
          className="text-xs font-semibold mt-4 tracking-wider animate-pulse"
          style={{
            color: colors?.text?.secondary || '#94A3B8',
            fontFamily: typography?.fontFamily,
          }}
        >
          {message}
        </p>
      )}
    </div>
  );
});

export default LoadingState;
