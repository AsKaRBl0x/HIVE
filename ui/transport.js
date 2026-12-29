window.hiveReady=window.hive?Promise.resolve():(async()=>{
 const session=await fetch('/session',{credentials:'same-origin'});if(!session.ok){location.replace('/');throw Error('Dashboard pairing required');}const {csrf}=await session.json();
 let updating=()=>{};window.hive={call:async(name,arg)=>{const response=await fetch('/rpc',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json','X-Hive-CSRF':csrf},body:JSON.stringify({name,arg})});const value=await response.json();if(response.status===401){location.replace('/');throw Error('Session expired. Pair again in the HIVE desktop app.');}if(!response.ok)throw Error(value.error||'Dashboard request failed');return value.result;},onUpdate:fn=>{updating=fn;},onNotice:()=>{}};
 setInterval(()=>{if(!document.hidden)updating();},1000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)updating();});
})();
