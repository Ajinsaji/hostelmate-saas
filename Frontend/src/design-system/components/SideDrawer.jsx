import { useEffect, memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { useTheme } from '../ThemeProvider';

export const SideDrawer = memo(function SideDrawer({
  isOpen = false,
  onClose,
  title,
  subtitle,
  children,
  footer,
  position = 'right',
  size = 'md',
  className = '',
}) {
  const { colors, typography } = useTheme();

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  const widths = {
    sm: '380px',
    md: '520px',
    lg: '700px',
  };
  const width = widths[size] || widths.md;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={onClose}
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'rgba(0, 0, 0, 0.7)',
              backdropFilter: 'blur(6px)',
              WebkitBackdropFilter: 'blur(6px)',
              zIndex: 1400,
            }}
          />

          {/* Drawer Panel */}
          <motion.div
            initial={{
              x: position === 'right' ? '100%' : 0,
              y: position === 'bottom' ? '100%' : 0,
            }}
            animate={{ x: 0, y: 0 }}
            exit={{
              x: position === 'right' ? '100%' : 0,
              y: position === 'bottom' ? '100%' : 0,
            }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            style={{
              position: 'fixed',
              top: position === 'right' ? 0 : 'auto',
              right: 0,
              bottom: 0,
              left: position === 'bottom' ? 0 : 'auto',
              width: position === 'right' ? `min(${width}, 100vw)` : '100%',
              height: position === 'right' ? '100vh' : 'auto',
              maxHeight: position === 'bottom' ? '85vh' : '100vh',
              background: colors?.background?.card || '#131C2E',
              borderLeft: position === 'right' ? `1px solid ${colors?.border?.default || '#202B45'}` : 'none',
              borderTop: position === 'bottom' ? `1px solid ${colors?.border?.default || '#202B45'}` : 'none',
              boxShadow: '-8px 0 32px rgba(0, 0, 0, 0.5)',
              zIndex: 1500,
              display: 'flex',
              flexDirection: 'column',
            }}
            className={className}
          >
            {/* Header */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '18px 24px',
                borderBottom: `1px solid ${colors?.border?.default || '#202B45'}`,
                background: 'rgba(19, 28, 46, 0.95)',
                backdropFilter: 'blur(10px)',
              }}
            >
              <div>
                <h3
                  style={{
                    fontSize: typography?.sizes?.lg || '18px',
                    fontWeight: 700,
                    color: colors?.text?.primary || '#FFFFFF',
                    margin: 0,
                    fontFamily: typography?.fontFamily,
                  }}
                >
                  {title}
                </h3>
                {subtitle && (
                  <p
                    style={{
                      fontSize: '12px',
                      color: colors?.text?.secondary || '#94A3B8',
                      margin: '2px 0 0 0',
                      fontFamily: typography?.fontFamily,
                    }}
                  >
                    {subtitle}
                  </p>
                )}
              </div>

              <button
                onClick={onClose}
                aria-label="Close drawer"
                style={{
                  background: 'rgba(255, 255, 255, 0.05)',
                  border: 'none',
                  color: colors?.text?.muted || '#94A3B8',
                  width: '32px',
                  height: '32px',
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  transition: 'background 150ms ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
                }}
              >
                <X size={18} />
              </button>
            </div>

            {/* Scrollable Content Body */}
            <div
              style={{
                flex: 1,
                overflowY: 'auto',
                padding: '24px',
                boxSizing: 'border-box',
              }}
            >
              {children}
            </div>

            {/* Sticky Action Footer */}
            {footer && (
              <div
                style={{
                  padding: '16px 24px',
                  borderTop: `1px solid ${colors?.border?.default || '#202B45'}`,
                  background: 'rgba(15, 23, 42, 0.95)',
                  backdropFilter: 'blur(10px)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'flex-end',
                  gap: '12px',
                }}
              >
                {footer}
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
});

export default SideDrawer;
