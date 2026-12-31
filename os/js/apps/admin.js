/* GUI-only Settings pages, Device Manager and Computer Management. Choices are remembered but nothing is simulated yet. */
(()=>{const {apps,open,el}=OS.ui,D=OS.state.data,G=D.gui=D.gui||{},save=()=>OS.state.save();
const row=(label,ctl)=>{const r=el('div','row');r.append(el('span','',label),...(ctl?[ctl]:[]));return r};
const pick=(label,opts)=>{const s=el('select');s.setAttribute('aria-label',label);opts.forEach(o=>s.add(new Option(o)));s.value=G[label]??opts[0];s.onchange=()=>{G[label]=s.value;save()};return row(label,s)};
const check=(label,on=false)=>{const i=el('input');i.type='checkbox';i.checked=G[label]??on;i.setAttribute('aria-label',label);i.onchange=()=>{G[label]=i.checked;save()};return row(label,i)};
const level=(label,v)=>{const i=el('input');i.type='range';i.max=100;i.value=G[label]??v;i.setAttribute('aria-label',label);i.oninput=()=>{G[label]=i.value;save()};return row(label,i)};
const later=label=>{const b=el('button','adm-btn',label);b.onclick=()=>OS.alertBox(label,'This will work once it is simulated.');return b};
const page=(name,...rows)=>()=>{const box=el('div','adm-page');box.dataset.section=name;box.append(...rows.map(f=>f()),el('small','','Preview: these settings do not change anything yet.'));return[box]};
const P=(f,...a)=>()=>f(...a);
OS.devicePages=()=>({
 Display:page('Display',P(pick,'Display resolution',['1920 × 1080 (Recommended)','2560 × 1440','3840 × 2160','1600 × 900','1280 × 720','1024 × 768']),P(pick,'Refresh rate',['60 Hz','120 Hz','144 Hz']),P(pick,'Orientation',['Landscape','Portrait','Landscape (flipped)','Portrait (flipped)']),P(pick,'Multiple displays',['Show only on 1','Duplicate','Extend']),P(check,'HDR')),
 Sound:page('Sound',P(pick,'Output device',['Speakers (Realtek Audio)','Headphones','HDMI display audio']),P(level,'Output volume',50),P(pick,'Input device',['Microphone (Realtek Audio)','Webcam microphone']),P(level,'Input volume',70),P(check,'Mono audio'),P(check,'Spatial sound')),
 Power:page('Power',P(pick,'Power mode',['Balanced','Best performance','Best power efficiency']),P(pick,'Turn screen off after',['10 minutes','5 minutes','30 minutes','Never']),P(pick,'Sleep after',['30 minutes','1 hour','Never']),P(check,'Energy saver')),
 Storage:page('Storage',P(check,'Storage Sense',true),P(pick,'Empty Recycle Bin after',['30 days','1 day','14 days','Never']),()=>{const b=el('button','adm-btn','Open Disk Management');b.onclick=()=>OS.disks.manage();return row('Disks and volumes',b)}),
 Mouse:page('Mouse',P(pick,'Primary button',['Left','Right']),P(level,'Pointer speed',50),P(level,'Scroll lines',30),P(check,'Enhance pointer precision',true)),
 Keyboard:page('Keyboard',P(pick,'Keyboard layout',['English (US)','Arabic (101)','French','German']),P(level,'Repeat delay',40),P(level,'Repeat rate',70),P(check,'Sticky keys')),
 Printers:page('Printers',()=>row('Microsoft Print to PDF',later('Manage')),()=>row('Add a printer or scanner',later('Add device'))),
 Notifications:page('Notifications',P(check,'Show notifications',true),P(check,'Show on lock screen',true),P(check,'Play notification sounds',true)),
 Language:page('Language',P(pick,'Display language',['English (United States)','العربية','Français','Deutsch','Español']),P(pick,'Region',['Egypt','United States','United Kingdom','Germany']),P(pick,'First day of week',['Saturday','Sunday','Monday']))});

const table=(head,rows)=>{const t=el('table'),tr=(c,tag)=>{const r=el('tr');c.forEach(x=>r.append(el(tag,'',x)));return r};t.append(tr(head,'th'),...rows.map(r=>tr(r,'td')));return t};
const devices={'Audio inputs and outputs':['Speakers (Realtek Audio)','Microphone (Realtek Audio)'],'Disk drives':['NVMe SSD 512 GB','SATA SSD 1 TB'],'Display adapters':['NVIDIA GeForce RTX 4070'],'Keyboards':['HID keyboard device'],'Mice and other pointing devices':['HID-compliant mouse'],'Monitors':['Generic PnP Monitor'],'Network adapters':['Intel Ethernet Controller'],'Processors':['13th Gen Intel Core i7-13700K'],'Universal Serial Bus controllers':['USB 3.2 host controller','USB root hub']};
const deviceTree=()=>{const box=el('div');for(const[cat,list]of Object.entries(devices)){const d=el('details'),s=el('summary','',cat);d.append(s,...list.map(n=>{const b=el('button','adm-item',n);b.onclick=()=>OS.dialog({title:n,text:'Category: '+cat+'\nStatus: This device is working properly.\nDriver version: 10.0.26100.1',buttons:[{label:'Close',primary:true}]});return b}));box.append(d)}return box};
const views={
 'Task Scheduler':()=>table(['Name','Status','Trigger'],[['Defragment and optimize','Ready','Weekly'],['Update check','Ready','Daily'],['Disk cleanup','Disabled','Monthly']]),
 'Event Viewer':()=>table(['Level','Source','Event'],[['Information','Kernel-General','The system time changed'],['Information','Service Control Manager','A service started'],['Warning','DNS Client','Name resolution timed out'],['Error','DistributedCOM','Permission settings do not allow activation']]),
 'Shared Folders':()=>table(['Share','Path','Connections'],[['ADMIN$','C:\\Windows','0'],['C$','C:\\','0'],['IPC$','','0']]),
 'Local Users and Groups':()=>table(['Name','Type','Member of'],[[D.user||'User','User','Administrators'],['Guest','User (disabled)','Guests'],['Administrators','Group','']]),
 'Device Manager':deviceTree,
 'Services':()=>table(['Name','Status','Startup type'],[['Windows Audio','Running','Automatic'],['Print Spooler','Running','Automatic'],['Windows Update','Stopped','Manual'],['Windows Search','Running','Automatic (delayed)'],['Remote Registry','Stopped','Disabled']]),
 'Disk Management':()=>{const b=el('button','adm-btn','Open Disk Management');b.onclick=()=>OS.disks.manage();return b}};
apps.devmgr={name:'Device Manager',w:640,h:420,mount(body){const s=el('div','adm-main');s.append(deviceTree());body.append(s)}};
apps.compmgmt={name:'Computer Management',w:820,h:430,mount(body){const s=el('div','adm'),nav=el('nav'),main=el('div','adm-main');
 const show=n=>{[...nav.children].forEach(b=>b.setAttribute('aria-current',b.textContent===n));main.replaceChildren(el('h3','',n),views[n]())};
 nav.append(...Object.keys(views).map(n=>{const b=el('button','adm-item',n);b.onclick=()=>show(n);return b}));s.append(nav,main);body.append(s);show('Event Viewer')}};
for(const id of['devmgr','compmgmt']){const t=el('button','',`<img src="assets/icons/${id}.svg" alt="">`);t.title=apps[id].name;t.setAttribute('aria-label',apps[id].name);t.dataset.app=id;t.hidden=true;t.onclick=()=>open(id);document.getElementById('apps').append(t)}})();
