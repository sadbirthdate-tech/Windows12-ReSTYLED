(()=>{const $=id=>document.getElementById(id),D=OS.state.data,save=()=>OS.state.save(),{apps,open,el,wins,close}=OS.ui,stage=$('stage'),body=document.body;
let desks=['Desktop 1'],cur=0,mode=null,pick=0;
const over=el('div');over.id='over';over.hidden=true;$('shell').append(over);
const desk=w=>+w.dataset.desk||0;
function paint(){for(const w of Object.values(wins))w.classList.toggle('off',desk(w)!==cur)}
function go(n){if(n<0||n>=desks.length||n===cur)return;const dir=n>cur?1:-1;cur=n;paint();for(const w of Object.values(wins))if(desk(w)!==cur)w.classList.remove('top');
 if(!body.classList.contains('no-anim'))stage.animate([{transform:`translateX(${dir*30}%)`,opacity:.3},{transform:'none',opacity:1}],{duration:500,easing:'cubic-bezier(.2,.85,.2,1)'})}
new MutationObserver(m=>{for(const r of m){for(const w of r.addedNodes||[])if(w.classList?.contains('win')){w.dataset.desk??=cur;watch.observe(w,{attributes:true,attributeFilter:['class']})}}}).observe(stage,{childList:true});
const watch=new MutationObserver(m=>{for(const {target:w} of m)if(w.classList.contains("top")&&w.classList.contains("off"))go(desk(w))});
function thumb(id,click){const w=wins[id],b=el('button','thumb'),box=el('div'),c=w.cloneNode(true);c.classList.remove('min','off');c.inert=true;const W=w.offsetWidth,H=w.offsetHeight;
 c.style.width=W+'px';c.style.height=H+'px';box.style.cssText=`width:${W*.22}px;height:${H*.22}px`;box.append(c);const t=el('span');t.textContent=apps[id].name;b.append(box,t);b.onclick=click;b.dataset.id=id;return b}
const hide=()=>{mode=null;over.hidden=true;over.replaceChildren()};
const front=id=>{hide();go(desk(wins[id]));open(id)};
function switcher(step){const ids=Object.keys(wins).sort((a,b)=>wins[b].style.zIndex-wins[a].style.zIndex);if(!ids.length)return;
 pick=mode==='alt'?(pick+step+ids.length)%ids.length:(ids.length+step)%ids.length;mode='alt';over.hidden=false;const row=el('div','thumbs');ids.forEach((id,i)=>{const t=thumb(id,()=>front(id));t.classList.toggle('on',i===pick);row.append(t)});over.replaceChildren(row)}
function view(){mode='view';over.hidden=false;const row=el('div','thumbs'),bar=el('div','desks');
 for(const id in wins)if(desk(wins[id])===cur){const t=thumb(id,()=>front(id));t.draggable=true;t.ondragstart=e=>e.dataTransfer.setData('text',id);row.append(t)}
 if(!row.children.length)row.textContent='No open windows';
 desks.forEach((name,i)=>{const d=el('div',i===cur?'on':''),n=el('button');n.textContent=name;n.title='Double-click or press F2 to rename';d.append(n);
  const rename=()=>{clearTimeout(n.wait);const f=el('input');f.value=desks[i];f.setAttribute('aria-label','Desktop name');n.replaceWith(f);f.focus();f.select();f.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter'){desks[i]=f.value.trim()||desks[i];view()}if(e.key==='Escape')view()}};
  n.onclick=()=>{n.wait=setTimeout(()=>{go(i);view()},200)};n.ondblclick=rename;n.onkeydown=e=>{if(e.key==='F2')rename()};
  d.ondragover=e=>e.preventDefault();d.ondrop=e=>{e.preventDefault();const w=wins[e.dataTransfer.getData('text')];if(w){w.dataset.desk=i;w.classList.remove('top');paint();view()}};
  if(desks.length>1){const x=el('button');x.textContent='✕';x.setAttribute('aria-label','Close '+name);x.onclick=()=>{const to=Math.max(0,i-1);for(const w of Object.values(wins)){const k=desk(w);if(k===i)w.dataset.desk=to;else if(k>i)w.dataset.desk=k-1}desks.splice(i,1);if(cur>=i&&cur)cur--;paint();view()};d.append(x)}bar.append(d)});
 if(desks.length<6){const d=el('div'),a=el('button');a.textContent='+ New desktop';a.onclick=()=>{desks.push('Desktop '+(desks.length+1));view()};d.append(a);bar.append(d)}
 over.replaceChildren(row,bar)}
over.onclick=e=>{if(e.target===over)hide()};
const tv=el('button','','<img src="assets/icons/taskview.svg" alt="">');tv.title='Task view';tv.dataset.app='taskview';tv.setAttribute('aria-label','Task view');tv.onclick=()=>mode==='view'?hide():view();$('apps').insertBefore(tv,$('apps').children[1]);
addEventListener('keydown',e=>{if(body.dataset.s!=='desktop')return;
 if(e.altKey&&e.code==='KeyQ'){e.preventDefault();switcher(e.shiftKey?-1:1)}else if(e.ctrlKey&&e.altKey&&/Arrow(Left|Right)/.test(e.key)){e.preventDefault();e.stopImmediatePropagation();hide();go(cur+(e.key==='ArrowRight'?1:-1))}else if(e.key==='Escape'&&mode){e.stopImmediatePropagation();hide()}},true);
addEventListener('keyup',e=>{if(mode==='alt'&&e.key==='Alt'){e.preventDefault();const t=over.querySelector('.thumb.on');t?front(t.dataset.id):hide()}});
const docPath=(n,p=[])=>{const at=p.reduce((x,i)=>x.kids[i],D.fs);if(at===n)return p;for(let i=0;i<(at.kids?.length||0);i++){const r=docPath(n,[...p,i]);if(r)return r}};
const snapshot=()=>({desks,cur,panel:OS.panel.get(),wins:Object.entries(wins).sort((a,b)=>a[1].style.zIndex-b[1].style.zIndex).map(([id,w])=>({id,desk:desk(w),css:['left','top','width','height'].map(k=>w.style[k]),min:w.classList.contains('min'),max:w.classList.contains('max'),state:w.snap?.(),doc:id==='notepad'&&OS.doc?docPath(OS.doc):null}))});
OS.snapshot=()=>{D.session=snapshot();save()};
setInterval(()=>{if(body.dataset.s==='desktop')OS.snapshot()},2000);
addEventListener('pagehide',()=>{if(body.dataset.s==='desktop')OS.snapshot()});
OS.hibernate=()=>{D.hib=snapshot();
 save();OS.panel.set(null);Object.keys(wins).forEach(close);OS.go('shutdown')};
function resume(){const h=D.hib||(!Object.keys(wins).length&&D.session);if(!h)return;delete D.hib;save();Object.keys(wins).forEach(close);desks=h.desks;cur=0;
 for(const s of h.wins){if(s.id.includes('#'))OS.register(s.id);OS.doc=s.doc?s.doc.reduce((x,i)=>x.kids[i],D.fs):null;open(s.id);const w=wins[s.id];['left','top','width','height'].forEach((k,i)=>w.style[k]=s.css[i]);w.classList.toggle('min',s.min);w.classList.toggle('max',s.max);if(s.state)w.load?.(s.state);w.dataset.desk=s.desk}
 cur=h.cur;paint();OS.panel.set(h.panel)}
new MutationObserver(()=>{const s=body.dataset.s;if(s!=='desktop')hide();if(s==='off'||s==='firmware'){desks=['Desktop 1'];cur=0}if(s==='desktop')setTimeout(resume)}).observe(body,{attributeFilter:['data-s']});})();
