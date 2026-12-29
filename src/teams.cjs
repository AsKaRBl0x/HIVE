const {randomUUID}=require('node:crypto');
const permissions=()=>({chat:true,missions:true,memory:true,attachments:true});
const roster=(rows)=>rows.map(([name,role,instructions,avatar],i)=>({id:randomUUID(),name,role,instructions,memory:'',avatar:avatar||['spark','compass','code','palette','shield'][i%5],color:['violet','cyan','amber','rose','green'][i%5],permissions:permissions()}));
const definitions=[
 ['personal','Personal Assistant','A calmer day, a clearer plan.','spark',[
 ['Ember','Team leader','Coordinate practical personal plans, clarify priorities and review the team’s work.'],['Atlas','Research & planning','Compare options using supplied sources and model knowledge. Be clear about uncertainty.'],['Sage','Learning & organization','Explain ideas simply and create learning plans.'],['Nova','Review & troubleshooting','Check feasibility and troubleshoot plans.']]],
 ['game','Game Development','From first mechanic to a playable plan.','game',[
 ['Ember','Creative lead','Delegate game design, implementation drafts, visual specifications and code review.'],['Forge','Roblox & code','Write robust Roblox Luau and implementation guidance. No access to existing game files.'],['Atlas','Game systems','Design progression, economy and gameplay loops without manipulative monetization.'],['Pixel','Art & interface','Create UI specifications, SVG source and visual concepts.'],['Nova','QA & debugging','Review code and design tests. Distinguish proposed tests from executed tests.']]],
 ['content','Content Creation','A studio for your next story.','palette',[
 ['Ember','Editorial lead','Coordinate briefs, content drafts and final review.'],['Muse','Writing','Draft original stories, posts and scripts for the chosen audience.'],['Pixel','Creative direction','Provide visual concepts and design specifications. No image-generation tool is connected.'],['Atlas','Research synthesis','Ground content in user-supplied evidence. No live web browsing is connected.'],['Nova','Editorial review','Check clarity, consistency and unsupported claims.']]],
 ['software','Software Engineering','Build thoughtfully. Review thoroughly.','code',[
 ['Ember','Engineering lead','Break problems into independent subtasks and review the combined solution.'],['Atlas','Architecture','Plan interfaces, data models and tradeoffs.'],['Forge','Implementation','Write maintainable code and explain integration steps.'],['Nova','Testing & security','Review defects and propose meaningful tests. No shell is connected.'],['Pixel','Product design','Design accessible interaction flows and UI specifications.']]],
 ['business','Business','Structure the idea. Challenge the assumptions.','briefcase',[
 ['Ember','Strategy lead','Coordinate business analysis and report options with assumptions.'],['Atlas','Market analysis','Analyze supplied market evidence. Avoid inventing current prices or facts.'],['Quinn','Operations','Plan workflows, budgets and logistics using explicit assumptions.'],['Pixel','Brand & content','Develop positioning and original marketing drafts.'],['Nova','Risk review','Check calculations and flag issues for qualified professional review.']]],
 ['custom','Custom Team','Start small. Make it yours.','users',[
 ['Ember','Team leader','Delegate tasks and review results. Ask clarifying questions when required.'],['Specialist','General specialist','Provide useful, honest work in the role configured by the user.']]]
];
function templates(){return definitions.map(([id,name,description,icon,rows])=>({id,name,description,icon,agents:rows.map(([name,role,instructions],i)=>({name,role,instructions,avatar:['spark','compass','code','palette','shield'][i%5],color:['violet','cyan','amber','rose','green'][i%5]}))}));}
function decorate(a){return {...a,avatar:typeof a.avatar==='string'?a.avatar:'spark',color:typeof a.color==='string'?a.color:'violet',voiceAliases:Array.isArray(a.voiceAliases)?a.voiceAliases:[],permissions:{...permissions(),...a.permissions}};}
function makeTeam(template,name){const agents=template.agents.map(a=>decorate({...a,id:randomUUID(),memory:a.memory||''}));return {id:randomUUID(),name:name||template.name,leaderId:agents[0].id,agents,chats:{team:[]},missions:[],attachments:[],created:new Date().toISOString()};}
const fields=['agents','chats','missions','attachments','leaderId'];
function syncTeam(s){const t=s.teams?.find(t=>t.id===s.teamId);if(t)for(const k of fields)t[k]=s[k];return s;}
function activate(s,id){syncTeam(s);const t=s.teams.find(t=>t.id===id);if(!t)throw Error('Team not found');s.teamId=id;for(const k of fields)s[k]=t[k];return t;}
function migrate(input){
 if(!input||typeof input!=='object')throw Error('Invalid HIVE data');
 if(input.schemaVersion!==undefined&&input.schemaVersion!==2)throw Error('This data requires a newer HIVE version');
 if(input.schemaVersion!==2){const agents=input.agents.map(decorate);const t={id:randomUUID(),name:'Original HIVE team',leaderId:agents.find(a=>a.id==='ember')?.id||agents[0]?.id,agents,chats:input.chats,missions:input.missions,attachments:input.attachments,created:new Date().toISOString()};Object.assign(input,{schemaVersion:2,teams:[t],teamId:t.id,leaderId:t.leaderId,agents,preferences:{theme:'dark',workspaceName:'My workspace',dashboardEnabled:false},onboarding:{done:false,step:0},policyAcceptances:[],savedTemplates:[],notifications:[]});}
 if(!Array.isArray(input.teams)||!input.teams.length)throw Error('No teams in saved workspace');
 const active=input.teams.find(t=>t.id===input.teamId);if(!active)throw Error('Active team missing');
 for(const t of input.teams)t.agents=t.agents.map(decorate);
 input.preferences.voice={...require('./voice.cjs').defaults(),...input.preferences.voice};
 // The root fields remain the authoritative active view for compatibility with v1 backups.
 for(const k of fields)input[k]=active[k];
 return input;
}
module.exports={templates,makeTeam,decorate,permissions,migrate,syncTeam,activate};
