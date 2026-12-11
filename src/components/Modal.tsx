import React, { useEffect } from 'react';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  maxWidthClass?: string;
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  maxWidthClass = 'max-w-lg',
}: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-gutter-lg"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div
        className="fixed inset-0 bg-light-inverse-surface/50 transition-opacity"
        onClick={onClose}
      />
      <div
        className={`relative z-10 w-full ${maxWidthClass} bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-lg overflow-hidden`}
      >
        <div className="px-gutter-lg py-gutter-md border-b border-light-outline-variant flex items-start justify-between gap-gutter-md bg-light-surface-container-low">
          <div className="min-w-0">
            <h2 id="modal-title" className="font-headline text-headline-md text-light-on-surface">
              {title}
            </h2>
            {subtitle && (
              <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog"
            className="inline-flex items-center justify-center w-8 h-8 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:bg-light-surface-container-low shrink-0 transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
              close
            </span>
          </button>
        </div>
        <div className="p-gutter-lg max-h-[80vh] overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}
