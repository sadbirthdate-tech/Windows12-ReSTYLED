/* File transfers with conflicts and progress, drag and drop, thumbnails, sounds, focus, hiccups, offline */
(()=>{const $=id=>document.getElementById(id),D=OS.state.data,P=D.prefs,save=()=>OS.state.save(),{apps,wins,el}=OS.ui,F=OS.fsapi,stage=$('stage'),icons=$('icons');
const say=m=>OS.notify('File Explorer',m);
OS.inUse=nodes=>{const has=n=>n===OS.doc||(n.kids||[]).some(has),busy=wins.notepad&&OS.doc&&nodes.some(has);if(busy)say('This file is open in Notepad. Close it and try again.');return busy};
function choose(name){return new Promise(done=>{const d=el('div','fly xfer'),t=el('b'),all=el('input'),lab=el('label');d.setAttribute('role','alertdialog');t.textContent=`“${name}” already exists here`;all.type='checkbox';lab.append(all,' Do this for all');d.append(t);
 for(const [k,text] of [['replace','Replace'],['both','Keep both'],['skip','Skip']]){const b=el('button');b.textContent=text;b.onclick=()=>{d.remove();done([k,all.checked])};d.append(b)}
 d.append(lab);$('shell').append(d);d.querySelector('button').focus()})}
let busy=false;
OS.transfer=async(from,names,to,copy,done)=>{if(busy)return say('Wait for the current transfer to finish.');const src=F.get(from),dst=F.get(to);if(!src||!dst?.kids||!to.length)return;
 let list=src.kids.filter(n=>names.includes(n.name));
 list=list.filter(n=>!(n.kids&&[...to,''].join('/').startsWith([...from,n.name,''].join('/'))));
 if(!copy&&src===dst)return;if(!list.length||(!copy&&(list.some(n=>n.sys||n.vol)||OS.inUse(list))))return;
 const root=p=>F.get([p[0]])?.vol||'C',need=list.reduce((s,n)=>s+(OS.bytesOf?OS.bytesOf(n):0),0);
 if(OS.freeBytes&&(copy||root(from)!==root(to))&&need>OS.freeBytes(root(to))){OS.alertBox('Not enough space on '+root(to)+':','Copying needs '+(need/1e6).toFixed(0)+' MB but only '+Math.max(0,OS.freeBytes(root(to))/1e6).toFixed(0)+' MB is free. Free up space, choose another drive or extend the volume in Disk Management.');return}
 busy=true;let always=null;const jobs=[];
 for(const n of list){const hit=dst.kids.find(k=>k.name===n.name);let mode='both';
  if(hit&&src!==dst){if(always)mode=always;else{const [m,a]=await choose(n.name);mode=m;if(a)always=m}}
  if(mode!=='skip')jobs.push([n,mode==='replace'?hit:null])}
 const box=el('div','fly xfer'),t=el('b'),bar=el('progress'),stop=el('button');let cancelled=false;bar.max=jobs.length;bar.value=0;stop.textContent='Cancel';stop.onclick=()=>cancelled=true;box.append(t,bar,stop);if(jobs.length)$('shell').append(box);
 for(const [n,old] of jobs){t.textContent=`${copy?'Copying':'Moving'} ${n.name}`;await new Promise(r=>setTimeout(r,350));if(cancelled)break;
  if(old){if(old.sys||old.vol||OS.inUse([old]))continue;dst.kids.splice(dst.kids.indexOf(old),1);D.bin.push({node:old,from:to})}
  const c=copy?structuredClone(n):n;if(!copy)src.kids.splice(src.kids.indexOf(n),1);delete c.sys;
  const base=c.name,m=base.match(/^(.*?)(\.[^.]*)?$/);let i=2;while(dst.kids.some(k=>k.name===c.name))c.name=`${m[1]} (${i++})${m[2]||''}`;dst.kids.push(c);bar.value++}
 box.remove();busy=false;done?.();F.sync()};
/* drag files between Explorer, its sidebar and the desktop. Hold Ctrl to copy. */
const folder=p=>F.get(p)?.kids?p:null;
function target(x,y){const t=document.elementFromPoint(x,y);if(!t)return;F.use(t.closest('.win'));let b;
 if(b=t.closest('.files button:not(.drive)'))return folder([...F.path(),b.title])||F.path();
 if(b=t.closest('.side button'))return b.title==='Recycle Bin'?'bin':b.title==='This PC'?null:folder([b.title]);
 if(t.closest('.files'))return F.path();
 if(b=t.closest('#icons button')){const n=b.textContent;return n==='Recycle Bin'?'bin':n==='Projects'?['Projects']:folder(['Desktop',n])||['Desktop']}
 if(t===stage||t===icons)return['Desktop']}
addEventListener('pointerdown',e=>{if(e.button||e.pointerType==='touch')return;const b=e.target.closest?.('.files button:not(.drive),#icons button.f');if(!b)return;
 const desk=!!b.closest('#icons'),from=desk?['Desktop']:F.path().slice(),name=desk?b.textContent:b.title;if(from[0]==='Recycle Bin'||!F.get(from)?.kids.some(n=>n.name===name))return;
 const picked=[...b.parentElement.querySelectorAll('button.sel')],names=picked.includes(b)?picked.map(n=>desk?n.textContent:n.title):[name],sx=e.clientX,sy=e.clientY;let ghost;
 const move=m=>{if(!ghost){if(Math.hypot(m.clientX-sx,m.clientY-sy)<8)return;ghost=el('div','ghost');document.body.append(ghost)}ghost.textContent=(m.ctrlKey?'Copy ':'Move ')+(names.length>1?names.length+' items':name);ghost.style.left=m.clientX+14+'px';ghost.style.top=m.clientY+14+'px'};
 const up=u=>{removeEventListener('pointermove',move);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);if(!ghost)return;ghost.remove();if(u.type!=='pointerup')return;
  const was=b.style.pointerEvents;b.style.pointerEvents='none';const to=target(u.clientX,u.clientY);b.style.pointerEvents=was;
  if(!to||to.join?.('/')===from.join('/')&&!u.ctrlKey||names.some(n=>to.join?.('/')===[...from,n].join('/')))return;
  setTimeout(()=>to==='bin'?F.remove(from,names):OS.transfer(from,names,to,u.ctrlKey))};
 addEventListener('pointermove',move);addEventListener('pointerup',up);addEventListener('pointercancel',up)},true);
addEventListener('dragstart',e=>{if(e.target.closest?.('.files,#icons'))e.preventDefault()},true);
/* picture thumbnails */
function thumbs(){for(const b of document.querySelectorAll('.files button,#icons button.f')){const desk=!!b.closest('#icons'),p=desk?['Desktop']:b.closest('.win')?.path?.()||F.path(),n=F.get(p)?.kids.find(k=>k.name===(desk?b.textContent:b.title)),i=b.querySelector('img');
 if(i&&n&&/\.(png|jpg)$/i.test(n.name)&&['light','dark','dusk','meadow'].includes(n.text)){const src=`assets/wallpapers/${n.text}.svg`;if(i.getAttribute('src')!==src){i.src=src;i.classList.add('shot')}}}}
new MutationObserver(thumbs).observe(stage,{childList:true,subtree:true});thumbs();
/* sounds */
P.sounds??=true;let audio;
const tone=f=>{if(!P.sounds||!D.vol||document.body.dataset.s!=='desktop')return;audio??=new AudioContext;const o=audio.createOscillator(),g=audio.createGain();o.frequency.value=f;g.gain.setValueAtTime(D.vol/1500,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.12);o.connect(g).connect(audio.destination);o.start();o.stop(audio.currentTime+.12)};
new MutationObserver(m=>{for(const r of m){for(const n of r.addedNodes)if(n.classList?.contains('win'))tone(720);for(const n of r.removedNodes)if(n.classList?.contains('win'))tone(420)}}).observe(stage,{childList:true});
/* focus session */
let timer;const end=()=>{clearTimeout(timer);delete D.focusEnd;D.q['Do not disturb']=false;save()};
const arm=()=>timer=setTimeout(()=>{end();OS.notify('Focus session','Time for a break.')},D.focusEnd-Date.now());
OS.focusing=()=>D.focusEnd>Date.now();
OS.focus=min=>{if(!min){if(D.focusEnd)end();return}clearTimeout(timer);D.focusEnd=Date.now()+min*6e4;D.q['Do not disturb']=true;save();arm()};
if(D.focusEnd)arm();
/* rare hang, off unless enabled in Settings */
setInterval(()=>{if(!P.hiccups||Math.random()>.15)return;const l=Object.entries(wins).filter(([id,w])=>id!=='taskmgr'&&!w.dirty&&!w.classList.contains('min'));if(!l.length)return;
 const [,w]=l[Math.random()*l.length|0];w.classList.add('hung');setTimeout(()=>w.classList.remove('hung'),8000)},30000);
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});})();
