import { useSyncExternalStore } from 'react';

export const actions = {
  highlight: 'Highlight', pen: 'Pen', ruler: 'Reading ruler', complete: 'Complete chapter',
  bookmarks: 'Bookmarks', notes: 'Study notes', compare: 'Compare', markup: 'Ink & presets',
  focus: 'Study mode',
};
export type ActionId = keyof typeof actions;
export const toolbar = Object.keys(actions) as ActionId[];
export const shortcuts = {
  off: 'Off', search: 'Search', note: 'Daily note', resume: 'Resume reading',
  review: 'Flashcards', plan: 'Study plans', import: 'Import PDF',
};
export interface WorkspaceOptions {
  density: 'compact' | 'comfortable' | 'spacious';
  amoled: boolean;
  rtl: boolean;
  powerSaving: boolean;
  focus: boolean;
  shortcut: keyof typeof shortcuts;
  side: 'left' | 'right';
  tools: ActionId[];
  pressure: boolean;
}
export const defaults: WorkspaceOptions = {
  density: 'comfortable', amoled: false, rtl: false, powerSaving: false, focus: false,
  shortcut: 'off', side: 'right', tools: toolbar, pressure: true,
};
export const workspaceOptionsKey = 'vade_workspace_options_v1';
const key=workspaceOptionsKey;
function read(): WorkspaceOptions {
  try {
    const value = JSON.parse(localStorage.getItem(key) ?? '{}');
    const tools = Array.isArray(value.tools)
      ? toolbar.filter((id) => value.tools.includes(id)).sort((a,b) => value.tools.indexOf(a) - value.tools.indexOf(b))
      : toolbar;
    return {
      density: ['compact','spacious'].includes(value.density) ? value.density : 'comfortable',
      shortcut: Object.hasOwn(shortcuts, value.shortcut) ? value.shortcut : 'off',
      side: value.side === 'left' ? 'left' : 'right', tools,
      amoled: value.amoled === true, rtl: value.rtl === true, powerSaving: value.powerSaving === true,
      focus: value.focus === true, pressure: value.pressure !== false,
    };
  } catch { return defaults; }
}
let snapshot = read();
const listeners = new Set<() => void>();
function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
}
export function useWorkspaceOptions() {
  return useSyncExternalStore(subscribe, () => snapshot, () => defaults);
}
export const getWorkspaceOptions = () => snapshot;
export function reloadWorkspaceOptions(){
  snapshot=read();
  listeners.forEach(fn=>fn());
}
export function changeOptions(changes: Partial<WorkspaceOptions>, requirePersistence = false) {
  const next = { ...snapshot, ...changes };
  try { localStorage.setItem(key, JSON.stringify(next)); } catch (error) { if (requirePersistence) throw error; }
  snapshot = next;
  listeners.forEach((fn) => fn());
}
