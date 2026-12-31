(()=>{const $=id=>document.getElementById(id);
let clip,chime=false;function sound(n){clip?.pause();clip=new Audio(`assets/sounds/${n}.mp3`);clip.volume=(OS.state.data.vol??50)/100;clip.play().catch(()=>{})}
function go(s){OS.cancel();$('status').textContent='';document.body.className='';
if(s==='restart'||s==='shutdown'){document.body.dataset.s='closing';sound('shutdown');$('status').textContent=s==='restart'?'Restarting':'Shutting down';
 OS.later(1800,()=>{$('status').textContent='';document.body.dataset.s='black';const next=()=>go(s==='restart'?'firmware':'off');OS.later(900,()=>s==='restart'&&OS.state.data.pending?OS.installUpdate(next):next())});return}
document.body.dataset.s=s;
if(s==='desktop'&&chime){chime=false;sound('startup')}
if(s==='firmware'){$('post').textContent='';if(!OS.state.data.installed){OS.later(1500,OS.install);$('post').textContent='UEFI firmware 2.4\nMemory test: 16384 MB OK\nNVMe drive detected: 512 GB';return}['UEFI firmware 2.4','Memory test: 16384 MB OK','NVMe drive detected: 512 GB','Starting boot manager...'].forEach((l,i)=>OS.later(500*i,()=>$('post').textContent+=l+'\n'));OS.later(2600,()=>go('boot'))}
if(s==='boot'){chime=true;document.querySelectorAll('#mark i').forEach(e=>{e.style.display='none';e.offsetWidth;e.style.display=''});OS.later(8400,()=>go('login'))}
if(s==='login'){$('hello').textContent='Welcome back, '+OS.state.data.user;method(!!OS.state.data.pin)}
if(s==='welcome'){$('wname').textContent='Hi, '+OS.state.data.user;OS.later(2200,()=>go('desktop'))}
if(s==='lock'){tick();$('lock').focus()}}
function tick(){const d=new Date();$('time').textContent=d.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit',hour12:OS.state.data.clock==='12-hour'});$('date').textContent=d.toLocaleDateString([],{weekday:'long',day:'numeric',month:'long'})}
setInterval(tick,1000);
$('on').onclick=()=>go('firmware');let tries=0,until=0;
let usePin=false,busy=false;
function method(pin){const D=OS.state.data;usePin=pin&&!!D.pin;const i=$('pw'),has=usePin||!!D.pw;$('pwbox').hidden=!has;i.value='';i.type='password';i.placeholder=usePin?'PIN':'Password';i.setAttribute('aria-label',i.placeholder);i.inputMode=usePin?'numeric':'text';
 $('reveal').textContent='Show '+(usePin?'PIN':'password');$('msg').textContent='';$('options').hidden=!D.pw&&!D.pin;$('choices').hidden=true;(has?i:$('signin')).focus()}
async function signin(){const D=OS.state.data,p=usePin?D.pin:D.pw;if(busy)return;if(p){if(Date.now()<until)return $('msg').textContent='Too many attempts. Wait 30 seconds.';busy=true;const ok=await OS.hash($('pw').value,p.salt)===p.h;busy=false;
 if(!ok){if(++tries>=5){tries=0;until=Date.now()+30000}$('msg').textContent=usePin?'The PIN is incorrect.':'The password is incorrect.';const b=$('pwbox');b.classList.remove('shake');b.offsetWidth;b.classList.add('shake');$('pw').select();return}tries=0}go('welcome')}
$('options').onclick=()=>{const c=$('choices');if(!c.hidden)return c.hidden=true;const D=OS.state.data;c.replaceChildren(...[['Password',false,D.pw],['Use a PIN',true,D.pin]].map(([t,pin,ok])=>{const x=document.createElement('button');x.textContent=ok?t:t+' (set up in Settings)';x.disabled=!ok;x.setAttribute('aria-pressed',pin===usePin);x.onclick=()=>method(pin);return x}));c.hidden=false};
$('signin').onclick=signin;$('pw').onkeydown=e=>{if(e.key==='Enter'){e.stopPropagation();signin()}};
$('reveal').onclick=()=>{const i=$('pw'),show=i.type==='password';i.type=show?'text':'password';$('reveal').textContent=(show?'Hide ':'Show ')+(usePin?'PIN':'password')};$('lock').onclick=()=>go('login');
const wake=e=>{const s=document.body.dataset.s;if(s==='sleep'){e.preventDefault();e.stopPropagation();go('lock')}else if(s==='lock'&&e.type==='keydown'){e.preventDefault();go('login')}};
addEventListener('keydown',wake,true);addEventListener('click',wake,true);
OS.go=go;})();
