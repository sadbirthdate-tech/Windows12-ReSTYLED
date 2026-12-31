/* Full screen with Keyboard Lock (Chrome, Edge), Alt+Tab switcher, Win key opens Start */
(()=>{const {wins,apps,open,start}=OS.ui,mk=OS.mk,D=OS.state.data,shell=document.getElementById('shell');
OS.fullscreen=async()=>{try{if(document.fullscreenElement)return await document.exitFullscreen();await document.documentElement.requestFullscreen();
 if(navigator.keyboard?.lock){await navigator.keyboard.lock();OS.notify('Full screen','Win and Alt+Tab now work here. Hold Esc to leave.')}else OS.notify('Full screen','This browser can’t capture Win or Alt+Tab. Use Alt+` to switch windows.')}catch{OS.notify('Full screen','The browser did not allow it.')}};
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)navigator.keyboard?.unlock?.()});
const desk=()=>document.body.dataset.s==='desktop';let box=null,list=[],i=0,solo=false;
const paint=()=>[...box.children].forEach((c,k)=>c.setAttribute('aria-selected',k===i));
const close=go=>{if(!box)return;box.remove();box=null;const id=list[i];if(go&&wins[id]){wins[id].classList.remove('min');open(id)}};
addEventListener('keydown',e=>{if(!desk())return;solo=e.key==='Meta'&&!e.repeat;
 if(box&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();return close(false)}
 if(!e.altKey||(e.key!=='Tab'&&e.code!=='Backquote'))return;e.preventDefault();e.stopImmediatePropagation();
 if(!box){list=Object.keys(wins).sort((a,b)=>(+wins[b].style.zIndex||0)-(+wins[a].style.zIndex||0));if(!list.length)return;i=0;box=mk('div');box.id='switcher';box.setAttribute('role','listbox');box.setAttribute('aria-label','Switch windows');
  list.forEach((id,k)=>{const c=mk('button'),img=mk('img');img.src=`assets/icons/${id.split('#')[0]}.svg`;img.alt='';c.append(img,apps[id].name);c.setAttribute('role','option');c.onclick=()=>{i=k;close(true)};box.append(c)});shell.append(box)}
 i=(i+(e.shiftKey?-1:1)+list.length)%list.length;paint()},true);
addEventListener('keyup',e=>{if(e.key==='Alt'&&box){e.preventDefault();close(true)}else if(e.key==='Meta'&&solo&&desk()&&!D.sticky&&document.fullscreenElement){solo=false;e.preventDefault();start.click()}},true);
addEventListener('blur',()=>close(false));
})();
