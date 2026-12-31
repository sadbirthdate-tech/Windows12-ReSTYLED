window.OS={};
/* State lives in IndexedDB. It is loaded first, then the other scripts (type="app/deferred") run in order. */
(()=>{const KEY='win12concept',V=1,q=new URLSearchParams(location.search);
let data={v:V,user:'User'},db=null,queued=false,dead=false,last=Promise.resolve(),warned=false;
const tx=(mode,fn)=>new Promise((res,rej)=>{const t=db.transaction('kv',mode),r=fn(t.objectStore('kv'));t.oncomplete=()=>res(r.result);t.onerror=t.onabort=()=>rej(t.error)});
const old=()=>{try{return JSON.parse(localStorage.getItem(KEY))}catch{return null}},forget=()=>{try{localStorage.removeItem(KEY)}catch{}};
const fail=()=>{if(!warned){warned=true;OS.notify?.('Storage','Changes could not be saved. Storage may be full.')}};
function write(){queued=false;if(dead)return;const json=JSON.stringify(data);
 if(!db){try{localStorage.setItem(KEY,json)}catch{fail()}return}
 last=tx('readwrite',s=>s.put(json,KEY)).then(forget,fail)}
OS.state={data,save(){if(!queued){queued=true;queueMicrotask(write)}},
 async reset(){dead=true;forget();await last;if(db)await tx('readwrite',s=>s.delete(KEY)).catch(()=>{})}};
OS.fast=q.get('fast')==='1';
async function load(){let saved=null;
 try{db=await new Promise((res,rej)=>{const r=indexedDB.open(KEY,1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}catch{db=null}
 if(q.has('reset')){forget();if(db)await tx('readwrite',s=>s.delete(KEY)).catch(()=>{})}
 else{try{if(db){const s=await tx('readonly',s=>s.get(KEY));if(s)saved=JSON.parse(s)}}catch{}
  if(!saved){saved=old();if(saved?.v===V&&db){data=saved;write()}}}
 if(saved?.v===V)data=OS.state.data=saved;
 navigator.storage?.persist?.().catch(()=>{})}
const parsed=new Promise(r=>document.readyState==='loading'?addEventListener('DOMContentLoaded',r):r());
Promise.all([load(),parsed]).then(()=>{for(const d of document.querySelectorAll('script[type="app/deferred"]')){const s=document.createElement('script');s.src=d.getAttribute('src');s.async=false;document.body.append(s)}})})();
