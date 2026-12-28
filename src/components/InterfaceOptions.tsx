import { ArrowUp, ArrowDown } from 'lucide-react';
import { useContext } from 'react';
import { SettingsChange } from './SettingsPanel';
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
  return <section className="space-y-3 text-sm" aria-label="Interface and shortcuts">
    <h3 data-setting="density" className="font-semibold">Interface density</h3>
    <div className="grid grid-cols-3 gap-1 text-xs">
      {(['compact','comfortable','spacious'] as const).map((density) =>
        <button key={density} aria-pressed={options.density === density}
          className="vade-choice capitalize" onClick={() => changeOptions({ density })}>{density}</button>)}
    </div>
    {([['amoled','AMOLED black in dark mode'],['rtl','Right-to-left layout · العربية'],
      ['focus','Distraction-free study mode'],['powerSaving','Battery saver · limit PDF preloading'],
      ['pressure','Pressure-sensitive pen']] as const).map(([id,label]) =>
      <label key={id} data-setting={id} className="flex gap-3 items-center min-h-10">
        <input type="checkbox" checked={options[id]} onChange={(e) => {
          changeOptions({ [id]: e.target.checked });
          if (id === 'amoled' && e.target.checked) onDark();
        }}/>{label}
      </label>)}
    <label data-setting="quick" className="block">Floating quick action
      <select className="vade-field mt-1" value={options.shortcut}
        onChange={(e) => changeOptions({ shortcut: e.target.value as keyof typeof shortcuts })}>
        {Object.entries(shortcuts).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
      </select>
    </label>
    {options.shortcut !== 'off' && <label className="block">Button position
      <select className="vade-field mt-1" value={options.side} onChange={(e) => changeOptions({ side: e.target.value === 'left' ? 'left' : 'right' })}>
        <option value="left">Left</option><option value="right">Right</option>
      </select>
    </label>}
    <div data-setting="toolbar" className="flex items-center justify-between"><h3 className="font-semibold">Reader toolbar</h3>
      <button className="vade-btn-ghost text-xs" onClick={() => changeOptions({ tools: toolbar })}>Reset toolbar</button>
    </div>
    <p className="text-xs">Choose and reorder shortcuts. Reader tools always stays available.</p>
    {[...tools, ...toolbar.filter((id) => !tools.includes(id))].map((id, i) =>
      <div key={id} className="flex items-center gap-1">
        <label className="flex flex-1 items-center gap-3 min-h-10"><input type="checkbox" checked={tools.includes(id)}
          onChange={(e) => changeOptions({ tools: e.target.checked ? [...tools,id] : tools.filter((t) => t !== id) })}/>{actions[id]}</label>
        {i < tools.length && <>
          <button className="vade-icon-btn" aria-label={`Move ${actions[id]} up`} disabled={!i} onClick={() => move(i,-1)}><ArrowUp size={16}/></button>
          <button className="vade-icon-btn" aria-label={`Move ${actions[id]} down`} disabled={i === tools.length - 1} onClick={() => move(i,1)}><ArrowDown size={16}/></button>
        </>}
      </div>)}
  </section>;
}
