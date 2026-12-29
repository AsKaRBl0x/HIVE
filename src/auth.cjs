const http=require('node:http');
const {randomBytes,randomUUID,createHash,timingSafeEqual}=require('node:crypto');
const {AUTH,API,jsonFetch}=require('./providers.cjs');
const {verifyIdentity}=require('./identity.cjs');
const nonce=()=>randomBytes(32).toString('base64url');
const equal=(a,b)=>typeof a==='string'&&typeof b==='string'&&Buffer.byteLength(a)===Buffer.byteLength(b)&&timingSafeEqual(Buffer.from(a),Buffer.from(b));
class Auth{
 constructor(vault,open,changed){this.vault=vault;this.open=open;this.changed=changed;this.pending=null;}
 async signin(clientId){
  if(this.pending)throw Error('Sign-in is already open. Finish or cancel it first.');
  const account=clientId?this.vault.data.accounts.find(a=>a.client_id===clientId):null;if(clientId&&!account)throw Error('Unknown registration');
  const p={state:nonce(),nonce:nonce(),verifier:nonce(),account};this.pending=p;
  const server=http.createServer(async(req,res)=>{
   const u=new URL(req.url,'http://127.0.0.1');res.setHeader('Content-Type','text/plain; charset=utf-8');res.setHeader('Cache-Control','no-store');
   if(u.pathname!=='/auth/callback'){res.writeHead(404).end('Not found');return;}
   if(!equal(u.searchParams.get('state'),p.state)){res.writeHead(400).end('Invalid state. Return to HIVE.');return;}
   if(p.processing){res.writeHead(409).end('Sign-in is being processed');return;}p.processing=true;
   try{
    if(u.searchParams.has('error'))throw Error(`Authorization declined: ${u.searchParams.get('error')}`);
    const client=u.searchParams.get('client_id')||account?.client_id;if(!client||client==='dynamic_agent_client'||(account&&client!==account.client_id))throw Error('Invalid issued client registration');
    const code=u.searchParams.get('code');if(!code)throw Error('Missing authorization code');
    const tokens=await jsonFetch(`${AUTH}/api/accounts/oauth/token`,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({grant_type:'authorization_code',client_id:client,code,code_verifier:p.verifier,redirect_uri:p.redirect,resource:API})});
    const config=await jsonFetch(`${AUTH}/.well-known/openid-configuration`);if(config.issuer!==AUTH||!config.jwks_uri?.startsWith(`${AUTH}/`))throw Error('Unexpected identity issuer');
    const jwks=await jsonFetch(config.jwks_uri);const payload=verifyIdentity(tokens.id_token,jwks,{issuer:AUTH,audience:client,nonce:p.nonce});
    if(this.pending!==p)throw Error('Sign-in was cancelled');
    if(!equal(payload.nonce,p.nonce)||(account&&payload.sub!==account.subject))throw Error('Identity validation failed');
    if(!tokens.access_token||!Number.isFinite(tokens.expires_in))throw Error('Missing access token or expiry');
    const entry={...tokens,client_id:client,subject:payload.sub,email:payload.email||payload.sub,scopes:(tokens.scope||'').split(' '),expires_at:Date.now()+tokens.expires_in*1000};
    const index=this.vault.data.accounts.findIndex(a=>a.client_id===client&&a.subject===payload.sub);if(index>=0)this.vault.data.accounts[index]=entry;else this.vault.data.accounts.push(entry);
    this.vault.data.active=client;this.vault.save();res.end('HIVE connected. You can close this tab and return to HIVE.');this.changed('Signed in. Load available models in Settings.');
   }catch(e){res.writeHead(400).end('Sign-in could not be completed. Return to HIVE for details.');this.changed(e.message);}
   finally{if(this.pending===p)this.cancel();}
  });p.server=server;
  try{await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});p.redirect=`http://127.0.0.1:${server.address().port}/auth/callback`;
   const params=new URLSearchParams({client_id:account?.client_id||'dynamic_agent_client',ext_agent_host_id:this.vault.data.host,redirect_uri:p.redirect,response_type:'code',scope:'openid profile email offline_access resource.invoke chatgpt.tokens.use.direct',resource:API,state:p.state,nonce:p.nonce,code_challenge_method:'S256',code_challenge:createHash('sha256').update(p.verifier).digest('base64url')});
   if(account?.id_token)params.set('id_token_hint',account.id_token);if(!account)params.set('agent_name_hint','HIVE');
   p.timer=setTimeout(()=>{this.cancel();this.changed('Sign-in timed out. Try again.');},5*60000);await this.open(`${AUTH}/api/accounts/authorize?${params}`);return true;
  }catch(e){this.cancel();throw e;}
 }
 cancel(){if(this.pending){clearTimeout(this.pending.timer);this.pending.server.close();this.pending=null;}}
 async signout(){const a=this.vault.active();let revoked=true;if(a?.refresh_token)try{const c=await jsonFetch(`${AUTH}/.well-known/openid-configuration`);if(!c.revocation_endpoint?.startsWith(`${AUTH}/`))throw Error('Invalid endpoint');const r=await fetch(c.revocation_endpoint,{method:'POST',signal:AbortSignal.timeout(15000),headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({token:a.refresh_token,token_type_hint:'refresh_token',client_id:a.client_id})});revoked=r.status===200;}catch{revoked=false;}
  if(a)for(const key of ['access_token','refresh_token','id_token'])delete a[key];this.vault.save();return revoked?'Signed out.':'Signed out locally. Remote revocation was not confirmed. Disconnect HIVE in ChatGPT Settings.';
 }
}
module.exports={Auth,equal};
