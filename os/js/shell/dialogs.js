/* Real dialogs: OS.dialog (modal or modeless), OS.confirm (replaces the one-button ask menus), OS.alertBox, Notepad find/replace and print */
(()=>{const shell=document.getElementById('shell'),{wins}=OS.ui;
const mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
/* opts: {title,text,fields:[{name,label,value,type}],buttons:[{label,primary,keep,run(vals)}],modeless} -> Promise of the clicked label (or null) */
OS.dialog=opts=>new Promise(res=>{const scrim=mk('div','dlg-scrim'),box=mk('div','dlg'),vals={},inputs={};box.setAttribute('role','dialog');box.setAttribute('aria-modal',opts.modeless?'false':'true');
 if(opts.modeless)scrim.classList.add('modeless');box.append(mk('h3','',opts.title||''));box.firstChild.id='dlg'+Date.now();box.setAttribute('aria-labelledby',box.firstChild.id);
 if(opts.text)box.append(mk('p','',opts.text));
 for(const f of opts.fields||[]){const l=mk('label',f.type==='checkbox'?'chk':'',f.type==='checkbox'?'':f.label),i=mk('input');i.type=f.type||'text';if(f.type==='checkbox'){i.checked=!!f.value;l.append(i,f.label)}else{i.value=f.value||'';l.append(i)}inputs[f.name]=i;box.append(l)}
 const row=mk('div','dlg-btns');let done=false;const read=()=>{for(const n in inputs)vals[n]=inputs[n].type==='checkbox'?inputs[n].checked:inputs[n].value;return vals};
 const end=v=>{if(done)return;done=true;document.removeEventListener('keydown',key,true);scrim.remove();res(v)};
 const btns=(opts.buttons||[{label:'OK',primary:true}]).map(b=>{const x=mk('button',b.primary?'primary':'',b.label);x.onclick=()=>{if(b.run)b.run(read());if(!b.keep)end(b.label)};row.append(x);return[x,b]});
 box.append(row);scrim.append(box);shell.append(scrim);
 const key=e=>{if(!scrim.isConnected)return;if(opts.modeless&&!scrim.contains(e.target))return;if(e.key==='Escape'){e.stopPropagation();e.preventDefault();end(null)}
  else if(e.key==='Enter'&&e.target.tagName!=='BUTTON'){const p=btns.find(([,b])=>b.primary);if(p){e.preventDefault();e.stopPropagation();p[0].click()}}
  else if(e.key==='Tab'&&!opts.modeless){const f=[...box.querySelectorAll('input,button')];const i=f.indexOf(document.activeElement);e.preventDefault();f[(i+(e.shiftKey?-1:1)+f.length)%f.length].focus()}};
 document.addEventListener('keydown',key,true);if(!opts.modeless)scrim.addEventListener('pointerdown',e=>{if(e.target===scrim)end(null)});
 (box.querySelector('input')||btns.find(([,b])=>b.primary)?.[0]||btns[0][0]).focus()});
OS.alertBox=(title,text)=>OS.dialog({title,text,buttons:[{label:'OK',primary:true}]});

/* The old ask([label],fn) menus become real confirmations. Unsaved Notepad text gets Save / Don't save / Cancel. */
const TEXT={'Delete permanently':['Delete permanently?','This item will be removed for good and can’t be restored.'],'Delete all permanently':['Empty the Recycle Bin?','All items in it will be removed for good.'],'Erase everything and reset':['Reset this PC?','Everything is erased and Windows starts setup again.'],'Close without saving':['Unsaved changes','Your changes will be lost if you close without saving.'],'Discard changes':['Unsaved changes','Your changes will be lost if you continue.']};
OS.confirm=(label,fn,info)=>{const np=wins.notepad,unsaved=np?.dirty&&(label==='Close without saving'||label==='Discard changes'||label.startsWith('Notepad has unsaved'));
 if(unsaved)return OS.dialog({title:'Do you want to save changes?',text:'Notepad has unsaved text.',buttons:[{label:'Save',primary:true},{label:'Don’t save'},{label:'Cancel'}]}).then(v=>{
  if(v==='Don’t save')fn();else if(v==='Save'){np.querySelector('.np-save')?.click();setTimeout(()=>{if(!wins.notepad?.dirty)fn()},50)}});
 const [title,text]=info?[info.title,info.text]:TEXT[label]||(label.startsWith('Notepad has unsaved')?['Unsaved text','Notepad has unsaved changes.']:[label+'?','']);
 return OS.dialog({title,text,buttons:[{label,primary:true},{label:'Cancel'}]}).then(v=>{if(v===label)fn()})};

/* Notepad: Find / Replace (modeless, Esc closes) */
let open;OS.findDlg=(t,mark,replace)=>{open?.click();const q={};
 const find=(from)=>{const s=q.find;if(!s)return false;const hay=q.case?t.value:t.value.toLowerCase(),nd=q.case?s:s.toLowerCase();let i=hay.indexOf(nd,from);if(i<0)i=hay.indexOf(nd,0);if(i<0)return false;t.focus();t.setSelectionRange(i,i+s.length);return true};
 const sync=v=>Object.assign(q,v);const sel=()=>{const s=t.value.slice(t.selectionStart,t.selectionEnd);return q.find&&(q.case?s===q.find:s.toLowerCase()===q.find.toLowerCase())};
 const btns=[{label:'Find next',primary:true,keep:true,run:v=>{sync(v);if(!find(t.selectionEnd))OS.notify('Notepad','Cannot find “'+v.find+'”.')}}];
 if(replace)btns.push({label:'Replace',keep:true,run:v=>{sync(v);if(sel()){t.setRangeText(v.rep,t.selectionStart,t.selectionEnd,'end');mark()}find(t.selectionEnd)}},
  {label:'Replace all',keep:true,run:v=>{sync(v);if(!v.find)return;const re=new RegExp(v.find.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),v.case?'g':'gi');let n=0;t.value=t.value.replace(re,()=>(n++,v.rep));mark();OS.notify('Notepad',n+' replaced.')}});
 btns.push({label:'Close'});const sel0=t.value.slice(t.selectionStart,t.selectionEnd);
 const p=OS.dialog({title:replace?'Replace':'Find',modeless:true,fields:[{name:'find',label:'Find what',value:sel0.includes('\n')?'':sel0},...(replace?[{name:'rep',label:'Replace with'}]:[]),{name:'case',label:'Match case',type:'checkbox'}],buttons:btns});
 open=document.querySelector('.dlg-scrim.modeless .dlg-btns button:last-child');p.then(()=>{open=null})};

/* Notepad: Print via a hidden frame */
OS.printText=(name,text)=>{const f=mk('iframe');f.style.cssText='position:fixed;width:0;height:0;border:0';document.body.append(f);const d=f.contentDocument;d.open();d.write('<title></title><pre style="font:12pt Consolas,monospace;white-space:pre-wrap"></pre>');d.close();d.title=name;d.querySelector('pre').textContent=text;
 try{f.contentWindow.focus();f.contentWindow.print()}catch{OS.alertBox('Print','Printing isn’t available in this browser.')}setTimeout(()=>f.remove(),60000)};
})();
/* Browser: find in page (highlights matches, Next / Previous) */
(()=>{const mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
OS.findIn=root=>{let hits=[],i=-1,last=null;const clear=()=>{root.querySelectorAll('mark.pf').forEach(m=>m.replaceWith(m.textContent));root.normalize();hits=[];i=-1};
 const run=q=>{clear();last=q;if(!q)return;const lo=q.toLowerCase(),w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),nodes=[];while(w.nextNode())nodes.push(w.currentNode);
  for(const n of nodes){const t=n.nodeValue,l=t.toLowerCase();let k=l.indexOf(lo);if(k<0)continue;const fr=document.createDocumentFragment();let p=0;while(k>=0){fr.append(t.slice(p,k));const m=mk('mark','pf',t.slice(k,k+q.length));fr.append(m);hits.push(m);p=k+q.length;k=l.indexOf(lo,p)}fr.append(t.slice(p));n.replaceWith(fr)}};
 const step=(v,d)=>{if(v.find!==last)run(v.find);if(!hits.length)return OS.notify('Microsoft Edge',v.find?'No matches for “'+v.find+'”.':'Type something to find.');hits[i]?.classList.remove('cur');i=(i+d+hits.length)%hits.length;hits[i].classList.add('cur');hits[i].scrollIntoView({block:'center'})};
 OS.dialog({title:'Find in page',modeless:true,fields:[{name:'find',label:'Find'}],buttons:[{label:'Next',primary:true,keep:true,run:v=>step(v,1)},{label:'Previous',keep:true,run:v=>step(v,-1)},{label:'Close'}]}).then(clear)}})();

/* Shared fake hardware, byte formatting, tabbed dialogs, file/drive Properties */
(()=>{const mk=OS.mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
OS.hw={pc:'DESKTOP-W12',cpu:'13th Gen Intel(R) Core(TM) i7-13700H',gpu:'NVIDIA GeForce RTX 4060 Laptop GPU',ramMaker:'Samsung',ramPart:'M425R2GA3BB0-CWM',disk:'Samsung SSD 980 PRO 512GB',wifi:'Intel(R) Wi-Fi 6E AX211 160MHz',eth:'Realtek PCIe 2.5GbE Family Controller'};
OS.fmtBytes=b=>b>=1e9?(b/1e9).toFixed(2)+' GB':b>=1e6?(b/1e6).toFixed(1)+' MB':b>=1e3?(b/1e3).toFixed(1)+' KB':b+' bytes';
const rows=(parent,list,cls)=>{const dl=mk('dl','dlg-rows'+(cls?' '+cls:''));for(const[k,v]of list){if(v==null)continue;dl.append(mk('dt','',k),mk('dd','',v))}parent.append(dl);return dl};OS.rows=rows;
OS.tabsDialog=({title,tabs,onApply,okLabel='OK'})=>new Promise(res=>{const scrim=mk('div','dlg-scrim'),box=mk('div','dlg tabs'),strip=mk('div','dlg-tabstrip'),panels=mk('div','dlg-panels'),row=mk('div','dlg-btns'),bt=[],pn=[];
 box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label',title);strip.setAttribute('role','tablist');
 const sel=i=>bt.forEach((b,k)=>{b.setAttribute('aria-selected',k===i);b.tabIndex=k===i?0:-1;pn[k].hidden=k!==i});
 tabs.forEach((t,i)=>{const b=mk('button','',t.name),p=mk('div','dlg-panel');b.setAttribute('role','tab');p.setAttribute('role','tabpanel');t.render(p);b.onclick=()=>sel(i);bt.push(b);pn.push(p);strip.append(b);panels.append(p)});sel(0);
 strip.onkeydown=e=>{const i=bt.indexOf(document.activeElement);if(i<0||!/Arrow(Left|Right)/.test(e.key))return;const k=(i+(e.key==='ArrowRight'?1:-1)+bt.length)%bt.length;sel(k);bt[k].focus()};
 let done=false;const end=v=>{if(done)return;done=true;document.removeEventListener('keydown',key,true);scrim.remove();res(v)};
 const key=e=>{if(!scrim.isConnected)return;if(e.key==='Escape'){e.preventDefault();e.stopPropagation();end(null)}};document.addEventListener('keydown',key,true);
 const ok=mk('button','primary',okLabel),no=mk('button','','Cancel'),ap=mk('button','','Apply');ok.onclick=()=>{onApply?.();end('ok')};no.onclick=()=>end(null);ap.onclick=()=>onApply?.();row.append(ok,no);if(onApply)row.append(ap);
 box.append(mk('h3','',title),strip,panels,row);scrim.append(box);document.getElementById('shell').append(scrim);ok.focus()});

/* i = {name,dir,type,opens,location,bytes,contains,created,modified,sys,ro,details,onApply} */
const when=t=>t?new Date(t).toLocaleString([],{dateStyle:'long',timeStyle:'short'}):'Not available';
OS.propsDialog=i=>{let ro=i.ro;const user='User';
 const general=p=>{const h=mk('div','pr-head'),im=mk('img');im.src='assets/icons/'+(i.dir?'explorer':/Photos/.test(i.opens)?'photos':'notepad')+'.svg';im.alt='';h.append(im,mk('b','',i.name));p.append(h);
  rows(p,[['Type of file:',i.type],['Opens with:',i.opens],['Location:',i.location],['Size:',i.bytes?OS.fmtBytes(i.bytes)+' ('+i.bytes.toLocaleString()+' bytes)':'0 bytes'],['Size on disk:',OS.fmtBytes(Math.ceil(i.bytes/4096)*4096)],['Contains:',i.contains],['Created:',when(i.created)],['Modified:',when(i.modified)],['Accessed:',when(Date.now())]],'pr-gen');
  const a=mk('div','pr-attr');a.append(mk('span','','Attributes:'));const l=mk('label','chk'),c=mk('input');c.type='checkbox';c.checked=ro;c.disabled=i.sys;c.onchange=()=>{ro=c.checked};l.append(c,'Read-only');a.append(l);
  if(i.sys)a.append(mk('small','','Protected by Windows'));p.append(a)};
 const security=p=>{p.append(mk('div','',`Object name: ${i.location}\\${i.name}`));const G=[['SYSTEM',['Full control','Modify','Read & execute','Read','Write']],['Administrators ('+OS.hw.pc+'\\Administrators)',['Full control','Modify','Read & execute','Read','Write']],[user+' ('+OS.hw.pc+'\\'+user+')',i.ro?['Read & execute','Read']:['Full control','Modify','Read & execute','Read','Write']],['Users ('+OS.hw.pc+'\\Users)',['Read & execute','Read']]];
  p.append(mk('div','pr-lab','Group or user names:'));const list=mk('div','pr-list');p.append(list);const perm=mk('div','pr-perm');const tbl=mk('div','pr-tbl');
  const show=k=>{[...list.children].forEach((b,j)=>b.setAttribute('aria-pressed',j===k));tbl.replaceChildren(...['Full control','Modify','Read & execute','Read','Write'].map(n=>{const r=mk('label','chk'),c=mk('input');c.type='checkbox';c.checked=G[k][1].includes(n);c.disabled=true;r.append(c,n);return r}));perm.firstChild.textContent='Permissions for '+G[k][0].split(' (')[0]};
  G.forEach((g,k)=>{const b=mk('button','',g[0]);b.onclick=()=>show(k);list.append(b)});perm.append(mk('div','pr-lab',''),tbl);p.append(perm);
  const ed=mk('button','','Edit…');ed.onclick=()=>OS.alertBox('Permissions','You need administrator rights to change permissions for this item.');p.append(ed);show(2)};
 const details=p=>rows(p,i.details,'pr-det');
 const prev=p=>{p.append(mk('p','','Previous versions come from File History or restore points.'),mk('div','pr-empty','There are no previous versions available.'))};
 return OS.tabsDialog({title:i.name+' Properties',tabs:[{name:'General',render:general},{name:'Security',render:security},{name:'Details',render:details},{name:'Previous Versions',render:prev}],onApply:i.sys?null:()=>{if(ro!==i.ro){i.ro=ro;i.onApply?.({readonly:ro})}}})};

/* Drive properties: capacity donut, tools, hardware. d = {letter,label,fs,size,used,disk} in GB */
OS.driveDialog=d=>{const free=Math.max(0,d.size-d.used),gb=v=>(v>=1000?(v/1000).toFixed(2)+' TB':v.toFixed(1)+' GB');
 const general=p=>{const h=mk('div','pr-head'),im=mk('img');im.src='assets/icons/drive.svg';im.alt='';h.append(im,mk('b','',d.label+' ('+d.letter+':)'));p.append(h);
  rows(p,[['Type:','Local Disk'],['File system:',d.fs],['Used space:',gb(d.used)],['Free space:',gb(free)],['Capacity:',gb(d.size)]],'pr-gen');
  const r=40,c=2*Math.PI*r,u=Math.min(1,d.used/d.size),svg=`<svg viewBox="0 0 100 100" class="donut" role="img" aria-label="${Math.round(u*100)}% used"><circle cx="50" cy="50" r="${r}" fill="none" stroke="#8892a855" stroke-width="14"/><circle cx="50" cy="50" r="${r}" fill="none" stroke="${u>.9?'#d13438':'#0a5be6'}" stroke-width="14" stroke-dasharray="${(c*u).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 50 50)"/><text x="50" y="55" text-anchor="middle" font-size="16" fill="currentColor">${Math.round(u*100)}%</text></svg>`;const w=mk('div','pr-donut');w.innerHTML=svg;p.append(w)};
 const tools=p=>{for(const[t,txt,msg]of[['Error checking','This option will check the drive for file system errors.','Windows successfully scanned the drive. No errors were found.'],['Optimize and defragment drive','Optimize your drive to help your computer run more efficiently.','The drive was optimized. Current status: OK (0% fragmented).'],['Backup','This option will back up your files.','Backup isn’t set up. Turn on File History in Settings to begin.']]){const b=mk('div','pr-tool');b.append(mk('b','',t),mk('p','',txt));const x=mk('button','',t==='Backup'?'Back up now':t==='Error checking'?'Check':'Optimize');x.onclick=()=>OS.alertBox(t,msg);b.append(x);p.append(b)}};
 const hardware=p=>{p.append(mk('div','pr-lab','All disk drives:'));const l=mk('div','pr-list');const b=mk('button','',d.disk||OS.hw.disk);b.setAttribute('aria-pressed','true');l.append(b);p.append(l);rows(p,[['Manufacturer:','(Standard disk drives)'],['Location:','PCI Slot 0 (PCI bus 4, device 0, function 0)'],['Device status:','This device is working properly.']],'pr-gen')};
 return OS.tabsDialog({title:d.label+' ('+d.letter+':) Properties',tabs:[{name:'General',render:general},{name:'Tools',render:tools},{name:'Hardware',render:hardware}]})};
})();
