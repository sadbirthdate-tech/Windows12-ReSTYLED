/* Notification island: drops from the top center; click or swipe down for the notification center */
(()=>{const shell=document.getElementById('shell'),D=OS.state.data;
const i=document.createElement('button');i.id='island';i.innerHTML='<img src="assets/icons/settings.svg" alt=""><span><b></b><small></small></span>';i.hidden=true;shell.append(i);
let timer,y0=null;const hide=()=>i.hidden=true,open=()=>{hide();if(OS.panel.get&&!document.getElementById('cards')?.offsetParent)document.querySelector('#bar [title=Notifications]').click()};
const base=OS.notify;OS.notify=(a,b)=>{base(a,b);document.getElementById('toast').replaceChildren();if(D.q['Do not disturb']||document.getElementById('cards')?.offsetParent)return;
 i.querySelector('b').textContent=a;i.querySelector('small').textContent=b;i.hidden=true;i.offsetWidth;i.hidden=false;clearTimeout(timer);timer=setTimeout(hide,6000)};
i.onpointerdown=e=>{y0=e.clientY;i.setPointerCapture(e.pointerId);clearTimeout(timer)};
i.onpointerup=e=>{const d=e.clientY-y0;y0=null;if(d<-20)hide();else open()};
i.onclick=e=>{if(!e.detail)open()};})();
