/* Mock Windows file tree for C:. Names and sizes only: there is no file content behind them. */
(()=>{const D=OS.state.data;if(D.sysTree)return;const c=D.fs.kids.find(k=>k.vol==='C'),part=D.disks?.flatMap(d=>d.parts).find(p=>p.letter==='C');if(!c||!part)return;
const K=1024,M=K*K,G=K*M,u={K,M,G};let total=0;
/* "name size" is a file (no unit = bytes), an object is a folder */
const tree={
'Windows':{'System32':{'drivers':{'etc':['hosts 824','networks 407','protocol 1358','services 17635'],'_':['ntfs.sys 3.1M','tcpip.sys 3.3M','disk.sys 112K','acpi.sys 820K']},
   'config':['SYSTEM 14.2M','SOFTWARE 96M','SAM 64K','SECURITY 64K','DEFAULT 512K'],'LogFiles':{},
   '_':['ntoskrnl.exe 12.4M','kernel32.dll 836K','ntdll.dll 2.4M','user32.dll 1.8M','gdi32.dll 172K','shell32.dll 7.6M','winlogon.exe 960K','lsass.exe 80K','services.exe 732K','svchost.exe 88K','cmd.exe 344K','taskmgr.exe 6.1M','kernel.dll 768K','drivers.sys 256K']},
  'SysWOW64':['kernel32.dll 640K','ntdll.dll 1.7M','shell32.dll 6.3M'],
  'Fonts':['segoeui.ttf 940K','consola.ttf 449K','arial.ttf 1M'],
  'Logs':{'CBS':['CBS.log 8.4M']},'Prefetch':['NOTEPAD.EXE-A1B2.pf 14K','EXPLORER.EXE-C3D4.pf 92K'],'Temp':{},
  '_':['explorer.exe 5.2M','notepad.exe 352K','regedit.exe 364K','setupact.log 0','setuperr.log 0']},
'Program Files':{'Edge':['msedge.exe 4.1M','msedge.dll 278M','version.txt 12'],'Notepad':['Notepad.exe 1.2M','resources.pri 420K'],
  'Windows Defender':['MsMpEng.exe 133K','MpClient.dll 1.4M'],'Common Files':{}},
'Program Files (x86)':{'Common Files':{},'Windows NT':['wordpad.log 0']},
'ProgramData':{'Microsoft':{'Windows':['AppRepository.db 48M']}},
'Users':{'Default':['NTUSER.DAT 256K'],'Public':{'Public Documents':{},'Public Downloads':{}}},
'PerfLogs':{},
'_':['pagefile.sys 4G','hiberfil.sys 6.4G','swapfile.sys 256M','DumpStack.log 12K']};
const file=(dir,spec)=>{const [,name,v,unit]=spec.match(/^(.*) ([\d.]+)([KMG]?)$/),bytes=Math.round(v*(u[unit]||1));let f=dir.kids.find(k=>k.name===name);
 if(!f){f={name,text:'',sys:true,m:Date.UTC(2026,2,14,9,30)};dir.kids.push(f)}if(f.sys&&!f.text&&!f.kids){f.bytes=bytes;total+=bytes}};
const fill=(dir,spec)=>{if(Array.isArray(spec))return spec.forEach(s=>file(dir,s));for(const [name,v] of Object.entries(spec)){if(name==='_'){fill(dir,v);continue}
 let d=dir.kids.find(k=>k.name===name);if(!d){d={name,kids:[],sys:true,m:Date.UTC(2026,2,14,9,30)};dir.kids.push(d)}if(d.kids)fill(d,v)}};
fill(c,tree);const date=n=>{n.m??=Date.UTC(2026,2,14,9,30);n.kids?.forEach(date)};date(c);part.base=Math.max(0,part.base-total/1e9);D.sysTree=1;OS.state.save()})();
