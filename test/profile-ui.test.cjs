const {test}=require('node:test'),assert=require('node:assert/strict');
const {bind}=require('../ui/profile-ui.js'),profile=require('../ui/profile-data.js');
// Small event/element adapter for the exported controller. These checks do not claim native browser rendering.
function fixture(){
 class Control extends EventTarget{constructor(){super();this.value='';this.textContent='';this.checked=false;this.disabled=false;const classes=new Set();this.classList={add:x=>classes.add(x),remove:x=>classes.delete(x),contains:x=>classes.has(x)};}}
 const ids=['profile-input','profile-status','profile-save','profile-consent','profile-review','profile-preview-text','profile-share','profile-copy','profile-preview','profile-enabled','profile-remove'];const controls=Object.fromEntries(ids.map(id=>[id,new Control()]));controls['profile-save'].disabled=true;controls['profile-share'].checked=true;return {controls,root:{querySelector:selector=>controls[selector.slice(1)]||null}};
}
const text=JSON.stringify({type:'hive-personal-profile',version:1,displayName:'Fixture person',about:'',preferences:['Short replies'],goals:[],projects:[],context:[]});
test('copy, preview, review and save require a current preview and explicit consent',async()=>{
 const {root,controls:c}=fixture(),calls=[];let copied='',saved=0;bind(root,{prompt:profile.prompt,copy:async value=>copied=value,call:async(name,arg)=>{calls.push({name,arg});return name==='profile-preview'?profile.parse(arg):true;},confirm:async()=>true,onSaved:async()=>saved++});
 await c['profile-copy'].onclick();assert.equal(copied,profile.prompt);assert.equal(calls.length,0);
 c['profile-input'].value=text;await c['profile-preview'].onclick();assert.equal(c['profile-save'].disabled,true);assert.match(c['profile-preview-text'].textContent,/Fixture person/);
 c['profile-consent'].checked=true;c['profile-consent'].dispatchEvent(new Event('change'));assert.equal(c['profile-save'].disabled,false);
 c['profile-input'].value=text.replace('Short replies','Step-by-step replies');c['profile-input'].dispatchEvent(new Event('input'));assert.equal(c['profile-save'].disabled,true);assert.equal(c['profile-review'].classList.contains('hidden'),true);
 await c['profile-preview'].onclick();c['profile-consent'].checked=true;c['profile-consent'].dispatchEvent(new Event('change'));await c['profile-save'].onclick();const save=calls.find(c=>c.name==='profile-save');assert.equal(save.arg.confirmed,true);assert.equal(save.arg.enabled,true);assert.match(save.arg.text,/Step-by-step/);assert.equal(saved,1);assert.equal(c['profile-input'].value,'');
});
test('a late preview cannot authorize changed input and malformed replies cannot enable saving',async()=>{
 const {root,controls:c}=fixture();let resolve;bind(root,{prompt:profile.prompt,copy:async()=>{},call:()=>new Promise(r=>resolve=r),confirm:async()=>true,onSaved:async()=>{}});c['profile-input'].value=text;const pending=c['profile-preview'].onclick();c['profile-input'].value='different input';c['profile-input'].dispatchEvent(new Event('input'));resolve(profile.parse(text));await pending;assert.equal(c['profile-save'].disabled,true);assert.equal(c['profile-review'].classList.contains('hidden'),true);
 bind(root,{prompt:profile.prompt,copy:async()=>{},call:async()=>{throw Error('Invalid JSON fixture');},confirm:async()=>true,onSaved:async()=>{}});await c['profile-preview'].onclick();assert.equal(c['profile-save'].disabled,true);assert.equal(c['profile-status'].textContent,'Invalid JSON fixture');
});
test('removal can be cancelled and sharing errors restore the displayed setting',async()=>{
 const {root,controls:c}=fixture(),calls=[];let confirmed=false,saved=0;bind(root,{prompt:profile.prompt,copy:async()=>{},call:async(name,arg)=>{calls.push({name,arg});if(name==='profile-enabled')throw Error('Busy fixture');return true;},confirm:async()=>confirmed,onSaved:async()=>saved++});
 await c['profile-remove'].onclick();assert.equal(calls.length,0);confirmed=true;await c['profile-remove'].onclick();assert.deepEqual(calls[0],{name:'profile-clear',arg:{confirmed:true}});assert.equal(saved,1);
 c['profile-enabled'].checked=false;await c['profile-enabled'].onchange();assert.equal(c['profile-enabled'].checked,true);assert.match(c['profile-status'].textContent,/Busy/);
});
