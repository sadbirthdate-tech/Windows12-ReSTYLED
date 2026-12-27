window.OS={};
(()=>{const KEY='win12concept',V=1,q=new URLSearchParams(location.search);
let data={v:V,user:'User'};
try{if(q.has('reset'))localStorage.removeItem(KEY);const s=JSON.parse(localStorage.getItem(KEY));if(s&&s.v===V)data=s}catch(e){}
OS.state={data,save(){try{localStorage.setItem(KEY,JSON.stringify(data))}catch(e){}}};
OS.fast=q.get('fast')==='1';})();
