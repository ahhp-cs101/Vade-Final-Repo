import type { KeyboardEvent } from 'react';

interface SegmentedTabsProps<T extends string> {
  id: string;
  label: string;
  tabs: readonly { id: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}

/** Pair with a tabpanel named `${id}-panel` and labelled by `${id}-${value}`. */
export function SegmentedTabs<T extends string>({ id, label, tabs, value, onChange }: SegmentedTabsProps<T>) {
  function navigate(event: KeyboardEvent<HTMLDivElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const rtl = getComputedStyle(event.currentTarget).direction === 'rtl';
    const index = tabs.findIndex(tab => tab.id === value);
    let next: number;
    switch (event.key) {
      case 'Home': next = 0; break;
      case 'End': next = tabs.length - 1; break;
      case 'ArrowRight': next = index + (rtl ? -1 : 1); break;
      case 'ArrowLeft': next = index + (rtl ? 1 : -1); break;
      default: return;
    }
    event.preventDefault();
    event.stopPropagation();
    const target = (next + tabs.length) % tabs.length;
    event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]')[target].focus();
    onChange(tabs[target].id);
  }

  return (
    <div className="vade-segmented-track vade-tabs" role="tablist" aria-label={label} onKeyDown={navigate}>
      {tabs.map(tab => (
        <button key={tab.id} type="button" role="tab" id={`${id}-${tab.id}`}
          data-testid={`${id}-${tab.id}`} aria-controls={`${id}-panel`}
          aria-selected={tab.id === value} tabIndex={tab.id === value ? 0 : -1}
          onClick={() => onChange(tab.id)}>
          {tab.label}
        </button>
      ))}
    </div>
  );
}
