/* Right-click menus for places that had none. Capture phase, so it runs before the desktop's blanket block. */
(()=>{const {show,wins,apps,open,close,ask}=OS.ui,F=OS.fsapi,D=OS.state.data;
const copyText=v=>navigator.clipboard.writeText(v).catch(()=>OS.notify('Clipboard','Press Ctrl+C to copy.'));
function textMenu(t){const a=t.selectionStart,b=t.selectionEnd,sel=b>a,run=fn=>()=>{t.focus();t.setSelectionRange(a,b);fn()},cmd=c=>run(()=>document.execCommand(c));
 const paste=run(async()=>{try{const v=await navigator.clipboard.readText();t.focus();document.execCommand('insertText',false,v)}catch{OS.notify('Clipboard','Press Ctrl+V to paste.')}});
 return[['Undo',cmd('undo')],...(sel?[['Cut',cmd('cut')],['Copy',cmd('copy')]]:[]),['Paste',paste],['Select all',()=>{t.focus();t.select()}]]}
function startFile(x){const name=x.querySelector('b').textContent,where=x.querySelector('small').textContent,p=where==='This PC'?[]:where.split(' › '),n=F.get(p)?.kids.find(k=>k.name===name);if(!n)return;
 return[['Open',()=>x.click()],['Open file location',()=>{open('explorer');F.nav(p)}],['Delete',()=>{F.remove(p,[name]);x.remove()}]]}
function pageMenu(w,target){const b=w.web,tab=target.closest('.tab');
 if(tab){const i=[...tab.parentElement.children].indexOf(tab);return[['New tab',()=>b.open('home')],['Duplicate',()=>b.dup(i)],['Reload',()=>{b.select(i);b.reload()}],...(b.count()>1?[['Close',()=>b.close(i)]]:[])]}
 const link=target.closest('[data-url]');
 return[...(link?[['Open',()=>w.openUrl(link.dataset.url)],['Open in new tab',()=>b.open(link.dataset.url)],['Copy address',()=>copyText(link.dataset.url)]]:[]),...(b.canBack()?[['Back',b.back]]:[]),['Reload',b.reload],['Copy page address',()=>copyText(b.url())]]}
function appMenu(app,w,el,key){const sel=String(getSelection()),copySel=sel?[['Copy',()=>copyText(sel)]]:[],click=x=>()=>x.click();
 const text=x=>x.innerText.trim().replace(/\s*\n\s*/g,': ');
 if(app==='taskmgr'){const row=el.closest('tr[data-key]'),res=el.closest('.tm-res'),main=el.closest('.tm-main'),end=[...w.querySelectorAll('.tm-cmd>button')].find(x=>x.textContent.includes('End task')||x.title==='End task');
  const tab=n=>w.querySelector(`.pills [aria-label="${n}"]`)?.click();
  if(row){const id=row.dataset.key,name=row.cells[0].textContent,again=()=>[...w.querySelectorAll('tr[data-key]')].find(r=>r.dataset.key===id);
   again().dispatchEvent(new PointerEvent('pointerdown',{button:0,bubbles:true}));
   return[...(wins[id]?[['Switch to',()=>{wins[id]?.classList.remove('min');open(id)}]]:[]),['End task',()=>{again()?.dispatchEvent(new PointerEvent('pointerdown',{button:0,bubbles:true}));end?.click()}],['Copy name',()=>copyText(name)]]}
  if(res){const k=res.dataset.key;res.dispatchEvent(new PointerEvent('pointerdown',{button:0,bubbles:true}));res.click();return[['Copy name',()=>copyText(k)]]}
  if(main){const info=text(main.querySelector('header'))+'\n'+[...main.querySelectorAll('dl>div')].map(text).join('\n');return[['Copy details',()=>copyText(info)]]}
  const tr=el.closest('tr'),t=tr?.querySelector('button');
  if(t)return[[t.getAttribute('aria-pressed')==='true'?'Turn off at sign-in':'Turn on at sign-in',()=>{const n=tr.cells[0].textContent;[...w.querySelectorAll('tr')].find(r=>r.cells[0].textContent===n)?.querySelector('button')?.click()}]];
  return[...copySel,['Processes',()=>tab('Processes')],['Performance',()=>tab('Performance')],['Startup',()=>tab('Startup')]]}
 if(app==='calculator'){const out=w.querySelector('output');if(!out)return copySel.length?copySel:null;
  const type=k=>w.querySelector('.body').dispatchEvent(new KeyboardEvent('keydown',{key:k,bubbles:true}));
  return[['Copy result',()=>copyText(out.textContent)],['Paste',async()=>{try{for(const c of (await navigator.clipboard.readText()).trim())if(/[\d.+\-*/]/.test(c))type(c)}catch{OS.notify('Clipboard','Could not read the clipboard.')}}]]}
 if(app==='terminal'){const out=w.querySelector('.scroll.term'),i=w.querySelector('input');
  return[...copySel,['Paste',async()=>{try{const v=await navigator.clipboard.readText();i.focus();i.setRangeText(v.split('\n')[0],i.selectionStart,i.selectionEnd,'end')}catch{OS.notify('Clipboard','Press Ctrl+V to paste.')}}],['Copy all output',()=>copyText(out.textContent)],['Clear screen',()=>{out.textContent=''}]]}
 if(app==='settings'){const row=el.closest('.row'),sw=row?.querySelector('.switch'),h=el.closest('.about');
  return[...copySel,...(sw?[[sw.getAttribute('aria-pressed')==='true'?'Turn off':'Turn on',click(sw)]]:[]),...(h?[['Copy all device details',click(h.querySelector(':scope>button'))]]:[]),...(row?[['Copy this setting',()=>copyText(text(row))]]:[]),['Search settings',click(w.querySelector('.mag'))]]}
 if(app==='explorer'){const side=el.closest('.side button');return side?[['Open',click(side)]]:null}
 return copySel.length?copySel:null}
addEventListener('contextmenu',e=>{const el=e.target;if(!(el instanceof Element)||document.body.dataset.s!=='desktop')return;let items;
 const field=el.closest('textarea,input:not([type=range])'),file=el.closest('button.file'),w=el.closest('.win');
 if(field&&!field.closest('.files,#icons'))items=textMenu(field);
 else if(file)items=startFile(file);
 else if(w){const id=w.dataset.id,press=l=>()=>w.querySelector(`[aria-label="${l}"]`).click();
  if(id==='browser'&&(el.closest('.body')||el.closest('.tab')))items=pageMenu(w,el);
  else if(id==='photos'&&el.closest('.body'))items=['Previous','Next','Zoom in','Zoom out','Set as wallpaper'].map(l=>[l,press(l)]);
  else if(el.closest('.body')){const key=Object.keys(wins).find(k=>wins[k]===w)||'';items=appMenu(key.split('#')[0],w,el,key);
   /* inside a window the title bar menu never applies: show the app's menu, or nothing */
   if(!items){if(key.startsWith('explorer'))return;e.preventDefault();e.stopPropagation();document.getElementById('menu').hidden=true;return}}}
 if(!items)return;e.preventDefault();e.stopPropagation();show(e.clientX,e.clientY,items)},true)})();
