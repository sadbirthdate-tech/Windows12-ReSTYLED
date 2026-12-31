/* Windows 11 style context menu for files and folders, with AI actions.
   Icons: Fluent UI System Icons (MIT), see assets/icons/ctx/LICENSE.txt */
(()=>{const D=OS.state.data,save=()=>OS.state.save(),{el,open,wins,close,show,ask}=OS.ui,F=OS.fsapi,X=OS.fileOps,shell=document.getElementById('shell');
const ico=n=>`<i class="ci" style="--i:url('../assets/icons/ctx/${n}.svg')"></i>`;
const isImg=n=>/\.(png|jpe?g)$/i.test(n.name),isText=n=>!n.kids&&n.bytes==null&&!n.zip&&!n.lnk&&!/\.(png|jpe?g|mp4)$/i.test(n.name);
const full=(p,n)=>['C:\\Users',D.user,...p,n?.name].filter(Boolean).join('\\');
const toClip=(v,msg)=>navigator.clipboard.writeText(v).then(()=>OS.notify('Clipboard',msg),()=>OS.alertBox('Copy this',v));
const add=(p,name,text)=>{const f={name:X.unique(p,name),text,m:Date.now()};F.get(p).kids.push(f);X.changed();return f};
const stem=n=>n.name.replace(/\.[^.]+$/,''),ext=n=>n.name.match(/\.[^.]+$/)?.[0]||'';

/* ---- menu ---- */
let stack=[],back=null;
const hide=()=>{if(!stack.length)return;stack.forEach(m=>m.remove());stack=[];back?.focus?.({preventScroll:true})};
const trim=a=>a.filter((x,i)=>x&&!(x.sep&&(!a[i-1]||a[i-1].sep)));
function panel(items,x,y,depth,bar,left){stack.splice(depth).forEach(m=>m.remove());const m=el('div','ctx');m.setAttribute('role','menu');
 for(const it of trim(items)){if(it.sep){m.append(el('hr'));continue}const b=el('button','',ico(it.icon)+'<span></span>'+(it.sub?ico('chevron_right'):it.key?`<kbd>${it.key}</kbd>`:''));
  b.children[1].textContent=it.t;b.setAttribute('role','menuitem');b.disabled=!!it.off;
  const sub=()=>{const r=b.getBoundingClientRect();b.setAttribute('aria-expanded','true');return panel(it.sub(),r.right-2,r.top-6,depth+1,null,r.left+2)};
  b.onpointerenter=()=>{stack.splice(depth+1).forEach(s=>s.remove());if(it.sub)sub()};
  b.onclick=()=>{if(it.sub)return sub().querySelector('button')?.focus();hide();it.go()};b.open=it.sub&&sub;m.append(b)}
 if(bar){const row=el('div','ctx-bar');for(const it of bar){const b=el('button','',ico(it.icon)+`<span>${it.t}</span>`);b.disabled=!!it.off;b.setAttribute('role','menuitem');b.onpointerenter=()=>stack.splice(depth+1).forEach(s=>s.remove());b.onclick=()=>{hide();it.go()};row.append(b)}m.append(row)}
 shell.append(m);stack[depth]=m;const w=m.offsetWidth,h=m.offsetHeight;
 m.style.left=Math.max(8,x+w>innerWidth-8?(left??x)-w:x)+'px';m.style.top=Math.max(8,Math.min(y,innerHeight-h-8))+'px';
 m.onkeydown=e=>{e.stopPropagation();const all=[...m.querySelectorAll('button:not(:disabled)')],i=all.indexOf(document.activeElement),k=e.key;
  if(k==='ArrowDown'||k==='ArrowUp')all[(i+(k==='ArrowDown'?1:-1)+all.length)%all.length]?.focus();
  else if(k==='ArrowRight'&&all[i]?.open)all[i].open().querySelector('button')?.focus();
  else if(k==='Escape'||k==='ArrowLeft'){if(depth){stack.splice(depth).forEach(s=>s.remove());stack[depth-1].querySelector('[aria-expanded=true]')?.focus()}else if(k==='Escape')hide()}
  else if(k==='Tab')hide();else return;e.preventDefault()};
 return m}
const popup=(e,items,bar)=>{hide();document.getElementById('menu').hidden=true;back=e.target.closest?.('button,.files');panel(items,e.clientX,e.clientY,0,bar).querySelector('button')?.focus()};
addEventListener('pointerdown',e=>{if(!e.target.closest?.('.ctx'))hide()},true);addEventListener('resize',hide);addEventListener('blur',hide);

/* ---- AI ---- */
async function result(title,prompt,offline,action){let text;OS.notify('AI actions',title+'…');
 try{text=OS.ai?.ready()?await OS.ai.run(prompt):null;if(text===null)text='Offline preview (no Groq key)\n\n'+offline()}
 catch(err){return OS.alertBox(title,err.message)}
 const act=action?.(text);
 const v=await OS.dialog({title,text,buttons:[...(act?[{label:act[0],primary:true}]:[]),{label:'Copy'},{label:'Close'}]});
 if(act&&v===act[0])act[1]();else if(v==='Copy')toClip(text,'Result copied.')}
const RULE='Reply in plain text only, with no preamble.\n';
const body=n=>`File name: ${n.name}\n---\n${(n.text||'').slice(0,1500)}`;
const listing=f=>f.kids.slice(0,60).map(k=>(k.kids?'[folder] ':'')+k.name+(isText(k)?': '+(k.text||'').replace(/\s+/g,' ').slice(0,60):'')).join('\n');
const lines=n=>(n.text||'').split('\n').map(s=>s.trim()).filter(Boolean);
function applyName(p,n,raw){const v=raw.replace(/^Offline[^\n]*\n\n/,'').split('\n')[0].replace(/[\\/:*?"<>|]/g,'').trim().slice(0,60);if(!v)return;
 const name=v.toLowerCase().endsWith(ext(n).toLowerCase())?v:v+ext(n);return['Rename to '+name,()=>{n.name=X.unique(p,name);X.changed()}]}
const rename=(p,n)=>result('Suggest a name',RULE+'Suggest one short file name, with the same extension. Only the name.\n'+body(n),()=>(lines(n)[0]||stem(n)+' '+new Date().toISOString().slice(0,10)).replace(/^#+\s*/,'').slice(0,40),t=>applyName(p,n,t));
const saveAs=(p,name)=>t=>['Save as new file',()=>add(p,name,t)];
function question(n,p){OS.dialog({title:'Ask about '+n.name,fields:[{name:'q',label:'Your question'}],buttons:[{label:'Ask',primary:true,run:v=>{const q=v.q.trim();if(q)setTimeout(()=>result('Answer',RULE+q+'\n\n'+(n.kids?listing(n):body(n)),()=>'Add a key to get an answer about this item.'))}},{label:'Cancel'}]})}
function translate(p,n){const go=l=>({icon:'translate',t:l,go:()=>result('Translate to '+l,RULE+'Translate the content to '+l+'.\n'+body(n),()=>'Translation needs a Groq key.',OS.ai.ready()?saveAs(p,stem(n)+' ('+l+')'+ext(n)):null)});return['Arabic','English','French','German','Spanish'].map(go)}
const textAI=(p,n)=>[
 {icon:'text_bullet_list',t:'Summarize',go:()=>result('Summary of '+n.name,RULE+'Summarize in up to 4 short lines.\n'+body(n),()=>lines(n).slice(0,4).join('\n')||'The file is empty.',saveAs(p,stem(n)+' summary.txt'))},
 {icon:'text_grammar_wand',t:'Fix spelling and grammar',go:()=>result('Proofread '+n.name,RULE+'Correct spelling and grammar. Return the whole text.\n'+body(n),()=>(n.text||'').replace(/[ \t]+/g,' '),(n.text||'').length<=1500?saveAs(p,stem(n)+' (fixed)'+ext(n)):null)},
 {icon:'checkbox_checked',t:'Make a to-do list',go:()=>result('To-do list',RULE+'List the action items, one per line starting with "- ".\n'+body(n),()=>lines(n).map(s=>'- '+s).slice(0,8).join('\n')||'- Add content to this file',saveAs(p,stem(n)+' to-do.txt'))},
 {icon:'lightbulb',t:'Explain',go:()=>result('About '+n.name,RULE+'Explain what this file is for, briefly.\n'+body(n),()=>X.kind(n)+', '+lines(n).length+' lines of text.')},
 {icon:'translate',t:'Translate',sub:()=>translate(p,n)},
 {icon:'rename',t:'Suggest a name',go:()=>rename(p,n)},
 {icon:'chat',t:'Ask about this file…',go:()=>question(n,p)}];
const variant=(p,n,tag,fx)=>{const c=structuredClone(n);delete c.sys;delete c.fav;c.name=X.unique(p,stem(n)+' '+tag+ext(n));c.fx=fx;F.get(p).kids.push(c);X.changed();OS.notify('AI actions','Saved '+c.name+' (simulated effect).')};
const imageAI=(p,n)=>[
 {icon:'image',t:'Blur background (simulated)',go:()=>variant(p,n,'blurred','blur(4px)')},
 {icon:'eraser',t:'Remove background (simulated)',go:()=>variant(p,n,'cutout','contrast(1.4) saturate(1.3)')},
 {icon:'sparkle',t:'Auto enhance',go:()=>variant(p,n,'enhanced','brightness(1.08) saturate(1.25)')},
 {icon:'text_grammar_wand',t:'Write a caption',go:()=>result('Caption',RULE+'Write a short photo caption based only on this file name: '+n.name,()=>stem(n)+', saved on '+new Date(n.m||Date.now()).toLocaleDateString())}];
/* Sorting is decided locally by file type, so nothing moves that the preview did not list. */
const group=k=>isImg(k)?'Images':/\.mp4$/i.test(k.name)?'Videos':/\.(js|html|css)$/i.test(k.name)?'Code':k.zip?'Archives':'Documents';
function organize(p){const f=F.get(p),moves=f.kids.filter(k=>!k.kids&&!k.lnk&&!k.sys&&!k.ro);if(!moves.length)return OS.alertBox('Organize by type','There are no loose files to sort here.');
 OS.dialog({title:'Organize by type?',text:moves.map(k=>k.name+'  →  '+group(k)).join('\n'),buttons:[{label:'Move files',primary:true},{label:'Cancel'}]}).then(v=>{if(v!=='Move files')return;
  for(const k of moves){const g=group(k);let d=f.kids.find(c=>c.name===g);if(d&&!d.kids)continue;if(!d){d={name:g,kids:[],m:Date.now()};f.kids.push(d)}const i=f.kids.indexOf(k);if(i<0)continue;f.kids.splice(i,1);k.name=X.unique([...p,g],k.name);d.kids.push(k)}X.changed()})}
function createWithAI(p){OS.dialog({title:'Create a file with AI',fields:[{name:'q',label:'What should it contain?'}],buttons:[{label:'Create',primary:true,run:v=>{const q=v.q.trim();if(q)setTimeout(()=>result('New file',RULE+'Write the content of a short text file: '+q,()=>'# '+q+'\n\n- ',t=>['Save file',()=>add(p,q.replace(/[^\p{L}\p{N} ]/gu,'').slice(0,30).trim()+'.txt',t)]))}},{label:'Cancel'}]})}
const folderAI=(p,dir)=>[
 {icon:'text_bullet_list',t:'Summarize folder',go:()=>result('Summary of '+(p.at(-1)||'This PC'),RULE+'Summarize what this folder holds in up to 4 lines.\n'+listing(dir),()=>dir.kids.length+' items: '+dir.kids.slice(0,8).map(k=>k.name).join(', '))},
 {icon:'folder_arrow_right',t:'Organize by type…',off:!p.length,go:()=>organize(p)},
 {icon:'document_add',t:'Create a file with AI…',off:!p.length,go:()=>createWithAI(p)},
 {icon:'chat',t:'Ask about this folder…',go:()=>question(dir,p)}];

/* ---- classic actions ---- */
const favPath=(p,n)=>[...p,n.name].join('/');
const favLink=(p,n)=>F.get(['Home'])?.kids.find(k=>k.fav&&k.lnk?.join('/')===favPath(p,n));
function toggleFav(p,n){const home=F.get(['Home']);if(!home)return;const l=favLink(p,n);if(l)home.kids.splice(home.kids.indexOf(l),1);else home.kids.push({name:X.unique(['Home'],n.name),text:'Favorite of '+full(p,n),lnk:[...p,n.name],fav:true,m:Date.now()});X.changed();OS.notify('File Explorer',(l?'Removed from':'Added to')+' Favorites (in Home).')}
const rotate=(n,d)=>{n.rot=((n.rot||0)+d+360)%360;n.m=Date.now();X.changed()};
const notepad=n=>{if(wins.notepad?.dirty)return open('notepad');if(wins.notepad)close('notepad');OS.doc=n;open('notepad')};
const sendTo=(p,n,to)=>{const c=structuredClone(n);delete c.sys;delete c.fav;c.name=X.unique(to,n.name);F.get(to).kids.push(c);X.changed();OS.notify('File Explorer','Sent a copy to '+to.at(-1)+'.')};
function print(n){const f=document.createElement('iframe');f.hidden=true;document.body.append(f);const pre=f.contentDocument.createElement('pre');pre.textContent=n.text||'';pre.style.whiteSpace='pre-wrap';f.contentDocument.body.append(pre);f.contentWindow.onafterprint=()=>f.remove();f.contentWindow.print()}
function fileMenu(e,p,n,btn,names){const one=names.length===1,img=isImg(n)&&!n.kids,dir=!!n.kids,locked=!!(n.sys||n.vol),
  props=()=>X.props(p,n),doRename=()=>X.rename(p,n.name,btn);
 const items=[
  one&&{icon:'open',t:'Open',key:'Enter',go:()=>X.openNode(p,n)},
  one&&dir&&{icon:'window_new',t:'Open in new window',go:()=>{open('explorer');F.nav([...p,n.name])}},
  one&&!dir&&{icon:'apps_list',t:'Open with',sub:()=>[isText(n)&&{icon:'notepad',t:'Notepad',go:()=>notepad(n)},img&&{icon:'image',t:'Photos',go:()=>OS.showPic(n.name)},{icon:'apps',t:'Choose another app',go:()=>X.openWith(p,n)}]},
  one&&(dir||img||isText(n))&&{icon:'sparkle',t:'AI actions',sub:()=>dir?folderAI([...p,n.name],n):img?imageAI(p,n):textAI(p,n)},
  {icon:'share',t:'Share with',off:!one,sub:()=>[{icon:'link',t:'Copy network link',go:()=>X.share(p,n)},{icon:'mail',t:'Email',go:()=>{location.href='mailto:?subject='+encodeURIComponent(n.name)+'&body='+encodeURIComponent((n.text||'').slice(0,1500))}}]},
  one&&img&&{icon:'desktop',t:'Set as desktop background',go:()=>{D.wall=n.text||stem(n);document.body.dataset.wall=D.wall;save()}},
  one&&img&&{icon:'arrow_rotate_clockwise',t:'Rotate right',off:n.ro||locked,go:()=>rotate(n,90)},
  one&&img&&{icon:'arrow_rotate_counterclockwise',t:'Rotate left',off:n.ro||locked,go:()=>rotate(n,-90)},
  one&&{icon:favLink(p,n)?'star_off':'star',t:favLink(p,n)?'Remove from Favorites':'Add to Favorites',go:()=>toggleFav(p,n)},
  one&&(n.zip?{icon:'folder_zip',t:'Extract all',go:()=>X.unzip(p,n)}:{icon:'folder_zip',t:'Compress to…',sub:()=>[{icon:'folder_zip',t:'ZIP file',go:()=>X.zipIt(p,n)}]}),
  {icon:'copy_add',t:'Copy as path',key:'Ctrl+Shift+C',go:()=>toClip(names.map(k=>'"'+full(p,{name:k})+'"').join('\n'),'Path copied.')},
  one&&{icon:'wrench',t:'Properties',key:'Alt+Enter',go:props},
  {sep:1},
  one&&isText(n)&&{icon:'notepad',t:'Edit in Notepad',go:()=>notepad(n)},
  one&&dir&&{icon:'window_console',t:'Open in Terminal',go:()=>X.terminalAt([...p,n.name])},
  dir&&F.hasClip()&&{icon:'clipboard_paste',t:'Paste into folder',go:()=>F.paste([...p,n.name])},
  {sep:1},
  one&&{icon:'more_horizontal',t:'Show more options',sub:()=>[
    {icon:'link',t:'Create shortcut',go:()=>X.shortcut(p,n)},
    {icon:'send',t:'Send to',sub:()=>['Desktop','Documents'].filter(d=>F.get([d])).map(d=>({icon:'folder',t:d,go:()=>sendTo(p,n,[d])}))},
    isText(n)&&{icon:'print',t:'Print',go:()=>print(n)}]}];
 popup(e,items,[{icon:'cut',t:'Cut',off:locked,go:()=>X.clipSet(p,names,true)},{icon:'copy',t:'Copy',go:()=>X.clipSet(p,names,false)},{icon:'rename',t:'Rename',off:!one||locked,go:doRename},
  {icon:'share',t:'Share',off:!one,go:()=>X.share(p,n)},{icon:'delete',t:'Delete',off:locked,go:()=>F.remove(p,names)}])}
function blankMenu(e,w){const p=F.path(),dir=F.get(p),status=i=>()=>w.querySelectorAll('.status button')[i]?.click();
 popup(e,[{icon:'sparkle',t:'AI actions',sub:()=>folderAI(p,dir)},{sep:1},{icon:'grid',t:'View',go:status(1)},{icon:'arrow_sort',t:'Sort by',go:status(0)},{icon:'arrow_clockwise',t:'Refresh',go:()=>X.changed()},{sep:1},
  p.length&&{icon:'clipboard_paste',t:'Paste',off:!F.hasClip(),go:()=>F.paste()},
  p.length&&{icon:'add',t:'New',sub:()=>[{icon:'folder_add',t:'Folder',go:()=>F.make(p,true)},{icon:'document_add',t:'Text document',go:()=>F.make(p)}]},
  p.length&&{icon:'window_console',t:'Open in Terminal',go:()=>X.terminalAt(p)},
  !p.length&&{icon:'hard_drive',t:'Manage disks',go:()=>OS.disks.manage()},
  {icon:'wrench',t:'Properties',go:()=>X.props(p.slice(0,-1),dir)}])}

/* Which real file is under the pointer? System icons, drives and the Recycle Bin keep their own menus. */
function target(el){const b=el.closest?.('.files button:not(.drive),#icons button.f');if(!b)return;
 if(b.closest('.files')){const p=F.path();if(p[0]==='Recycle Bin')return;const n=F.get(p)?.kids.find(k=>k.name===b.title);if(!n||n.vol)return;
  const sel=[...b.parentElement.querySelectorAll('button.sel')].map(x=>x.title);return{p,n,b,names:sel.includes(n.name)?sel:[n.name]}}
 const name=b.querySelector('span')?.textContent,n=F.get(['Desktop'])?.kids.find(k=>k.name===name);if(n&&document.querySelectorAll('#icons button.sel,#icons button.picked').length<2)return{p:['Desktop'],n,b,names:[name]}}
addEventListener('contextmenu',e=>{if(!(e.target instanceof Element)||document.body.dataset.s!=='desktop')return;
 if(e.target.closest('.ctx'))return e.preventDefault();
 const t=target(e.target),files=e.target.classList.contains('files')&&F.path()[0]!=='Recycle Bin';if(!t&&!files)return hide();
 e.preventDefault();e.stopImmediatePropagation();
 if(!t)return blankMenu(e,e.target.closest('.win'));
 if(t.b.closest('.files')&&!t.b.classList.contains('sel'))t.b.click();
 t.names=t.names.length?t.names:[t.n.name];fileMenu(e,t.p,t.n,t.b,t.names)},true);
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;const path=e.ctrlKey&&e.shiftKey&&e.key.toLowerCase()==='c',info=e.altKey&&e.key==='Enter';if(!path&&!info)return;
 const t=target(document.activeElement);if(!t)return;e.preventDefault();e.stopImmediatePropagation();info?X.props(t.p,t.n):toClip('"'+full(t.p,t.n)+'"','Path copied.')},true)})();
