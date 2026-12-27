(()=>{let timers=[];
OS.later=(ms,fn)=>timers.push(setTimeout(fn,OS.fast?ms/10:ms));
OS.cancel=()=>{timers.forEach(clearTimeout);timers=[]};})();
