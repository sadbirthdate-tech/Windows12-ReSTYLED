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
addEventListener('contextmenu',e=>{const el=e.target;if(!(el instanceof Element)||document.body.dataset.s!=='desktop')return;let items;
 const field=el.closest('textarea,input:not([type=range])'),file=el.closest('button.file'),w=el.closest('.win');
 if(field&&!field.closest('.files,#icons'))items=textMenu(field);
 else if(file)items=startFile(file);
 else if(w){const id=w.dataset.id,press=l=>()=>w.querySelector(`[aria-label="${l}"]`).click();
  if(id==='browser'&&(el.closest('.body')||el.closest('.tab')))items=pageMenu(w,el);
  else if(id==='photos'&&el.closest('.body'))items=['Previous','Next','Zoom in','Zoom out','Set as wallpaper'].map(l=>[l,press(l)]);
  else if(el.closest('.body')&&id!=='explorer'){const s=String(getSelection()),[mi,mx,x]=w.querySelectorAll('.title>button');items=[...(s?[['Copy',()=>copyText(s)]]:[]),['Minimize',()=>mi.click()],[w.classList.contains('max')?'Restore':'Maximize',()=>mx.click()],['Close',()=>x.click()]]}}
 if(!items)return;e.preventDefault();e.stopPropagation();show(e.clientX,e.clientY,items)},true)})();
