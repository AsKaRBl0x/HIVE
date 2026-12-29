const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {initial}=require('../src/engine.cjs'),{migrate}=require('../src/teams.cjs');
// Render-function adapter: exercises actual chat rendering and read-response event bindings without a native DOM.
for(const count of [0,2])test(`chat opens with ${count} read-response controls and binds every displayed response`,async()=>{
 const nodes=new Map(),reads=Array.from({length:count},(_,i)=>({dataset:{readMessage:'response-'+i}})),calls=[];
 const get=selector=>{if(!nodes.has(selector))nodes.set(selector,{value:'',innerHTML:'',scrollTop:0,scrollHeight:100,clientHeight:100,selectionStart:0,classList:{toggle(){}},addEventListener(){},focus(){},setSelectionRange(){}});return nodes.get(selector);};
 const document={activeElement:null,querySelector:selector=>selector.startsWith('#')?get(selector):selector==='[data-read-message]'?reads[0]||null:null,querySelectorAll:selector=>selector==='[data-read-message]'?reads:[]};
 const state=migrate(initial());state.activeRuns=[];state.desktop=true;state.chats.ember=reads.map((r,i)=>({id:r.dataset.readMessage,agent:'ember',kind:'assistant',text:'Fixture response '+i,time:'2026-12-29T00:00:00Z',status:'completed'}));
 const context=vm.createContext({document,window:{hive:{call:async(name,arg)=>{calls.push({name,arg});return true;}}},bindVoiceControls(){},setTimeout,clearTimeout,fixture:state});
 const source=fs.readFileSync(path.join(__dirname,'../ui/app.js'),'utf8'),end=source.indexOf("$$('[data-route]').forEach(b=>b.onclick");assert.ok(end>0);vm.runInContext(source.slice(0,end),context);vm.runInContext("state=fixture;channel='ember';renderChat();",context);
 assert.match(get('#content').innerHTML,/chat-page/);for(const r of reads){assert.equal(typeof r.onclick,'function');await r.onclick();}
 assert.equal(calls.length,count);calls.forEach((c,i)=>{assert.equal(c.name,'voice-read');assert.equal(c.arg.channel,'ember');assert.equal(c.arg.id,'response-'+i);});
});
