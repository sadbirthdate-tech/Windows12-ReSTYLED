(()=>{const $=id=>document.getElementById(id),D=OS.state.data,{apps,open,show,close,wins,ask}=OS.ui,bar=$('apps');
D.pins=D.pins||['explorer','browser','settings'];
const paint=()=>bar.querySelectorAll('[data-app]').forEach(b=>{const id=b.dataset.app;if(id!=='taskview')b.hidden=!D.pins.includes(id)&&!wins[id]});
const toggle=id=>{D.pins=D.pins.includes(id)?D.pins.filter(x=>x!==id):[...D.pins,id];OS.state.save();paint()};
function menu(e,id){e.preventDefault();e.stopPropagation();const w=wins[id];
 show(e.clientX,e.clientY,[[apps[id].name,()=>open(id)],[D.pins.includes(id)?'Unpin from taskbar':'Pin to taskbar',()=>toggle(id)],
 ...(id!=='explorer'&&Object.keys(wins).some(k=>k.split('#')[0]===id)?[['End task',()=>OS.endTask(id)]]:[]),...(w?[[w.classList.contains('min')?'Restore':'Minimize',()=>w.classList.contains('min')?(w.classList.remove('min'),open(id)):w.classList.add('min')]]:[]),['Task Manager',()=>open('taskmgr')],
 ...(w?[['Close window',()=>w.dirty?ask(['Close without saving'],()=>close(id)):close(id)]]:[])])}
bar.addEventListener('contextmenu',e=>{e.preventDefault();const b=e.target.closest('[data-app]');if(b&&apps[b.dataset.app])menu(e,b.dataset.app)});
$('left').addEventListener('contextmenu',e=>{const b=e.target.closest('.item'),id=b&&Object.keys(apps).find(k=>apps[k].name===b.title);if(id)menu(e,id)});
new MutationObserver(paint).observe($('stage'),{childList:true});paint();})();
