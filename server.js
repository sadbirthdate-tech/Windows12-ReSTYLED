// Serves the os folder on this computer only. No packages needed. Optional: put GROQ_API_KEY in .env
const http=require('http'),fs=require('fs'),path=require('path'),{spawn}=require('child_process');
const ROOT=path.join(__dirname,'os'),PORT=+process.env.PORT||8712,URL_=`http://localhost:${PORT}/`;
let KEY=process.env.GROQ_API_KEY||'';
try{KEY=KEY||(fs.readFileSync(path.join(__dirname,'.env'),'utf8').match(/^\s*GROQ_API_KEY\s*=\s*["']?([^"'\s#]+)/m)||[])[1]||''}catch{}
const TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.mp3':'audio/mpeg','.webmanifest':'application/manifest+json'};
const send=(res,code,body,type='application/json')=>{res.writeHead(code,{'Content-Type':type,'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'});res.end(body)};
function chat(req,res){if(!KEY||!/^application\/json/.test(req.headers['content-type']||''))return send(res,400,'{}');
 let body='';req.on('data',c=>{body+=c;if(body.length>2e4)req.destroy()});
 req.on('end',async()=>{try{const messages=JSON.parse(body).messages.slice(-8).map(m=>({role:['system','assistant'].includes(m.role)?m.role:'user',content:String(m.content).slice(0,2000)}));
  const r=await fetch('https://api.groq.com/openai/v1/chat/completions',{method:'POST',signal:AbortSignal.timeout(20000),headers:{Authorization:'Bearer '+KEY,'Content-Type':'application/json'},body:JSON.stringify({model:'openai/gpt-oss-20b',reasoning_effort:'low',max_completion_tokens:600,messages})});
  send(res,r.status,await r.text())}catch{send(res,502,'{}')}})}
function openBrowser(){if(process.env.NO_OPEN)return;const[c,a]=process.platform==='win32'?['cmd',['/c','start','',URL_]]:process.platform==='darwin'?['open',[URL_]]:['xdg-open',[URL_]];
 spawn(c,a,{stdio:'ignore',detached:true}).on('error',()=>{}).unref()}
http.createServer((req,res)=>{
 if(![`localhost:${PORT}`,`127.0.0.1:${PORT}`].includes(req.headers.host))return send(res,403,'{}');
 let p;try{p=decodeURIComponent(req.url.split('?')[0])}catch{return send(res,400,'{}')}
 if(p==='/api/status')return send(res,200,JSON.stringify({ai:!!KEY}));
 if(p==='/api/chat'&&req.method==='POST')return chat(req,res);
 const file=path.join(ROOT,p.endsWith('/')?p+(p==='/'?'instant.html':'index.html'):p);
 if(!file.startsWith(ROOT+path.sep))return send(res,403,'{}');
 fs.readFile(file,(e,data)=>e?send(res,404,'Not found','text/plain'):send(res,200,data,TYPES[path.extname(file)]||'application/octet-stream'))})
.on('error',e=>{if(e.code==='EADDRINUSE'){console.log(`Port ${PORT} is busy. If Windows 12 is already running, it is at ${URL_}`);openBrowser()}else console.error(e.message)})
.listen(PORT,'127.0.0.1',()=>{console.log(`Windows 12 concept is running at ${URL_}\nAssistant: ${KEY?'Groq key found':'no key (demo replies)'}\nKeep this window open. Close it to stop.`);openBrowser()});
