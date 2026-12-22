// Einstellungen (Akzentfarbe, Erscheinungsbild). Wird im <head> geladen, damit beim Öffnen
// des Tabs nichts aufblitzt: zuerst aus dem lokalen Cache, danach aus chrome.storage.sync
// (synchronisiert über alle Geräte mit demselben Chrome-Konto).
const SETTINGS_DEFAULT={accent:'#89CFF0',theme:'system'};
const SETTINGS_CACHE='bookmark-tiles-settings';

function applySettings(s){
  s={...SETTINGS_DEFAULT,...s};
  const r=document.documentElement;
  r.style.setProperty('--acc',s.accent);
  if(s.theme==='light'||s.theme==='dark')r.dataset.theme=s.theme;else delete r.dataset.theme;
  localStorage.setItem(SETTINGS_CACHE,JSON.stringify(s));
  return s;
}
function loadSettings(){
  try{return {...SETTINGS_DEFAULT,...JSON.parse(localStorage.getItem(SETTINGS_CACHE)||'{}')}}
  catch{return {...SETTINGS_DEFAULT}}
}
function saveSettings(patch){
  const s=applySettings({...loadSettings(),...patch});
  chrome.storage.sync.set({settings:s});
  return s;
}

applySettings(loadSettings());
chrome.storage.sync.get('settings').then(r=>{if(r.settings)applySettings(r.settings)});
chrome.storage.onChanged.addListener((c,area)=>{
  if(area==='sync'&&c.settings?.newValue){applySettings(c.settings.newValue);window.onSettingsChanged?.()}
});
