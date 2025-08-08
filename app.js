// localStorage state
const LS_KEY='tabloid_ops_v1';
const state={
  settings:{place_print:'Печатники',place_prod:'Производство',place_office:'Офис'},
  today:[], // {id,time,place,note,done}
  log:[],   // {id,ts,text}
  stock:[], // {id,sku,title,size,qty}
  contacts:[
    {id:1,name:'Печатники',phone:'',address:'',note:''},
    {id:2,name:'Производство',phone:'',address:'',note:''},
    {id:3,name:'Офис TABLOID',phone:'',address:'',note:''},
  ]
};

function load(){
  const raw=localStorage.getItem(LS_KEY);
  if(raw){try{Object.assign(state,JSON.parse(raw));}catch(e){console.log(e);}}
}
function save(){localStorage.setItem(LS_KEY,JSON.stringify(state)); renderAll();}

// helpers
const $=sel=>document.querySelector(sel);
function nowTS(){return new Date().toLocaleString();}

// TABS
document.addEventListener('click',(e)=>{
  if(e.target.classList.contains('tab-btn')){
    document.querySelectorAll('.tab-btn').forEach(b=>b.classList.remove('active'));
    e.target.classList.add('active');
    document.querySelectorAll('.tab').forEach(t=>t.classList.remove('active'));
    document.getElementById(e.target.dataset.tab).classList.add('active');
  }
});

// TODAY
function renderToday(){
  const list=$('#todayList'); list.innerHTML='';
  state.today.sort((a,b)=>(a.time||'').localeCompare(b.time||''));
  state.today.forEach(t=>{
    const el=document.createElement('div'); el.className='task';
    const left=document.createElement('div');
    const meta=document.createElement('div'); meta.className='meta';
    const time=document.createElement('span'); time.className='badge'; time.textContent=t.time||'--:--';
    const place=document.createElement('span'); place.className='badge'; place.textContent=t.place||'-';
    const note=document.createElement('span'); note.textContent=t.note||'';
    if(t.done){note.classList.add('done');}
    meta.append(time,place);
    left.append(meta,note);
    const right=document.createElement('div');
    const doneBtn=document.createElement('button'); doneBtn.textContent=t.done?'Отменить':'Готово';
    doneBtn.onclick=()=>{t.done=!t.done; save();};
    const delBtn=document.createElement('button'); delBtn.textContent='Удалить';
    delBtn.onclick=()=>{state.today=state.today.filter(x=>x.id!==t.id); save();};
    right.append(doneBtn,delBtn);
    el.append(left,right);
    list.append(el);
  });
}

function addTask(){
  const time=$('#taskTime').value;
  const place=$('#taskPlace').value.trim();
  const note=$('#taskNote').value.trim();
  if(!time && !place && !note) return;
  state.today.push({id:Date.now(),time,place,note,done:false});
  $('#taskNote').value=''; save();
}

function qa(key){
  const s=state.settings;
  const map={
    pickup_print:{time:new Date().toTimeString().slice(0,5),place:s.place_print,note:'Забрал у печатников'},
    to_prod:{time:new Date().toTimeString().slice(0,5),place:s.place_prod,note:'Отвёз на производство'},
    pickup_prod:{time:new Date().toTimeString().slice(0,5),place:s.place_prod,note:'Забрал с производства'},
    to_office:{time:new Date().toTimeString().slice(0,5),place:s.place_office,note:'Отвёз в офис'}
  };
  const t=map[key]; if(!t) return;
  state.today.push({id:Date.now(),...t,done:false});
  state.log.unshift({id:Date.now()+1,ts:nowTS(),text:`${t.note} (${t.place})`});
  save();
}

// LOG
function renderLog(){
  const list=$('#logList'); list.innerHTML='';
  state.log.forEach(l=>{
    const el=document.createElement('div'); el.className='log-item';
    const txt=document.createElement('div'); txt.textContent=l.text;
    const ts=document.createElement('div'); ts.className='muted'; ts.textContent=l.ts;
    el.append(txt,ts);
    list.append(el);
  });
}
function addLog(){
  const v=$('#logInput').value.trim(); if(!v) return;
  state.log.unshift({id:Date.now(),ts:nowTS(),text:v});
  $('#logInput').value=''; save();
}

// STOCK
function renderStock(){
  const q=$('#stockSearch').value.trim().toLowerCase();
  const list=$('#stockList'); list.innerHTML='';
  state.stock
    .filter(i=>!q || (i.title+i.sku+i.size).toLowerCase().includes(q))
    .forEach(i=>{
      const el=document.createElement('div'); el.className='stock-item';
      const left=document.createElement('div'); left.innerHTML=`<div><b>${i.title}</b> · ${i.size} <span class="muted">(${i.sku})</span></div>`;
      const right=document.createElement('div'); right.className='qty';
      const minus=document.createElement('button'); minus.textContent='–'; minus.onclick=()=>{i.qty--; save();};
      const ql=document.createElement('span'); ql.textContent=i.qty;
      const plus=document.createElement('button'); plus.textContent='+'; plus.onclick=()=>{i.qty++; save();};
      const del=document.createElement('button'); del.textContent='Удалить'; del.onclick=()=>{state.stock=state.stock.filter(x=>x.id!==i.id); save();};
      right.append(minus,ql,plus,del);
      el.append(left,right); list.append(el);
    });
}
function addItem(){
  const sku=$('#sku').value.trim();
  const title=$('#title').value.trim();
  const size=$('#size').value.trim();
  const qty=parseInt($('#qty').value||'0',10);
  if(!title) return;
  state.stock.push({id:Date.now(),sku,title,size,qty:isNaN(qty)?0:qty});
  $('#sku').value=''; $('#title').value=''; $('#size').value=''; $('#qty').value='0';
  save();
}

// CONTACTS
function renderContacts(){
  const list=$('#contactsList'); list.innerHTML='';
  state.contacts.forEach(c=>{
    const el=document.createElement('div'); el.className='contact';
    const left=document.createElement('div'); left.innerHTML=`<div><b>${c.name}</b> <span class="muted">${c.note||''}</span></div><div class="muted">${c.phone||''}</div>`;
    const right=document.createElement('div');
    const call=document.createElement('button'); call.textContent='Позвонить'; call.onclick=()=>{ if(c.phone) location.href='tel:'+c.phone; };
    const map=document.createElement('button'); map.textContent='Маршрут'; map.onclick=()=>{ if(c.address) window.open('http://maps.apple.com/?q='+encodeURIComponent(c.address),'_blank'); };
    const del=document.createElement('button'); del.textContent='Удалить'; del.onclick=()=>{state.contacts=state.contacts.filter(x=>x.id!==c.id); save();};
    right.append(call,map,del); el.append(left,right); list.append(el);
  });
}
function addContact(){
  const name=$('#cName').value.trim(); if(!name) return;
  const phone=$('#cPhone').value.trim();
  const address=$('#cAddress').value.trim();
  const note=$('#cNote').value.trim();
  state.contacts.push({id:Date.now(),name,phone,address,note});
  $('#cName').value=''; $('#cPhone').value=''; $('#cAddress').value=''; $('#cNote').value=''; save();
}

// SETTINGS
function renderSettings(){
  $('#place_print').value=state.settings.place_print||'';
  $('#place_prod').value=state.settings.place_prod||'';
  $('#place_office').value=state.settings.place_office||'';
}
function saveSettings(){
  state.settings.place_print=$('#place_print').value||'Печатники';
  state.settings.place_prod=$('#place_prod').value||'Производство';
  state.settings.place_office=$('#place_office').value||'Офис';
  save();
}
// EXPORT/IMPORT
function exportData(){
  const dataStr='data:text/json;charset=utf-8,'+encodeURIComponent(JSON.stringify(state,null,2));
  const a=document.createElement('a'); a.href=dataStr; a.download='tabloid_ops_backup.json'; a.click();
}
function importData(file){
  const reader=new FileReader();
  reader.onload=()=>{
    try{ const data=JSON.parse(reader.result); localStorage.setItem(LS_KEY,JSON.stringify(data)); load(); renderAll(); alert('Импортировано'); }
    catch(e){ alert('Ошибка импорта'); }
  };
  reader.readAsText(file);
}

// RENDER
function renderAll(){
  renderToday(); renderLog(); renderStock(); renderContacts(); renderSettings();
}

function init(){
  document.querySelectorAll('.quick-actions button').forEach(b=>{
    b.addEventListener('click',()=>qa(b.dataset.qa));
  });
  $('#addTask').onclick=addTask;
  $('#addLog').onclick=addLog;
  $('#addItem').onclick=addItem;
  $('#stockSearch').oninput=renderStock;
  $('#addContact').onclick=addContact;
  $('#saveSettings').onclick=saveSettings;
  $('#wipe').onclick=()=>{ if(confirm('Удалить все локальные данные?')) { localStorage.removeItem(LS_KEY); location.reload(); } };
  $('#exportBtn').onclick=exportData;
  $('#importBtn').onclick=()=>$('#importFile').click();
  $('#importFile').addEventListener('change',(e)=>{ if(e.target.files[0]) importData(e.target.files[0]); });

  // PWA install prompt
  let deferredPrompt;
  window.addEventListener('beforeinstallprompt',(e)=>{
    e.preventDefault(); deferredPrompt=e; const btn=document.getElementById('installBtn');
    btn.hidden=false; btn.onclick=async()=>{ btn.hidden=true; deferredPrompt.prompt(); deferredPrompt=null; };
  });
}

async function registerSW(){
  if('serviceWorker' in navigator){
    try{ await navigator.serviceWorker.register('sw.js'); }catch(e){ console.log('SW fail',e); }
  }
}

load();
window.addEventListener('DOMContentLoaded',()=>{ init(); renderAll(); registerSW(); });
