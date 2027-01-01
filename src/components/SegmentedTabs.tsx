import type { KeyboardEvent } from 'react';

/** Arrow navigation for single-choice button groups, including scrolling filters. */
export function navigateChoices(event: KeyboardEvent<HTMLElement>) {
  if (event.altKey || event.ctrlKey || event.metaKey || event.defaultPrevented) return;
  const group = event.currentTarget;
  const radio = group.getAttribute('role') === 'radiogroup';
  const choices = Array.from(group.querySelectorAll<HTMLButtonElement>(
    radio ? 'button[role="radio"]' : 'button[role="tab"]'
  )).filter(button => !button.disabled && button.getClientRects().length);
  const index = choices.findIndex(button => button === event.target);
  if (index < 0) return;
  const rtl = getComputedStyle(group).direction === 'rtl';
  let next: number;
  switch (event.key) {
    case 'Home': next = 0; break;
    case 'End': next = choices.length - 1; break;
    case 'ArrowRight': next = index + (rtl ? -1 : 1); break;
    case 'ArrowLeft': next = index + (rtl ? 1 : -1); break;
    case 'ArrowDown': if (!radio) return; next = index + 1; break;
    case 'ArrowUp': if (!radio) return; next = index - 1; break;
    default: return;
  }
  event.preventDefault();
  event.stopPropagation();
  const button = choices[(next + choices.length) % choices.length];
  button.focus();
  if (button !== event.target) button.click();
}

interface SegmentedTabsProps<T extends string> {
  id: string;
  label: string;
  tabs: readonly { id: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}

/** Pair with a tabpanel named `${id}-panel` and labelled by `${id}-${value}`. */
export function SegmentedTabs<T extends string>({ id, label, tabs, value, onChange }: SegmentedTabsProps<T>) {
  return (
    <div className="vade-segmented-track vade-tabs" role="tablist" aria-label={label} onKeyDown={navigateChoices}>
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
