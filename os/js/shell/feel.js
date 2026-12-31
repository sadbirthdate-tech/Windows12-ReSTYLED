/* Simulated interactions: layout strip, fill-the-other-half, writing tools, swipeable island */
(()=>{const stage=document.getElementById('stage'),shell=document.getElementById('shell'),D=OS.state.data,{wins,apps,el}=OS.ui;
const strip=el('div');strip.id='layouts';strip.hidden=true;shell.append(strip);
const sets=[[[0,0,.5,1],[.5,0,.5,1]],[[0,0,1,.5],[0,.5,1,.5]],[[0,0,.5,.5],[.5,0,.5,.5],[0,.5,.5,.5],[.5,.5,.5,.5]],[[0,0,.66,1],[.66,0,.34,1]]];
const cells=sets.flatMap(s=>{const box=el('div');strip.append(box);return s.map(r=>{const c=el('i');Object.assign(c.style,{left:r[0]*100+'%',top:r[1]*100+'%',width:r[2]*100+'%',height:r[3]*100+'%'});box.append(c);return[c,r]})});
OS.layouts=(m,W,H)=>{if(!m){strip.hidden=true;return}const is=document.getElementById('island');if(is)is.hidden=true;strip.hidden=!(m.clientY<130&&Math.abs(m.clientX-innerWidth/2)<300);let hit=null;for(const [c,r] of cells){const b=c.getBoundingClientRect(),on=!strip.hidden&&m.clientX>=b.left&&m.clientX<=b.right&&m.clientY>=b.top&&m.clientY<=b.bottom;c.classList.toggle('on',on);if(on)hit=[r[0]*W,r[1]*H,r[2]*W,r[3]*H]}return hit};
let pop;const shut=()=>{pop?.remove();pop=null;stage.querySelectorAll('.win.offered').forEach(o=>o.classList.remove('offered'))};
OS.fill=(w,[x,y,sw,sh])=>{shut();const W=stage.clientWidth,H=stage.clientHeight,half=sw>=W-1?[0,y?0:H/2,W,H/2]:sh>=H-1?[x?0:sw,0,W-sw,H]:null,others=Object.entries(wins).filter(([,o])=>o!==w&&!o.classList.contains('min'));if(!half||!others.length)return;
 pop=el('div');pop.id='fill';Object.assign(pop.style,{left:half[0]+8+'px',top:half[1]+8+'px',width:half[2]-16+'px',height:half[3]-16+'px'});
 pop.innerHTML='<h3>Fill the other half</h3><p>Choose a window, or press Esc to leave it empty</p><div></div>';
 for(const [id,o] of others){const b=el('button'),view=el('span'),name=el('b'),copy=o.cloneNode(true),k=Math.min(220/o.offsetWidth,140/o.offsetHeight);name.textContent=apps[id].name;
  copy.classList.remove('min','max','top');copy.removeAttribute('data-id');copy.inert=true;copy.querySelectorAll('.g,[id]').forEach(n=>n.matches('.g')?n.remove():n.removeAttribute('id'));copy.querySelectorAll('textarea').forEach((t,i)=>t.value=o.querySelectorAll('textarea')[i].value);
  Object.assign(copy.style,{left:0,top:0,width:o.offsetWidth+'px',height:o.offsetHeight+'px',transform:`scale(${k})`,transformOrigin:'0 0',transition:'none',zIndex:0});view.style.width=o.offsetWidth*k+'px';view.style.height=o.offsetHeight*k+'px';view.append(copy);b.append(view,name);
  b.onclick=()=>{o.dataset.free=o.offsetWidth+','+o.offsetHeight;Object.assign(o.style,{left:half[0]+'px',top:half[1]+'px',width:half[2]+'px',height:half[3]+'px',minHeight:'0',minWidth:'0'});o.classList.remove('max');shut();o.dispatchEvent(new PointerEvent('pointerdown'))};pop.lastChild.append(b);o.classList.add('offered')}
 stage.append(pop)};
addEventListener('pointerdown',e=>{if(pop&&!pop.contains(e.target))shut()},true);addEventListener('keydown',e=>{if(e.key==='Escape')shut()});
const tools=()=>{for(const t of stage.querySelectorAll(':scope>.win textarea')){const host=t.parentElement;const win=host.closest('.win');if(win.querySelector('.writer'))continue;const bar=el('div','writer'),out=el('p');out.hidden=true;
 for(const [n,fn] of [['Summarize',v=>v.split(/(?<=[.!?])\s+/)[0]],['Rewrite',v=>v.charAt(0).toUpperCase()+v.slice(1)],['Continue',()=>'…and the next step is to share this with the team.']]){const b=el('button');b.innerHTML=`✦<span> ${n}</span>`;b.title=n;b.setAttribute('aria-label',n);b.onclick=()=>{out.hidden=false;out.textContent='Thinking…';setTimeout(()=>out.textContent=t.value.trim()||n==='Continue'?'Demo suggestion: '+fn(t.value.trim()):'Type something first.',700)};bar.append(b)}
 const title=win.querySelector('.np-title');if(title){title.append(bar);t.before(out)}else t.before(bar,out)}document.body.classList.toggle('no-writer',!!D.ai&&!D.ai.writing)};
new MutationObserver(tools).observe(stage,{childList:true,subtree:true});
const i=document.getElementById('island');let y=null;i.addEventListener('pointerdown',e=>y=e.clientY);i.addEventListener('pointermove',e=>{if(y!==null)i.style.translate=`0 ${Math.max(-60,Math.min(60,e.clientY-y))}px`});
for(const n of ['pointerup','pointercancel'])i.addEventListener(n,()=>{y=null;i.style.translate=''});})();
