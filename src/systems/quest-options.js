'use strict';
function hasChoiceGear(o) {
  if (o.once && S.flags['used_'+o.once]) return false;
  if ((o.requires==='managerCard' || o.requires==='bear') && !S.flags[o.requires]) return false;
  return (!o.need || o.need.every(has)) && (!o.use || o.use.every(has))
      && (!o.any || o.any.some(has)) && (!o.useAny || o.useAny.some(has));
}
function offeredQuestOptions(e) {
  return e.options.map((o,i)=>({o,i})).filter(({o,i})=>{
    if(!hasChoiceGear(o))return false;
    if(e.id!=='sharedGame')return true;
    if(i===0)return Boolean(nextPaperChallenge('route'));
    if(i===2)return Boolean(nextPaperChallenge('pairs'));
    return i!==3||Boolean(S.paperAttempts?.route||S.paperAttempts?.regular);
  });
}
function waitGear() {
  const candidates = mode==='relief' && S.scenario==='rain' ? ['blanket','jacket']
      : mode==='relief' && S.scenario==='network' ? ['radio'] : ['flash'];
  return candidates.find(has);
}

function condition(o){if(o.fatal&&mode==='basement'&&S.clock>=10)return '已解除警報，這個事件不再適用';if(o.requires&&!S.flags[o.requires])return '尚未觸發前置劇情';if(o.relation&&Object.entries(o.relation).some(([k,v])=>(S.relations[k]||0)<v))return '需要先建立人物關係';if(o.min&&Object.entries(o.min).some(([k,v])=>S.stats[k]<v))return '目前狀態不足';if(o.max&&Object.entries(o.max).some(([k,v])=>S.stats[k]>v))return '目前不需要這項安排';return ''}
function optionOK(o){return hasChoiceGear(o) && !condition(o)}
