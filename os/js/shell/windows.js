/* Update install, blue screen, not-responding dialog, snip, clipboard history, emoji panel, sticky keys */
(()=>{const $=id=>document.getElementById(id),D=OS.state.data,save=()=>OS.state.save(),{apps,wins,close}=OS.ui,mk=OS.mk,body=document.body,shell=$('shell');
const desk=()=>body.dataset.s==='desktop';

OS.installUpdate=done=>{const o=mk('div','ovl update'),p=mk('p');o.setAttribute('role','status');o.append(mk('span','ring'),p,mk('small','','Don’t turn off your computer'));body.append(o);let v=0;
 (function t(){p.textContent='Working on updates '+v+'%';if(v>=100){D.updates=[{title:D.pending.title,at:Date.now()},...(D.updates||[])];delete D.pending;D.updated=true;save();o.remove();return done()}
  v=Math.min(100,v+3+(Math.random()*9|0));OS.later(450,t)})()};

/* QR code, version 3-L, byte mode, mask 0 (up to 53 bytes) */
const qr=text=>{const n=29,bytes=[...new TextEncoder().encode(text)].slice(0,53),bits=[],put=(v,l)=>{while(l--)bits.push(v>>l&1)};
 put(4,4);put(bytes.length,8);bytes.forEach(c=>put(c,8));put(0,4);while(bits.length%8)bits.push(0);
 const data=[];for(let i=0;i<bits.length;i+=8)data.push(parseInt(bits.slice(i,i+8).join(''),2));for(let p=236;data.length<55;p^=253)data.push(p);
 const mul=(x,y)=>{let r=0;for(let i=7;i>=0;i--){r=(r<<1)^((r>>7)*0x11d);r^=((y>>i)&1)*x}return r};
 let gen=[1],root=1;for(let i=0;i<15;i++){const g=[...gen,0];gen.forEach((c,j)=>g[j+1]^=mul(c,root));gen=g;root=mul(root,2)}
 const ec=Array(15).fill(0);for(const c of data){const f=c^ec.shift();ec.push(0);for(let j=0;j<15;j++)ec[j]^=mul(gen[j+1],f)}
 const m=Array.from({length:n},()=>Array(n).fill(null)),set=(x,y,v)=>{if(x>=0&&y>=0&&x<n&&y<n)m[y][x]=v?1:0};
 for(const [cx,cy] of [[3,3],[n-4,3],[3,n-4]])for(let y=-4;y<5;y++)for(let x=-4;x<5;x++){const d=Math.max(Math.abs(x),Math.abs(y));set(cx+x,cy+y,d!==2&&d!==4)}
 for(let y=-2;y<3;y++)for(let x=-2;x<3;x++)set(22+x,22+y,Math.max(Math.abs(x),Math.abs(y))!==1);
 for(let i=8;i<n-8;i++){set(i,6,!(i&1));set(6,i,!(i&1))}
 const F=0x77c4,fb=i=>F>>i&1;
 for(let i=0;i<6;i++)set(8,i,fb(i));set(8,7,fb(6));set(8,8,fb(7));set(7,8,fb(8));for(let i=9;i<15;i++)set(14-i,8,fb(i));
 for(let i=0;i<8;i++)set(n-1-i,8,fb(i));for(let i=8;i<15;i++)set(8,n-15+i,fb(i));set(8,n-8,1);
 const all=[...data,...ec];let k=0;
 for(let right=n-1;right>=1;right-=2){if(right===6)right=5;for(let v=0;v<n;v++)for(let j=0;j<2;j++){const x=right-j,y=((right+1)&2)?v:n-1-v;if(m[y][x]!==null)continue;const bit=k<all.length*8?all[k>>3]>>(7-(k&7))&1:0;k++;m[y][x]=bit^((x+y)%2===0?1:0)}}
 let d='';m.forEach((row,y)=>row.forEach((v,x)=>{if(v)d+=`M${x} ${y}h1v1h-1z`}));
 return`<svg viewBox="-4 -4 ${n+8} ${n+8}" shape-rendering="crispEdges" role="img" aria-label="QR code"><rect x="-4" y="-4" width="${n+8}" height="${n+8}" fill="#fff"/><path fill="#000" d="${d}"/></svg>`};
OS.crash=()=>{if(document.querySelector('.bsod'))return;const o=mk('div','ovl bsod');o.setAttribute('role','alert');o.innerHTML=`<div><h1>:(</h1><p>Your PC ran into a problem and needs to restart.</p><p class="count"></p><div class="qr">${qr('Stop code: CRITICAL_PROCESS_DIED (simulated)')}<small>Stop code: CRITICAL_PROCESS_DIED</small></div></div>`;
 body.append(o);body.dataset.s='bsod';let c=10;(function t(){o.querySelector('.count').textContent='Restarting in '+c+' seconds';if(c--<=0){o.remove();Object.keys(wins).forEach(close);return OS.go('restart')}OS.later(1000,t)})()};

/* not responding */
let asking=false;$('stage').addEventListener('pointerdown',e=>{const w=e.target.closest('.win.hung');if(!w||asking)return;const id=Object.keys(wins).find(k=>wins[k]===w);if(!id)return;
 e.preventDefault();e.stopPropagation();asking=true;const name=apps[id].name;
 OS.dialog({title:name+' is not responding',text:'If you close the program, you might lose information.',buttons:[{label:'Close the program'},{label:'Wait',primary:true}]}).then(v=>{asking=false;if(v==='Close the program'&&wins[id])close(id)})},true);

/* text helpers: remember the last text field so panels can insert into it */
let field=null;addEventListener('focusin',e=>{if(e.target.matches('textarea,input:not([type=password]):not([type=range]):not([type=checkbox])')&&!e.target.closest('.picker2'))field=e.target});
const insert=t=>{if(!field?.isConnected)return OS.copy(t);field.focus();field.setRangeText(t,field.selectionStart,field.selectionEnd,'end');field.dispatchEvent(new Event('input',{bubbles:true}))};
const history=[];const remember=t=>{if(!t)return;const i=history.indexOf(t);if(i>=0)history.splice(i,1);history.unshift(t);history.length=Math.min(history.length,12)};
OS.copy=t=>{remember(t);navigator.clipboard?.writeText(t).catch(()=>{})};
for(const ev of ['copy','cut'])addEventListener(ev,e=>{const a=e.target;if(a?.type==='password')return;remember(a?.selectionStart!=null?a.value.slice(a.selectionStart,a.selectionEnd):String(getSelection()))},true);

let panel=null;const drop=()=>{panel?.remove();panel=null};
function picker(title,cls,items){const same=panel?.dataset.k===title;drop();if(same)return;panel=mk('div','fly picker2 '+cls);panel.dataset.k=title;panel.setAttribute('role','dialog');panel.setAttribute('aria-label',title);
 const list=mk('div','list');if(!items.length)list.append(mk('small','','Nothing copied yet. Copy some text and it appears here.'));
 for(const t of items){const b=mk('button','',t);b.onpointerdown=e=>e.preventDefault();b.onclick=()=>{insert(t);if(cls==='clip')drop()};list.append(b)}
 panel.append(mk('h3','',title),list);if(cls==='clip'&&items.length){const c=mk('button','','Clear all');c.onclick=()=>{history.length=0;drop()};panel.append(c)}shell.append(panel)}
const EMOJI='😀 😂 🙂 😉 😍 😎 🤔 😴 😢 😭 😡 🥳 👍 👎 👏 🙏 💪 👋 ❤️ 💔 🔥 ✨ 🎉 🎂 ☕ 🍕 🌙 ☀️ ⭐ ✅ ❌ 💡'.split(' ');

/* snip: capture this tab (the browser asks first), freeze the frame, drag a region, copy and save it */
const toast=(title,info)=>{const n=mk('div','snip-toast',title);n.append(mk('small','',info));n.setAttribute('role','status');shell.append(n);setTimeout(()=>n.remove(),4000)};
let snipping=false;
async function grab(){const stream=await navigator.mediaDevices.getDisplayMedia({video:true,preferCurrentTab:true,selfBrowserSurface:'include'});
 try{const v=document.createElement('video');v.muted=true;v.srcObject=stream;await v.play();await new Promise(r=>setTimeout(r,350));const c=document.createElement('canvas');c.width=v.videoWidth;c.height=v.videoHeight;c.getContext('2d').drawImage(v,0,0);return c}finally{stream.getTracks().forEach(t=>t.stop())}}
async function snip(){if(snipping)return;snipping=true;drop();let shot;
 try{shot=await grab()}catch{snipping=false;return toast('Snip canceled','Allow screen capture and pick this tab.')}
 const o=mk('div','snip'),r=mk('div','sel');shot.className='frame';o.append(shot,r);body.append(o);let s=null;
 const end=()=>{snipping=false;o.remove();removeEventListener('keydown',esc,true)},esc=e=>{if(e.key==='Escape'){e.stopPropagation();end()}};addEventListener('keydown',esc,true);
 const box=e=>[Math.min(s[0],e.clientX),Math.min(s[1],e.clientY),Math.abs(e.clientX-s[0]),Math.abs(e.clientY-s[1])];
 o.onpointerdown=e=>{s=[e.clientX,e.clientY];o.setPointerCapture(e.pointerId);o.classList.add('drag')};
 o.onpointermove=e=>{if(!s)return;const[x,y,w,h]=box(e);Object.assign(r.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'})};
 o.onpointerup=e=>{if(!s)return;const[x,y,w,h]=box(e);end();if(w<5||h<5)return;keep(shot,x*shot.width/innerWidth,y*shot.height/innerHeight,w*shot.width/innerWidth,h*shot.height/innerHeight)}}
function keep(shot,x,y,w,h){const cut=max=>{const k=Math.min(1,max/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.max(1,w*k|0);c.height=Math.max(1,h*k|0);c.getContext('2d').drawImage(shot,x,y,w,h,0,0,c.width,c.height);return c};
 const full=cut(1e5),done=copied=>{const pics=D.fs.kids.find(k=>k.name==='Pictures');let saved=false;
  if(pics){let i=1;while(pics.kids.some(k=>k.name===`Screenshot ${i}.png`))i++;pics.kids.push({name:`Screenshot ${i}.png`,src:cut(1000).toDataURL('image/jpeg',.85),created:Date.now()});
   save();saved=true;
   wins.photos?.sync?.()}
  toast(copied?'Screenshot copied':'Screenshot taken',saved?'Saved to Pictures':'Storage is full, so it was not saved')};
 full.toBlob(b=>{try{navigator.clipboard.write([new ClipboardItem({'image/png':b})]).then(()=>done(true),()=>done(false))}catch{done(false)}})}

/* sticky keys: Shift five times in a row */
let shifts=0,last=0,prompting=false;
const shift=()=>{const now=Date.now();shifts=now-last<1500?shifts+1:1;last=now;if(shifts<5||prompting)return;shifts=0;prompting=true;
 OS.dialog({title:D.sticky?'Turn off Sticky Keys?':'Do you want to turn on Sticky Keys?',text:'Sticky Keys lets you press shortcut keys one at a time.',buttons:[{label:'Yes',primary:true},{label:'No'}]}).then(v=>{prompting=false;if(v==='Yes'){D.sticky=!D.sticky;latched.clear();badge();save();OS.notify('Sticky Keys',D.sticky?'Turned on.':'Turned off.')}})};

/* Sticky Keys: tap a modifier to hold it for the next key; tap it again to release */
const MODS={Control:'ctrlKey',Alt:'altKey',Shift:'shiftKey',Meta:'metaKey'},latched=new Set();
const badge=()=>{let b=$('sticky');if(!latched.size)return b?.remove();if(!b){b=mk('div');b.id='sticky';b.setAttribute('role','status');shell.append(b)}b.textContent=[...latched].map(k=>k==='Control'?'Ctrl':k==='Meta'?'Win':k).join(' + ')+' +'};
let alone=null;
addEventListener('keydown',e=>{if(!D.sticky||!desk()||!e.isTrusted)return;if(MODS[e.key]){alone=e.repeat?null:e.key;return}alone=null;if(!latched.size)return;
 const init={key:e.key,code:e.code,bubbles:true,cancelable:true};for(const k in MODS)init[MODS[k]]=latched.has(k)||e[MODS[k]];
 if(init.shiftKey&&e.key.length===1)init.key=e.key.toUpperCase();latched.clear();badge();e.preventDefault();e.stopImmediatePropagation();
 const t=e.target,go=t.dispatchEvent(new KeyboardEvent('keydown',init));
 /* a synthetic key types nothing, so do the text edits here */
 if(go&&t.matches('textarea,input')){if(init.ctrlKey||init.metaKey){const c=e.code;if(c==='KeyA')t.select();else if(c==='KeyC'||c==='KeyX')document.execCommand(c==='KeyC'?'copy':'cut');else if(c==='KeyV'&&history[0])insert(history[0]);else if(c==='KeyZ')document.execCommand('undo')}
  else if(!init.altKey&&e.key.length===1){t.setRangeText(init.key,t.selectionStart,t.selectionEnd,'end');t.dispatchEvent(new Event('input',{bubbles:true}))}}},true);
addEventListener('keyup',e=>{if(!D.sticky||!desk()||alone!==e.key)return;alone=null;latched.has(e.key)?latched.delete(e.key):latched.add(e.key);badge()},true);

/* shortcuts. Real Windows often keeps Win combos, so Alt versions work too */
addEventListener('keydown',e=>{if(!desk())return;if(e.key==='Shift'){if(!e.repeat)shift();return}shifts=0;
 if(e.key==='Escape')return drop();const mod=e.metaKey||e.altKey,hit=f=>{e.preventDefault();e.stopImmediatePropagation();f()};
 if(mod&&e.shiftKey&&e.code==='KeyS')hit(snip);
 else if(mod&&!e.shiftKey&&e.code==='KeyV')hit(()=>picker('Clipboard','clip',[...history]));
 else if(mod&&(e.code==='Period'||e.code==='Semicolon'))hit(()=>picker('Emoji','emoji',EMOJI));
 /* test key: make the front window stop responding for 20 s */
 else if(e.altKey&&e.shiftKey&&e.code==='KeyH')hit(()=>{const w=Object.values(wins).find(w=>w.classList.contains('top')&&!w.classList.contains('min'));if(w){w.classList.add('hung');setTimeout(()=>w.classList.remove('hung'),20000)}})},true);
addEventListener('pointerdown',e=>{if(panel&&!panel.contains(e.target))drop()},true);
new MutationObserver(()=>{if(!desk()){drop();latched.clear();badge()}}).observe(body,{attributeFilter:['data-s']});
})();
