/* Window placement that survives desktop resizes, taskbar reordering, draggable and tear-off tabs */
(()=>{const $=id=>document.getElementById(id),D=OS.state.data,save=()=>OS.state.save(),{apps,open,close,wins,el}=OS.ui,stage=$('stage'),bar=$('apps');
/* Each window remembers where it was meant to be. Snapped edges are kept as fractions, others as pixels. */
const F=[0,.25,1/3,.34,.5,.66,2/3,.67,.75,1],keys=['left','top','width','height'],seen=new WeakMap;
const sig=w=>keys.map(k=>w.style[k]).join();
function axis(pos,len,full){const a=F.find(f=>Math.abs(pos-f*full)<3),b=F.find(f=>Math.abs(pos+len-f*full)<3);
 return a!==undefined&&b!==undefined?{a,b}:{pos,len,end:b===1}}
const solve=(v,full)=>{if('a'in v)return[v.a*full,(v.b-v.a)*full];const len=Math.min(v.len,full);return[Math.max(0,Math.min(v.end?full-len:v.pos,full-len)),len]};
let W=stage.clientWidth,H=stage.clientHeight;
function note(w){const [l,t,wd,ht]=keys.map(k=>parseFloat(w.style[k]));if([l,t,wd,ht].some(Number.isNaN)||!W||!H)return;seen.set(w,{sig:sig(w),x:axis(l,wd,W),y:axis(t,ht,H)})}
function place(w){const s=seen.get(w);if(!s||!W||!H)return;const [l,wd]=solve(s.x,W),[t,ht]=solve(s.y,H);Object.assign(w.style,{left:l+'px',top:t+'px',width:wd+'px',height:ht+'px'});s.sig=sig(w)}
const styles=new MutationObserver(m=>{if(stage.clientWidth!==W||stage.clientHeight!==H)return;for(const {target:w} of m)if(seen.get(w)?.sig!==sig(w))note(w)});
const adopt=w=>{if(!w.classList?.contains('win')||w.parentElement!==stage)return;W||=stage.clientWidth;H||=stage.clientHeight;note(w);styles.observe(w,{attributes:true,attributeFilter:['style']})};
new MutationObserver(m=>{for(const r of m){r.addedNodes.forEach(adopt);if(r.removedNodes.length)bar.querySelectorAll('[data-clone]').forEach(x=>wins[x.dataset.app]||x.remove())}}).observe(stage,{childList:true});
stage.querySelectorAll(':scope>.win').forEach(adopt);
new ResizeObserver(()=>{if(!stage.clientWidth||!stage.clientHeight)return;W=stage.clientWidth;H=stage.clientHeight;stage.querySelectorAll(':scope>.win').forEach(place)}).observe(stage);
/* extra windows of an app: "explorer#2" and so on */
OS.register=id=>{const base=id.split('#')[0];if(!apps[id])Object.defineProperty(apps,id,{value:{...apps[base]},configurable:true,enumerable:false});
 if(!bar.querySelector(`[data-app="${id}"]`)){const b=el('button','',`<img src="assets/icons/${base}.svg" alt="">`);b.dataset.app=id;b.dataset.clone=1;b.title=apps[id].name;b.setAttribute('aria-label',apps[id].name);b.onclick=()=>{const w=wins[id];w&&w.classList.contains('top')&&!w.classList.contains('min')?w.classList.add('min'):open(id)};bar.append(b)}};
const clone=base=>{let n=1,id=base;while(wins[id])id=base+'#'+ ++n;if(id!==base)OS.register(id);open(id);return wins[id]};
/* swallow the click that follows a drag */
const eat=()=>{const f=e=>{e.stopPropagation();e.preventDefault()};addEventListener('click',f,true);setTimeout(()=>removeEventListener('click',f,true))};
function dragging(e,{move,drop}){const sx=e.clientX,sy=e.clientY;let on=false;
 const mv=m=>{if(!on&&Math.hypot(m.clientX-sx,m.clientY-sy)<6)return;on=true;move(m)};
 const up=u=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);if(on){eat();drop(u,u.type==='pointerup')}};
 addEventListener('pointermove',mv);addEventListener('pointerup',up);addEventListener('pointercancel',up)}
/* taskbar: drag app icons to reorder. Start and Task view stay put. */
const fixed=b=>!b.dataset.app||b.dataset.app==='taskview';
for(const id of D.order||['explorer','browser','settings','notepad','terminal','taskmgr','photos','calculator']){const b=bar.querySelector(`[data-app="${id}"]`);if(b)bar.append(b)}
bar.addEventListener('dragstart',e=>e.preventDefault());
/* like Windows 11: the icon follows the pointer and its neighbours slide out of the way */
bar.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(e.button||!b||fixed(b))return;let list,mid,from,to,step;
 dragging(e,{move:m=>{if(!list){list=[...bar.children].filter(o=>!fixed(o)&&o.offsetWidth);from=to=list.indexOf(b);mid=list.map(o=>{const r=o.getBoundingClientRect();return r.left+r.width/2});step=list.length>1?mid[1]-mid[0]:0;list.forEach(o=>o.classList.add('slide'));b.classList.add('lifted')}
   const dx=Math.max(mid[0]-mid[from],Math.min(mid.at(-1)-mid[from],m.clientX-e.clientX)),at=mid[from]+dx;to=mid.reduce((best,x,i)=>Math.abs(x-at)<Math.abs(mid[best]-at)?i:best,0);
   list.forEach((o,i)=>o.style.translate=o===b?dx+'px':i>from&&i<=to?-step+'px':i<from&&i>=to?step+'px':'0px')},
  drop:()=>{const target=list[to];list.forEach(o=>{o.classList.remove('slide','lifted');o.style.translate=''});if(to!==from)bar.insertBefore(b,to>from?target.nextSibling:target);
   b.animate([{transform:'scale(1.15)'},{transform:'none'}],{duration:200,easing:'ease-out'});D.order=[...bar.children].filter(o=>!fixed(o)).map(o=>o.dataset.app);save()}})});
/* keep the selected Settings / Task Manager section visible in a narrow title bar */
const reveal=()=>document.querySelectorAll('.win .chrome .pills').forEach(p=>{const on=p.querySelector('[aria-pressed=true]');if(on)p.scrollLeft=on.offsetLeft-p.offsetLeft-(p.clientWidth-on.offsetWidth)/2});
const sizes=new ResizeObserver(()=>setTimeout(reveal,400));new MutationObserver(()=>stage.querySelectorAll(':scope>.win').forEach(w=>sizes.observe(w))).observe(stage,{childList:true});
addEventListener('click',()=>setTimeout(reveal,400));
/* tabs: reorder, move to another window of the same app, or tear off into a new one */
addEventListener('dragstart',e=>{if(e.target.closest?.('.win .title .tabs'))e.preventDefault()},true);
addEventListener('pointerdown',e=>{const tab=e.target.closest?.('.win .title .tabs>.tab'),src=tab?.closest('.win');if(e.button||!src?.tabsApi||tab.contains(e.target.closest('span'))&&e.target!==tab)return;
 const from=[...tab.parentElement.children].indexOf(tab),base=src.dataset.id;let ghost;
 dragging(e,{move:m=>{if(!ghost){ghost=el('div','ghost');ghost.textContent=tab.title;document.body.append(ghost)}ghost.style.left=m.clientX+12+'px';ghost.style.top=m.clientY+12+'px'},
  drop:(u,ok)=>{ghost.remove();if(!ok)return;const hit=document.elementFromPoint(u.clientX,u.clientY),dst=hit?.closest('.win'),strip=hit?.closest('.win .title');
   if(strip&&dst.dataset.id===base&&dst.tabsApi){const tabs=[...dst.querySelectorAll('.title .tabs>.tab')];let at=tabs.findIndex(t=>{const r=t.getBoundingClientRect();return u.clientX<r.left+r.width/2});if(at<0)at=tabs.length;
    if(dst===src){if(at>from)at--;if(at!==from)src.tabsApi.move(from,at);return}
    const data=src.tabsApi.take(from);dst.tabsApi.add(data,at);if(!src.tabsApi.count())shut(src);dst.dispatchEvent(new PointerEvent('pointerdown'));return}
   if(src.tabsApi.count()<2)return;const data=src.tabsApi.take(from),w=clone(base),R=stage.getBoundingClientRect();w.tabsApi.add(data,0,true);
   w.style.left=Math.max(0,Math.min(u.clientX-R.left-120,stage.clientWidth-w.offsetWidth))+'px';w.style.top=Math.max(0,Math.min(u.clientY-R.top-16,stage.clientHeight-w.offsetHeight))+'px'}})});
const shut=w=>{const id=Object.keys(wins).find(k=>wins[k]===w);id&&close(id)};
})();
