{
const $=id=>document.getElementById(id);
const list=$('list'),dlg=$('dlg'),form=$('form'),F=form.elements,err=$('err');
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const host=u=>{try{const x=new URL(u);return (x.host||x.protocol).replace(/^www\./,'')}catch{return u}};
const fav=u=>chrome.runtime.getURL('/_favicon/?size=64&pageUrl='+encodeURIComponent(u));
const KEY='bookmark-tiles-closed';
const closed=new Set(JSON.parse(localStorage.getItem(KEY)||'[]'));
const saveClosed=()=>localStorage.setItem(KEY,JSON.stringify([...closed]));
const chev='<svg viewBox="0 0 12 12" fill="none" stroke-width="1.8" stroke-linecap="square"><path d="m2.5 4.5 3.5 3.5 3.5-3.5"/></svg>';
const plus='<svg viewBox="0 0 16 16" fill="none" stroke-width="1.8" stroke-linecap="square"><path d="M8 3v10M3 8h10"/></svg>';
let folders=[]; // alle Ordner für die Auswahl im Dialog: {id,label}

// Jeder Ordner wird zu einer Überschrift (auch leere, damit neue Ordner sichtbar sind).
// Die Wurzeln "Lesezeichenleiste" / "Weitere Lesezeichen" erscheinen nur mit losen Lesezeichen.
const collect=(node,path,out)=>{
  const isRoot=node.parentId==='0';
  const links=(node.children||[]).filter(c=>c.url&&!c.url.startsWith('javascript:'));
  if(links.length||!isRoot)out.push({id:node.id,title:node.title||'Lesezeichen',path,links});
  folders.push({id:node.id,label:[...path,node.title].join(' / ')});
  for(const c of node.children||[])
    if(!c.url)collect(c,isRoot?[]:[...path,node.title],out);
  return out;
};

const render=async()=>{
  const [root]=await chrome.bookmarks.getTree();
  const secs=[];folders=[];
  for(const top of root.children||[])collect(top,[],secs);
  let total=0;
  list.innerHTML=secs.map(s=>{
    total+=s.links.length;
    const path=s.path.length?`<span class="path">${esc(s.path.join(' / '))} /</span> `:'';
    return `<section data-id="${esc(s.id)}" class="${closed.has(s.id)?'closed':''}${s.links.length?'':' empty'}">
      <h2><button type="button" aria-expanded="${!closed.has(s.id)}">${chev}<span>${path}${esc(s.title)}</span><span class="n">${s.links.length}</span></button></h2>
      <div class="grid">${s.links.map(b=>{
        const t=b.title||host(b.url);
        return `<a class="app" href="${esc(b.url)}" title="${esc(t+'\n'+b.url)}">
          <div class="ic"><img src="${esc(fav(b.url))}" alt="" loading="lazy"></div>
          <div><b>${esc(t)}</b><small>${esc(host(b.url))}</small></div></a>`;}).join('')}
        <button type="button" class="app add" data-add="bookmark" data-parent="${esc(s.id)}"><div class="ic">${plus}</div><div><b>Lesezeichen hinzufügen</b></div></button>
      </div></section>`;
  }).join('')+`<button type="button" class="newfolder" data-add="folder">${plus}Neuer Ordner</button>`;
  $('count').textContent=`${total} Lesezeichen in ${secs.length} ${secs.length===1?"Ordner":"Ordnern"}`;
};

// Dialog zum Anlegen von Ordnern und Lesezeichen
let mode='folder';
const openDialog=(m,parentId)=>{
  mode=m;
  $('dlgTitle').textContent=m==='folder'?'Neuer Ordner':'Neues Lesezeichen';
  $('urlRow').hidden=m!=='bookmark';
  F.url.required=m==='bookmark';
  $('parentLabel').textContent=m==='folder'?'Anlegen in':'Ordner';
  F.parent.innerHTML=folders.map(f=>`<option value="${esc(f.id)}">${esc(f.label)}</option>`).join('');
  F.parent.value=parentId||'1';
  F.title.value='';F.url.value='';err.textContent='';
  dlg.showModal();
  (m==='bookmark'?F.url:F.title).focus();
};
const normUrl=u=>{u=u.trim();return /^[a-z][a-z0-9+.-]*:/i.test(u)?u:'https://'+u};

form.addEventListener('submit',async e=>{
  e.preventDefault();
  const parentId=F.parent.value;
  let title=F.title.value.trim();
  try{
    if(mode==='folder'){
      if(!title){err.textContent='Bitte einen Namen eingeben.';return}
      const f=await chrome.bookmarks.create({parentId,title});
      closed.delete(f.id);saveClosed();
    }else{
      const url=normUrl(F.url.value);
      try{new URL(url)}catch{err.textContent='Bitte eine gültige URL eingeben.';return}
      await chrome.bookmarks.create({parentId,title:title||host(url),url});
      closed.delete(parentId);saveClosed();
    }
    dlg.close();
  }catch(x){err.textContent='Konnte nicht angelegt werden: '+x.message}
});

list.addEventListener('click',e=>{
  const add=e.target.closest('[data-add]');
  if(add)return openDialog(add.dataset.add,add.dataset.parent);
  const b=e.target.closest('h2 button');if(!b)return;
  const s=b.closest('section'),id=s.dataset.id;
  closed.has(id)?closed.delete(id):closed.add(id);saveClosed();
  s.classList.toggle('closed',closed.has(id));
  b.setAttribute('aria-expanded',!closed.has(id));
});
form.addEventListener('input',()=>err.textContent='');
$('cancel').addEventListener('click',()=>dlg.close());
$('newFolder').addEventListener('click',()=>openDialog('folder'));
$('manage').addEventListener('click',()=>chrome.tabs.update({url:'chrome://bookmarks'}));

// Einstellungen: Akzentfarbe (Vorgaben + eigene Farbe) und Erscheinungsbild
const COLORS=[['Babyblau','#89CFF0'],['Mint','#7FD8BE'],['Gelb','#F2D45C'],['Orange','#F4A261'],
  ['Koralle','#F28482'],['Lila','#B8A1F0'],['Grün','#A7C957'],['Grau','#A3A49C']];
const set=$('set'),setForm=$('setForm');
$('swatches').innerHTML=COLORS.map(([n,c])=>
  `<label class="sw" title="${n}"><input type="radio" name="accent" value="${c}" aria-label="${n}"><i style="background:${c}"></i></label>`).join('')+
  `<label class="sw custom" title="Eigene Farbe"><input type="radio" name="accent" value="custom" aria-label="Eigene Farbe"><i></i>
   <input type="color" id="customColor" aria-label="Eigene Farbe wählen"></label>`;
const customColor=$('customColor');
const syncSettingsUI=()=>{
  const s=loadSettings(),hit=COLORS.some(([,c])=>c.toLowerCase()===s.accent.toLowerCase());
  for(const r of setForm.elements.accent)r.checked=hit?r.value.toLowerCase()===s.accent.toLowerCase():r.value==='custom';
  customColor.value=s.accent.length===7?s.accent:'#89cff0';
  setForm.querySelector('.sw.custom i').style.background=hit?'':s.accent;
  setForm.elements.theme.value=s.theme;
};
window.onSettingsChanged=syncSettingsUI;
setForm.addEventListener('change',e=>{
  if(e.target.name==='theme')saveSettings({theme:e.target.value});
  else if(e.target.name==='accent'){
    if(e.target.value==='custom')customColor.click();else saveSettings({accent:e.target.value});
  }
  syncSettingsUI();
});
customColor.addEventListener('input',()=>{applySettings({...loadSettings(),accent:customColor.value})});
customColor.addEventListener('change',()=>{saveSettings({accent:customColor.value});syncSettingsUI()});
$('reset').addEventListener('click',()=>{saveSettings(SETTINGS_DEFAULT);syncSettingsUI()});
$('openSettings').addEventListener('click',()=>{syncSettingsUI();set.showModal();
  [...setForm.elements.accent].find(r=>r.checked)?.focus()});

// Live aktualisieren, wenn Lesezeichen geändert werden
let t;const later=()=>{clearTimeout(t);t=setTimeout(render,150)};
for(const ev of ['onCreated','onRemoved','onChanged','onMoved','onChildrenReordered','onImportEnded'])
  chrome.bookmarks[ev]?.addListener(later);

$('ver').textContent='v'+chrome.runtime.getManifest().version;
render();
}
