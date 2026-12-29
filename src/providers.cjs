const AUTH='https://auth.openai.com', API='https://api.openai.com/v1';
const required=['chatgpt.tokens.use.direct','resource.invoke'];
async function jsonFetch(url,options={}){const r=await fetch(url,{...options,signal:options.signal||AbortSignal.timeout(30000)});if(!r.ok){let detail;try{const j=await r.json();detail=j.error?.code||j.error||j.code;}catch{}throw Error(`Service returned HTTP ${r.status}${typeof detail==='string'?`: ${detail}`:''}. Check eligibility, connection and usage in Settings. No paid fallback was used.`);}return r.json();}
function localEndpoint(value){const u=new URL(value);if(u.protocol!=='http:'||!['127.0.0.1','localhost','[::1]'].includes(u.hostname)||u.username||u.password||u.search||u.hash||u.pathname!=='/')throw Error('Ollama must be an HTTP loopback address, e.g. http://127.0.0.1:11434');return u.origin;}
async function* lines(body){const reader=body.getReader(),decoder=new TextDecoder();let rest='';try{while(true){const {done,value}=await reader.read();if(done)break;rest+=decoder.decode(value,{stream:true});let i;while((i=rest.indexOf('\n'))>=0){yield rest.slice(0,i).replace(/\r$/,'');rest=rest.slice(i+1);}}rest+=decoder.decode();if(rest.trim())yield rest;}finally{await reader.cancel().catch(()=>{});reader.releaseLock();}}
class Providers{
 constructor(state,vault,save){this.state=state;this.vault=vault;this.save=save;this.refreshing=null;this.epoch=0;}
 invalidate(){this.epoch++;}
 async token(){const a=this.vault.active();if(!a?.access_token)throw Error('Continue with ChatGPT in Settings first');if(!required.every(s=>a.scopes.includes(s)))throw Error('ChatGPT plan usage permission was not granted. Reauthorize in Settings.');
  if(a.expires_at>Date.now()+60000)return a.access_token;
  if(!this.refreshing){const epoch=this.epoch;this.refreshing=(async()=>{if(!a.refresh_token)throw Error('Session expired. Sign in again.');const j=await jsonFetch(`${AUTH}/api/accounts/oauth/token`,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({grant_type:'refresh_token',client_id:a.client_id,refresh_token:a.refresh_token,resource:API})});if(epoch!==this.epoch||this.vault.active()!==a)throw Error('Session changed during renewal');if(!j.access_token||!Number.isFinite(j.expires_in))throw Error('Token renewal failed');Object.assign(a,j,{scopes:j.scope?j.scope.split(' '):a.scopes,expires_at:Date.now()+j.expires_in*1000});this.vault.save();if(!required.every(s=>a.scopes.includes(s)))throw Error('Plan usage permission no longer granted');return a.access_token;})().finally(()=>{this.refreshing=null;});}
  return this.refreshing;
 }
 async models(){if(this.state.settings.backend==='ollama'){const root=localEndpoint(this.state.settings.ollama);const j=await jsonFetch(`${root}/api/tags`);return (j.models||[]).map(m=>({id:m.name,name:m.name}));}if(this.state.settings.backend==='chatgpt'){const j=await jsonFetch(`${API}/models`,{headers:{Authorization:`Bearer ${await this.token()}`}});if(!Array.isArray(j.models))throw Error('Unexpected ChatGPT model catalog');return j.models.filter(m=>m.visibility==='list').map(m=>({id:m.slug,name:m.display_name}));}return [];}
 async generate({instructions,prompt,history=[],signal,onDelta}){
  const {backend,model,ollama}=this.state.settings;if(!model)throw Error('Choose a backend and load/select a model in Settings');let r,output='',completed=false;
  if(backend==='chatgpt'){
   if(!this.vault.active()?.allowanceConfirmed)throw Error('Confirm included-allowance-only settings before sending requests. HIVE cannot verify your ChatGPT credit settings.');
   const token=await this.token();signal.throwIfAborted();r=await fetch(`${API}/responses`,{method:'POST',signal,headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/json'},body:JSON.stringify({model,instructions,input:[...history,{role:'user',content:prompt}],store:false,stream:true})});
  }else if(backend==='ollama'){
   r=await fetch(`${localEndpoint(ollama)}/api/chat`,{method:'POST',signal,headers:{'Content-Type':'application/json'},body:JSON.stringify({model,messages:[{role:'system',content:instructions},...history,{role:'user',content:prompt}],stream:true})});
  }else throw Error('No AI connected. Select ChatGPT or a local Ollama model in Settings.');
  if(!r.ok){let code='';try{const j=await r.json();code=j.error?.code||'';}catch{}throw Error(`AI request failed (HTTP ${r.status}) ${code}. No paid fallback was used.`);}
  if(!r.body)throw Error('Empty response stream');
  for await(const line of lines(r.body)){
   if(signal.aborted)throw Error('Cancelled');if(!line.trim())continue;
   if(backend==='chatgpt'){
    if(!line.startsWith('data:'))continue;const data=line.slice(5).trim();if(data==='[DONE]')continue;const e=JSON.parse(data);
    if(['response.failed','response.incomplete','error'].includes(e.type))throw Error(`AI stream failed: ${e.response?.error?.code||e.error?.code||e.code||e.type}`);
    if(e.type==='response.output_text.delta'){output+=e.delta;onDelta(e.delta);}if(e.type==='response.completed')completed=true;
   }else{const e=JSON.parse(line);if(e.error)throw Error(e.error);const d=e.message?.content||'';output+=d;onDelta(d);if(e.done)completed=true;}
  }
  if(!completed)throw Error('Response interrupted before completion');if(!output.trim())throw Error('Model returned no text');return output;
 }
}
module.exports={Providers,jsonFetch,localEndpoint,lines,AUTH,API,required};
