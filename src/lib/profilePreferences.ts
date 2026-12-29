import type { SettingsFile } from './settingsFile';
import { defaults, shortcuts, toolbar, type WorkspaceOptions } from './workspaceOptions';
import { normalizeNoteAppearance } from './noteAppearance';
import { sanitizeReadingRulerConfig } from './readingRuler';
import { sanitizeSpeechPreferences } from './speechPreferences';
import { normalizeReaderHandedness, normalizeUiTextScale } from './ergonomicsPreferences';

export type ProfilePreferences = Omit<SettingsFile,'settings'|'format'>;

export function profilePreferences(file:ProfilePreferences, includeRules=false):ProfilePreferences {
  if(!['light','dark','eink','eink-dark'].includes(file.theme)||
    !['system','teal','indigo','amber','rose','sage'].includes(file.palette)||
    !['auto','eng','ara','ara+eng'].includes(file.ocr)||typeof file.indexing!=='boolean'||typeof file.motion!=='boolean'||
    !file.notes||!file.ruler||!file.speech||!file.options) throw Error('Expected Vade preferences.');
  const o=file.options;
  if(!Array.isArray(o.tools)||o.tools.some(t=>!toolbar.includes(t))||new Set(o.tools).size!==o.tools.length||
      !['compact','comfortable','spacious'].includes(o.density)||!['left','right'].includes(o.side)||
      typeof o.shortcut!=='string'||!Object.hasOwn(shortcuts,o.shortcut)) throw Error('Invalid interface options.');
  const options={...defaults};
  for(const k of Object.keys(defaults) as (keyof WorkspaceOptions)[]){
    if(k==='rtl') continue;
    if(typeof defaults[k]!==typeof o[k]) throw Error(`Invalid ${k}`);
    Object.assign(options,{[k]:o[k]});
  }
  const speech=sanitizeSpeechPreferences(file.speech);
  return {options:{...options,rtl:false},theme:file.theme,palette:file.palette,
    scale:normalizeUiTextScale(file.scale),hand:normalizeReaderHandedness(file.hand),motion:file.motion,
    ruler:sanitizeReadingRulerConfig(file.ruler),notes:normalizeNoteAppearance(file.notes),
    speech:{...speech,customPronunciations:includeRules?speech.customPronunciations:[],voiceId:null,androidEnginePackage:null},
    ocr:'eng',indexing:file.indexing};
}
