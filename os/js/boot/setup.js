(()=>{const $=id=>document.getElementById(id),D=OS.state.data,save=()=>OS.state.save(),L=OS.later;
OS.hash=async(p,s)=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s+p)))].map(b=>b.toString(16).padStart(2,'0')).join('');
const box=$('setup'),body=document.body;
const radios=(n,a,v)=>a.map(x=>`<label><input type="radio" name="${n}" value="${x}" ${x===(v||a[0])?'checked':''}> ${x}</label>`).join('');
const val=n=>(box.querySelector(`[name="${n}"]:checked`)||box.querySelector(`[name="${n}"]`)||{}).value;
const list=(n,a)=>`<input data-find="${n}" placeholder="Search" aria-label="Search ${n}"><select name="${n}" size="4" aria-label="${n}">${a.map((x,i)=>`<option ${i?'':'selected'}>${x}</option>`).join('')}</select>`;
function card(title,html,btns){body.className='';box.innerHTML=`<div class="card"><h2>${title}</h2>${html}<p class="err" role="alert"></p><footer></footer></div>`;
 for(const [t,fn,id] of btns){const b=document.createElement('button');b.textContent=t;b.onclick=fn;if(id)b.id=id;box.querySelector('footer').append(b)}
 box.querySelectorAll('[data-find]').forEach(i=>i.oninput=()=>[...box.querySelector(`[name="${i.dataset.find}"]`).options].forEach(o=>o.hidden=!o.text.toLowerCase().includes(i.value.toLowerCase())))}
const err=t=>box.querySelector('.err').textContent=t;
function plain(t,mark){body.className=mark?'m':'';box.innerHTML=`<div class="plain"><h2>${t}</h2><p></p></div>`;return box.querySelector('p')}
function busy(t,ms,then){plain(t).innerHTML='<span class="spin"></span>';L(ms,then)}
const step=n=>{OS.cancel();D.step=n;save();S[n]()};
const nav=(n,fn,back=true)=>[...(back?[['Back',()=>step(n-1)]]:[]),['Next',()=>{if(fn()!==false){save();step(n+1)}},'next']];
function progress(stages,secs,stallAt,done){const p=plain(stages[0][1]);p.innerHTML='<progress max="100"></progress><br><b></b><br><small></small>';
 const [bar,,pc,,sub]=p.children;let v=D.pct||0,stalled=0,n=0;
 (function t(){const s=[...stages].reverse().find(s=>v>=s[0]);box.querySelector('h2').textContent=s[1];sub.textContent=s[2][n++%s[2].length];bar.value=v;pc.textContent=Math.floor(v)+'%';
  if(v>=100){D.pct=0;return L(800,done)}
  if(v>=stallAt&&!stalled){stalled=1;return L(6000,t)}
  v=Math.min(100,v+100/(secs*2)*(.3+Math.random()*1.4));D.pct=v;save();L(500,t)})()}
function reboot(n,count){let c=count;(function t(){if(c>0){card('Your device needs to restart',`<p>Restarting in ${c--} seconds</p>`,[['Restart now',()=>{c=0;OS.cancel();t()}]]);L(1000,t)}else{plain('',true);L(8000,()=>step(n))}})()}
let drives;
function disk(sel=0){drives=drives||['System reserved · 0.5 GB','Primary · 511.5 GB'];
 card('Where do you want to install?',radios('drive',drives.length?drives:['Unallocated space · 512 GB'],drives[sel]),[
 ['Back',()=>step(5)],
 ['Delete',()=>ask('Delete',i=>drives.splice(i,1))],['Format',()=>ask('Format',i=>drives[i]=drives[i].replace(/( · Formatted)?$/,' · Formatted'))],
 ['New',()=>{if(drives.length)return err('There is no unallocated space. Delete a partition first.');busy('Creating partition',3000,()=>{drives=['Primary · 512 GB'];disk()})}],
 ['Next',()=>{if(!drives.length)return err('Create a partition first.');D.pct=0;step(7)},'next']])}
function ask(verb,act){const i=drives.indexOf(val('drive'));if(i<0)return err('Select a partition.');
 card(verb+' this partition?',`<p>${drives[i]}<br>All data on it will be lost.</p>`,[['Cancel',()=>disk(i)],[verb,()=>busy(verb.replace(/e$/,'')+'ing',3000,()=>{act(i);disk()}),'ok']])}
const S=[
()=>{let c=5;const p=$('post');body.dataset.s='firmware';const go=()=>{removeEventListener('keydown',go);removeEventListener('click',go);step(1)};
 addEventListener('keydown',go);addEventListener('click',go);(function t(){p.textContent='Press any key to boot from USB... '+c;c=c>1?c-1:5;L(1000,t)})()},
()=>{body.dataset.s='setup';plain('',true).innerHTML='<progress></progress>';L(6000,()=>step(2))},
()=>card('Windows Setup',`Language ${radios('lang',['English (United States)','English (United Kingdom)'],D.lang)}<br>Time format ${radios('clock',['24-hour','12-hour'],D.clock)}<br>Keyboard ${radios('kb0',['US','UK','Arabic (101)'],D.kb)}`,nav(2,()=>{D.lang=val('lang');D.clock=val('clock');D.kb=val('kb0')},false)),
()=>card('Windows 12','',[['Back',()=>step(2)],['Install now',()=>busy('Setup is starting',4000,()=>step(4)),'next']]),
()=>card('Select an edition',radios('ed',['Home · 18 GB','Pro · 21 GB'],D.ed),nav(4,()=>{D.ed=val('ed')})),
()=>{card('License terms',`<div class="terms" tabindex="0"><p>This is a private concept system. It is provided as is, for personal enjoyment and testing, with no warranty.</p><p>Your files, settings and account stay in this browser on this device. Nothing is sent anywhere.</p><p>You may reset or erase the system at any time. Do not present it as a product of any company.</p></div><label><input type="checkbox" id="acc"> I accept the license terms</label>`,nav(5,()=>{}));const n=$('next');n.disabled=true;$('acc').onchange=e=>n.disabled=!e.target.checked},
()=>disk(),
()=>{body.dataset.s='setup';progress([[0,'Copying files',['boot.wim','install.wim','Drivers','Fonts']],[25,'Getting files ready',['Expanding packages','Checking integrity']],[60,'Installing features',['Media features','Accessibility','Terminal']],[75,'Installing updates',['Cumulative update','Security definitions']],[90,'Finishing up',['Saving settings','Cleaning up']]],75,40,()=>step(8))},
()=>reboot(9,10),
()=>progress([[0,'Getting devices ready',['Display','Storage','Audio','Network']]],14,63,()=>step(10)),
()=>{plain('',true);L(8000,()=>step(11))},
()=>card('Region and keyboard',list('region',['Egypt','Saudi Arabia','United Arab Emirates','United Kingdom','United States','Germany','France','Japan'])+list('keyboard',['US','UK','Arabic (101)','German','French']),[['Next',()=>{D.region=val('region');D.kb=val('keyboard');busy('Just a moment',3000,()=>step(12))},'next']]),
()=>{if(!D.laptop)return step(13);const join=()=>{D.net=val('net');if($('key').value.length<8)return err('The network key needs at least 8 characters.');busy('Connecting',6000,()=>step(13))};
 card('Connect to a network',radios('net',['Home','Office 5G','Cafe Guest'])+'<input id="key" type="password" placeholder="Network security key" aria-label="Network security key">',[['Back',()=>step(11)],['Skip',()=>{D.net='';step(13)}],['Connect',join,'next']])},
()=>{const p=plain('Checking for updates');['Contacting the update service','Looking for drivers','Reviewing results','Your device is up to date'].forEach((x,i)=>L(2500*i,()=>p.textContent=x));L(10000,()=>step(14))},
()=>card('Name your device',`<input id="dev" maxlength="15" value="${D.device||''}" aria-label="Device name">`,[['Next',()=>{const v=$('dev').value;if(!/^[A-Za-z0-9-]{1,15}$/.test(v))return err('Use 1–15 letters, digits or hyphens.');D.device=v;busy('Naming your device',4000,()=>step(15))},'next']]),
()=>{card('Who’s going to use this device?','<input id="user" maxlength="20" placeholder="User name" aria-label="User name">',nav(15,()=>{const v=$('user').value.trim();if(!v){err('Enter a name.');return false}D.user=v}));$('user').value=D.name||''},
()=>card('Create a password','<input id="p1" type="password" placeholder="Password" aria-label="Password"><input id="p2" type="password" placeholder="Confirm password" aria-label="Confirm password">',[['Back',()=>step(15)],['Skip',()=>{delete D.pw;step(17)},'skip'],['Next',async()=>{const a=$('p1').value;if(!a||a!==$('p2').value)return err(a?'The passwords don’t match.':'Enter a password, or choose Skip.');const salt=crypto.getRandomValues(new Uint32Array(2)).join('');D.pw={salt,h:await OS.hash(a,salt)};step(17)},'next']]),
()=>card('Privacy settings',['Location','Diagnostic data','Find my device','Tailored experiences','Advertising ID'].map(x=>`<label><input type="checkbox" role="switch" name="pv" value="${x}" ${D.privacy&&!D.privacy.includes(x)?'':'checked'}> ${x}</label>`).join(''),[['Back',()=>step(16)],['Next',()=>{D.privacy=[...box.querySelectorAll('[name=pv]:checked')].map(e=>e.value);busy('Saving your choices',3000,()=>step(18))},'next']]),
()=>{card('Choose your look',radios('theme',['Light','Dark'],D.theme)+'<br>Accent '+radios('accent',['Blue','Purple','Green'],D.accent),nav(18,()=>{},true));
 const paint=()=>{D.theme=val('theme');D.accent=val('accent');save();OS.theme()};box.onchange=paint;paint()},
()=>{box.onchange=null;const p=plain('Hi');[['Getting things ready',6000],['Almost there',13000]].forEach(([t,ms])=>L(ms,()=>{box.innerHTML=`<div class="plain"><h2>${t}</h2></div>`}));L(20000,()=>{D.installed=true;delete D.step;save();body.className='';OS.go('boot')})}
];
OS.theme=()=>{body.dataset.theme=D.theme||'Light';document.documentElement.style.setProperty('--accent',{Blue:'#0A5BE6',Purple:'#7B3FE4',Green:'#0B7A4B'}[D.accent]||'#0A5BE6')};
OS.install=()=>{const n=D.step||0;if(n>=7){body.dataset.s='setup';S[n]()}else S[0]()};
OS.theme();})();
