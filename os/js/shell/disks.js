(()=>{const D=OS.state.data,save=()=>OS.state.save(),{apps,open,el,wins,show}=OS.ui,$=id=>document.getElementById(id);
const dir=(name,kids=[],sys)=>({name,kids,...(sys&&{sys})}),file=(name,text='')=>({name,text,sys:true});
const title=p=>`${p.label} (${p.letter}:)`,node=l=>D.fs.kids.find(k=>k.vol===l),all=()=>D.disks.flatMap(d=>d.parts),part=l=>all().find(p=>p.letter===l);
if(!D.disks){D.disks=[
 {model:'NVMe SSD',size:512,parts:[{kind:'efi',label:'System',size:.5},{kind:'vol',letter:'C',label:'Local Disk',fs:'NTFS',size:510.5,base:86},{kind:'rec',label:'Recovery',size:1}]},
 {model:'SATA SSD',size:1000,parts:[{kind:'vol',letter:'D',label:'Data',fs:'NTFS',size:600,base:212},{kind:'free',size:400}]}];
 D.fs.kids.push({name:'Local Disk (C:)',vol:'C',kids:[dir('Program Files',[dir('Edge',[],true),dir('Notepad',[],true)],true),dir('Users',[],true),dir('Windows',[dir('System32',[file('kernel.dll'),file('drivers.sys')],true),file('win.ini','[fonts]')],true)]},
  {name:'Data (D:)',vol:'D',kids:[dir('Backups'),dir('Games'),dir('Media',[{name:'readme.txt',text:'This drive is for your large files.'}])]});save()}
const bytes=n=>n.kids?n.kids.reduce((s,k)=>s+bytes(k),0):/\.(png|jpg)$/i.test(n.name)?2.4e6:/\.mp4$/i.test(n.name)?48e6:n.bytes??new Blob([n.text||'']).size;
// The user folders under This PC live on C:, so they count against it.
function used(l){const p=part(l),n=node(l);let b=n?bytes(n):0;if(l==='C')b+=D.fs.kids.filter(k=>!k.vol).concat((D.bin||[]).map(x=>x.node)).reduce((s,k)=>s+bytes(k),0);return Math.min(p.size,p.base+b/1e9)}
const gb=v=>v>=1000?+(v/1000).toFixed(2)+' TB':+v.toFixed(1)+' GB';
const meter=l=>{const p=part(l),r=used(l)/p.size,m=el('i','meter'+(r>.9?' full':''),'<i></i>');m.firstChild.style.width=Math.max(1,r*100)+'%';return m};
function tile(l){const p=part(l),x=el('button','drive','<img src="assets/icons/drive.svg" alt=""><span><b></b></span>'),s=x.lastChild;x.title=title(p);s.firstChild.textContent=title(p);s.append(meter(l),Object.assign(el('small'),{textContent:`${gb(p.size-used(l))} free of ${gb(p.size)}`}));return x}
const merge=d=>{for(let i=d.parts.length-1;i>0;i--)if(d.parts[i].kind==='free'&&d.parts[i-1].kind==='free'){d.parts[i-1].size+=d.parts[i].size;d.parts.splice(i,1)}};
function commit(msg){D.disks.forEach(merge);save();OS.fsapi.sync();wins.disks?.sync();msg&&OS.notify('Disk Management',msg)}
function dialog(w,head,text,fields,ok,done){const host=w.querySelector('.body');host.querySelector('.dk-dlg')?.remove();const box=el('div','dk-dlg'),card=el('div'),err=el('small'),foot=el('footer'),inputs={};
 box.setAttribute('role','dialog');box.setAttribute('aria-label',head);card.append(el('h3','',head),Object.assign(el('p'),{textContent:text}));
 for(const [k,label,v,type] of fields){const l=el('label'),i=el('input');i.type=type||'text';i.value=v;if(type==='number')i.step='any';l.append(label,i);card.append(l);inputs[k]=i}
 const go=el('button','ok',ok),no=el('button','','Cancel');no.onclick=()=>box.remove();go.onclick=()=>{const v=Object.fromEntries(Object.entries(inputs).map(([k,i])=>[k,i.value.trim()])),e=done(v);if(e)err.textContent=e;else box.remove()};
 box.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape')box.remove();if(e.key==='Enter'&&e.target.tagName==='INPUT')go.click()};
 foot.append(go,no);card.append(err,foot);box.append(card);host.append(box);(card.querySelector('input')||no).focus()}
const clean=s=>s.replace(/[\\/:]/g,'').slice(0,32)||'New Volume';
function rename(l,w){const p=part(l);dialog(w,'Rename drive','',[['label','Name',p.label]],'Rename',v=>{p.label=clean(v.label);node(l).name=title(p);commit()})}
function format(l,w){if(l==='C')return OS.notify('Disk Management','Windows is on C:, so it can’t be formatted.');const p=part(l);
 dialog(w,`Format ${title(p)}?`,'All files on this volume will be permanently erased.',[['label','Volume label',p.label]],'Format',v=>{p.label=clean(v.label);p.base=0;const n=node(l);n.kids=[];n.name=title(p);commit(title(p)+' was formatted.')})}
function create(d,f,w){const letter=[...'DEFGHIJKLMNOPQRSTUVWXYZ'].find(l=>!part(l));
 dialog(w,'New volume',`${gb(f.size)} unallocated. It will get the letter ${letter}:`,[['size','Size in GB',+f.size.toFixed(1),'number'],['label','Volume label','New Volume']],'Create',v=>{const s=+v.size;if(!(s>=1&&s<=f.size+.01))return `Enter a size from 1 to ${+f.size.toFixed(1)}.`;
  const p={kind:'vol',letter,label:clean(v.label),fs:'NTFS',size:Math.min(s,f.size),base:0},i=d.parts.indexOf(f);f.size-=p.size;d.parts.splice(i,f.size<.1?1:0,p);D.fs.kids.push({name:title(p),vol:letter,kids:[]});commit(title(p)+' is ready.')})}
function remove(d,p,w){dialog(w,`Delete ${title(p)}?`,'The volume and every file on it will be permanently erased. The space becomes unallocated.',[],'Delete volume',()=>{const t=title(p);D.fs.kids.splice(D.fs.kids.indexOf(node(p.letter)),1);d.parts[d.parts.indexOf(p)]={kind:'free',size:p.size};commit(t+' was deleted.')})}
function shrink(d,p,w){const max=Math.floor(p.size-used(p.letter)-1);if(max<1)return OS.notify('Disk Management','There is no free space to shrink.');
 dialog(w,'Shrink '+title(p),`You can free up to ${max} GB.`,[['size','GB to free',Math.floor(max/2),'number']],'Shrink',v=>{const s=+v.size;if(!(s>=1&&s<=max))return `Enter a size from 1 to ${max}.`;p.size-=s;d.parts.splice(d.parts.indexOf(p)+1,0,{kind:'free',size:s});commit()})}
function extend(d,p,w){const f=d.parts[d.parts.indexOf(p)+1];dialog(w,'Extend '+title(p),`${gb(f.size)} is available next to this volume.`,[['size','GB to add',+f.size.toFixed(1),'number']],'Extend',v=>{const s=+v.size;if(!(s>0&&s<=f.size+.01))return 'That is more than is available.';p.size+=Math.min(s,f.size);f.size-=s;if(f.size<.1)d.parts.splice(d.parts.indexOf(f),1);commit()})}
const explore=l=>{open('explorer');OS.fsapi.nav([node(l).name])};
function actions(d,p,w){if(p.kind==='free')return[['New volume',()=>create(d,p,w),true]];if(p.kind!=='vol')return[];const sys=p.letter==='C',next=d.parts[d.parts.indexOf(p)+1];
 return[['Open',()=>explore(p.letter),true],['Rename',()=>rename(p.letter,w),true],['Extend',()=>extend(d,p,w),next?.kind==='free'],['Shrink',()=>shrink(d,p,w),true],['Format',()=>format(p.letter,w),!sys],['Delete',()=>remove(d,p,w),!sys]]}
apps.disks={name:'Disk Management',w:820,h:460,mount(b,w){w.dataset.id='disks';const bar=el('nav','dk-bar'),list=el('div','dk-list');b.append(bar,list);let sel=null;
 const tools=()=>{const acts=sel?actions(...sel,w):[];bar.replaceChildren(...acts.map(([t,fn,on])=>{const x=el('button','',t);x.disabled=!on;x.onclick=fn;return x}));if(!acts.length)bar.textContent=sel?'This partition is protected by Windows.':'Select a volume or unallocated space.'};
 w.sync=()=>{if(sel&&!sel[0].parts.includes(sel[1]))sel=null;list.replaceChildren(...D.disks.map((d,i)=>{const row=el('section'),head=el('header','',`<b>Disk ${i}</b><small>${d.model} · ${gb(d.size)}</small>`),map=el('div','dk-map');
  map.append(...d.parts.map(p=>{const x=el('button','dk-part '+p.kind+(sel?.[1]===p?' on':''),'<b></b><small></small>');x.style.flexGrow=Math.sqrt(p.size);
   x.children[0].textContent=p.kind==='vol'?title(p):p.kind==='free'?'Unallocated':p.label;x.children[1].textContent=p.kind==='vol'?`${gb(p.size)} ${p.fs} · ${gb(p.size-used(p.letter))} free`:gb(p.size);x.title=x.children[0].textContent+', '+x.children[1].textContent;if(p.letter)x.append(meter(p.letter));
   x.onclick=()=>{sel=[d,p];w.sync()};x.ondblclick=()=>p.kind==='vol'?explore(p.letter):p.kind==='free'&&create(d,p,w);
   x.oncontextmenu=e=>{e.preventDefault();e.stopPropagation();sel=[d,p];w.sync();const a=actions(d,p,w).filter(a=>a[2]);a.length&&show(e.clientX,e.clientY,a)};return x}));row.append(head,map);return row}));tools()};w.sync()}};
const t=el('button','','<img src="assets/icons/drive.svg" alt="">');t.title='Disk Management';t.setAttribute('aria-label','Disk Management');t.dataset.app='disks';t.onclick=()=>{const x=wins.disks;x&&x.classList.contains('top')&&!x.classList.contains('min')?x.classList.add('min'):open('disks')};$('apps').append(t);
const manage=()=>open('disks');
OS.freeBytes=l=>{const p=part(l);return p?(p.size-used(l))*1e9:Infinity};OS.bytesOf=bytes;OS.disks={tile,explore,manage,menu:(l,x,y,w)=>show(x,y,[['Open',()=>explore(l)],['Rename',()=>rename(l,w)],...(l==='C'?[]:[['Format',()=>format(l,w)]]),['Properties',()=>{const p=part(l);OS.driveDialog({letter:l,label:p.label,fs:p.fs,size:p.size,used:used(l),disk:(D.disks.find(d=>d.parts.includes(p))||{}).model==='NVMe SSD'?OS.hw.disk:'Samsung SSD 870 EVO 1TB'})}],['Manage disks',manage]])};
})();
