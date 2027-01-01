import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown, ChevronRight, X } from 'lucide-react';
import { useBackHandler } from '../lib/backNavigation';
import { modalFocusRef } from '../lib/focusManagement';
import { useScrollLock } from '../lib/scrollLock';

export interface VadeSelectOption {
  value: string;
  label: string;
  sublabel?: string;
  disabled?: boolean;
}

export interface VadeSelectProps {
  id?: string;
  value: string;
  options: readonly VadeSelectOption[];
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  label?: string;
  'aria-label'?: string;
  className?: string;
  testId?: string;
}

/**
 * Custom Vade-styled select picker replacing native OS/WebView `<select>` popups
 * with a clean mobile bottom sheet and desktop popover that respect Light, Dark, and E-Ink themes.
 */
export function VadeSelect({
  id,
  value,
  options,
  onChange,
  placeholder = 'Select an option',
  disabled = false,
  label,
  'aria-label': ariaLabel,
  className = '',
  testId,
}: VadeSelectProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const autoId = useId();
  const titleId = useId();
  const controlId = id ?? autoId;
  const selected = options.find((opt) => opt.value === value);
  const accessibleLabel = ariaLabel ?? label ?? placeholder;
  const [position, setPosition] = useState<{ top: number; left: number; width: number; maxHeight: number } | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  useScrollLock(open);
  useBackHandler(() => {
    setOpen(false);
    triggerRef.current?.focus();
    return true;
  }, open);

  useEffect(() => {
    if (!open) return;
    const mobile = window.innerWidth < 640;
    setIsMobile(mobile);

    if (!mobile && triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom - 12;
      const spaceAbove = rect.top - 12;
      const desired = Math.min(320, options.length * 46 + 16);
      const openAbove = spaceBelow < 180 && spaceAbove > spaceBelow;
      const maxHeight = Math.max(140, Math.min(320, openAbove ? spaceAbove : spaceBelow));
      const top = openAbove ? Math.max(12, rect.top - Math.min(desired, maxHeight) - 6) : rect.bottom + 6;
      const width = Math.max(rect.width, 200);
      const left = Math.max(12, Math.min(window.innerWidth - width - 12, rect.left));
      setPosition({ top, left, width, maxHeight });
    } else {
      setPosition(null);
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    const onResize = () => setOpen(false);
    window.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('resize', onResize);
    };
  }, [open, options.length]);

  useEffect(() => {
    if (!open) return;
    const raf = requestAnimationFrame(() => {
      const activeBtn = listRef.current?.querySelector<HTMLButtonElement>('[aria-selected="true"]');
      const firstBtn = listRef.current?.querySelector<HTMLButtonElement>('button[role="option"]:not(:disabled)');
      (activeBtn ?? firstBtn)?.focus({ preventScroll: false });
      activeBtn?.scrollIntoView({ block: 'nearest' });
    });
    return () => cancelAnimationFrame(raf);
  }, [open, isMobile, position]);

  function handleSelect(nextValue: string) {
    setOpen(false);
    if (nextValue !== value) onChange(nextValue);
    triggerRef.current?.focus();
  }

  function handleListKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    const items = Array.from(
      listRef.current?.querySelectorAll<HTMLButtonElement>('button[role="option"]:not(:disabled)') ?? []
    );
    const currentIndex = items.indexOf(document.activeElement as HTMLButtonElement);
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      items[(currentIndex + 1 + items.length) % items.length]?.focus();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      items[(currentIndex - 1 + items.length) % items.length]?.focus();
    } else if (event.key === 'Home') {
      event.preventDefault();
      items[0]?.focus();
    } else if (event.key === 'End') {
      event.preventDefault();
      items[items.length - 1]?.focus();
    }
  }

  const menuBody = (
    <div
      ref={listRef}
      role="listbox"
      data-vade-scroll-container="true"
      aria-labelledby={isMobile ? titleId : undefined}
      aria-label={!isMobile ? accessibleLabel : undefined}
      onKeyDown={handleListKeyDown}
      className="min-h-0 overflow-y-auto overscroll-contain touch-pan-y p-2 space-y-1"
      style={!isMobile && position ? { maxHeight: position.maxHeight } : undefined}
    >
      {options.map((opt) => {
        const isSelected = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="option"
            aria-selected={isSelected}
            disabled={opt.disabled}
            onClick={() => handleSelect(opt.value)}
            className={`w-full min-h-[44px] px-3 py-2.5 rounded-[var(--vade-radius-inner)] text-left flex items-center justify-between gap-3 transition-colors disabled:opacity-45 ${
              isSelected
                ? 'bg-[var(--vade-accent-soft)] text-[var(--vade-accent-text)] font-semibold eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black'
                : 'text-[var(--vade-ink)] hover:bg-[var(--vade-surface-subtle)]'
            }`}
          >
            <span className="min-w-0 flex-1">
              <span className="block text-sm leading-snug break-words">{opt.label}</span>
              {opt.sublabel && (
                <span className="block text-xs text-[var(--vade-ink-muted)] leading-snug mt-0.5 break-words">
                  {opt.sublabel}
                </span>
              )}
            </span>
            {isSelected && <Check className="w-4 h-4 shrink-0" aria-hidden="true" />}
          </button>
        );
      })}
    </div>
  );

  return (
    <>
      <button
        ref={triggerRef}
        id={controlId}
        type="button"
        disabled={disabled}
        data-testid={testId}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel ?? label}
        onClick={() => {
          if (!disabled) setOpen((prev) => !prev);
        }}
        className={`vade-select-trigger w-full min-h-[44px] px-3.5 py-2.5 rounded-[var(--vade-radius-control)] border border-[var(--vade-border)] bg-[var(--vade-surface-card)] text-[var(--vade-ink)] text-sm font-medium text-left flex items-center justify-between gap-2 transition-colors hover:border-[var(--vade-accent-border)] focus-visible:outline-2 focus-visible:outline-[var(--vade-accent-text)] disabled:opacity-50 ${className}`}
      >
        <span className={`truncate ${selected ? '' : 'text-[var(--vade-ink-muted)]'}`}>
          {selected?.label ?? placeholder}
        </span>
        <ChevronDown
          className={`w-4 h-4 shrink-0 text-[var(--vade-ink-muted)] transition-transform ${open ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>

      {open &&
        typeof document !== 'undefined' &&
        createPortal(
          isMobile ? (
            <div
              className="fixed inset-0 z-[450] flex items-end justify-center vade-dialog-backdrop vade-backdrop-in"
              onClick={(event) => {
                if (event.target === event.currentTarget) {
                  setOpen(false);
                  triggerRef.current?.focus();
                }
              }}
            >
              <div
                role="dialog"
                ref={modalFocusRef}
                aria-modal="true"
                aria-labelledby={titleId}
                className="vade-sheet-up vade-dialog-surface w-full rounded-t-3xl overflow-hidden flex flex-col vade-vv-sheet-max-h pb-safe"
              >
                <div className="sm:hidden pt-2.5 pb-0.5 flex justify-center shrink-0" aria-hidden="true">
                  <span className="vade-sheet-handle" />
                </div>
                <div className="vade-dialog-header px-4 py-2.5">
                  <span id={titleId} className="text-sm font-semibold truncate">
                    {accessibleLabel}
                  </span>
                  <button
                    type="button"
                    aria-label={`Close ${accessibleLabel}`}
                    onClick={() => {
                      setOpen(false);
                      triggerRef.current?.focus();
                    }}
                    className="vade-icon-btn"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
                {menuBody}
              </div>
            </div>
          ) : (
            <div
              className="fixed inset-0 z-[450]"
              onMouseDown={(event) => {
                if (event.target === event.currentTarget) {
                  setOpen(false);
                }
              }}
            >
              {position && (
                <div
                  ref={modalFocusRef}
                  role="dialog"
                  aria-modal="true"
                  aria-label={accessibleLabel}
                  style={{ top: position.top, left: position.left, width: position.width }}
                  className="fixed rounded-[var(--vade-radius-control)] border border-[var(--vade-border)] bg-[var(--vade-surface-card)] text-[var(--vade-ink)] shadow-xl overflow-hidden"
                >
                  {menuBody}
                </div>
              )}
            </div>
          ),
          document.body
        )}
    </>
  );
}

/**
 * Clean Vade disclosure row replacing raw browser `<details>` triangles.
 */
export function VadeDisclosure({
  title,
  subtitle,
  defaultOpen = false,
  onToggle,
  children,
  className = '',
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  defaultOpen?: boolean;
  onToggle?: (open: boolean) => void;
  children: ReactNode;
  className?: string;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const contentId = useId();
  return (
    <div
      className={`rounded-[var(--vade-radius-control)] border border-[var(--vade-border)] bg-[var(--vade-surface-card)] overflow-hidden ${className}`}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls={contentId}
        onClick={() => {setOpen(!open); onToggle?.(!open);}}
        className="w-full min-h-[48px] px-4 py-3 flex items-center gap-3 text-left transition-colors hover:bg-[var(--vade-surface-subtle)]"
      >
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold text-[var(--vade-ink)] leading-snug">
            {title}
          </span>
          {subtitle && (
            <span className="block text-xs text-[var(--vade-ink-muted)] mt-0.5 leading-snug">
              {subtitle}
            </span>
          )}
        </span>
        {open ? (
          <ChevronDown className="w-4 h-4 shrink-0 text-[var(--vade-ink-muted)]" aria-hidden="true" />
        ) : (
          <ChevronRight className="w-4 h-4 shrink-0 text-[var(--vade-ink-muted)]" aria-hidden="true" />
        )}
      </button>
      <div hidden={!open} id={contentId}
        className="p-4 border-t border-[var(--vade-border-subtle)] space-y-3">
        {children}
      </div>
    </div>
  );
}
