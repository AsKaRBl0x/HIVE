function tokens(text){return [...text.matchAll(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu)].map(m=>({value:m[0].normalize('NFKD').replace(/\p{M}/gu,'').toLocaleLowerCase(),start:m.index,end:m.index+m[0].length}));}
class VoiceRouter{
 constructor(){this.target=null;this.until=0;}
 reset(){this.target=null;this.until=0;}
 route(utterance,agents,{mode='ptt',selectedAgent=null,followupSeconds=45,now=Date.now()}={}){
  if(typeof utterance!=='string'||utterance.length>100000)throw Error('Invalid voice transcript');const words=tokens(utterance),plain=words.map(w=>w.value).join(' ');if(!words.length)return {kind:'ignored'};
  if(['stop listening','microphone off','disable microphone'].includes(plain))return {kind:'control',action:'disable'};
  if(['stop speaking','stop talking'].includes(plain))return {kind:'control',action:'stop-speaking'};
  const wake=['hey','hi','hello','okay','ok'].includes(words[0].value),offset=wake?1:0,candidates=[];
  for(const a of agents)for(const spoken of [a.name,...(a.voiceAliases||[])]){const n=tokens(spoken).map(t=>t.value);if(n.length&&n.every((w,i)=>words[offset+i]?.value===w))candidates.push({agent:a,count:n.length});}
  candidates.sort((a,b)=>b.count-a.count);const best=candidates[0];
  if(best&&(mode!=='handsfree'||wake)){
   const matches=new Set(candidates.filter(c=>c.count===best.count).map(c=>c.agent.id));if(matches.size!==1)return {kind:'ambiguous',message:'More than one agent has that spoken name. Rename an agent or give it a distinct voice alias.'};
   if(best.agent.permissions?.chat===false)return {kind:'blocked',message:`Chat permission is disabled for ${best.agent.name}.`};
   this.target=best.agent.id;this.until=now+followupSeconds*1000;const end=words[offset+best.count-1].end;const text=utterance.slice(end).replace(/^[\s,.:;!?—–-]+/u,'').trim();return {kind:text?'request':'addressed',agentId:best.agent.id,text};
  }
  if(wake)return {kind:'ignored',message:'Say an agent’s current name or configured spoken alias after the wake phrase.'};
  const followup=now<this.until&&agents.find(a=>a.id===this.target);const target=followup||(mode==='ptt'&&agents.find(a=>a.id===selectedAgent));if(!target)return {kind:'ignored'};if(target.permissions?.chat===false)return {kind:'blocked',message:`Chat permission is disabled for ${target.name}.`};
  this.target=target.id;this.until=now+followupSeconds*1000;return {kind:'request',agentId:target.id,text:utterance.trim(),followup:true};
 }
}
module.exports={VoiceRouter,tokens};
