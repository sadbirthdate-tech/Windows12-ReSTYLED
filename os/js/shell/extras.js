(()=>{const $=id=>document.getElementById(id),D=OS.state.data,save=()=>OS.state.save(),{apps,open,show,close,wins,ask,el}=OS.ui,stage=$('stage'),icons=$('icons'),menu=$('menu');
OS.pages={};let items=D.news?.items||[],state=items.length?'':'Loading news…';
const register=()=>items.forEach((n,i)=>OS.pages['story'+(i+1)]=[n.title,['home'],n.img,n.text,n.url]);register();
const read=k=>{open('browser');wins.browser.openUrl(k)};
function news(){const box=$('left').querySelector('.st-scroll');if(!box)return;box.querySelector('.news')?.remove();const n=el('div','news full','<h3>In the news · Wikipedia</h3>');
 items.forEach((x,i)=>{const b=el('button','','<img alt=""><span></span>');b.firstChild.src=x.img;b.lastChild.textContent=x.title;b.onclick=()=>read('story'+(i+1));n.append(b)});
 if(state){const m=el('button','',state);m.style.gridColumn='1/-1';m.onclick=load;n.append(m)}box.children[0].after(n);box.children[0].style.cssText='padding:0;height:auto;flex:none;overflow:visible';watch.takeRecords()}
const watch=new MutationObserver(()=>{news();if(Date.now()-(D.news?.at||0)>18e5)load()});watch.observe($('left').firstChild,{childList:true});
let busy=false;
async function feed(daysAgo){const d=new Date(Date.now()-daysAgo*864e5),p=v=>String(v).padStart(2,'0');
 const r=await fetch(`https://en.wikipedia.org/api/rest_v1/feed/featured/${d.getUTCFullYear()}/${p(d.getUTCMonth()+1)}/${p(d.getUTCDate())}`,{signal:AbortSignal.timeout(8000)});if(!r.ok)throw r.status;
 return((await r.json()).news||[]).map(n=>{const link=n.links?.find(l=>l.thumbnail);if(!link)return;const title=new DOMParser().parseFromString(n.story,'text/html').body.textContent.trim();
  return{title,img:link.thumbnail.source,text:(link.extract||'')+' — Wikipedia, CC BY-SA',url:link.content_urls?.desktop?.page}}).filter(Boolean).slice(0,6)}
async function load(){if(busy)return;busy=true;try{let got=await feed(0).catch(()=>[]);if(!got.length)got=await feed(1);if(!got.length)throw 0;items=got;state='';D.news={at:Date.now(),items};save();register()}
 catch(e){state='Couldn’t load news. Check your connection and select to retry.'}busy=false;news()}
/* battery: only a machine that reports battery behavior is treated as a laptop */
let bat=null;const tray=$('tray');function power(){const force=new URLSearchParams(location.search).get('device');if(force)D.laptop=force==='laptop';const laptop=D.laptop;tray.src=`assets/icons/tray${laptop?'':'-desktop'}.svg`;tray.style.width=laptop?'74px':'46px';tray.title=laptop?(bat?`Battery ${Math.round(bat.level*100)}%`:''):'Ethernet and volume'}
power();navigator.getBattery?.().then(b=>{bat=b;const check=()=>{const seen=!b.charging||b.level<1||(b.chargingTime>0&&isFinite(b.chargingTime));if(seen&&!D.laptop&&!new URLSearchParams(location.search).has('device')){D.laptop=true;save()}power()};['chargingchange','levelchange','chargingtimechange'].forEach(e=>b.addEventListener(e,check));check()}).catch(()=>{});
new MutationObserver(()=>{const box=$('right').firstChild;if(D.laptop&&bat&&!box.querySelector('.batt'))box.append(el('div','full batt',`Battery ${Math.round(bat.level*100)}%${bat.charging?', charging':''}`))}).observe($('right').firstChild,{childList:true});
/* desktop icon grid */
const V=D.view=D.view||{size:'Medium',auto:false,grid:true,show:true};D.iconPos=D.iconPos||{};
const dim=()=>{const f={Small:.8,Medium:1,Large:1.35}[V.size]*(D.prefs?.scale||1);return{f,w:Math.round(88*f),h:Math.round(86*f)}};
function layout(){const{f,w,h}=dim(),rows=Math.max(1,Math.floor((stage.clientHeight||innerHeight-54)/h)),used=new Set,list=[...icons.children];const W=stage.clientWidth||innerWidth,H=stage.clientHeight||innerHeight-54,cols=Math.max(1,Math.floor((W-16)/w)),
  loose=list.filter(b=>V.auto||!D.iconPos[b.textContent]),lines=Math.ceil(loose.length/cols),taken=list.filter(b=>!loose.includes(b)).map(b=>D.iconPos[b.textContent]);let k=0;
 const slot=()=>{for(;;k++){const r=Math.floor(k/cols),n=r<lines-1?cols:loose.length-r*cols||cols,p=[Math.round((W-Math.min(n,cols)*w)/2)+4+k%cols*w,H-12-(Math.max(lines,r+1)-r)*h];if(r>=lines||!taken.some(t=>Math.abs(t[0]-p[0])<w-8&&Math.abs(t[1]-p[1])<h-4)){k++;return p}}};
 icons.classList.toggle('none',!V.show);
 const free=()=>{let i=0;while(used.has(Math.floor(i/rows)+','+i%rows))i++;return[Math.floor(i/rows),i%rows]};
 list.forEach(b=>{const key=b.textContent;let p=!V.auto&&D.iconPos[key],c;if(p){c=[Math.round((p[0]-8)/w),Math.round((p[1]-8)/h)];if(V.grid){if(used.has(c+''))c=free();p=[8+c[0]*w,8+c[1]*h]}}else p=slot();if(c)used.add(c+'');
  Object.assign(b.style,{left:Math.max(0,Math.min(p[0],(stage.clientWidth||innerWidth)-w))+'px',top:Math.max(0,Math.min(p[1],(stage.clientHeight||innerHeight-54)-h))+'px',width:w-8+'px',height:h-4+'px'});b.style.setProperty('--ic',34*f+'px')})}
new MutationObserver(layout).observe(icons,{childList:true});new ResizeObserver(layout).observe(stage);
icons.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b||e.button)return;const sx=e.clientX,sy=e.clientY,x=b.offsetLeft,y=b.offsetTop;let moved=false;
 const move=m=>{const dx=m.clientX-sx,dy=m.clientY-sy;if(!moved&&Math.hypot(dx,dy)<5)return;moved=true;b.classList.add('drag');b.style.left=x+dx+'px';b.style.top=y+dy+'px'};
 const up=()=>{removeEventListener('pointermove',move);removeEventListener('pointerup',up);if(!moved)return;b.classList.remove('drag');
  if(V.auto){const{h,w}=dim(),list=[...icons.children].filter(n=>n!==b),rows=Math.floor(stage.clientHeight/h),i=Math.max(0,Math.round((b.offsetLeft-8)/w)*rows+Math.round((b.offsetTop-8)/h));icons.insertBefore(b,list[i]||null)}else{D.iconPos[b.textContent]=[b.offsetLeft,b.offsetTop];save()}layout();
  if(!V.auto&&V.grid){D.iconPos[b.textContent]=[b.offsetLeft,b.offsetTop];save()}};
 addEventListener('pointermove',move);addEventListener('pointerup',up)});
/* desktop menu */
const tick=(on,t)=>(on?'✓ ':'')+t,sub=(x,y,items)=>show(x,y,[...items,['‹ Back',()=>desktopMenu(x,y)]]);
function refresh(){icons.animate([{opacity:0},{opacity:1}],250);layout()}
function sort(by){const size=b=>(OS.fsapi.get(['Desktop'])?.kids.find(k=>k.name===b.textContent)?.text||'').length,type=b=>b.textContent.split('.')[1]||'';
 [...icons.children].sort((a,b)=>(by==='Size'?size(a)-size(b):by==='Item type'?type(a).localeCompare(type(b)):0)||a.textContent.localeCompare(b.textContent)).forEach(n=>icons.append(n));D.iconPos={};save();layout()}
function desktopMenu(x,y){const F=OS.fsapi,set=(k,v)=>{V[k]=v;if(k==='size'||(k==='auto'&&v))D.iconPos={};save();layout()};
 show(x,y,[['Full screen (OS shortcuts)',()=>OS.fullscreen()],['View ›',()=>sub(x,y,[...['Large','Medium','Small'].map(s=>[tick(V.size===s,s+' icons'),()=>set('size',s)]),[tick(V.auto,'Auto arrange icons'),()=>set('auto',!V.auto)],[tick(V.grid,'Align icons to grid'),()=>set('grid',!V.grid)],[tick(V.show,'Show desktop icons'),()=>set('show',!V.show)]])],
 ['Sort by ›',()=>sub(x,y,['Name','Size','Item type'].map(s=>[s,()=>sort(s)]))],['Refresh',refresh],
 ...(F.hasClip()?[['Paste',()=>F.paste(['Desktop'])]]:[]),...(D.bin.length?[['Undo delete',()=>F.restore([D.bin.at(-1).node.name])]]:[]),
 ['New ›',()=>sub(x,y,[['Folder',()=>F.make(['Desktop'],true)],['Text Document',()=>F.make(['Desktop'])]])],
 ['Open in Terminal',()=>F.terminalAt?F.terminalAt(['Desktop']):OS.fileOps.terminalAt(['Desktop'])],['Task Manager',()=>OS.ui.open('taskmgr')],
 ['Display settings',()=>settings('System')],['Personalize',()=>settings('Personalization')],
 ['Next desktop background',()=>{const a=['light','dark','dusk','meadow'];D.wall=a[(a.indexOf(document.body.dataset.wall)+1)%4];document.body.dataset.wall=D.wall;save()}],
 ['Open in Terminal',()=>{open('terminal');setTimeout(()=>{const i=wins.terminal.querySelector('[aria-label=Command]');i.value='cd Desktop';i.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter'}))},50)}]])}
function settings(p){D.page=p;if(wins.settings)close('settings');open('settings')}
stage.oncontextmenu=e=>{e.preventDefault();if(e.target===stage||e.target===icons)desktopMenu(e.clientX,e.clientY)};
/* window title bar menu */
function adjust(w,size){const o=[w.offsetLeft,w.offsetTop,w.offsetWidth,w.offsetHeight];let [l,t,W,H]=o;w.classList.remove('max');w.style.transition='none';document.body.style.cursor=size?'nwse-resize':'move';
 const put=()=>Object.assign(w.style,{left:l+'px',top:Math.max(0,t)+'px',width:Math.max(320,W)+'px',height:Math.max(320,H)+'px'});
 const move=e=>{const r=stage.getBoundingClientRect();if(size){W=e.clientX-r.left-l;H=e.clientY-r.top-t}else{l=e.clientX-r.left-W/2;t=e.clientY-r.top-20}put()};
 const key=e=>{const d={ArrowLeft:[-10,0],ArrowRight:[10,0],ArrowUp:[0,-10],ArrowDown:[0,10]}[e.key];if(d){if(size){W+=d[0];H+=d[1]}else{l+=d[0];t+=d[1]}put()}else if(e.key==='Escape'){[l,t,W,H]=o;put();end()}else if(e.key==='Enter')end();else return;e.preventDefault();e.stopImmediatePropagation()};
 const click=e=>{e.preventDefault();e.stopPropagation();end()};
 function end(){removeEventListener('pointermove',move);removeEventListener('keydown',key,true);removeEventListener('pointerdown',click,true);document.body.style.cursor='';w.style.transition=''}
 addEventListener('pointermove',move);addEventListener('keydown',key,true);setTimeout(()=>addEventListener('pointerdown',click,true))}
stage.addEventListener('contextmenu',e=>{const bar=e.target.closest('.win .title');if(!bar||e.defaultPrevented&&e.target.closest('.tab'))return;e.preventDefault();const w=bar.parentElement,id=Object.keys(wins).find(k=>wins[k]===w),max=w.classList.contains('max'),[mi,mx,x]=bar.querySelectorAll(':scope>button');
 show(e.clientX,e.clientY,[...(max?[['Restore',()=>mx.click()]]:[['Move',()=>adjust(w,false)],['Size',()=>adjust(w,true)]]),['Minimize',()=>mi.click()],...(max?[]:[['Maximize',()=>mx.click()]]),['Close',()=>x.click()],...(id&&id.split('#')[0]!=='explorer'?[['End task',()=>close(id)]]:[]),['Task Manager',()=>OS.ui.open('taskmgr')]])},true);
layout();})();
