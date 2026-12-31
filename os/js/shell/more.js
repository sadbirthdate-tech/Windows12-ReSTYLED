/* Session restore, Win+key shortcuts, taskbar progress/badges/flash, notification chime, Notepad jump list */
(()=>{const $=id=>document.getElementById(id),D=OS.state.data,save=()=>OS.state.save(),{apps,open,show,close,wins,ask}=OS.ui,stage=$('stage'),bar=$('apps'),P=D.prefs=D.prefs||{};
const btn=id=>bar.querySelector(`[data-app="${id}"]`);

/* 1. Session restore: reopen windows, positions and states after a reload (Settings pref: P.restore !== false) */
let ready=false,t;
const snap=()=>{if(!ready)return;D.winLayout=Object.entries(wins).filter(([id,w])=>!w.classList.contains('closing')&&!id.includes('#')).sort((a,b)=>(+a[1].style.zIndex||0)-(+b[1].style.zIndex||0))
 .map(([id,w])=>({id,l:w.style.left,t:w.style.top,w:w.style.width,h:w.style.height,max:w.classList.contains('max'),min:w.classList.contains('min')}));save()};
const later=()=>{clearTimeout(t);t=setTimeout(snap,400)};
new MutationObserver(later).observe(stage,{childList:true,subtree:true,attributes:true,attributeFilter:['style','class']});
const restore=()=>{if(P.restore!==false)for(const s of D.winLayout||[]){if(!apps[s.id]||wins[s.id])continue;open(s.id);const w=wins[s.id];if(!w)continue;
  Object.assign(w.style,{left:s.l,top:s.t,width:s.w,height:s.h});w.classList.toggle('max',!!s.max);w.classList.toggle('min',!!s.min)}
 ready=true};
let tries=0;const wait=setInterval(()=>{if(document.body.dataset.s==='desktop'){clearInterval(wait);setTimeout(restore,600)}else if(++tries>240){clearInterval(wait);ready=true}},500);

/* 2. Win+Arrow snaps like Alt+Shift+Arrow; Win+D shows the desktop (browsers often keep the Win key for themselves) */
addEventListener('keydown',e=>{if(!e.metaKey||e.altKey||e.ctrlKey)return;
 if(e.key.startsWith('Arrow')){e.preventDefault();e.stopImmediatePropagation();document.dispatchEvent(new KeyboardEvent('keydown',{key:e.key,code:e.code,altKey:true,shiftKey:true,bubbles:true}))}
 else if(e.code==='KeyD'){e.preventDefault();$('peek')?.click()}},true);

/* 3. Taskbar progress (file transfers) mirrored on the Explorer icon */
let prog;const poll=()=>{const p=document.querySelector('.xfer progress'),b=btn('explorer');
 if(p&&b){b.classList.add('prog');b.style.setProperty('--prog',p.max?p.value/p.max:0)}
 else if(b?.classList.contains('prog')){b.classList.remove('prog');b.style.removeProperty('--prog')}};
new MutationObserver(()=>{if(document.querySelector('.xfer progress')){prog??=setInterval(poll,150)}else{clearInterval(prog);prog=null;poll()}}).observe(document.body,{childList:true,subtree:true});

/* 4. Badges and flashing: unread notifications from File Explorer mark its taskbar icon until it is focused */
const owner={'File Explorer':'explorer'},unread={};
const badge=(id,n)=>{const b=btn(id);if(!b)return;let s=b.querySelector('.badge');if(!n){s?.remove();b.classList.remove('flash');return}
 if(!s){s=document.createElement('span');s.className='badge';b.append(s)}s.textContent=n>9?'9+':n};
const notify=OS.notify;OS.notify=(a,b)=>{notify(a,b);chime();const id=owner[a];if(!id)return;const w=wins[id];if(w?.classList.contains('top')&&!w.classList.contains('min'))return;
 unread[id]=(unread[id]||0)+1;badge(id,unread[id]);if(w)btn(id)?.classList.add('flash')};
const clear=id=>{if(unread[id]){unread[id]=0;badge(id,0)}};
bar.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-app]');if(b)clear(b.dataset.app)});
stage.addEventListener('pointerdown',e=>{const w=e.target.closest('.win');const id=w&&Object.keys(wins).find(k=>wins[k]===w);if(id)clear(id)});

/* 5. Notification chime (two soft notes), only on the desktop and when sounds are on */
let ac;function chime(){if(!P.sounds||!D.vol||document.body.dataset.s!=='desktop'||D.q?.['Do not disturb'])return;
 try{ac??=new AudioContext;[880,1175].forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain(),t0=ac.currentTime+i*.13;o.type='sine';o.frequency.value=f;
  g.gain.setValueAtTime(D.vol/900,t0);g.gain.exponentialRampToValueAtTime(.001,t0+.35);o.connect(g).connect(ac.destination);o.start(t0);o.stop(t0+.36)})}catch{}}

/* 6. Jump list: Notepad shows documents opened this session; everything else keeps the normal menu */
const recent=[];let cur;
Object.defineProperty(OS,'doc',{configurable:true,get:()=>cur,set:v=>{cur=v;if(v&&v.name){const i=recent.findIndex(r=>r.name===v.name);if(i>=0)recent.splice(i,1);recent.unshift(v);recent.length=Math.min(recent.length,6)}}});
bar.addEventListener('contextmenu',e=>{const b=e.target.closest('[data-app]');if(!b||b.dataset.app!=='notepad'||!recent.length)return;
 e.preventDefault();e.stopImmediatePropagation();const id='notepad',w=wins[id],pinned=D.pins.includes(id);
 show(e.clientX,e.clientY,[...recent.map(d=>['Recent: '+d.name,()=>{if(wins[id])close(id);setTimeout(()=>{OS.doc=d;open(id)},320)}]),
  [apps[id].name,()=>open(id)],[pinned?'Unpin from taskbar':'Pin to taskbar',()=>{D.pins=pinned?D.pins.filter(x=>x!==id):[...D.pins,id];save();b.hidden=!D.pins.includes(id)&&!wins[id]}],
  ...(w?[['End task',()=>OS.endTask(id)],['Close window',()=>w.dirty?ask(['Close without saving'],()=>close(id)):close(id)]]:[])])},true);
})();
/* sign-in transition: add .signin to the body for a moment when the desktop appears after the login screen */
(()=>{const b=document.body;let prev=b.dataset.s,t;new MutationObserver(()=>{const s=b.dataset.s;if(s==='desktop'&&(prev==='login'||prev==='welcome')&&!matchMedia('(prefers-reduced-motion:reduce)').matches){b.classList.add('signin');clearTimeout(t);t=setTimeout(()=>b.classList.remove('signin'),1600)}prev=s}).observe(b,{attributes:true,attributeFilter:['data-s']})})();
