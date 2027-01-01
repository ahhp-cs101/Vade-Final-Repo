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
  const closeText = closeLabel ?? `Close ${title}`;
  return <div className="fixed inset-0 z-[300] flex items-end sm:items-center justify-center vade-dialog-backdrop vade-backdrop-in sm:p-4"
    onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <div ref={ref} role={confirm ? 'alertdialog' : 'dialog'} aria-modal="true" aria-labelledby={id}
      className="vade-md3-sheet vade-dialog-surface vade-sheet-up sm:vade-modal-in w-full sm:max-w-xl rounded-t-3xl sm:rounded-2xl overflow-hidden flex flex-col vade-vv-sheet-max-h pb-safe">
      {!confirm && (
        <div className="sm:hidden pt-2.5 pb-0.5 flex justify-center shrink-0" aria-hidden="true">
          <span className="vade-sheet-handle" />
        </div>
      )}
      <header className="vade-dialog-header">
        <h2 id={id} className="font-display text-lg font-semibold min-w-0 truncate">{title}</h2>
        <button className="vade-icon-btn" aria-label={closeText} onClick={onClose}><X size={18}/></button>
      </header>
      <div data-vade-scroll-container="true" className="vade-dialog-body p-5 space-y-4 text-sm">{children}</div>
      {footer && <footer className="vade-dialog-footer">{footer}</footer>}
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
