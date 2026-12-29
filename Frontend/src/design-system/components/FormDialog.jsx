import { memo } from 'react';
import { useTheme } from '../ThemeProvider';
import { AlertCircle } from 'lucide-react';
import Modal from './Modal';
import Button from './Button';

export const FormDialog = memo(function FormDialog({
  isOpen = false,
  onClose,
  onSubmit,
  title = 'Form',
  subtitle,
  children,
  submitLabel = 'Save Changes',
  cancelLabel = 'Cancel',
  loading = false,
  error = null,
  size = 'md',
  submitVariant = 'primary',
}) {
  const { colors, typography } = useTheme();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!loading && onSubmit) {
      onSubmit(e);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={loading ? undefined : onClose} size={size} title={title}>
      {subtitle && (
        <p
          className="text-xs -mt-2 mb-4"
          style={{
            color: colors?.text?.secondary || '#94A3B8',
            fontFamily: typography?.fontFamily,
          }}
        >
          {subtitle}
        </p>
      )}

      {error && (
        <div
          className="mb-4 p-3 rounded-xl flex items-center gap-2.5 border text-xs"
          style={{
            background: 'rgba(239, 68, 68, 0.1)',
            borderColor: 'rgba(239, 68, 68, 0.25)',
            color: colors?.accent?.danger || '#EF4444',
          }}
        >
          <AlertCircle size={16} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="flex flex-col gap-3 max-h-[60vh] overflow-y-auto px-0.5">
          {children}
        </div>

        <div
          className="flex items-center justify-end gap-3 pt-4 mt-2 border-t"
          style={{ borderColor: colors?.border?.light || 'rgba(255,255,255,0.08)' }}
        >
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={onClose}
            disabled={loading}
          >
            {cancelLabel}
          </Button>

          <Button
            type="submit"
            variant={submitVariant}
            size="sm"
            loading={loading}
            disabled={loading}
          >
            {submitLabel}
          </Button>
        </div>
      </form>
    </Modal>
  );
});

export default FormDialog;
