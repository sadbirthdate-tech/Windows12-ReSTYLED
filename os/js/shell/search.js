(()=>{const $=id=>document.getElementById(id),D=OS.state.data,{apps,open,show,close,wins,el}=OS.ui;
const f=el('div','','<button aria-label="Search" title="Search"><img src="assets/icons/find.svg" alt=""></button><input placeholder="Search apps, files, settings" aria-label="Search apps, files, settings">');f.id='find';$('bar').append(f);const [b,i]=f.children,menu=$('menu');
const files=(n,p=[])=>(n.kids||[]).flatMap(k=>k.kids?files(k,[...p,k.name]):[[k,p]]);
function results(){const q=i.value.trim().toLowerCase();if(!q){menu.hidden=true;return}const hit=s=>s.toLowerCase().includes(q);
 const list=[...Object.entries(apps).filter(([,a])=>hit(a.name)).map(([id,a])=>[a.name+' — App',()=>open(id)]),
 ...files(D.fs).filter(([k])=>hit(k.name)).map(([k])=>[k.name+' — File',()=>{if(wins.notepad?.dirty)return open('notepad');if(wins.notepad)close('notepad');if(/\.(png|jpg)$/.test(k.name))return OS.showPic(k.name);OS.doc=k;open('notepad')}]),
 ...['System',...(D.laptop?['Bluetooth']:[]),'Network','Personalization','Apps','Accounts','Time','Gaming','Accessibility','Privacy','Update'].filter(hit).map(n=>[n+' — Settings',()=>{D.page=n;if(wins.settings)close('settings');open('settings')}])].slice(0,8);
 show(12,innerHeight,(list.length?list:[['No results',()=>{}]]).map(([t,go])=>[t,()=>{i.value='';collapse();go()}]));menu.style.top=innerHeight-70-menu.offsetHeight+'px';i.focus()}
function collapse(){f.classList.remove('open');f.classList.toggle('dot',!!i.value)}
b.onclick=()=>{f.classList.add('open');f.classList.remove('dot');setTimeout(()=>{i.focus();results()},60)};i.oninput=results;
i.onblur=()=>setTimeout(()=>{if(document.activeElement!==i&&!menu.contains(document.activeElement))collapse()},150);
i.onkeydown=e=>{if(e.key==='Enter')menu.querySelector('button')?.click();if(e.key==='ArrowDown'){e.preventDefault();menu.querySelector('button')?.focus()}if(e.key==='Escape'){i.value='';menu.hidden=true;i.blur();collapse()}};
addEventListener('pointerdown',e=>{if(f.contains(e.target))e.stopImmediatePropagation()},true);
const t=el('img');t.id='tray';t.src='assets/icons/tray.svg';t.alt='';$('bar').append(t);})();
(()=>{const stage=document.getElementById('stage'),paint=()=>document.querySelectorAll('#apps [data-app]').forEach(b=>{const w=OS.ui.wins[b.dataset.app];b.classList.toggle('front',!!w&&w.classList.contains('top')&&!w.classList.contains('min'))});
new MutationObserver(paint).observe(stage,{childList:true,subtree:true,attributes:true,attributeFilter:['class']})})();