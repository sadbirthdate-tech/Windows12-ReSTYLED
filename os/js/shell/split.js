/* Shared-edge resize for tiled windows: drag a seam to resize both sides, or a junction to resize all */
(()=>{const stage=document.getElementById('stage'),T=6,MW=320,MH=160;let busy=false,queued=false;
const layer=document.createElement('div');stage.append(layer);
const box=w=>({w,l:w.offsetLeft,t:w.offsetTop,r:w.offsetLeft+w.offsetWidth,b:w.offsetTop+w.offsetHeight});
function seams(){const list=[...stage.querySelectorAll(':scope>.win:not(.min):not(.max)')].filter(w=>w.offsetParent).map(box),out=[];
 for(const [axis,lo,hi,a,z] of [['x','l','r','t','b'],['y','t','b','l','r']])for(const A of list)for(const B of list){
  if(A===B||Math.abs(A[hi]-B[lo])>T)continue;const from=Math.max(A[a],B[a]),to=Math.min(A[z],B[z]);if(to-from<80)continue;
  let s=out.find(s=>s.axis===axis&&Math.abs(s.at-A[hi])<=T&&from<=s.to+T&&to>=s.from-T);
  if(!s)out.push(s={axis,at:A[hi],from,to,before:new Set(),after:new Set()});
  s.from=Math.min(s.from,from);s.to=Math.max(s.to,to);s.before.add(A.w);s.after.add(B.w)}
 return out}
const zOf=list=>Math.max(...list.flatMap(s=>[...s.before,...s.after]).map(w=>+w.style.zIndex||0));
function handle(cls,css,list){const h=document.createElement('i');h.className='seam '+cls;Object.assign(h.style,css,{zIndex:zOf(list)});h.onpointerdown=e=>start(e,list);layer.append(h)}
function paint(){queued=false;if(busy)return;const s=seams();layer.replaceChildren();
 for(const m of s)handle(m.axis,m.axis==='x'?{left:m.at-5+'px',top:m.from+'px',height:m.to-m.from+'px'}:{top:m.at-5+'px',left:m.from+'px',width:m.to-m.from+'px'},[m]);
 const seen=[];for(const v of s.filter(m=>m.axis==='x'))for(const h of s.filter(m=>m.axis==='y'))if(v.at>=h.from-T&&v.at<=h.to+T&&h.at>=v.from-T&&h.at<=v.to+T){
  if(seen.some(p=>Math.abs(p[0]-v.at)<=T&&Math.abs(p[1]-h.at)<=T))continue;seen.push([v.at,h.at]);
  handle('j',{left:v.at-9+'px',top:h.at-9+'px'},s.filter(m=>m.axis==='x'?Math.abs(m.at-v.at)<=T:Math.abs(m.at-h.at)<=T))}}
function start(e,list){if(e.button)return;e.preventDefault();e.stopPropagation();busy=true;const h=e.target,sx=e.clientX,sy=e.clientY;h.setPointerCapture(e.pointerId);h.classList.add('on');
 const parts=list.map(m=>({m,before:[...m.before].map(box),after:[...m.after].map(box)}));
 parts.forEach(p=>[...p.before,...p.after].forEach(o=>{o.w.style.transition='none';o.w.style.minWidth=o.w.style.minHeight='0'}));
 h.onpointermove=ev=>{for(const axis of ['x','y']){const ps=parts.filter(p=>p.m.axis===axis);if(!ps.length)continue;
   const x=axis==='x',min=x?MW:MH,lo=x?'l':'t',hi=x?'r':'b',low=Math.min(0,...ps.flatMap(p=>p.before.map(o=>min-(o[hi]-o[lo])))),high=Math.max(0,Math.min(...ps.flatMap(p=>p.after.map(o=>o[hi]-o[lo]-min)))),d=Math.max(low,Math.min(high,x?ev.clientX-sx:ev.clientY-sy));
   for(const p of ps){for(const o of p.before)o.w.style[x?'width':'height']=o[hi]-o[lo]+d+'px';for(const o of p.after){o.w.style[x?'left':'top']=o[lo]+d+'px';o.w.style[x?'width':'height']=o[hi]-o[lo]-d+'px'}}
   if(h.classList.contains(axis)||h.classList.contains('j'))h.style[x?'left':'top']=ps[0].m.at+d-(h.classList.contains('j')?9:5)+'px'}};
 h.onpointerup=h.onpointercancel=()=>{busy=false;parts.forEach(p=>[...p.before,...p.after].forEach(o=>o.w.style.transition=''));paint()}}
const later=()=>{if(!queued){queued=true;setTimeout(paint,260)}};
new MutationObserver(m=>{if(m.some(r=>!layer.contains(r.target)))later()}).observe(stage,{subtree:true,childList:true,attributes:true,attributeFilter:['style','class']});
addEventListener('resize',later)})();
