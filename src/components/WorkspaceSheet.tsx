import { useId, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { useScrollLock } from '../lib/scrollLock';
import { useBackHandler } from '../lib/backNavigation';
import { useDialogFocus } from '../lib/focusManagement';

export function WorkspaceSheet({ title, onClose, children, footer, confirm = false, closeLabel }: {
  title: string; onClose: () => void; children: ReactNode; footer?: ReactNode; confirm?: boolean; closeLabel?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const id = useId();
  useScrollLock(true);
  useDialogFocus(true, { containerRef: ref });
  useBackHandler(() => { onClose(); return true; }, true, { dismissOnEscape: true });
  const closeText = closeLabel ?? (typeof document !== 'undefined' && document.documentElement.lang === 'ar' ? `إغلاق ${title}` : `Close ${title}`);
  return <div className="fixed inset-0 z-[300] flex items-end sm:items-center justify-center bg-black/50 sm:p-4"
    onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <div ref={ref} role={confirm ? 'alertdialog' : 'dialog'} aria-modal="true" aria-labelledby={id}
      className="vade-md3-sheet vade-sheet-up w-full sm:max-w-xl rounded-t-3xl sm:rounded-3xl overflow-hidden flex flex-col max-h-[92dvh] bg-[var(--vade-surface-card)] text-[var(--vade-ink)] border border-[var(--vade-border)] pb-safe">
      <header className="flex items-center justify-between px-5 py-2 border-b border-[var(--vade-border)]">
        <h2 id={id} className="font-display text-lg font-semibold">{title}</h2>
        <button className="vade-icon-btn" aria-label={closeText} onClick={onClose}><X size={18}/></button>
      </header>
      <div data-vade-scroll-container="true" className="overflow-y-auto overscroll-contain p-5 space-y-4 text-sm">{children}</div>
      {footer && <footer className="flex flex-wrap justify-end gap-2 p-3 border-t border-[var(--vade-border)]">{footer}</footer>}
    </div>
  </div>;
}

export function ConfirmAction({ title, children, onClose, onConfirm, label }: {
  title: string; children: ReactNode; onClose: () => void; onConfirm: () => void; label: string;
}) {
  return <WorkspaceSheet title={title} onClose={onClose} confirm footer={<>
    <button className="vade-btn-secondary" onClick={onClose}>Cancel</button>
    <button className="vade-btn-primary" onClick={onConfirm}>{label}</button>
  </>}>{children}</WorkspaceSheet>;
}
