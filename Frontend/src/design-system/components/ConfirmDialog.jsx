import { memo } from 'react';
import { useTheme } from '../ThemeProvider';
import { AlertTriangle, AlertCircle } from 'lucide-react';
import Modal from './Modal';
import Button from './Button';

export const ConfirmDialog = memo(function ConfirmDialog({
  isOpen = false,
  onClose,
  onConfirm,
  title = 'Confirm Action',
  message = 'Are you sure you want to proceed with this operation? This action cannot be undone.',
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  isDanger = false,
  variant,
  loading = false,
}) {
  const { colors, typography } = useTheme();

  const effectiveVariant = variant || (isDanger ? 'danger' : 'primary');
  const isDangerMode = effectiveVariant === 'danger';

  const iconColor = isDangerMode
    ? (colors?.accent?.danger || '#EF4444')
    : (colors?.accent?.warning || '#F59E0B');

  const iconBg = isDangerMode
    ? 'rgba(239, 68, 68, 0.12)'
    : 'rgba(245, 158, 11, 0.12)';

  const iconBorder = isDangerMode
    ? 'rgba(239, 68, 68, 0.25)'
    : 'rgba(245, 158, 11, 0.25)';

  const IconComponent = isDangerMode ? AlertTriangle : AlertCircle;

  return (
    <Modal isOpen={isOpen} onClose={loading ? undefined : onClose} size="sm" title={title}>
      <div className="flex gap-4 items-start my-2">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border"
          style={{
            borderColor: iconBorder,
            background: iconBg,
            color: iconColor,
          }}
        >
          <IconComponent size={20} />
        </div>

        <div className="flex-1">
          <p
            className="text-xs leading-relaxed m-0"
            style={{
              color: colors?.text?.secondary || '#94A3B8',
              fontFamily: typography?.fontFamily,
            }}
          >
            {message}
          </p>
        </div>
      </div>

      <div className="flex justify-end gap-3 mt-6 pt-4 border-t" style={{ borderColor: colors?.border?.light || 'rgba(255,255,255,0.08)' }}>
        <Button
          variant="secondary"
          size="sm"
          onClick={onClose}
          disabled={loading}
        >
          {cancelLabel}
        </Button>

        <Button
          variant={isDangerMode ? 'danger' : 'primary'}
          size="sm"
          onClick={() => onConfirm && onConfirm()}
          loading={loading}
          disabled={loading}
        >
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
});

export default ConfirmDialog;
