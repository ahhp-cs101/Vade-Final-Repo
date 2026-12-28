import type { StudyPlan } from './studyPlan';
import type { MarkupPreset } from './markupTools';
import { changeOptions, getWorkspaceOptions, toolbar, type ActionId } from './workspaceOptions';
import {getSettings,updateSettings,validateSettings,type SettingsState} from './settings';

export const plansKey = 'vade_study_plans_v1';
export const presetsKey = 'vade_markup_presets_v1';
export interface PortableStudy {
  settings?:SettingsState;
  plans: StudyPlan[];
  presets: MarkupPreset[];
  pressure: boolean;
  tools: ActionId[];
}

const label = (v: unknown) => typeof v === 'string' && v.trim().length > 0 && v.length <= 1024;
function unique<T>(list: T[]) { return new Set(list).size === list.length; }

export function validateStudy(raw: unknown): PortableStudy {
  const data = raw as PortableStudy;
  if (!data || !Array.isArray(data.plans) || !Array.isArray(data.presets) ||
    typeof data.pressure !== 'boolean' || !Array.isArray(data.tools) ||
    !unique(data.tools) || data.tools.some((id) => !toolbar.includes(id))) {
    throw new Error('Invalid study preferences in backup.');
  }
  const plans = data.plans.map((plan) => {
    if (!label(plan?.id) || !label(plan.name) || typeof plan.deadline !== 'string' ||
      !/^\d{4}-\d{2}-\d{2}$/.test(plan.deadline) || !Number.isFinite(Date.parse(plan.deadline)) ||
      new Date(plan.deadline).toISOString().slice(0,10) !== plan.deadline ||
      !Array.isArray(plan.days) || !plan.days.length || !unique(plan.days) ||
      !plan.days.every((day) => Number.isInteger(day) && day >= 0 && day <= 6) ||
      !Array.isArray(plan.bookIds) || !plan.bookIds.length || !unique(plan.bookIds) || !plan.bookIds.every(label)) {
      throw new Error('Invalid study plan in backup.');
    }
    const { id, name, bookIds, days, deadline } = plan;
    return {id,name,bookIds,days,deadline};
  });
  const presets = data.presets.map((preset) => {
    if (!label(preset?.name) || !['highlight','underline','pen'].includes(preset.tool) ||
      !['amber','rose','sage','slate','violet','peach'].includes(preset.color) ||
      !Number.isFinite(preset.width) || preset.width <= 0 || preset.width > 12) {
      throw new Error('Invalid annotation preset in backup.');
    }
    const {name,tool,width,color} = preset;
    return {name,tool,width,color};
  });
  if (!unique(plans.map((p) => p.id)) || !unique(presets.map((p) => p.name))) {
    throw new Error('Duplicate plan or annotation preset in backup.');
  }
  return {plans,presets,tools:data.tools,pressure:data.pressure,
    ...(data.settings!==undefined&&{settings:validateSettings(data.settings)})};
}

export function readPortableStudy() {
  const {pressure,tools} = getWorkspaceOptions();
  return validateStudy({pressure,tools,settings:getSettings(),plans:JSON.parse(localStorage.getItem(plansKey) ?? '[]'),
    presets:JSON.parse(localStorage.getItem(presetsKey) ?? '[]')});
}

export function combineStudy(local: PortableStudy, incoming: PortableStudy) {
  const ids = new Set(local.plans.map((p) => p.id));
  const names = new Set(local.presets.map((p) => p.name));
  return {...incoming,plans:[...local.plans,...incoming.plans.filter((p) => !ids.has(p.id))],
    presets:[...local.presets,...incoming.presets.filter((p) => !names.has(p.name))]};
}

export function restoreStudy(incoming: PortableStudy, replace: boolean) {
  const previous = new Map<string,string|null>();
  const options=getWorkspaceOptions();
  try {
    const study = replace ? incoming : combineStudy(readPortableStudy(),incoming);
    for (const [key,value] of [[plansKey,study.plans],[presetsKey,study.presets]] as const) {
      previous.set(key,localStorage.getItem(key));
      localStorage.setItem(key,JSON.stringify(value));
    }
    changeOptions({pressure:study.pressure,tools:study.tools},true);
    if(study.settings)updateSettings(study.settings);
    if (typeof window!=='undefined') window.dispatchEvent(new Event('vade-study-restored'));
    return true;
  } catch {
    if(options!==getWorkspaceOptions())changeOptions(options);
    for (const [key,value] of previous) {
      try { if (value === null) localStorage.removeItem(key); else localStorage.setItem(key,value); }
      catch { /* The restore summary reports storage failures. */ }
    }
    return false;
  }
}
