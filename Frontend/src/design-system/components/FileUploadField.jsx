import { useState, useRef } from 'react';
import { useTheme } from '../ThemeProvider';
import { UploadCloud, FileText, X, AlertCircle, CheckCircle2 } from 'lucide-react';

export function FileUploadField({
  label,
  error: externalError,
  helperText = 'PNG, JPG, or PDF up to 5MB',
  required = false,
  accept = 'image/*,application/pdf',
  maxSizeMB = 5,
  value,
  onChange,
  onRemove,
  disabled = false,
  className = '',
  id,
}) {
  const { colors, spacing, radius, typography } = useTheme();
  const fileInputRef = useRef(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [localError, setLocalError] = useState('');

  const fieldId = id || (label ? `upload-${label.toLowerCase().replace(/\s+/g, '-')}` : 'file-upload');
  const activeError = externalError || localError;

  const validateAndHandleFile = (file) => {
    setLocalError('');
    if (!file) return;

    // Check size limit
    const maxBytes = maxSizeMB * 1024 * 1024;
    if (file.size > maxBytes) {
      setLocalError(`File size exceeds maximum limit of ${maxSizeMB}MB.`);
      return;
    }

    // Check accepted types if specified
    if (accept && accept !== '*/*') {
      const allowedPatterns = accept.split(',').map((p) => p.trim().toLowerCase());
      const fileType = (file.type || '').toLowerCase();
      const fileName = (file.name || '').toLowerCase();

      const isMatch = allowedPatterns.some((pattern) => {
        if (pattern.endsWith('/*')) {
          const mainType = pattern.split('/')[0];
          return fileType.startsWith(`${mainType}/`);
        }
        if (pattern.startsWith('.')) {
          return fileName.endsWith(pattern);
        }
        return fileType === pattern;
      });

      if (!isMatch) {
        setLocalError(`Unsupported file format. Accepted formats: ${accept}`);
        return;
      }
    }

    if (onChange) {
      onChange(file);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    if (disabled) return;

    const files = e.dataTransfer?.files;
    if (files && files.length > 0) {
      validateAndHandleFile(files[0]);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    if (!disabled) setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleFileInputChange = (e) => {
    const files = e.target?.files;
    if (files && files.length > 0) {
      validateAndHandleFile(files[0]);
    }
  };

  const handleClear = (e) => {
    e.stopPropagation();
    setLocalError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    if (onRemove) {
      onRemove();
    } else if (onChange) {
      onChange(null);
    }
  };

  const isValueFile = value instanceof File;
  const isValueString = typeof value === 'string' && value.length > 0;
  const hasFile = isValueFile || isValueString;

  const fileName = isValueFile
    ? value.name
    : isValueString
    ? value.split('/').pop()?.split('?')[0] || 'Uploaded Document'
    : '';

  const isImage = isValueFile
    ? value.type.startsWith('image/')
    : isValueString
    ? /\.(jpg|jpeg|png|webp|gif|svg)($|\?)/i.test(value)
    : false;

  const previewUrl = isValueFile
    ? URL.createObjectURL(value)
    : isValueString
    ? value
    : null;

  return (
    <div className={`flex flex-col gap-1.5 w-full ${className}`}>
      {label && (
        <label
          htmlFor={fieldId}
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

      <input
        ref={fileInputRef}
        id={fieldId}
        type="file"
        accept={accept}
        onChange={handleFileInputChange}
        disabled={disabled}
        style={{ display: 'none' }}
      />

      {hasFile ? (
        // File Preview Container
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: `${spacing?.sm || '10px'} ${spacing?.md || '14px'}`,
            borderRadius: radius?.md || '12px',
            background: colors?.background?.elevated || '#1A2438',
            border: `1px solid ${colors?.border?.default || '#202B45'}`,
            width: '100%',
            boxSizing: 'border-box',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
            {isImage && previewUrl ? (
              <img
                src={previewUrl}
                alt="File Preview"
                style={{
                  width: '42px',
                  height: '42px',
                  borderRadius: radius?.sm || '8px',
                  objectFit: 'cover',
                  border: `1px solid ${colors?.border?.light || 'rgba(255,255,255,0.08)'}`,
                  flexShrink: 0,
                }}
              />
            ) : (
              <div
                style={{
                  width: '42px',
                  height: '42px',
                  borderRadius: radius?.sm || '8px',
                  background: 'rgba(34, 197, 94, 0.1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: colors?.accent?.primary || '#22C55E',
                  flexShrink: 0,
                }}
              >
                <FileText size={22} />
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
              <span
                style={{
                  fontSize: typography?.sizes?.sm || '14px',
                  fontWeight: 600,
                  color: colors?.text?.primary || '#FFFFFF',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {fileName}
              </span>
              <span style={{ fontSize: '11px', color: colors?.accent?.success || '#22C55E', display: 'flex', alignItems: 'center', gap: '3px' }}>
                <CheckCircle2 size={12} /> Ready for submission
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={disabled}
              style={{
                background: 'transparent',
                border: 'none',
                color: colors?.accent?.primary || '#22C55E',
                fontSize: '12px',
                fontWeight: 600,
                cursor: disabled ? 'not-allowed' : 'pointer',
                padding: '4px 8px',
              }}
            >
              Change
            </button>

            <button
              type="button"
              onClick={handleClear}
              disabled={disabled}
              aria-label="Remove file"
              style={{
                background: 'rgba(239, 68, 68, 0.1)',
                border: '1px solid rgba(239, 68, 68, 0.2)',
                color: colors?.accent?.danger || '#EF4444',
                borderRadius: '8px',
                width: '28px',
                height: '28px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: disabled ? 'not-allowed' : 'pointer',
              }}
            >
              <X size={14} />
            </button>
          </div>
        </div>
      ) : (
        // Dropzone
        <div
          onClick={() => !disabled && fileInputRef.current?.click()}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          role="button"
          tabIndex={disabled ? -1 : 0}
          onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && !disabled && fileInputRef.current?.click()}
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: `${spacing?.lg || '24px'} ${spacing?.md || '16px'}`,
            borderRadius: radius?.lg || '16px',
            border: `2px dashed ${
              activeError
                ? (colors?.accent?.danger || '#EF4444')
                : isDragOver
                ? (colors?.accent?.primary || '#22C55E')
                : (colors?.border?.default || '#202B45')
            }`,
            background: isDragOver
              ? 'rgba(34, 197, 94, 0.05)'
              : (colors?.background?.elevated || '#1A2438'),
            cursor: disabled ? 'not-allowed' : 'pointer',
            transition: 'all 150ms ease',
            textAlign: 'center',
            opacity: disabled ? 0.6 : 1,
            boxSizing: 'border-box',
          }}
        >
          <div
            style={{
              width: '44px',
              height: '44px',
              borderRadius: '50%',
              background: 'rgba(255, 255, 255, 0.04)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: isDragOver ? (colors?.accent?.primary || '#22C55E') : (colors?.text?.muted || '#94A3B8'),
              marginBottom: '10px',
            }}
          >
            <UploadCloud size={24} />
          </div>

          <p style={{ fontSize: typography?.sizes?.sm || '14px', fontWeight: 600, color: colors?.text?.primary || '#FFFFFF', margin: 0 }}>
            Click to upload <span style={{ color: colors?.text?.muted || '#94A3B8', fontWeight: 400 }}>or drag and drop</span>
          </p>

          <p style={{ fontSize: '11px', color: colors?.text?.muted || '#94A3B8', marginTop: '4px', margin: 0 }}>
            {helperText}
          </p>
        </div>
      )}

      {activeError && (
        <span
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
          <span>{activeError}</span>
        </span>
      )}
    </div>
  );
}

export default FileUploadField;
