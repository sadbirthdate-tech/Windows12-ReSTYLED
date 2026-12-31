(()=>{const D=OS.state.data,{el}=OS.ui;
const b=el('button','ai','<img src="assets/icons/set-AI.svg" alt="">');b.title='Assistant';b.setAttribute('aria-label','Assistant');document.querySelector('#find>button').after(b);
const p=el('aside','',`<header><img src="assets/icons/set-AI.svg" alt=""><b>Assistant</b><small>Concept preview</small><button aria-label="Close">✕</button></header><div class="log" aria-live="polite"><h2></h2><p>What would you like to do?</p></div><div class="chips"></div><form><input placeholder="Ask anything" aria-label="Ask the assistant"><button aria-label="Send">↑</button></form>`);p.id='assistant';p.hidden=true;document.getElementById('shell').append(p);
const log=p.querySelector('.log'),input=p.querySelector('input');
const say=(t,c)=>{const m=el('div',c);m.textContent=t;log.append(m);log.scrollTop=log.scrollHeight};
/* Groq free tier. The key is pasted by the user and kept in this browser only. */
/* Put your Groq key between the quotes. Anyone who has these files can read it. */
const KEY='';
const LIMIT=20,MODEL='openai/gpt-oss-20b',history=[];let busy=false;
let server=false;
const key=()=>server||KEY||D.groqKey;
if(location.protocol.startsWith('http'))fetch('api/status').then(r=>r.ok?r.json():null).then(s=>{server=!!s?.ai;paint()}).catch(()=>{});
const today=()=>new Date().toDateString(),used=()=>D.aiDay===today()?D.aiUsed||0:0;
const keyRow=el('form','key','<input type="password" placeholder="Paste your Groq API key" aria-label="Groq API key" autocomplete="off"><button>Save</button>'),state=el('div','quota');
p.querySelector('.chips').after(keyRow,state);
const paint=()=>{const left=LIMIT-used();keyRow.hidden=!!key();const out=!!key()&&left<=0;input.disabled=out;p.querySelectorAll('.chips button,form:not(.key) button').forEach(x=>x.disabled=out);
 input.placeholder=out?'Daily limit reached':'Ask anything';state.replaceChildren(key()?`${Math.max(0,left)} of ${LIMIT} messages left today`:'Offline demo replies');
 if(!server&&!KEY&&D.groqKey){const x=el('button');x.type='button';x.textContent='Remove key';x.onclick=()=>{delete D.groqKey;OS.state.save();paint()};state.append(x)}
 p.querySelector('header small').textContent=key()?'Groq':'Concept preview'};
keyRow.onsubmit=e=>{e.preventDefault();const v=keyRow.firstChild.value.trim();if(!v)return;D.groqKey=v;keyRow.firstChild.value='';OS.state.save();paint();input.focus()};
const demo=k=>'Demo reply: '+(k.includes('file')?'You have a few folders and documents. The newest work looks to be in Projects.':k.includes('desktop')?'I would group your desktop icons by type and keep Recycle Bin in the corner.':k.includes('mail')?'“Hi, here is a quick update on the project. More soon.”':k.includes('screen')?'This is your desktop, with the taskbar below and your open windows above it.':'Add a Groq API key to get real answers.');
/* AI actions in menus share the key, the model and the daily limit with the chat. */
OS.ai={ready:()=>!!key(),async run(prompt){if(used()>=LIMIT)throw Error('Daily AI limit reached.');
 let res;try{res=await fetch(server?'api/chat':'https://api.groq.com/openai/v1/chat/completions',{method:'POST',signal:AbortSignal.timeout(20000),headers:{'Content-Type':'application/json',...(server?{}:{Authorization:'Bearer '+key()})},body:JSON.stringify({model:MODEL,reasoning_effort:'low',max_completion_tokens:600,messages:[{role:'user',content:prompt.slice(0,2000)}]})})}catch{throw Error('Could not reach Groq. Check your connection.')}
 if(!res.ok)throw Error(res.status===401?'Groq did not accept the key.':res.status===429?'Groq’s limit was reached. Try again later.':`Groq returned an error (${res.status}).`);
 const out=(await res.json()).choices?.[0]?.message?.content?.trim();if(!out)throw Error('No answer came back. Try again.');D.aiUsed=used()+1;D.aiDay=today();OS.state.save();paint();return out}};
const ask=async t=>{t=t.trim().slice(0,500);if(!t||busy||(key()&&used()>=LIMIT))return;busy=true;say(t,'me');const wait=el('div','bot typing','<i></i><i></i><i></i>');log.append(wait);log.scrollTop=log.scrollHeight;let reply;
 try{if(!key()){await new Promise(r=>setTimeout(r,600));reply=demo(t.toLowerCase())}
  else{const res=await fetch(server?'api/chat':'https://api.groq.com/openai/v1/chat/completions',{method:'POST',signal:AbortSignal.timeout(20000),headers:{'Content-Type':'application/json',...(server?{}:{Authorization:'Bearer '+key()})},
    body:JSON.stringify({model:MODEL,reasoning_effort:'low',max_completion_tokens:600,messages:[{role:'system',content:'You are the assistant in a simulated desktop. Reply briefly in plain text. You cannot see or control the computer.'},...history,{role:'user',content:t}]})});
   if(!res.ok)reply=res.status===401?'That key was not accepted. Remove it and paste it again.':res.status===429?'Groq’s limit was reached. Try again later.':`Groq returned an error (${res.status}).`;
   else{reply=(await res.json()).choices?.[0]?.message?.content?.trim();if(reply){D.aiUsed=used()+1;D.aiDay=today();OS.state.save();history.push({role:'user',content:t},{role:'assistant',content:reply});history.splice(0,history.length-4)}else reply='No answer came back. Try again.'}}}
 catch{reply='Could not reach Groq. Check your connection.'}
 wait.remove();say(reply,'bot');busy=false;paint()};
['Summarize files','Tidy desktop','Draft email','Explain screen'].forEach(t=>{const c=el('button');c.textContent=t;c.onclick=()=>ask(t);p.querySelector('.chips').append(c)});
p.querySelector('form:not(.key)').onsubmit=e=>{e.preventDefault();ask(input.value);input.value=''};
p.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape')p.hidden=true};
p.querySelector('header button').onclick=()=>p.hidden=true;
OS.assistant=()=>{p.hidden=false;paint();p.querySelector('h2').textContent='Hello, '+D.user;input.focus()};
b.onclick=()=>p.hidden?OS.assistant():p.hidden=true;
document.body.classList.toggle('no-ai',!!D.ai&&!D.ai.assistant);})();
