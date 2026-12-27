(()=>{const $=id=>document.getElementById(id);
let clip,chime=false;function sound(n){clip?.pause();clip=new Audio(`assets/sounds/${n}.mp3`);clip.volume=(OS.state.data.vol??50)/100;clip.play().catch(()=>{})}
function go(s){OS.cancel();$('status').textContent='';document.body.className='';
if(s==='restart'||s==='shutdown'){document.body.dataset.s='closing';sound('shutdown');$('status').textContent=s==='restart'?'Restarting':'Shutting down';
 OS.later(1800,()=>{$('status').textContent='';document.body.dataset.s='black';OS.later(900,()=>go(s==='restart'?'firmware':'off'))});return}
document.body.dataset.s=s;
if(s==='desktop'&&chime){chime=false;sound('startup')}
if(s==='firmware'){$('post').textContent='';if(!OS.state.data.installed){OS.later(1500,OS.install);$('post').textContent='UEFI firmware 2.4\nMemory test: 16384 MB OK\nNVMe drive detected: 512 GB';return}['UEFI firmware 2.4','Memory test: 16384 MB OK','NVMe drive detected: 512 GB','Starting boot manager...'].forEach((l,i)=>OS.later(500*i,()=>$('post').textContent+=l+'\n'));OS.later(2600,()=>go('boot'))}
if(s==='boot'){chime=true;document.querySelectorAll('#mark i').forEach(e=>{e.style.display='none';e.offsetWidth;e.style.display=''});OS.later(8400,()=>go('login'))}
if(s==='login'){$('hello').textContent='Welcome back, '+OS.state.data.user;const has=!!OS.state.data.pw;$('pwbox').hidden=!has;$('pw').value='';$('msg').textContent='';(has?$('pw'):$('signin')).focus()}
if(s==='lock'){tick();$('lock').focus()}}
function tick(){const d=new Date();$('time').textContent=d.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit',hour12:OS.state.data.clock==='12-hour'});$('date').textContent=d.toLocaleDateString([],{weekday:'long',day:'numeric',month:'long'})}
setInterval(tick,1000);
$('on').onclick=()=>go('firmware');let tries=0,until=0;
async function signin(){const p=OS.state.data.pw;if(p){if(Date.now()<until)return $('msg').textContent='Too many attempts. Wait 30 seconds.';
 if(await OS.hash($('pw').value,p.salt)!==p.h){if(++tries>=5){tries=0;until=Date.now()+30000}$('msg').textContent='The password is incorrect.';const b=$('pwbox');b.classList.remove('shake');b.offsetWidth;b.classList.add('shake');return}tries=0}go('desktop')}
$('signin').onclick=signin;$('pw').onkeydown=e=>{if(e.key==='Enter'){e.stopPropagation();signin()}};
$('reveal').onclick=()=>{const i=$('pw'),show=i.type==='password';i.type=show?'text':'password';$('reveal').textContent=show?'Hide password':'Show password'};$('lock').onclick=()=>go('login');
const wake=e=>{const s=document.body.dataset.s;if(s==='sleep'){e.preventDefault();e.stopPropagation();go('lock')}else if(s==='lock'&&e.type==='keydown'){e.preventDefault();go('login')}};
addEventListener('keydown',wake,true);addEventListener('click',wake,true);
OS.go=go;})();
