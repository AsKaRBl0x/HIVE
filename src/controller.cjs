const {randomUUID}=require('node:crypto');
const {Engine,initial}=require('./engine.cjs');
const teams=require('./teams.cjs'),policies=require('./policies.cjs');
const {localEndpoint}=require('./providers.cjs');
const personalProfile=require('../ui/profile-data.js');
const avatars=['spark','compass','code','palette','shield','users','game','briefcase','book','bolt','heart','star'];
const colors=['violet','cyan','amber','rose','green','blue'];
function text(value,max=100000){if(typeof value!=='string'||value.length>max)throw Error(`Expected text up to ${max} characters`);return value;}
function name(value){const s=text(value,80).trim();if(!s)throw Error('A name is required');return s;}
class Controller{
 constructor(state,save,generate,emit=()=>{},finished=()=>{},replied=()=>{}){this.state=state;this.persist=save;this.generate=generate;this.emit=emit;this.finished=finished;this.replied=replied;this.jobs=new Set();this.engine=new Engine(state,()=>this.save(),generate,emit);}
 save(){teams.syncTeam(this.state);this.persist(this.state);this.emit();}
 idle(){if(this.engine.runs.size)throw Error('Stop active work before changing teams, agents or connections.');}
 ensurePolicy(){if(!policies.accepted(this.state))throw Error('Review and explicitly accept the current policy drafts before continuing.');}
 snapshot(){teams.syncTeam(this.state);const s=this.state;return {...s,teams:s.teams.map(t=>({id:t.id,name:t.name,leaderId:t.leaderId,agentCount:t.agents.length,missionCount:t.missions.length,created:t.created})),activeRuns:[...this.engine.runs.keys()],templates:[...teams.templates(),...s.savedTemplates],avatars,colors,policies:policies.manifest(),policiesAccepted:policies.accepted(s)};}
 context(ids=[]){if(!Array.isArray(ids)||ids.length>12)throw Error('Select at most 12 reference files');return ids.map(id=>{const a=this.state.attachments.find(a=>a.id===id);if(!a)throw Error('Reference file not found');return `\n<attachment name=${JSON.stringify(a.name)}>\n${a.text}\n</attachment>`;}).join('');}
 track(p){this.jobs.add(p);p.finally(()=>this.jobs.delete(p)).catch(()=>{});return p;}
 async stopAll(){this.engine.cancelAll();await Promise.allSettled([...this.jobs]);}
 notice(title,body,kind='info'){this.state.notifications.unshift({id:randomUUID(),title,body,kind,time:new Date().toISOString(),read:false});this.state.notifications=this.state.notifications.slice(0,100);this.save();}
 report(kind,id){const s=this.state;if(kind==='backup'){this.idle();teams.syncTeam(s);return {filename:'HIVE-workspace-backup.json',mime:'application/json',data:JSON.stringify(s,null,2)};}if(kind==='chat'){const channel=id;if(channel!=='team'&&!Object.hasOwn(s.chats,channel))throw Error('Conversation not found');return {filename:'HIVE-conversation.md',mime:'text/markdown',data:(s.chats[channel]||[]).map(m=>`## ${m.agent==='you'?'You':s.agents.find(a=>a.id===m.agent)?.name||m.agent} · ${m.time}\n\n${m.text}`).join('\n\n')};}if(kind==='mission'){const m=s.missions.find(m=>m.id===id);if(!m)throw Error('Mission not found');return {filename:'HIVE-report.md',mime:'text/markdown',data:`# HIVE mission\n\n${m.prompt}\n\nStatus: ${m.status}\n\n## Team leader's report\n\n${m.report||m.error||'No final report yet.'}\n\n`+m.tasks.map(t=>`## ${s.agents.find(a=>a.id===t.agent)?.name||t.agent}: ${t.title}\n\nStatus: ${t.status}\n\n${t.output}\n${t.error||''}`).join('\n\n')};}throw Error('Unsupported export');}
 async dispatch(command,input={}){
  const s=this.state;
  if(command==='state')return this.snapshot();
  if(command==='policy-accept'){const record=policies.accept(s,input);this.save();return record;}
  if(command==='onboarding'){if(input.done)this.ensurePolicy();if(input.step!==undefined&&(!Number.isInteger(input.step)||input.step<0||input.step>5))throw Error('Invalid setup step');s.onboarding={done:input.done===true,step:input.step??s.onboarding.step};this.save();return true;}
  if(command==='preferences'){if(input.theme!==undefined&&!['dark','light','system'].includes(input.theme))throw Error('Invalid theme');if(input.workspaceName!==undefined)s.preferences.workspaceName=name(input.workspaceName);if(input.theme!==undefined)s.preferences.theme=input.theme;this.save();return true;}
  if(command==='stop'){this.engine.cancel(text(input,200));return true;}
  if(command==='stop-all'){this.engine.cancelAll();return true;}
  if(command==='notifications-read'){for(const n of s.notifications)n.read=true;this.save();return true;}
  if(command==='export-data')return this.report(input.kind,input.id);
  this.ensurePolicy();
  if(command==='profile-preview')return personalProfile.parse(input);
  if(command==='profile-save'){this.idle();if(input?.confirmed!==true||typeof input.enabled!=='boolean')throw Error('Review the profile and confirm saving it first.');const data=personalProfile.parse(input.text);s.personalProfile={data,enabled:input.enabled,updatedAt:new Date().toISOString()};this.save();return true;}
  if(command==='profile-enabled'){this.idle();if(typeof input!=='boolean'||!s.personalProfile)throw Error('Save a profile before changing its sharing setting.');s.personalProfile.enabled=input;this.save();return true;}
  if(command==='profile-clear'){this.idle();if(input?.confirmed!==true)throw Error('Confirm removing the saved profile first.');delete s.personalProfile;this.save();return true;}
  if(command==='settings'){this.idle();if(!['none','chatgpt','ollama'].includes(input.backend))throw Error('Unknown backend');s.settings={...s.settings,backend:input.backend,model:text(input.model,200),ollama:localEndpoint(text(input.ollama,200)),notifications:!!input.notifications};this.save();return true;}
  if(command==='chat'){
   const channel=text(input.channel,200),message=text(input.message);if(!message.trim())throw Error('Write a message');if(channel!=='team'&&!s.agents.some(a=>a.id===channel))throw Error('Unknown conversation');const speaker=input.speaker||s.leaderId;if(!s.agents.some(a=>a.id===speaker))throw Error('Unknown team speaker');if(s.agents.find(a=>a.id===(channel==='team'?speaker:channel)).permissions.chat===false)throw Error('Chat permission is disabled for this agent');if(this.engine.runs.has(channel))throw Error('This conversation already has a reply in progress');if(this.engine.runs.size>=6)throw Error('Too many active jobs');
   const p=this.engine.chat(channel,message,this.context(input.attachments),speaker).then(()=>{const reply=this.state.chats[channel]?.at(-1);if(reply?.status==='completed')this.replied(reply.text,reply.agent);}).catch(e=>this.notice('Reply failed',e.message,'error'));this.track(p);return true;
  }
  if(command==='mission'){
   const message=text(input.message);if(!message.trim())throw Error('Write a mission');if(this.engine.runs.size>=6)throw Error('Too many active jobs');const id=this.engine.startMission(message,this.context(input.attachments));const done=this.engine.runs.get(id).done;
   this.track(done.then(()=>{const m=s.missions.find(m=>m.id===id);this.notice(`Mission ${m.status}`,m.title,m.status==='failed'?'error':m.status==='completed'?'success':'info');this.finished(m);}));return id;
  }
  if(command==='clear-chat'){if(this.engine.runs.has(input))throw Error('Stop this reply first');if(input!=='team'&&!Object.hasOwn(s.chats,input))throw Error('Conversation not found');delete s.chats[input];this.save();return true;}
  if(command==='agent-save'){
   this.idle();const old=input.id?s.agents.find(a=>a.id===input.id):null;if(input.id&&!old)throw Error('Agent not found');if(!old&&s.agents.length>=24)throw Error('Maximum 24 agents per team');
   const p={...teams.permissions(),...input.permissions};for(const [k,v] of Object.entries(p))if(!Object.hasOwn(teams.permissions(),k)||typeof v!=='boolean')throw Error('Invalid agent permission');
   if(old?.id===s.leaderId&&p.missions===false)throw Error('Choose a different leader before disabling its mission permission');
   const entry={id:old?.id||randomUUID(),name:name(input.name),role:text(input.role,200).trim(),instructions:text(input.instructions,20000),memory:text(input.memory,40000),avatar:input.avatar||old?.avatar||'spark',color:input.color||old?.color||'violet',permissions:p};
   entry.voiceAliases=input.voiceAliases??old?.voiceAliases??[];if(!Array.isArray(entry.voiceAliases)||entry.voiceAliases.length>6)throw Error('Use up to 6 spoken aliases');entry.voiceAliases=entry.voiceAliases.map(alias=>name(alias));
   if(!entry.role)throw Error('A role is required');if(!avatars.includes(entry.avatar)||!colors.includes(entry.color))throw Error('Invalid avatar or color');if(old)Object.assign(old,entry);else s.agents.push(entry);this.save();return entry.id;
  }
  if(command==='agent-delete'){this.idle();if(input===s.leaderId)throw Error('The active leader cannot be removed. Choose another leader first.');if(!s.agents.some(a=>a.id===input))throw Error('Agent not found');s.agents=s.agents.filter(a=>a.id!==input);this.save();return true;}
  if(command==='leader-set'){this.idle();const a=s.agents.find(a=>a.id===input);if(!a)throw Error('Agent not found');if(!a.permissions.missions)throw Error('Enable this agent’s mission permission first');s.leaderId=a.id;this.save();return true;}
  if(command==='team-create'){this.idle();if(s.teams.length>=30)throw Error('Maximum 30 teams');const template=[...teams.templates(),...s.savedTemplates].find(t=>t.id===input.template);if(!template)throw Error('Template not found');const t=teams.makeTeam(template,input.name?name(input.name):undefined);s.teams.push(t);teams.activate(s,t.id);this.save();return t.id;}
  if(command==='team-switch'){this.idle();teams.activate(s,text(input,200));this.save();return true;}
  if(command==='team-rename'){this.idle();s.teams.find(t=>t.id===s.teamId).name=name(input);this.save();return true;}
  if(command==='team-duplicate'){this.idle();if(s.teams.length>=30)throw Error('Maximum 30 teams');const oldLeader=s.agents.findIndex(a=>a.id===s.leaderId);const t=teams.makeTeam({name:'Team copy',agents:s.agents},name(input.name));t.leaderId=t.agents[oldLeader].id;s.teams.push(t);teams.activate(s,t.id);this.save();return t.id;}
  if(command==='team-save-template'){this.idle();if(s.savedTemplates.length>=30)throw Error('Maximum 30 saved templates');const agents=s.agents.map(({id,...a})=>({...a}));const index=s.agents.findIndex(a=>a.id===s.leaderId);if(index>0)agents.unshift(...agents.splice(index,1));const t={id:randomUUID(),name:name(input.name),description:'Your saved team configuration, including memory.',icon:'users',agents};s.savedTemplates.push(t);this.save();return t.id;}
  if(command==='attachment-add'){if(!Array.isArray(input)||input.length>12)throw Error('Select at most 12 files');const entries=input.map(a=>{const n=text(a.name,500);if(!/\.(txt|md|json|csv|log|js|ts|jsx|tsx|lua|luau|py|html|css|xml|yaml|yml|sql)$/i.test(n))throw Error('Only UTF-8 text and code files are supported');const content=text(a.text,512000);if(Buffer.byteLength(content,'utf8')>512000||content.includes('\0'))throw Error('Use UTF-8 text smaller than 500 KB per file');return {id:randomUUID(),name:n,text:content,created:new Date().toISOString()};});s.attachments.push(...entries);this.save();return entries.map(({id,name})=>({id,name}));}
  if(command==='attachment-delete'){this.idle();s.attachments=s.attachments.filter(a=>a.id!==input);this.save();return true;}
  throw Error('Unsupported operation');
 }
}
module.exports={Controller,text,avatars,colors};
