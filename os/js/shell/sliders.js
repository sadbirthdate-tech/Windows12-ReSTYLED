(()=>{const paint=i=>i.style.setProperty('--v',(i.value-(+i.min||0))/((+i.max||100)-(+i.min||0)));
const all=n=>n.querySelectorAll&&(n.matches('input[type=range]')?[n]:n.querySelectorAll('input[type=range]')).forEach(paint);
addEventListener('input',e=>{if(e.target.type==='range')paint(e.target)},true);
new MutationObserver(m=>m.forEach(r=>r.addedNodes.forEach(all))).observe(document.body,{childList:true,subtree:true});all(document.body)})();
