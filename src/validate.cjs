const {localEndpoint}=require('./providers.cjs');
const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
function str(x,max){if(typeof x!=='string'||x.length>max)throw Error('Invalid HIVE data: text field');}
function id(x){str(x,200);if(!/^[a-zA-Z0-9-]+$/.test(x)||Object.prototype.hasOwnProperty.call(Object.prototype,x))throw Error('Invalid HIVE data: identifier');}
function validate(s){
 if(!obj(s)||!Array.isArray(s.agents)||s.agents.length<1||s.agents.length>24||!obj(s.chats)||!Array.isArray(s.missions)||!Array.isArray(s.attachments)||!obj(s.settings))throw Error('Invalid HIVE data structure');
 const ids=new Set();for(const a of s.agents){if(!obj(a))throw Error('Invalid agent');id(a.id);if(ids.has(a.id))throw Error('Duplicate agent ID');ids.add(a.id);str(a.name,80);str(a.role,200);str(a.instructions,20000);str(a.memory,40000);}if(!ids.has(s.leaderId||'ember'))throw Error('HIVE coordinator is missing');
 if(!['none','chatgpt','ollama'].includes(s.settings.backend))throw Error('Invalid backend');localEndpoint(s.settings.ollama);str(s.settings.model,200);
 for(const [key,messages] of Object.entries(s.chats)){id(key);if(!Array.isArray(messages))throw Error('Invalid conversation');for(const m of messages){if(!obj(m))throw Error('Invalid message');id(m.id);id(m.agent);str(m.text,10000000);str(m.time,100);if(!['user','assistant'].includes(m.kind))throw Error('Invalid message role');if(m.context!==undefined)str(m.context,7000000);}}
 const attachmentIds=new Set();for(const a of s.attachments){if(!obj(a))throw Error('Invalid attachment');id(a.id);if(attachmentIds.has(a.id))throw Error('Duplicate attachment ID');attachmentIds.add(a.id);str(a.name,500);str(a.text,512000);str(a.created,100);}
 const missionIds=new Set();for(const m of s.missions){if(!obj(m)||!Array.isArray(m.tasks)||m.tasks.length>8||!Array.isArray(m.log))throw Error('Invalid mission');id(m.id);if(missionIds.has(m.id))throw Error('Duplicate mission ID');missionIds.add(m.id);str(m.title,200);str(m.prompt,100000);str(m.created,100);str(m.report,10000000);if(!['planning','running','reviewing','completed','partial','failed','cancelled','interrupted'].includes(m.status))throw Error('Invalid mission status');for(const l of m.log)str(l,100000);for(const t of m.tasks){id(t.id);id(t.agent);str(t.title,200);str(t.prompt,1000000);str(t.output,10000000);if(!['queued','running','completed','failed','cancelled','interrupted'].includes(t.status))throw Error('Invalid task status');}}
 if(s.schemaVersion===2){
  if(s.personalProfile!==undefined)require('../ui/profile-data.js').record(s.personalProfile);
  if(!Array.isArray(s.teams)||s.teams.length<1||s.teams.length>30||!s.teams.some(t=>t.id===s.teamId))throw Error('Invalid teams');
  const seen=new Set();for(const t of s.teams){id(t.id);str(t.name,80);if(seen.has(t.id))throw Error('Duplicate team ID');seen.add(t.id);validate({...t,settings:s.settings});for(const a of t.agents){str(a.avatar,30);str(a.color,30);if(!a.permissions||['chat','missions','memory','attachments'].some(k=>typeof a.permissions[k]!=='boolean'))throw Error('Invalid permissions');}}
  if(!s.preferences||!['dark','light','system'].includes(s.preferences.theme)||typeof s.preferences.dashboardEnabled!=='boolean')throw Error('Invalid preferences');str(s.preferences.workspaceName,80);require('./voice.cjs').validateVoice(s.preferences.voice||{});
  if(!s.onboarding||!Number.isInteger(s.onboarding.step)||s.onboarding.step<0||s.onboarding.step>5||typeof s.onboarding.done!=='boolean')throw Error('Invalid onboarding state');
  if(!Array.isArray(s.policyAcceptances)||!Array.isArray(s.savedTemplates)||!Array.isArray(s.notifications))throw Error('Invalid workspace metadata');
  if(s.savedTemplates.length>30||s.notifications.length>100)throw Error('Workspace metadata exceeds limits');
 }
 return s;
}
module.exports={validate};
