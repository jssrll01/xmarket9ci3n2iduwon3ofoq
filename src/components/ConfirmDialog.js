import React, { useEffect, useRef, useState } from 'react';

const EXIT_MS = 160; // keep in sync with .dialog-backdrop.mo2-out in motion2.css

export default function ConfirmDialog({
  open,
  title,
  message,
  onConfirm,
  onCancel,
  confirmLabel = 'Yes',
  cancelLabel = 'Cancel',
}) {
  const [mounted, setMounted] = useState(!!open);
  const last = useRef({ title, message, confirmLabel, cancelLabel });
  if (open) last.current = { title, message, confirmLabel, cancelLabel };

  useEffect(() => {
    if (open) { setMounted(true); return undefined; }
    const t = setTimeout(() => setMounted(false), EXIT_MS);
    return () => clearTimeout(t);
  }, [open]);

  if (!open && !mounted) return null;
  const L = last.current;
  return (
    <div className={'dialog-backdrop' + (open ? '' : ' mo2-out')} onClick={open ? onCancel : undefined}>
      <div
        className="dialog"
        onClick={(e) => e.stopPropagation()}
        style={{ padding: 20, maxWidth: 340, width: '100%' }}
      >
        <h3 style={{ marginBottom: 8, fontSize: 17 }}>{L.title}</h3>
        <p style={{ color: 'var(--muted)', fontSize: 13, lineHeight: 1.5, marginBottom: 18 }}>
          {L.message}
        </p>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={onCancel} className="btn-ghost" style={{ flex: 1, padding: 12 }}>
            {L.cancelLabel}
          </button>
          <button onClick={onConfirm} className="btn-primary" style={{ flex: 1, padding: 12 }}>
            {L.confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
