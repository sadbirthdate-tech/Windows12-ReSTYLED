/* Snap assistant, taskbar and Start menus, tray flyouts, box selection, previews, shortcuts */
(()=>{const $=id=>document.getElementById(id),D=OS.state.data,save=()=>OS.state.save(),{apps,open,close,show,ask,el,img,wins,start,powerItems}=OS.ui,
shell=$('shell'),stage=$('stage'),bar=$('bar'),icons=$('icons'),menu=$('menu');
const btn=(text,fn,cls)=>{const b=el('button',cls);b.type='button';b.textContent=text;b.onclick=fn;return b};
const idOf=w=>Object.keys(wins).find(k=>wins[k]===w);
const shut=id=>wins[id]&&(wins[id].dirty?ask(['Close without saving'],()=>close(id)):close(id));
const settings=p=>{D.page=p;if(wins.settings)close('settings');open('settings')};
const shown=()=>Object.values(wins).filter(w=>!w.classList.contains('off'));

/* ---- Snap assistant on the maximize button ---- */
const LAYOUTS=[[[0,0,.5,1],[.5,0,.5,1]],[[0,0,.66,1],[.66,0,.34,1]],[[0,0,.34,1],[.34,0,.33,1],[.67,0,.33,1]],[[0,0,.5,1],[.5,0,.5,.5],[.5,.5,.5,.5]],[[0,0,.5,.5],[.5,0,.5,.5],[0,.5,.5,.5],[.5,.5,.5,.5]],[[0,0,1,.5],[0,.5,1,.5]]];
function snap(w,[x,y,sw,sh]){const W=stage.clientWidth,H=stage.clientHeight,r=[x*W,y*H,sw*W,sh*H];
 w.dataset.free??=w.offsetWidth+','+w.offsetHeight;w.classList.remove('max','min');Object.assign(w.style,{left:r[0]+'px',top:r[1]+'px',width:r[2]+'px',height:r[3]+'px',minWidth:'0',minHeight:'0'});
 if((sw===.5&&sh===1)||(sw===1&&sh===.5))OS.fill?.(w,r)}
let fly,flyTimer,hideTimer;
const dropSnap=()=>{clearTimeout(flyTimer);clearTimeout(hideTimer);fly?.remove();fly=null};
const later=()=>{clearTimeout(flyTimer);hideTimer=setTimeout(dropSnap,300)};
function snapFly(b){dropSnap();const w=b.closest('.win');fly=el('div','fly');fly.id='snapfly';fly.setAttribute('role','menu');
 for(const set of LAYOUTS){const box=el('div');set.forEach((r,i)=>{const c=btn('',()=>{dropSnap();snap(w,r)});c.setAttribute('aria-label',`Snap layout zone ${i+1} of ${set.length}`);
   Object.assign(c.style,{left:r[0]*100+'%',top:r[1]*100+'%',width:`calc(${r[2]*100}% - 2px)`,height:`calc(${r[3]*100}% - 2px)`});box.append(c)});fly.append(box)}
 fly.onpointerenter=()=>clearTimeout(hideTimer);fly.onpointerleave=later;shell.append(fly);
 const r=b.getBoundingClientRect();fly.style.left=Math.max(8,Math.min(innerWidth-fly.offsetWidth-8,r.x+r.width/2-fly.offsetWidth/2))+'px';fly.style.top=r.bottom+4+'px'}
const maxBtn=t=>t.closest?.('.win .title>button[aria-label="Maximize"]');
stage.addEventListener('pointerover',e=>{const b=maxBtn(e.target);if(!b||e.pointerType==='touch')return;clearTimeout(hideTimer);clearTimeout(flyTimer);flyTimer=setTimeout(()=>snapFly(b),400)});
stage.addEventListener('pointerout',e=>{const b=maxBtn(e.target);if(b&&!b.contains(e.relatedTarget))later()});
stage.addEventListener('click',e=>{if(maxBtn(e.target))dropSnap()});

/* ---- Taskbar right-click ---- */
const tile=cascade=>{const list=shown();list.forEach(w=>w.classList.remove('min','max'));const W=stage.clientWidth,H=stage.clientHeight,n=list.length,cols=Math.ceil(Math.sqrt(n)),rows=Math.ceil(n/cols);
 list.forEach((w,i)=>{if(cascade)Object.assign(w.style,{left:60+i*36+'px',top:30+i*36+'px',width:Math.min(760,W-120)+'px',height:Math.min(460,H-80)+'px'});
  else snap(w,[(i%cols)/cols,Math.floor(i/cols)/rows,1/cols,1/rows])});$('fill')?.remove();stage.querySelectorAll('.offered').forEach(w=>w.classList.remove('offered'))};
const showDesktop=()=>$('peek').click();
bar.addEventListener('contextmenu',e=>{if(e.defaultPrevented||e.target.closest('input'))return;e.preventDefault();hideAll();
 if(e.target.closest('#clock'))return show(e.clientX,e.clientY,[['Adjust date and time',()=>settings('Time')],['Notification settings',()=>settings('System')],['Personalize',()=>settings('Personalization')],['Task Manager',()=>open('taskmgr')]]);
 if(e.target.closest('#traybtns'))return show(e.clientX,e.clientY,[['Network settings',()=>settings('Network')],['Sound settings',()=>settings('System')]]);
 const some=shown().length;
 show(e.clientX,e.clientY,[['Task Manager',()=>open('taskmgr')],...(some?[['Cascade windows',()=>tile(true)],['Tile windows',()=>tile(false)],['Show desktop',showDesktop]]:[]),
  [D.prefs.left?'Center taskbar icons':'Align taskbar icons left',()=>{D.prefs.left=!D.prefs.left;document.body.classList.toggle('bar-left',D.prefs.left);save()}],['File Explorer',()=>open('explorer')],['Settings',()=>open('settings')],['Taskbar settings',()=>settings('Personalization')]])});

/* ---- Run ---- */
const RUN={notepad:'notepad',calc:'calculator',calculator:'calculator',explorer:'explorer',cmd:'terminal',terminal:'terminal',wt:'terminal',taskmgr:'taskmgr',settings:'settings',edge:'browser',browser:'browser',photos:'photos'};
function run(){hideAll();const f=el('form','fly');f.id='run';const i=el('input'),note=el('small');i.placeholder='notepad, calc, cmd, taskmgr…';i.setAttribute('aria-label','Run a command');
 const h=el('b');h.textContent='Run';const ok=btn('Open',null);ok.type='submit';f.append(h,i,note,ok);shell.append(f);i.focus();
 f.onsubmit=e=>{e.preventDefault();const id=RUN[i.value.trim().toLowerCase().replace(/\.exe$/,'')];if(!id)return note.textContent='Windows cannot find that program.';f.remove();open(id)};
 f.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape')f.remove()}}

/* ---- Start button right-click (Win+X menu) ---- */
const quick=(x,y)=>show(x,y,[['Installed apps',()=>settings('Apps')],['System',()=>settings('System')],['Network connections',()=>settings('Network')],['Device Manager',()=>open('devmgr')],['Computer Management',()=>open('compmgmt')],['Terminal',()=>open('terminal')],['Task Manager',()=>open('taskmgr')],['Settings',()=>open('settings')],['File Explorer',()=>open('explorer')],['Search',()=>$('find').firstElementChild.click()],['Run',run],
 ['Shut down or sign out ›',()=>show(x,y,[...powerItems(),['‹ Back',()=>quick(x,y)]])],['Desktop',showDesktop]]);
start.addEventListener('contextmenu',e=>{e.preventDefault();e.stopPropagation();hideAll();quick(e.clientX,e.clientY)});

/* ---- Network, sound and battery flyouts ---- */
let sys=null,kind=null;
const dropSys=()=>{sys?.remove();sys=kind=null};
const tray=el('div');tray.id='traybtns';bar.append(tray);
const toggle=(label,key,after)=>{const b=btn(`${label}: ${D.q[key]?'On':'Off'}`,()=>{D.q[key]=!D.q[key];after?.();save();draw()});b.setAttribute('aria-pressed',!!D.q[key]);return b};
const slider=(label,key,min,fn)=>{const wrap=el('label'),text=el('div','line'),i=el('input'),v=el('span');text.append(label,v);i.type='range';i.min=min;i.max=100;i.value=D[key]??(key==='vol'?50:100);v.textContent=i.value+'%';i.setAttribute('aria-label',label);
 i.oninput=()=>{D[key]=+i.value;v.textContent=i.value+'%';fn?.();save()};wrap.append(text,i);return wrap};
const muted=()=>{tray.querySelector('[data-k=sound]')?.classList.toggle('muted',!D.vol)};
const setVol=v=>{D.vol=Math.max(0,Math.min(100,v));save();muted()};
function draw(){if(!sys)return;const h=el('h3'),parts=[h];
 if(kind==='net'){h.textContent='Network';
  if(D.laptop){parts.push(toggle('Wi-Fi','Wi-Fi',()=>{if(D.q['Wi-Fi'])D.q['Airplane mode']=false}));
   if(D.q['Wi-Fi'])for(const n of ['Home network','Office 5G','Coffee shop']){const b=btn(n+(D.net===n?' · Connected':''),()=>{D.net=D.net===n?'':n;save();draw()});b.setAttribute('aria-pressed',D.net===n);parts.push(b)}
   parts.push(toggle('Bluetooth','Bluetooth',()=>{if(D.q.Bluetooth)D.q['Airplane mode']=false}),toggle('Airplane mode','Airplane mode',()=>{if(D.q['Airplane mode'])D.q['Wi-Fi']=D.q.Bluetooth=false}))}
  else{D.q.Ethernet??=true;const s=el('small');s.textContent=D.q.Ethernet?'Connected, 1 Gbps':'Not connected';parts.push(toggle('Ethernet','Ethernet'),s)}
  parts.push(btn('Network settings',()=>{dropSys();settings('Network')}))}
 else if(kind==='sound'){h.textContent='Sound';parts.push(slider('Volume','vol',0,muted),btn(D.vol?'Mute':'Unmute',()=>{if(D.vol){D.lastVol=D.vol;setVol(0)}else setVol(D.lastVol||50);draw()}));
  for(const n of ['Speakers','Headphones']){const b=btn(n,()=>{D.out=n;save();draw()});b.setAttribute('aria-pressed',(D.out||'Speakers')===n);parts.push(b)}
  parts.push(btn('Sound settings',()=>{dropSys();settings('System')}))}
 else{h.textContent=$('tray').title||'Battery';const st=el('small');st.className='batt-state';st.textContent='Simulated battery';navigator.getBattery?.().then(b=>st.textContent=b.charging?'Charging':'On battery').catch(()=>{});parts.push(st,toggle('Battery saver','Battery saver',()=>{D.bright=D.q['Battery saver']?40:100;$('dim').style.opacity=(100-D.bright)/100*.6}),slider('Brightness','bright',10,()=>$('dim').style.opacity=(100-D.bright)/100*.6),toggle('Night light','Night light',()=>$('night').style.opacity=D.q['Night light']?.18:0))}
 sys.replaceChildren(...parts)}
function openSys(k){const same=kind===k;hideAll();if(same)return;OS.panel.set(null);kind=k;sys=el('div','fly sys');sys.setAttribute('role','dialog');sys.setAttribute('aria-label',k);shell.append(sys);draw()}
function paintTray(){const laptop=!!D.laptop;if(tray.dataset.l===String(laptop))return;tray.dataset.l=laptop;tray.style.width=laptop?'74px':'46px';
 tray.replaceChildren(...[['net','Network'],['sound','Sound'],...(laptop?[['power','Battery']]:[])].map(([k,n])=>{const b=btn('',()=>openSys(k));b.dataset.k=k;b.title=n;b.setAttribute('aria-label',n);return b}));muted()}
paintTray();new MutationObserver(paintTray).observe($('tray'),{attributes:true});
tray.addEventListener('wheel',e=>{if(e.target.dataset.k!=='sound')return;e.preventDefault();setVol((D.vol??50)+(e.deltaY<0?5:-5));e.target.title=`Volume ${D.vol}%`;if(kind==='sound')draw()},{passive:false});

/* ---- Taskbar window previews and peek ---- */
let prev,pt,ph;
const dropPrev=()=>{clearTimeout(pt);clearTimeout(ph);prev?.remove();prev=null};
const leavePrev=()=>{clearTimeout(pt);ph=setTimeout(dropPrev,250)};
function preview(b){dropPrev();const id=b.dataset.app,w=wins[id];if(!w||!menu.hidden||sys)return;const k=Math.min(220/w.offsetWidth,140/w.offsetHeight),c=w.cloneNode(true);
 c.classList.remove('min','max','top','off');c.removeAttribute('data-id');c.inert=true;c.querySelectorAll('.g,[id]').forEach(n=>n.matches('.g')?n.remove():n.removeAttribute('id'));
 c.querySelectorAll('textarea').forEach((t,i)=>t.value=w.querySelectorAll('textarea')[i].value);
 Object.assign(c.style,{left:0,top:0,width:w.offsetWidth+'px',height:w.offsetHeight+'px',maxWidth:'none',maxHeight:'none',transform:`scale(${k})`,transformOrigin:'0 0',transition:'none',opacity:1,zIndex:0});
 prev=el('div','fly tbprev');const h=el('header'),n=el('b'),x=btn('✕',()=>{dropPrev();shut(id)}),v=el('div','view2');n.textContent=apps[id].name;x.setAttribute('aria-label','Close '+apps[id].name);h.append(n,x);
 v.style.width=w.offsetWidth*k+'px';v.style.height=w.offsetHeight*k+'px';v.append(c);v.onclick=()=>{dropPrev();open(id)};prev.append(h,v);prev.onpointerenter=()=>clearTimeout(ph);prev.onpointerleave=leavePrev;shell.append(prev);
 const r=b.getBoundingClientRect();prev.style.left=Math.max(8,Math.min(innerWidth-prev.offsetWidth-8,r.x+r.width/2-prev.offsetWidth/2))+'px'}
$('apps').addEventListener('pointerover',e=>{const b=e.target.closest('[data-app]');if(!b||e.pointerType==='touch'||!wins[b.dataset.app])return;clearTimeout(ph);clearTimeout(pt);pt=setTimeout(()=>preview(b),450)});
$('apps').addEventListener('pointerout',e=>{const b=e.target.closest('[data-app]');if(b&&!b.contains(e.relatedTarget))leavePrev()});
$('apps').addEventListener('click',dropPrev);
let peekT;const peek=$('peek');peek.onpointerenter=()=>peekT=setTimeout(()=>stage.classList.add('peeking'),350);
peek.onpointerleave=peek.onpointerdown=()=>{clearTimeout(peekT);stage.classList.remove('peeking')};

function hideAll(){dropSnap();dropPrev();dropSys();$('run')?.remove();menu.hidden=true}
addEventListener('pointerdown',e=>{const t=e.target;if(sys&&!sys.contains(t)&&!tray.contains(t)&&!menu.contains(t)&&t.isConnected)dropSys();if(!t.closest?.('#run,#menu'))$('run')?.remove();if(prev&&!prev.contains(t))dropPrev()},true);
new MutationObserver(()=>{if(document.body.dataset.s!=='desktop')hideAll()}).observe(document.body,{attributeFilter:['data-s']});

/* ---- Shake a title bar to minimize the others ---- */
stage.addEventListener('pointerdown',e=>{const t=e.target.closest('.win .title');if(!t||e.button||e.target.closest('button,input'))return;const w=t.parentElement;let last=e.clientX,dir=0,turns=[];
 const move=m=>{const d=m.clientX-last;if(Math.abs(d)<12)return;const s=Math.sign(d);last=m.clientX;if(dir&&s!==dir){const now=performance.now();turns=[...turns.filter(x=>now-x<900),now];
   if(turns.length>=4){turns=[];const others=shown().filter(o=>o!==w),restore=others.every(o=>o.classList.contains('min'));others.forEach(o=>o.classList.toggle('min',!restore))}}dir=s};
 const up=()=>{removeEventListener('pointermove',move,true);removeEventListener('pointerup',up,true)};addEventListener('pointermove',move,true);addEventListener('pointerup',up,true)},true);

/* ---- Keyboard ---- */
addEventListener('keydown',e=>{if(document.body.dataset.s!=='desktop')return;
 if(e.key==='Escape'){dropSnap();dropPrev();dropSys();return}
 if(e.altKey&&e.shiftKey&&e.key.startsWith('Arrow')){const w=shown().find(w=>w.classList.contains('top')&&!w.classList.contains('min'));if(!w)return;e.preventDefault();
  if(e.key==='ArrowUp')w.classList.add('max');else if(e.key==='ArrowDown'){w.classList.contains('max')?w.classList.remove('max'):w.classList.add('min')}else snap(w,[e.key==='ArrowLeft'?0:.5,0,.5,1])}
 else if(e.altKey&&e.code==='KeyR'){e.preventDefault();run()}
 else if(e.altKey&&e.code==='KeyX'){e.preventDefault();quick(12,innerHeight)}});

/* ---- Box selection: desktop and File Explorer ---- */
const picked=()=>[...icons.querySelectorAll('.sel')];
function box(e,host,items,done,end){const base=host.getBoundingClientRect(),sx=e.clientX,sy=e.clientY,keep=new Set(e.ctrlKey?items().filter(n=>n.classList.contains('sel')):[]);let m=null;
 const move=ev=>{if(!m){if(Math.hypot(ev.clientX-sx,ev.clientY-sy)<5)return;m=el('div');m.id='marquee';shell.append(m)}
  const x=Math.max(base.left,Math.min(ev.clientX,base.right)),y=Math.max(base.top,Math.min(ev.clientY,base.bottom)),l=Math.min(sx,x),t=Math.min(sy,y),r=Math.max(sx,x),b=Math.max(sy,y);
  Object.assign(m.style,{left:l+'px',top:t+'px',width:r-l+'px',height:b-t+'px'});
  for(const n of items()){const q=n.getBoundingClientRect();n.classList.toggle('sel',keep.has(n)||(q.left<r&&q.right>l&&q.top<b&&q.bottom>t))}};
 const up=ev=>{removeEventListener('pointermove',move);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);if(m){m.remove();done?.()}end?.(ev)};
 addEventListener('pointermove',move);addEventListener('pointerup',up);addEventListener('pointercancel',up)}
/* left or right drag; after a right press the menu opens on release */
const blank=t=>t===stage||t===icons||t.classList?.contains('files');
addEventListener('contextmenu',e=>{if(e.isTrusted&&e.button===2&&blank(e.target)){e.preventDefault();e.stopImmediatePropagation()}},true);
const menuAt=(t,ev)=>t.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true,button:2,clientX:ev.clientX,clientY:ev.clientY}));
stage.addEventListener('pointerdown',e=>{const t=e.target,right=e.button===2;if(e.button&&!right||!blank(t))return;e.preventDefault();
 const desk=t===stage||t===icons,host=desk?stage:t,items=desk?()=>[...icons.children]:()=>[...t.children].filter(n=>n.matches('button'));
 if(desk){if(!e.ctrlKey)picked().forEach(n=>n.classList.remove('sel'));document.activeElement?.blur?.()}
 let dragged=false;
 box(e,host,items,()=>{dragged=true;if(desk)return;
   const chosen=items().filter(n=>n.classList.contains('sel'));
   const eat=ev=>{ev.stopPropagation()};addEventListener('click',eat,{capture:true,once:true});
   setTimeout(()=>{removeEventListener('click',eat,true);chosen.forEach((n,i)=>n.dispatchEvent(new MouseEvent('click',{bubbles:true,ctrlKey:i>0})));if(!chosen.length)t.click()})},
  ev=>{if(!right||ev.type!=='pointerup')return;setTimeout(()=>setTimeout(()=>menuAt((dragged&&items().find(n=>n.classList.contains('sel')))||t,ev)))})});
/* click, Ctrl+click and group drag for desktop icons */
icons.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b||e.button)return;
 if(e.ctrlKey){b.classList.toggle('sel');return}
 if(!b.classList.contains('sel')){picked().forEach(n=>n.classList.remove('sel'));b.classList.add('sel');return}
 const x=b.offsetLeft,y=b.offsetTop,others=picked().filter(n=>n!==b).map(n=>[n,n.offsetLeft,n.offsetTop]);
 addEventListener('pointerup',()=>setTimeout(()=>{const dx=b.offsetLeft-x,dy=b.offsetTop-y;if((!dx&&!dy)||D.view.auto||!others.length)return;
  for(const [n,l,t] of others)D.iconPos[n.textContent]=[Math.max(8,l+dx),Math.max(8,t+dy)];save();icons.append(icons.lastElementChild)}),{once:true})});
const removeFiles=list=>{const names=list.filter(n=>n.classList.contains('f')).map(n=>n.textContent);if(names.length)OS.fsapi.remove(['Desktop'],names)};
addEventListener('contextmenu',e=>{const b=e.target.closest?.('#icons button');if(!b)return;const list=picked();
 if(!b.classList.contains('sel')){list.forEach(n=>n.classList.remove('sel'));b.classList.add('sel');return}
 if(list.length<2)return;e.preventDefault();e.stopPropagation();const files=list.filter(n=>n.classList.contains('f'));
 show(e.clientX,e.clientY,[[`Open ${list.length} items`,()=>list.forEach(n=>n.dispatchEvent(new MouseEvent('dblclick',{bubbles:true})))],...(files.length?[[`Delete ${files.length} items`,()=>removeFiles(files)]]:[])])},true);
icons.addEventListener('keydown',e=>{const list=picked();if(e.key==='Delete'&&list.length>1){e.preventDefault();e.stopImmediatePropagation();removeFiles(list)}},true);
})();
