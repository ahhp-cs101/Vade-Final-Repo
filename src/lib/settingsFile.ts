import { getSettings,validateSettings,initialSettings,settingsKey,reloadSettings,type SettingsState } from './settings';
import { defaults,getWorkspaceOptions,workspaceOptionsKey,reloadWorkspaceOptions } from './workspaceOptions';
import { DEFAULT_NOTE_APPEARANCE,loadWorkspaceNoteAppearance,WORKSPACE_NOTE_APPEARANCE_KEY } from './noteAppearance';
import { DEFAULT_READING_RULER_CONFIG,loadReadingRulerConfig,READING_RULER_STORAGE_KEY } from './readingRuler';
import { DEFAULT_SPEECH_PREFERENCES } from './speechPreferences';
import { profilePreferences } from './profilePreferences';
import { scanLanguage } from './scannedPageOcr';
import {saveTextFileWithAndroidSafFallback} from './nativeSafBridge';
import { loadOcrIndexingEnabled,OCR_INDEXING_PREF_KEY } from './ocrPreferences';
import type { WorkspacePreferencesDrawerProps } from '../components/WorkspacePreferencesDrawer';
import {writePreferenceBatch} from './writePreferenceBatch';

export function settingsFile(p:WorkspacePreferencesDrawerProps,reset=false) {
  return {format:'vade-preferences-1',settings:reset?initialSettings:getSettings(),
    options:reset?defaults:getWorkspaceOptions(),
    theme:reset?'light' as const:p.displayTheme,palette:reset?'system' as const:p.md3ColorPreset??'system',
    motion:reset?true:p.einkSmoothMotion??true,
    scale:reset?'standard' as const:p.uiTextScale,hand:reset?'right' as const:p.readerHandedness,
    notes:reset?DEFAULT_NOTE_APPEARANCE:loadWorkspaceNoteAppearance(),
    ruler:reset?DEFAULT_READING_RULER_CONFIG:loadReadingRulerConfig(),
    ocr:reset?'auto' as const:scanLanguage(), indexing:reset?false:loadOcrIndexingEnabled(),
    speech:{...(reset?DEFAULT_SPEECH_PREFERENCES:p.speechPreferences??DEFAULT_SPEECH_PREFERENCES),
      customPronunciations:reset?[]:p.speechPreferences?.customPronunciations??[],voiceId:null,androidEnginePackage:null}};
}
export type SettingsFile=ReturnType<typeof settingsFile>;
export function persistSettingsFile(file:SettingsFile){
  const settings=validateSettings(file.settings);
  writePreferenceBatch(localStorage,{
    [settingsKey]:JSON.stringify(settings),
    [workspaceOptionsKey]:JSON.stringify(file.options),
    [WORKSPACE_NOTE_APPEARANCE_KEY]:JSON.stringify(file.notes),
    [READING_RULER_STORAGE_KEY]:JSON.stringify(file.ruler),
    [OCR_INDEXING_PREF_KEY]:String(file.indexing),
    vade_scan_language:file.ocr,
  });
  // Notify external-store subscribers only once every key has been written.
  reloadSettings();
  reloadWorkspaceOptions();
}
export function parseSettingsFile(raw:unknown):SettingsFile {
  const file=raw as SettingsFile;
  if(file?.format!=='vade-preferences-1')throw Error('Expected a Vade preferences file.');
  return {format:file.format,settings:validateSettings(file.settings),...profilePreferences(file,true)};
}
export function downloadJSON(name:string, data:unknown){
  return saveTextFileWithAndroidSafFallback(name,JSON.stringify(data,null,2),'application/json');
}
export function resetPage(file:SettingsFile,baseline:SettingsFile,page:string,settings:SettingsState){
  const next={...file,settings};
  if(page==='display') Object.assign(next,{theme:baseline.theme,palette:baseline.palette,motion:baseline.motion,settings:{...settings,accentColor:initialSettings.accentColor}});
  if(page==='reading') Object.assign(next,{scale:baseline.scale,hand:baseline.hand});
  if(page==='interface') next.options={...defaults,powerSaving:file.options.powerSaving};
  if(page==='performance') next.options={...file.options,powerSaving:defaults.powerSaving};
  if(page==='notes') next.notes=baseline.notes;
  if(page==='reader') next.ruler=baseline.ruler;
  if(page==='voice') next.speech=baseline.speech;
  if(page==='search') Object.assign(next,{ocr:baseline.ocr,indexing:false});
  if(page==='plans') next.settings={...settings,weekdays:initialSettings.weekdays};
  return next;
}
