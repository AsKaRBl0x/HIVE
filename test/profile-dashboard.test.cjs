const {test}=require('node:test'),assert=require('node:assert/strict'),path=require('node:path');
const {Dashboard}=require('../src/dashboard.cjs'),{Controller}=require('../src/controller.cjs'),{initial}=require('../src/engine.cjs'),teams=require('../src/teams.cjs');
test('paired dashboard loads profile assets and completes preview/save/toggle/remove without an AI request',async()=>{
 let requests=0;const core=new Controller(teams.migrate(initial()),()=>{},async()=>{requests++;return 'TEST ONLY';});const server=new Dashboard((name,arg)=>core.dispatch(name,arg),path.join(__dirname,'../ui'));
 try{
  await server.start();for(const asset of ['profile-data.js','profile-ui.js'])assert.equal((await fetch(server.url+'/'+asset)).status,401);
  const pair=server.newPair(),login=await fetch(pair.url+'/login',{method:'POST',headers:{Origin:pair.url,'Content-Type':'application/json'},body:JSON.stringify({code:pair.code})}),cookie=login.headers.get('set-cookie').split(';')[0];const session=await(await fetch(server.url+'/session',{headers:{Cookie:cookie}})).json();
  const rpc=(name,arg)=>fetch(server.url+'/rpc',{method:'POST',headers:{Origin:server.url,Cookie:cookie,'X-Hive-CSRF':session.csrf,'Content-Type':'application/json'},body:JSON.stringify({name,arg})});
  const html=await(await fetch(server.url,{headers:{Cookie:cookie}})).text();assert.ok(html.indexOf('src="profile-data.js"')<html.indexOf('src="profile-ui.js"'));assert.ok(html.indexOf('src="profile-ui.js"')<html.indexOf('src="app.js"'));
  for(const asset of ['profile-data.js','profile-ui.js']){const result=await fetch(server.url+'/'+asset,{headers:{Cookie:cookie}});assert.equal(result.status,200);assert.match(result.headers.get('content-type'),/javascript/);}
  await rpc('policy-accept',{version:core.snapshot().policies.version,accepted:true});const text=JSON.stringify({type:'hive-personal-profile',version:1,displayName:'HTTP fixture',about:'I prefer examples.',preferences:[],goals:[],projects:[],context:[]});
  let r=await rpc('profile-preview',text);assert.equal(r.status,200);assert.equal((await r.json()).result.displayName,'HTTP fixture');assert.equal(core.state.personalProfile,undefined);
  r=await rpc('profile-save',{text,confirmed:true,enabled:false});assert.equal(r.status,200);assert.equal(core.state.personalProfile.enabled,false);await rpc('profile-enabled',true);assert.equal(core.state.personalProfile.enabled,true);await rpc('profile-clear',{confirmed:true});assert.equal(core.state.personalProfile,undefined);assert.equal(requests,0);
 }finally{server.stop();}
});
