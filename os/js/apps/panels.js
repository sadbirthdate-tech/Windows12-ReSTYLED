(()=>{const $=id=>document.getElementById(id),D=OS.state.data,save=()=>OS.state.save(),{apps,open,show,el,img,start,powerItems,wins,close}=OS.ui,body=document.body,shell=$('shell'),stage=$('stage');
const size=D.panels=D.panels||{left:380,top:280,right:356},def={left:380,top:280,right:356};
D.q=D.q||{'Wi-Fi':true,Bluetooth:false,'Airplane mode':false,'Night light':false,'Do not disturb':false};D.vol??=50;D.bright??=100;D.notes=D.notes||[];
const P={},home=new Map;let cur=null,audio;
for(const n of ['left','top','right']){const p=el('section','panel','<div class="inner"></div><i class="edge" tabindex="0" role="separator" aria-label="Resize panel"></i>');p.id=n;shell.append(p);P[n]=p;const g=p.lastChild;
 const set=(v,snap)=>{if(n==='top')v=Math.max(160,Math.min(innerHeight*.5,v));else{v=Math.min(v,480);if(snap)v=v<220?64:[356,380,480].filter(x=>n==='left'?x>=380:x!==380).reduce((a,b)=>Math.abs(b-v)<Math.abs(a-v)?b:a);else v=Math.max(64,v)}size[n]=v;layout()};
 g.onpointerdown=e=>{g.setPointerCapture(e.pointerId);body.classList.add('sizing');g.onpointermove=m=>set(n==='left'?m.clientX:n==='right'?innerWidth-m.clientX:m.clientY)};
 g.onpointerup=g.onpointercancel=()=>{g.onpointermove=null;body.classList.remove('sizing');set(size[n],true);save()};
 g.ondblclick=()=>{set(def[n]);save()};
 g.onkeydown=e=>{const k={left:['ArrowLeft','ArrowRight'],right:['ArrowRight','ArrowLeft'],top:['ArrowUp','ArrowDown']}[n],i=k.indexOf(e.key);if(i<0)return;e.preventDefault();
  if(n==='top')set(size[n]+(i?40:-40));else{const s=[64,...(n==='left'?[380,480]:[356,480])],j=s.indexOf(size[n]);set(s[Math.max(0,Math.min(2,j+(i?1:-1)))])}save()}}
function layout(){for(const n in P){const p=P[n],on=cur===n;p.classList.toggle('open',on);p.style[n==='top'?'height':'width']=size[n]+'px';p.classList.toggle('rail',n!=='top'&&size[n]<220)}
 const v=n=>cur===n?size[n]+'px':'0px';body.style.setProperty('--l',v('left'));body.style.setProperty('--t',v('top'));body.style.setProperty('--r',v('right'));
 const W=innerWidth-(cur==='left'?size.left:cur==='right'?size.right:0),H=innerHeight-54-(cur==='top'?size.top:0);
 for(const w of stage.querySelectorAll('.win')){if(!home.has(w))home.set(w,[w.offsetLeft,w.offsetTop]);const [x,y]=home.get(w);w.style.left=Math.max(0,Math.min(x,W-Math.min(w.offsetWidth,W)))+'px';w.style.top=Math.max(0,Math.min(y,H-Math.min(w.offsetHeight,H)))+'px'}
 if(!cur)home.clear()}
function toggle(n){cur=cur===n?null:n;if(cur)render[cur]();layout()}
function beep(f=660){if(!D.vol)return;audio=audio||new AudioContext;const o=audio.createOscillator(),g=audio.createGain();o.frequency.value=f;g.gain.setValueAtTime(D.vol/600,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.25);o.connect(g).connect(audio.destination);o.start();o.stop(audio.currentTime+.25)}
const fx=()=>{$('night').style.opacity=D.q['Night light']?.18:0;$('dim').style.opacity=(100-D.bright)/100*.6};
const btn=(html,fn,cls='')=>{const b=el('button',cls,html);b.onclick=fn;return b};
const slider=(label,key,min)=>{const l=el('label','full',label+'<br>'),i=el('input');i.type='range';i.min=min;i.max=100;i.value=D[key];i.setAttribute('aria-label',label);i.oninput=()=>{D[key]=+i.value;fx();save()};i.onchange=()=>key==='vol'&&beep();l.append(i);return l};
const fill=(n,...k)=>P[n].firstChild.replaceChildren(...k);
const powerBtn=()=>btn('<img src="assets/icons/power-ink.svg" alt="" style="width:20px"><span>Power</span>',e=>show(e.clientX,e.clientY,powerItems()),'item power');
let month=0;const QS={'Wi-Fi':'M3 9a14 14 0 0 1 18 0M6 13a9 9 0 0 1 12 0M9.5 16.5a4 4 0 0 1 5 0M12 20h.01',Bluetooth:'M7 7l10 10-5 4V3l5 4L7 17','Airplane mode':'M12 3v18M12 9l9 5M12 9l-9 5M12 18l4 3M12 18l-4 3','Night light':'M20 14A8 8 0 1 1 10 4a7 7 0 0 0 10 10',Ethernet:'M4 5h16v11H4zM12 16v4M8 20h8','Dark mode':'M12 3a9 9 0 1 0 0 18zM12 3a9 9 0 0 1 0 18','Do not disturb':'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M8 12h8'};
const render={
 left(){const q=el('input','full find-app'),list=el('div','inner'),recent=el('div','full recent'),foot=el('div','foot');q.placeholder='Search apps and notes';q.setAttribute('aria-label','Search');list.style.cssText='padding:0;height:auto';
  const head=t=>{const h=el('h3','full');h.textContent=t;return h},walk=(n,path=[])=>(n.kids||[]).flatMap(k=>k.kids?walk(k,[...path,k.name]):[[k,path]]);
  const openFile=f=>{if(wins.notepad?.dirty)return open('notepad');if(/\.(png|jpg)$/i.test(f.name))return OS.showPic(f.name);if(wins.notepad)close('notepad');OS.doc=f;open('notepad')};
  const draw=()=>{const t=q.value.toLowerCase(),hits=Object.entries(apps).filter(([id,a])=>a.name.toLowerCase().includes(t)||(t&&id==='notepad'&&(D.note||'').toLowerCase().includes(t)));
   list.classList.toggle('appgrid',!t);list.replaceChildren(...(t?[]:[head('Apps')]),...hits.map(([id,a])=>{const b=btn(img(id)+`<span>${a.name}</span>`,()=>open(id),'item');b.title=a.name;return b}));if(!hits.length)list.textContent='No results';recent.hidden=!!t};
  const files=walk(D.fs).slice(0,4);recent.append(head('Files'),...files.map(([f,path])=>{const b=btn(`<img src="assets/icons/${/\.(png|jpg)$/i.test(f.name)?'image':'doc'}.svg" alt=""><span><b></b><small></small></span>`,()=>openFile(f),'file');b.querySelector('b').textContent=f.name;b.querySelector('small').textContent=path.join(' › ')||'This PC';return b}));if(!files.length)recent.hidden=true;
  q.oninput=draw;q.onkeydown=e=>{if(e.key==='Enter')list.querySelector('button')?.click()};draw();const gap=el('div');gap.style.flex=1;
  const who=el('span','who full','<i></i><b></b>');who.querySelector('b').textContent=D.user;who.querySelector('i').textContent=(D.user||'U')[0].toUpperCase();const p=powerBtn();p.title='Power';p.setAttribute('aria-label','Power');foot.append(who,p);const scroll=el('div','start-scroll');scroll.append(list,recent,gap);fill('left',q,scroll,foot)},
 top(){const c=el('div');c.id='cards';D.notes.forEach((m,i)=>{const n=el('div','note','<b></b><p></p>');n.children[0].textContent=m[0];n.children[1].textContent=m[1];n.append(btn('Dismiss',()=>{D.notes.splice(i,1);save();render.top()}));c.append(n)});if(!D.notes.length)c.textContent='No new notifications';
  const d=btn('Do not disturb',()=>{D.q['Do not disturb']^=1;save();render.top()});d.setAttribute('aria-pressed',!!D.q['Do not disturb']);const h=el('div','grid');h.append(d,btn('Clear all',()=>{D.notes=[];save();render.top()}));fill('top',h,c)},
 right(){const now=new Date,view=new Date(now.getFullYear(),now.getMonth()+month,1),first=view.getDay(),days=new Date(view.getFullYear(),view.getMonth()+1,0).getDate();
  const cal=el('div','full calbox'),head=el('header'),title=el('b'),grid=el('div','cal',['Su','Mo','Tu','We','Th','Fr','Sa'].map(x=>`<b>${x}</b>`).join('')+'<span></span>'.repeat(first)+Array.from({length:days},(_,i)=>`<span class="${!month&&i+1===now.getDate()?'now':''}">${i+1}</span>`).join(''));
  title.textContent=view.toLocaleDateString([],{month:'long',year:'numeric'});const step=(label,text,to)=>{const b=btn(text,()=>{month=to();render.right();P.right.querySelector(`[aria-label="${label}"]`).focus()});b.title=label;b.setAttribute('aria-label',label);return b};
  head.append(title,step('Previous month','‹',()=>month-1),step('This month','•',()=>0),step('Next month','›',()=>month+1));cal.append(head,grid);
  const t=el('div','full qs');const names=D.laptop?['Wi-Fi','Bluetooth','Airplane mode','Night light','Do not disturb']:['Ethernet','Dark mode','Night light','Do not disturb'];D.q.Ethernet??=true;D.q['Dark mode']=D.theme==='Dark';for(const k of names){const path=QS[k];const b=btn(`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg><span><b>${k}</b><small>${D.q[k]?'On':'Off'}</small></span>`,()=>{D.q[k]=!D.q[k];if(k==='Dark mode'){D.theme=D.q[k]?'Dark':'Light';delete D.wall;OS.theme();document.body.dataset.wall=D.q[k]?'dark':'light'}if(k==='Airplane mode'&&D.q[k])D.q['Wi-Fi']=D.q.Bluetooth=false;else if(D.q[k]&&(k==='Wi-Fi'||k==='Bluetooth'))D.q['Airplane mode']=false;fx();save();render.right();P.right.querySelector(`[data-q="${k}"]`).focus()});b.dataset.q=k;b.setAttribute('aria-pressed',!!D.q[k]);t.append(b)}
  const mini=['Calendar','Volume','Brightness'].map(name=>{const b=btn({Calendar:'<svg class="ic" viewBox="0 0 24 24"><path d="M4 6h16v14H4zM4 10h16M8 3v5M16 3v5"/></svg>',Volume:'Vol',Brightness:'Lux'}[name],()=>{size.right=356;save();layout()},'mini');b.title=name;b.setAttribute('aria-label',name);return b});
  fill('right',el('h2','full',now.toLocaleDateString([],{weekday:'long',day:'numeric',month:'long'})),t,slider('Volume','vol',0),slider('Brightness','bright',0),cal,...mini)}};
const toast=el('div');toast.id='toast';const night=el('div'),dim=el('div');night.id='night';dim.id='dim';shell.append(toast,night,dim);fx();
OS.notify=(a,b)=>{D.notes.unshift([a,b]);D.notes.length=Math.min(D.notes.length,20);save();if(cur==='top')render.top();else if(!D.q['Do not disturb']){const n=el('div','note','<b></b><p></p>');n.children[0].textContent=a;n.children[1].textContent=b;toast.replaceChildren(n);beep(880);setTimeout(()=>n.remove(),5000)}};
OS.panel={get:()=>cur,set:n=>{if(cur!==n)toggle(n||cur)}};start.onclick=()=>toggle('left');$('clock').onclick=()=>toggle('right');
const bell=btn('Alerts',()=>toggle('top'));bell.title='Notifications';bell.style.cssText='position:absolute;right:120px;background:none;color:inherit';$('bar').append(bell);
addEventListener('keydown',e=>{if(e.key==='Escape'&&cur&&$('menu').hidden)toggle(cur)});
layout();})();
