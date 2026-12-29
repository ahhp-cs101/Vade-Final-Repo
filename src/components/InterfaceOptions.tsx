import { ArrowUp, ArrowDown } from 'lucide-react';
import { useContext } from 'react';
import { SettingsChange } from './SettingsPanel';
import { VadeSelect } from './VadeSelect';
import { actions, changeOptions as commitOptions, shortcuts, toolbar, useWorkspaceOptions,type WorkspaceOptions } from '../lib/workspaceOptions';

export function InterfaceOptions({ onDark }: { onDark: () => void }) {
  const options = useWorkspaceOptions();
  const change=useContext(SettingsChange);
  const changeOptions=(next:Partial<WorkspaceOptions>)=>change(()=>commitOptions(next,true));
  const tools = options.tools;
  function move(index: number, delta: number) {
    const next = [...tools];
    next.splice(index + delta, 0, ...next.splice(index, 1));
    changeOptions({ tools: next });
  }
  return <section className="space-y-4 text-sm" aria-label="Interface and shortcuts">
    <div className="space-y-2">
      <h3 data-setting="density" className="text-xs font-semibold text-[var(--vade-ink)]">Interface density</h3>
      <div className="grid grid-cols-3 gap-1 p-[3px] rounded-[var(--vade-radius-control)] border border-[var(--vade-border)] bg-[var(--vade-surface-subtle)]">
        {(['compact','comfortable','spacious'] as const).map((density) => {
          const active = options.density === density;
          return <button key={density} type="button" aria-pressed={active}
            className={`min-h-[40px] px-2 py-1.5 rounded-[var(--vade-radius-inner)] text-xs font-medium capitalize transition-colors whitespace-nowrap ${
              active
                ? 'bg-[var(--vade-surface-card)] eink:bg-black eink-dark:bg-white text-[var(--vade-ink)] eink:text-white eink-dark:text-black shadow-xs border border-[var(--vade-border-subtle)]'
                : 'text-[var(--vade-ink-muted)] hover:text-[var(--vade-ink)] border border-transparent'
            }`}
            onClick={() => changeOptions({ density })}>{density}</button>;
        })}
      </div>
    </div>
    <div className="rounded-[var(--vade-radius-card)] border border-[var(--vade-border)] bg-[var(--vade-surface-card)] divide-y divide-[var(--vade-border-subtle)] overflow-hidden">
      {([['amoled','AMOLED black in dark mode'],
        ['focus','Distraction-free study mode'],['powerSaving','Battery saver · limit PDF preloading'],
        ['pressure','Pressure-sensitive pen']] as const).map(([id,label]) =>
        <label key={id} data-setting={id} className="flex gap-3 items-center justify-between px-3.5 py-3 min-h-[48px] cursor-pointer hover:bg-[var(--vade-surface-subtle)] transition-colors">
          <span className="text-sm font-medium text-[var(--vade-ink)]">{label}</span>
          <input className="settings-toggle" type="checkbox" checked={options[id]} onChange={(e) => {
            changeOptions({ [id]: e.target.checked });
            if (id === 'amoled' && e.target.checked) onDark();
          }}/>
        </label>)}
    </div>
    <div data-setting="quick" className="space-y-1.5">
      <label className="block text-xs font-semibold text-[var(--vade-ink)]">Floating quick action</label>
      <VadeSelect
        aria-label="Floating quick action"
        value={options.shortcut}
        options={Object.entries(shortcuts).map(([id, label]) => ({ value: id, label }))}
        onChange={(next) => changeOptions({ shortcut: next as keyof typeof shortcuts })}
      />
    </div>
    {options.shortcut !== 'off' && <div className="space-y-1.5">
      <label className="block text-xs font-semibold text-[var(--vade-ink)]">Button position</label>
      <VadeSelect
        aria-label="Button position"
        value={options.side}
        options={[{ value: 'left', label: 'Left' }, { value: 'right', label: 'Right' }]}
        onChange={(next) => changeOptions({ side: next === 'left' ? 'left' : 'right' })}
      />
    </div>}
    <div className="space-y-2 pt-2 border-t border-[var(--vade-border-subtle)]">
      <div data-setting="toolbar" className="flex items-center justify-between">
        <h3 className="text-xs font-semibold text-[var(--vade-ink)]">Reader toolbar</h3>
        <button type="button" className="vade-btn-ghost text-xs" onClick={() => changeOptions({ tools: toolbar })}>Reset toolbar</button>
      </div>
      <p className="text-xs text-[var(--vade-ink-muted)]">Choose and reorder shortcuts. Reader tools always stays available.</p>
      <div className="rounded-[var(--vade-radius-card)] border border-[var(--vade-border)] bg-[var(--vade-surface-card)] divide-y divide-[var(--vade-border-subtle)] overflow-hidden">
        {[...tools, ...toolbar.filter((id) => !tools.includes(id))].map((id, i) =>
          <div key={id} className="flex items-center gap-1 px-3.5 min-h-[48px]">
            <label className="flex flex-1 items-center gap-3 min-h-[44px] cursor-pointer">
              <input type="checkbox" checked={tools.includes(id)}
                onChange={(e) => changeOptions({ tools: e.target.checked ? [...tools,id] : tools.filter((t) => t !== id) })}/>
              <span className="text-sm font-medium">{actions[id]}</span>
            </label>
            {i < tools.length && <>
              <button type="button" className="vade-icon-btn" aria-label={`Move ${actions[id]} up`} disabled={!i} onClick={() => move(i,-1)}><ArrowUp size={16}/></button>
              <button type="button" className="vade-icon-btn" aria-label={`Move ${actions[id]} down`} disabled={i === tools.length - 1} onClick={() => move(i,1)}><ArrowDown size={16}/></button>
            </>}
          </div>)}
      </div>
    </div>
  </section>;
}
