const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const {randomBytes,timingSafeEqual}=require('node:crypto');
const nonce=()=>randomBytes(32).toString('base64url');
const equal=(a,b)=>typeof a==='string'&&typeof b==='string'&&Buffer.byteLength(a)===Buffer.byteLength(b)&&timingSafeEqual(Buffer.from(a),Buffer.from(b));
const allowed=new Set(['profile-preview','profile-save','profile-enabled','profile-clear','state','policy-accept','onboarding','preferences','stop','stop-all','notifications-read','export-data','settings','chat','mission','clear-chat','agent-save','agent-delete','leader-set','team-create','team-switch','team-rename','team-duplicate','team-save-template','attachment-add','attachment-delete','models']);
const loginPage=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/style.css"><title>HIVE · Private dashboard</title></head><body class="login-page"><main class="login-card"><div class="hive-mark">H</div><p class="eyebrow">PRIVATE LOCAL DASHBOARD</p><h1>Your workspace.<br>Your access.</h1><p>Open HIVE on this PC and choose <strong>Open Dashboard</strong>. Copy the one-use pairing code from the desktop dialog, then enter it here. A URL alone never grants access.</p><form id="pair-form"><label for="pair-code">Desktop pairing code</label><input id="pair-code" autocomplete="one-time-code" spellcheck="false" required maxlength="100"><button class="primary" type="submit">Pair this browser</button><p id="login-error" role="alert"></p></form><small>Local access only · codes expire in 2 minutes · sessions expire after inactivity</small></main><script src="/login.js"></script></body></html>`;
const loginScript=`document.querySelector('#pair-form').onsubmit=async e=>{e.preventDefault();const button=e.target.querySelector('button');button.disabled=true;const error=document.querySelector('#login-error');error.textContent='Pairing…';try{const r=await fetch('/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code:document.querySelector('#pair-code').value.trim()})});const j=await r.json();if(!r.ok)throw Error(j.error);location.replace('/');}catch(e){error.textContent=e.message;}finally{button.disabled=false;}};`;
class Dashboard{
 constructor(dispatch,uiRoot){this.dispatch=dispatch;this.uiRoot=uiRoot;this.sessions=new Map();this.failures=[];this.server=null;this.pair=null;}
 async start(){if(this.server)return this.url;this.server=http.createServer((req,res)=>this.handle(req,res));await new Promise((resolve,reject)=>{this.server.once('error',reject);this.server.listen(0,'127.0.0.1',resolve);});this.url=`http://127.0.0.1:${this.server.address().port}`;return this.url;}
 newPair(){if(!this.server)throw Error('Dashboard is not enabled');const code=randomBytes(18).toString('base64url');this.pair={code,expires:Date.now()+120000};return {code,url:this.url,expires:this.pair.expires};}
 stop(){for(const key of this.sessions.keys())this.sessions.delete(key);this.pair=null;if(this.server){this.server.closeAllConnections();this.server.close();this.server=null;}this.url=null;}
 session(req){const raw=req.headers.cookie?.split(';').map(s=>s.trim()).find(s=>s.startsWith('hive_session='))?.slice(13);const session=raw?this.sessions.get(raw):null;if(!session)return null;const now=Date.now();if(now-session.last>1800000||now-session.created>28800000){this.sessions.delete(raw);return null;}session.last=now;return session;}
 async body(req){if(Number(req.headers['content-length']||0)>8000000)throw Error('Request too large');let data='';for await(const chunk of req){data+=chunk;if(Buffer.byteLength(data)>8000000)throw Error('Request too large');}try{return JSON.parse(data);}catch{throw Error('Invalid JSON request');}}
 async handle(req,res){
  const json=(status,obj)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8'});res.end(JSON.stringify(obj));};
  res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer');res.setHeader('X-Frame-Options','DENY');res.setHeader('Cross-Origin-Resource-Policy','same-origin');res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'");
  try{
   if(!this.url||req.headers.host!==new URL(this.url).host)return json(403,{error:'Invalid dashboard host'});
   if(req.headers.origin&&req.headers.origin!==this.url)return json(403,{error:'Cross-origin requests are not allowed'});
   const url=new URL(req.url,this.url);const session=this.session(req);
   if(url.pathname==='/login'&&req.method==='POST'){
    if(req.headers.origin!==this.url)return json(403,{error:'A same-origin browser request is required'});
    this.failures=this.failures.filter(t=>Date.now()-t<60000);if(this.failures.length>=5)return json(429,{error:'Too many pairing attempts. Wait one minute and request a new code in HIVE.'});
    const body=await this.body(req);if(!this.pair||Date.now()>this.pair.expires||!equal(body.code,this.pair.code)){this.failures.push(Date.now());return json(401,{error:'Invalid or expired code. Request a fresh code in the HIVE desktop app.'});}
    this.pair=null;const id=nonce();const now=Date.now();if(this.sessions.size>=8)this.sessions.delete(this.sessions.keys().next().value);this.sessions.set(id,{csrf:nonce(),created:now,last:now});res.setHeader('Set-Cookie',`hive_session=${id}; HttpOnly; SameSite=Strict; Path=/; Max-Age=28800`);return json(200,{ok:true});
   }
   if(url.pathname==='/session'&&req.method==='GET'){if(!session)return json(401,{error:'Pair this browser from the HIVE desktop app.'});return json(200,{csrf:session.csrf});}
   if(url.pathname==='/rpc'&&req.method==='POST'){
    if(!session)return json(401,{error:'Dashboard session expired. Pair again from HIVE.'});if(req.headers.origin!==this.url||!equal(req.headers['x-hive-csrf'],session.csrf))return json(403,{error:'Invalid request authorization'});
    const {name,arg}=await this.body(req);if(name==='logout'){const key=[...this.sessions].find(([,s])=>s===session)?.[0];if(key)this.sessions.delete(key);res.setHeader('Set-Cookie','hive_session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0');return json(200,{result:true});}
    if(!allowed.has(name))return json(403,{error:'This operation requires the HIVE desktop app.'});return json(200,{result:await this.dispatch(name,arg,'web')});
   }
   if(req.method!=='GET')return json(405,{error:'Method not allowed'});
   if(url.pathname==='/login.js'){res.writeHead(200,{'Content-Type':'text/javascript; charset=utf-8'}).end(loginScript);return;}
   if(url.pathname==='/style.css'){res.writeHead(200,{'Content-Type':'text/css; charset=utf-8'}).end(fs.readFileSync(path.join(this.uiRoot,'style.css')));return;}
   if(url.pathname==='/'){
    const html=session?fs.readFileSync(path.join(this.uiRoot,'index.html'),'utf8').replace("connect-src 'none'","connect-src 'self'"):loginPage;res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(html);return;
   }
   if(!session)return json(401,{error:'Authentication required'});
   const file={'/profile-data.js':'profile-data.js','/profile-ui.js':'profile-ui.js','/app.js':'app.js','/voice-ui.js':'voice-ui.js','/transport.js':'transport.js','/icons.svg':'icons.svg'}[url.pathname];if(!file)return json(404,{error:'Not found'});res.writeHead(200,{'Content-Type':file.endsWith('.svg')?'image/svg+xml':'text/javascript; charset=utf-8'}).end(fs.readFileSync(path.join(this.uiRoot,file)));
  }catch(e){json(400,{error:e.message});}
 }
}
module.exports={Dashboard};
