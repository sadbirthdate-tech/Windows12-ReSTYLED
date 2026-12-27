(()=>{const $=id=>document.getElementById(id),D=OS.state.data,stage=$('stage'),menu=$('menu'),wins={};let z=1;
const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h)e.innerHTML=h;return e};
const img=n=>`<img src="assets/icons/${n}.svg" alt="">`;
const apps={notepad:{name:'Notepad',w:900,h:440,mount(b,w){const t=el('textarea'),s=el('button','','Save');let f=OS.doc;const old=()=>f?f.text||'':D.note||'';t.value=old();t.setAttribute('aria-label','Note text');t.placeholder='Start typing';
  w.dataset.id='notepad';const name=el('b'),state=el('small'),foot=el('div','np-status');s.className='np-save';s.title='Save (Ctrl+S)';w.label.classList.add('np-title');const menus=el('nav','np-menu');let zoom=15;
  const zoomTo=z=>{zoom=Math.max(10,Math.min(32,z));t.style.fontSize=zoom+'px'};
  const act=c=>()=>{t.focus();document.execCommand(c);mark()};
  const paste=async()=>{t.focus();try{const v=await navigator.clipboard.readText();document.execCommand('insertText',false,v);mark()}catch{OS.notify('Notepad','Press Ctrl+V to paste.')}};
  const files=(n,out=[])=>{for(const k of n.kids||[])k.kids?files(k,out):/\.(png|jpg|mp4)$/i.test(k.name)||out.push(k);return out};
  const reopen=doc=>{const go=()=>{close('notepad');OS.doc=doc;open('notepad')};w.dirty?ask(['Discard changes'],go):go()};
  const lists={File:()=>[['New',()=>{const go=()=>{t.value='';mark();t.focus()};w.dirty?ask(['Discard changes'],go):go()}],['Save',()=>f&&!w.dirty?0:s.onclick()],['Save as…',saveAs],['Open…',openAs],['Close',()=>w.dirty?ask(['Close without saving'],()=>close('notepad')):close('notepad')]],
   Edit:()=>[['Undo',act('undo')],['Cut',act('cut')],['Copy',act('copy')],['Paste',paste],['Select all',()=>{t.focus();t.select()}]],
   View:()=>[['Zoom in',()=>zoomTo(zoom+2)],['Zoom out',()=>zoomTo(zoom-2)],['Reset zoom',()=>zoomTo(15)],[t.wrap==='off'?'Turn word wrap on':'Turn word wrap off',()=>{t.wrap=t.wrap==='off'?'soft':'off'}],[foot.hidden?'Show status bar':'Hide status bar',()=>{foot.hidden=!foot.hidden}]]};
  for(const n in lists){const m=el('button','',n);m.setAttribute('aria-haspopup','menu');m.onclick=e=>{e.stopPropagation();const r=m.getBoundingClientRect();show(r.left,r.bottom+4,lists[n]())};menus.append(m)}
  w.label.replaceChildren(name,menus,s);
  const mark=()=>{w.dirty=t.value!==old();name.textContent=f?.name||'Notepad';state.textContent=w.dirty?'Unsaved changes':'Saved';s.disabled=!w.dirty;foot.firstChild.textContent=`${t.value.length} characters`};foot.append(el('small'),state);w.sync=()=>{mark();if(f&&!OS.has(f))state.textContent='File was deleted. Save to keep a copy.',s.disabled=false};t.oninput=mark;
  const saveAs=()=>OS.pickFile(w,'save',f?.name||'Untitled.txt',n=>{if(!f)D.note='';n.text=t.value;f=OS.doc=n;mark();OS.notify('Notepad',n.name+' saved.')});
  const openAs=()=>OS.pickFile(w,'open','',reopen);
  s.onclick=()=>{if(!f||!OS.has(f))return saveAs();f.text=t.value;f.m=Date.now();OS.state.save();mark();OS.notify('Notepad','Your note was saved.')};t.onkeydown=e=>{if(e.ctrlKey&&e.key==='s'){e.preventDefault();s.click()}};b.append(t,foot);mark();w.snap=()=>({v:t.value});w.load=x=>{t.value=x.v;mark()}}},
 calculator:{name:'Calculator',w:320,h:440,mount(b,w){const o=el('output','','0'),k=el('div','keys');let a=null,op=null,cur='0',fresh=true;
  const press=x=>{if(/[\d.]/.test(x)){if(fresh){cur='0';fresh=false}if(x!=='.'||!cur.includes('.'))cur=cur==='0'&&x!=='.'?x:cur+x}
   else if(x==='C'){a=op=null;cur='0';fresh=true}else{if(op&&!fresh){const n=+cur,r=op==='+'?a+n:op==='−'?a-n:op==='×'?a*n:a/n;cur=isFinite(r)?String(+r.toPrecision(12)):'Cannot divide by zero'}a=parseFloat(cur)||0;op=x==='='?null:x;fresh=true}o.textContent=cur};
  for(const x of '789÷456×123−C0.+=') {const c=el('button','',x);c.onclick=()=>press(x);c.className=x==='='?'eq':/[÷×−+C]/.test(x)?'op':'num';if(x==='=')c.style.gridColumn='span 4';k.append(c)}
  b.tabIndex=0;b.onkeydown=e=>{const x={'*':'×','/':'÷','-':'−',Enter:'=',Escape:'C'}[e.key]||e.key;if(/^[\d.+−×÷=C]$/.test(x)){e.preventDefault();press(x)}};b.append(o,k);w.snap=()=>({a,op,cur,fresh,o:o.textContent});w.load=x=>{({a,op,cur,fresh}=x);o.textContent=x.o}}}};
function focus(w){for(const o of Object.values(wins))o.classList.remove('top');w.classList.add('top');w.classList.remove('min');w.style.zIndex=++z>3?z:z=4}
const running=()=>document.querySelectorAll('[data-app]').forEach(b=>b.classList.toggle('run',!!wins[b.dataset.app]));
function open(id){if(wins[id])return focus(wins[id]);const a=apps[id],n=Object.keys(wins).length,w=el('div','win closing',`<div class="title">${img(id).replace('alt','width="20" alt')}<span>${a.name}</span><button aria-label="Minimize"><svg class="" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M3 8a.5.5 0 0 1 .5-.5h9a.5.5 0 0 1 0 1h-9A.5.5 0 0 1 3 8"/></svg></button><button aria-label="Maximize"><svg class="mx" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M4.5 3A1.5 1.5 0 0 0 3 4.5v7A1.5 1.5 0 0 0 4.5 13h7a1.5 1.5 0 0 0 1.5-1.5v-7A1.5 1.5 0 0 0 11.5 3zm0 1h7a.5.5 0 0 1 .5.5v7a.5.5 0 0 1-.5.5h-7a.5.5 0 0 1-.5-.5v-7a.5.5 0 0 1 .5-.5"/></svg><svg class="rs" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M5.085 4A1.5 1.5 0 0 1 6.5 3H10a3 3 0 0 1 3 3v3.5a1.5 1.5 0 0 1-1 1.415V6a2 2 0 0 0-2-2zM4.5 5h5A1.5 1.5 0 0 1 11 6.5v5A1.5 1.5 0 0 1 9.5 13h-5A1.5 1.5 0 0 1 3 11.5v-5A1.5 1.5 0 0 1 4.5 5m0 1a.5.5 0 0 0-.5.5v5a.5.5 0 0 0 .5.5h5a.5.5 0 0 0 .5-.5v-5a.5.5 0 0 0-.5-.5z"/></svg></button><button class="x" aria-label="Close"><svg class="" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="m2.589 2.716l.057-.07a.5.5 0 0 1 .638-.057l.07.057L8 7.293l4.646-4.647a.5.5 0 0 1 .708.708L8.707 8l4.647 4.646a.5.5 0 0 1 .057.638l-.057.07a.5.5 0 0 1-.638.057l-.07-.057L8 8.707l-4.646 4.647a.5.5 0 0 1-.708-.708L7.293 8L2.646 3.354a.5.5 0 0 1-.057-.638l.057-.07z"/></svg></button></div><div class="body"></div>`);
 Object.assign(w.style,{left:140+n*50+'px',top:40+n*30+'px',width:a.w+'px',height:a.h+'px'});wins[id]=w;w.label=w.querySelector('span');stage.append(w);const [mi,mx,x]=w.querySelectorAll('.title button'),bar=w.querySelector('.title');a.mount(w.querySelector('.body'),w);
 mi.onclick=()=>w.classList.add('min');mx.onclick=()=>w.classList.toggle('max');x.onclick=()=>w.dirty?ask(['Close without saving'],()=>close(id)):close(id);
 bar.ondblclick=e=>{if(!e.target.closest('button'))mx.click()};w.addEventListener('pointerdown',()=>focus(w));
 bar.onpointerdown=e=>{if(!e.target.closest('button'))return drag(e,w,'move');if(e.button||!e.target.closest('.pills'))return;
  const move=m=>{if(Math.hypot(m.clientX-e.clientX,m.clientY-e.clientY)<6)return;stop();drag({button:0,clientX:e.clientX,clientY:e.clientY,pointerId:e.pointerId,target:bar,preventDefault(){}},w,'move');bar.onpointermove(m)},stop=()=>{removeEventListener('pointermove',move);removeEventListener('pointerup',stop);removeEventListener('pointercancel',stop)};
  addEventListener('pointermove',move);addEventListener('pointerup',stop);addEventListener('pointercancel',stop)};
 for(const d of ['n','s','e','w','ne','nw','se','sw']){const g=el('i','g '+d);g.onpointerdown=e=>drag(e,w,d);w.append(g)}
 w.offsetWidth;w.classList.remove('closing');focus(w);running()}
function close(id){const w=wins[id];delete wins[id];w.classList.add('closing');setTimeout(()=>w.remove(),300);running()}
function drag(e,w,mode){if(e.button)return;e.preventDefault();if(mode==='move'&&w.dataset.free){const [fw,fh]=w.dataset.free.split(',').map(Number),k=(e.clientX-w.offsetLeft)/w.offsetWidth;w.style.transition='none';w.style.left=e.clientX-fw*k+'px';w.style.width=fw+'px';w.style.height=fh+'px';delete w.dataset.free}let sx=e.clientX,sy=e.clientY,snap=null,r={l:w.offsetLeft,t:w.offsetTop,w:w.offsetWidth,h:w.offsetHeight};const g=e.target;g.setPointerCapture(e.pointerId);w.style.transition='none';
 g.onpointermove=m=>{const dx=m.clientX-sx,dy=m.clientY-sy,s=w.style,W=stage.clientWidth,H=stage.clientHeight;
  if(mode==='move'){if(w.classList.contains('max')){if(Math.abs(dy)<8)return;w.classList.remove('max');r.l=m.clientX-r.w/(2*W/w.offsetWidth);r.l=m.clientX-w.offsetWidth/2;r.t=0;sx=m.clientX;sy=m.clientY;s.left=r.l+'px';s.top='0px';r.w=w.offsetWidth;return}
   s.left=r.l+dx+'px';s.top=Math.max(0,Math.min(H-40,r.t+dy))+'px';
   const L=m.clientX<12,R=m.clientX>W-12,T=m.clientY<12,B=m.clientY>H-12,near=m.clientY<90?0:m.clientY>H-90?H/2:null;
   snap=L||R?[R?W/2:0,near??0,W/2,near===null?H:H/2]:T?'max':B?[0,H/2,W,H/2]:null;const pick=OS.layouts?.(m,W,H);if(pick)snap=pick;const p=$('snap').style;p.opacity=snap?1:0;
   if(snap)[p.left,p.top,p.width,p.height]=(snap==='max'?[0,0,W,H]:snap).map(v=>v+'px')}
  else{if(mode.includes('e'))s.width=r.w+dx+'px';if(mode.includes('s'))s.height=r.h+dy+'px';
   if(mode.includes('w')){const n=Math.max(320,r.w-dx);s.width=n+'px';s.left=r.l+r.w-n+'px'}if(mode.includes('n')){const n=Math.max(420,r.h-dy);s.height=n+'px';s.top=r.t+r.h-n+'px'}}};
 g.onpointerup=g.onpointercancel=()=>{g.onpointermove=g.onpointerup=null;w.style.transition='';$('snap').style.opacity=0;OS.layouts?.(null);if(mode==='move'&&snap&&snap!=='max'){w.dataset.free=r.w+','+r.h;OS.fill?.(w,snap)}if(snap==='max')w.classList.add('max');else if(snap){const s=w.style;[s.left,s.top,s.width,s.height]=snap.map(v=>v+'px');s.minHeight='0'}}}
function show(x,y,items){menu.innerHTML='';for(const [t,fn] of items){const b=el('button','',t);b.setAttribute('role','menuitem');b.onclick=()=>{menu.hidden=true;fn()};menu.append(b)}menu.hidden=false;
 menu.style.left=Math.max(8,Math.min(x,innerWidth-menu.offsetWidth-8))+'px';menu.style.top=Math.max(8,Math.min(y,innerHeight-menu.offsetHeight-8))+'px';menu.firstChild.focus()}
function ask([label],fn){show(innerWidth/2-100,innerHeight/2-40,[[label,fn],['Cancel',()=>{}]])}
const start=el('button','','<span class="logo"><i></i><i></i><i></i><i></i></span>');start.setAttribute('aria-label','Start');start.title='Start';$('apps').append(start);
const power=(t,s)=>[t,()=>{const go=()=>{if(s!=='sleep'&&s!=='lock'){Object.keys(wins).forEach(close)}OS.go(s)};(s==='restart'||s==='shutdown')&&wins.notepad?.dirty?ask(['Notepad has unsaved text. '+t+' anyway'],go):go()}];
start.onclick=()=>menu.hidden?show(innerWidth/2-200,innerHeight,[power('Lock','lock'),power('Sleep','sleep'),power('Restart','restart'),power('Shut down','shutdown'),['Hibernate',()=>OS.hibernate()]]):menu.hidden=true;
for(const id in apps){const a=apps[id],t=el('button','',img(id));t.dataset.app=id;t.title=a.name;t.setAttribute('aria-label',a.name);t.onclick=()=>{const w=wins[id];w&&w.classList.contains('top')&&!w.classList.contains('min')?w.classList.add('min'):open(id)};$('apps').append(t);
 }
stage.oncontextmenu=e=>{e.preventDefault();if(e.target===stage||e.target===$('icons'))show(e.clientX,e.clientY,[['Refresh',()=>{const i=$('icons');i.classList.remove('blink');i.offsetWidth;i.classList.add('blink')}]])};
addEventListener('pointerdown',e=>{if(!menu.contains(e.target)&&!start.contains(e.target))menu.hidden=true});addEventListener('keydown',e=>{if(e.key==='Escape')menu.hidden=true});
$('peek').onclick=()=>{const l=Object.values(wins),all=l.every(w=>w.classList.contains('min'));l.forEach(w=>w.classList.toggle('min',!all))};
const tick=()=>{const d=new Date();$('clock').innerHTML=d.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit',hour12:D.clock==='12-hour'})+'<br>'+d.toLocaleDateString()};tick();setInterval(tick,1000);
OS.showPic=n=>{OS.pic=n;open('photos');wins.photos.pick?.()};OS.ui={wins,close,ask,apps,open,show,el,img,start,powerItems:()=>[power('Lock','lock'),power('Sleep','sleep'),power('Restart','restart'),power('Shut down','shutdown'),['Hibernate',()=>OS.hibernate()]]};
let y0=null;const lock=$('lock');lock.addEventListener('pointerdown',e=>y0=e.clientY);lock.addEventListener('pointermove',e=>{if(y0!==null)lock.style.transform=`translateY(${Math.min(0,e.clientY-y0)}px)`});
lock.addEventListener('pointerup',e=>{const up=y0-e.clientY>80;y0=null;lock.style.transform='';if(up)OS.go('login')});
})();
