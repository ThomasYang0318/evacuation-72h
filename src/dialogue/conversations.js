'use strict';
class DialogueManager {
 constructor(readState){this.readState=readState;}
 get state(){return this.readState();}
 opening(quest) {
  const scene = QUEST_DIALOGUE[quest.id];
  const opening = typeof scene.opening === 'function' ? scene.opening() : scene.opening;
  return {speaker: scene.speaker || quest.npc, opening};
}


 exchange(quest, index) {
  if(quest.id==='sharedGame'&&index===2&&nextPaperChallenge('pairs')==='expert'){
    return {speaker:'kid',player:'小晴，這次我想試試十對。',reply:'最後那兩張我也差點記錯。謝謝你陪我翻！'};
  }
  const scene = QUEST_DIALOGUE[quest.id];
  const [player, reply, speaker] = scene.turns[index];
  return {speaker: speaker || scene.speaker || quest.npc, player, reply};
}


}
const dialogueManager=new DialogueManager(()=>S);
function questConversation(quest){return dialogueManager.opening(quest);}
function questExchange(quest,index){return dialogueManager.exchange(quest,index);}
let ongoingTalk=null;
const talkPlaces={hall:'五樓走廊',stairs:'樓梯間',basement:'地下避難處',relief:'體育館',final:'中庭'};
const residentPrompts={
  manager:'還有什麼想問我的？趁我核對名冊的時候說。',
  uncle:'我走慢一點，你陪我聊兩句？',
  aunt:'你也在等消息嗎？坐，我旁邊有位置。',
  kid:'你想聽哪一個？我可以邊畫邊說。',
  gamer:'欸，要聊聊嗎？你想先說哪件事？',
  volunteer:'我在這裡。你想先說哪件事？',
  nurse:'我有在聽。你想先談哪件事？',
  reg:'我們一件一件來。你想先問什麼？',
  supply:'來，你需要什麼，慢慢說。'
};
function talkLine(speaker,text){return {speaker,text}}
function talkName(id){return id==='player'?'你':PERSON[id]?.[0]||errandVoices[id]||'現場人員'}
function talkBubble(turn){
  const mine=turn.speaker==='player';
  return '<div class="talk-turn '+(mine?'turn-mine':'turn-theirs')+'"><span class="turn-name">'+escapeReportText(talkName(turn.speaker))+'</span><p>'+escapeReportText(turn.text)+'</p></div>';
}
function speakTurn(turn){
  if(turn && chipSpeakers[turn.speaker])gameAudio.talk(turn.speaker,turn.text);
}
function openTalk({type,speaker,title,turns,body='',foot='',newest,focusLatest=false}){
  const face=CHARACTERS[speaker]?galleryPortrait(speaker,false):null;
  const heading='<header class="talk-head">'+(face?'<img src="'+face+'" width="52" height="52" alt="">':'')+
    '<div><small>'+escapeReportText(talkPlaces[mode]||LOC[mode])+'</small><h2 id="dialogTitle">'+escapeReportText(title)+'</h2></div></header>';
  openDialog('<article class="exchange">'+heading+'<div class="talk-sheet-body"><div class="talk-flow">'+turns.slice(-2).map(talkBubble).join('')+'</div>'+body+'</div>'+(foot?'<footer class="talk-foot">'+foot+'</footer>':'')+'</article>',type);
  const dialog=$('dialog');
  const scrollBody=dialog.querySelector('.talk-sheet-body');
  scrollBody.scrollTop=0;
  if(focusLatest){
    const last=dialog.querySelector('.talk-turn:last-child');
    if(last && last.getBoundingClientRect().bottom>scrollBody.getBoundingClientRect().bottom)
      scrollBody.scrollTop+=last.getBoundingClientRect().bottom-scrollBody.getBoundingClientRect().bottom+12;
  }
  speakTurn(newest);
}
function firstTalk(e){
  const scene=questConversation(e);
  return {quest:e.id,stage:'opening',speaker:scene.speaker,turns:[talkLine(scene.speaker,scene.opening)],choices:new Map()};
}
function presentQuest(e,newest){
  const talk=ongoingTalk;
  const buttons=[];
  talk.choices.clear();
  for(const {o,i} of offeredQuestOptions(e)){
    if(!optionOK(o))continue;
    const line=questExchange(e,i);
    talk.choices.set(i,line);
    buttons.push('<button type="button" class="talk-answer" data-choice="'+i+'">'+escapeReportText(line.player)+'</button>');
  }
  const ask=e.id==='blackout' && !talk.asked
    ? '<button type="button" class="talk-question" data-talk-ask>我家剛才還亮著，怎麼這裡沒電？</button>':'';
  const choices='<div class="talk-replies" role="group" aria-label="選擇回覆">'+buttons.join('')+ask+'</div>';
  openTalk({type:'quest',speaker:talk.speaker,title:e.title,turns:talk.turns,body:choices+noteAtEvent(e),
    foot:'<button type="button" class="talk-leave" data-action="close">先離開</button>',newest,focusLatest:talk.asked});
}
function askAboutLights(){
  const talk=ongoingTalk,e=activeQuest;
  if(!e || !questAvailable(e) || e.id!=='blackout' || talk?.quest!==e.id || talk.asked || modalType!=='quest')return;
  talk.asked=true;
  const answer=talkLine('volunteer','壞的是地下室那一路的頂燈。你家和五樓走廊用別的迴路。你看，出口牌有自己的備用電，椅子旁這盞是我們帶來的營燈。');
  talk.turns.push(talkLine('player','我家剛才還亮著，怎麼這裡沒電？'),answer);
  presentQuest(e,answer);
}
function finishQuestTalk(e,exchange,receipt){
  const talk=ongoingTalk;
  const reply=talkLine(exchange.speaker,exchange.reply);
  recordResidentMeeting(exchange.speaker);
  talk.turns.push(talkLine('player',exchange.player),reply);
  talk.stage='answered';
  const record=S.decisions[S.decisions.length-1];
  const canChat=S.stats.health>0 && !S.flags.medicalTransfer && !S.flags.deathCause && questsFor(e.npc).length>0;
  const foot=(canChat?'<button type="button" class="talk-leave" data-talk-more>再聊聊</button>':'')+
    '<button type="button" class="primary" data-action="returnStory">'+(S.flags.medicalTransfer||S.stats.health<=0?'繼續':'回到現場')+'</button>';
  openTalk({type:'result',speaker:reply.speaker,title:e.title,turns:talk.turns,body:noteAtEvent(record),foot,newest:reply,focusLatest:true});
  queueConversationReceipt(e.title,record.result,receipt);
}
function showTalkTopics(id,topics){
  const resident=!!CHARACTERS[id];
  const labels=topics.map(e=>'<button class="talk-answer" type="button" data-quest="'+e.id+'">'+escapeReportText(e.title)+'</button>').join('');
  if(!resident){
    openDialog('<h2 id="dialogTitle">'+escapeReportText(talkName(id))+'</h2><div class="talk-replies">'+labels+'</div><div class="foot"><button data-action="close">離開</button></div>','npc');
    return;
  }
  const greeting=talkLine(id,residentPrompts[id]);
  openTalk({type:'npc',speaker:id,title:talkName(id),turns:[greeting],
    body:'<div class="talk-replies"><span class="reply-label">想聊的事</span>'+labels+paperInvite(id)+'</div>',
    foot:'<button class="talk-leave" data-action="close">先離開</button>',newest:greeting});
}
function showIncomingTalk(actor,visit,topics){
  const turn=talkLine(actor.id,visit.line);
  const body='<div class="talk-replies" data-incoming-resident="'+actor.id+'">'+
    paperInvite(actor.id)+(topics?'<button type="button" class="talk-answer" data-resident-followup="'+actor.id+'">嗯，我還有件事想問你。</button>':'')+
    '<button type="button" class="talk-answer" data-action="close">我聽到了，待會見。</button></div>';
  openTalk({type:'npc',speaker:actor.id,title:actor.n,turns:[turn],body,newest:turn});
}
$('dialog').addEventListener('click',event=>{
  const button=event.target.closest('button');
  if(!button)return;
  if(button.hasAttribute('data-talk-ask')){askAboutLights();return}
  if(button.hasAttribute('data-talk-more')&&modalType==='result'&&ongoingTalk?.stage==='answered'){
    const previous=byID(ongoingTalk.quest);
    const topics=questsFor(previous.npc);
    if(topics.length===1)showQuest(topics[0]);
    else if(topics.length)showTalkTopics(previous.npc,topics);
  }
});

// A resident who has no more quests can still answer without advancing the simulation.
const shortTalks={
  manager:['你還在數人頭嗎？','這個習慣改不了。聽到你應一聲，我就安心一點。','路上小心。有消息，照公告走。'],
  uncle:['陳伯，要坐一會兒嗎？','好啊。等我把相片收進口袋，你幫我看一下位子。','慢慢走喔，我以前載客也都這樣說。'],
  aunt:['阿姨，你有吃東西嗎？','換你來問我啦？我平常問我兒子，他也是笑著看我。','你也保重。忙完了要記得吃飯。'],
  get kid(){
    const goodbye=S.flags.paperPairsWin
      ? (lanternLit('crankLamp')?'你記得那盞燈嗎？後來有個小朋友坐過來，換我教他翻第一張牌了。':'你走了以後，我也教會一個小朋友。這回是他叫我不要偷看。')
      : '再見！我把你的位子也畫上去了。';
    return ['可以看看你畫了什麼嗎？','這顆星星是集合的地方。畫大一點，媽媽一眼就找得到。',goodbye];
  },
  gamer:['這次有幫隊伍取名字嗎？','我還在想。名字可以晚點決定，人先到齊比較重要。','下次見。到時候換我當輔助。'],
  volunteer:['要不要坐一下？','讓我把這一行記完。好，你也找張椅子，我們坐一下。','好，集合點見。謝謝你過來。'],
  nurse:['你今天有休息到嗎？','有同事跟我輪班。有你問這一句，也挺好的。','路上保重。身體不舒服，記得跟現場的人說。'],
  reg:['這張表最怕漏掉哪裡？','聯絡方式。每次寫完，我都想再請對方讀一遍。','好，謝謝你讓我慢慢把話說完。'],
  supply:['你這本簿子寫了多久？','在市場就開始記啦。這一頁先留空，數量確認了才寫。','慢走。下次來，記得說你需要什麼。']
};
let quietTalk=null;
function visitResident(o,prose,farewell=false){
  // Signs and the family message service have no resident standing there to answer.
  if(!shortTalks[o.id]){
    openDialog('<h2 id="dialogTitle">'+escapeReportText(o.n)+'</h2><p>'+escapeReportText(prose)+'</p><div class="foot"><button data-action="close">返回</button></div>','npc');
    return;
  }
  const [question,response,goodbye]=shortTalks[o.id];
  const quote=Array.from(prose.matchAll(/「([^」]+)」/g)).find(m=>/[。？！…]$/.test(m[1]));
  const hasNarration=quote ? prose.trim()!==quote[0] : Boolean(prose);
  const fallback=farewell?'你也準備去集合了？':CHARACTERS[o.id].idle[0].replace(/[「」]/g,'');
  const opening=talkLine(o.id,quote?.[1]||fallback);
  quietTalk={speaker:o.id,title:o.n,turns:[opening],player:farewell?'我先去集合了。保重！':question,reply:farewell?goodbye:response};
  const body='<div class="talk-replies"><button class="talk-answer" type="button" data-talk-quiet>'+escapeReportText(quietTalk.player)+'</button>'+(farewell?'':paperInvite(o.id))+'</div>'+
    (farewell && hasNarration?'<details class="talk-detail"><summary>近況</summary><p>'+escapeReportText(prose)+'</p></details>':hasNarration && !quote?'<p class="talk-setting">'+escapeReportText(prose)+'</p>':'');
  openTalk({type:'npc',speaker:o.id,title:o.n,turns:[opening],body,foot:'<button type="button" class="talk-leave" data-action="close">先離開</button>',newest:opening});
}
$('dialog').addEventListener('click',event=>{
  if(!event.target.closest('[data-talk-quiet]') || !quietTalk || modalType!=='npc')return;
  const talk=quietTalk,response=talkLine(talk.speaker,talk.reply);
  quietTalk=null;
  openTalk({type:'npc',speaker:talk.speaker,title:talk.title,turns:[...talk.turns,talkLine('player',talk.player),response],
    foot:'<button type="button" class="primary" data-action="close">回到現場</button>',newest:response,focusLatest:true});
});

function showQuest(e){if(!questAvailable(e))return;recordResidentMeeting(e.npc);
 activeQuest=e;currentEvent=Math.max(1,coreIDs.indexOf(e.id)+1);
 ongoingTalk=firstTalk(e);
 recordResidentMeeting(ongoingTalk.speaker);
 presentQuest(e,ongoingTalk.turns[0]);
}
function physicalWorkReady(){
  if(!S.exhausted && S.stats.energy>0)return true;
  activeQuest=null;
  closeDialog();
  renderUI();
  toast('先停下來喘口氣，體力恢復後再行動。');
  return false;
}
function spendPhysicalEffort(cost){
  const spent=Math.min(cost,S.stats.energy);
  const shortage=cost-spent;
  const injury=shortage>0?Math.min(S.stats.health,3+Math.ceil(shortage/2)):0;
  changeStats({energy:-spent,health:-injury});
  if(injury){
    S.flags.effortInjury=true;
    if(S.stats.health<=0)S.flags.deathCause='體力不足時勉強出力，累積的傷勢讓你倒下了。';
  }
  const detail='體力 −'+spent+(injury?' · 健康 −'+injury:'');
  return {spent,injury,detail};
}
class QuestController {
 constructor(readState){this.readState=readState;}
 get state(){return this.readState();}
 choose(i,paperFinished=false){let e=activeQuest,o=e?.options[i];if(!e||!questAvailable(e)||!o||!optionOK(o)||modalType!=='quest'||ongoingTalk?.quest!==e.id)return;const exchange=ongoingTalk.choices.get(i),before={...this.state.stats};if(!exchange)return;
if(!paperFinished && e.id==='sharedGame' && (i===0||i===2)){
  startPaperGame(i===0?'route':'pairs',e,i);return;
}
if(o.effort&&!physicalWorkReady())return;
const effort=o.effort?spendPhysicalEffort(o.effort):null;
const result=effort?.injury?o.strainResult:o.r;
playCue('decision');if(o.intake)markIntake(...o.intake);changeStats(o.d);changeRel(o.rel);let keysUsed=[...(o.need||[]),...(o.use||[])];if(o.any){let k=o.any.find(has);if(k)keysUsed.push(k)}if(o.useAny){let k=o.useAny.find(has);if(k)keysUsed.push(k)}for(let k of new Set(keysUsed))recordItem(k,e.title,(o.use||[]).includes(k)||(o.useAny||[]).includes(k));if(o.once)this.state.flags['used_'+o.once]=true;if(o.flag)this.state.flags[o.flag]=true;if(o.extraFlag)this.state.flags[o.extraFlag]=true;
if(e.id==='medical'||e.id==='nurseShift'){this.state.flags.stairInjury=false;this.state.flags.effortInjury=false;}
this.state.done.push(e.id);recordResidentMemory(e,i);if(o.risky){this.state.flags.riskCount=(this.state.flags.riskCount||0)+1;}if(o.fatal){this.state.flags.deathCause=o.fatal;this.state.stats.health=0;}
const delta=e.loc==='hall'||e.loc==='stairs'?0:e.loc==='basement'?2:5;
if(delta){
  const elapsedCost=(e.loc==='basement'?3:6)+(capacity()>=10?2:0)+(this.state.scenario==='rain'&&e.loc==='relief'?1:0);
  changeStats({energy:effort?0:-elapsedCost,comm:-(e.loc==='basement'&&this.state.scenario==='network'?6:2)});
}
const intakeDamage=advanceStoryTime(Math.min(e.loc==='basement'?10:e.loc==='relief'?70:5,this.state.clock+delta));
const effects=effort?{...o.d,energy:-effort.spent,health:-effort.injury}:o.d;
this.state.decisions.push({id:e.id,title:e.title,choice:o.t,result,fact:e.fact,source:e.source||sourceMnd,history:e.history,items:[...new Set(keysUsed)],effects,rel:o.rel});
log(e.title+'｜'+(effort?result+' '+effort.detail:o.t));this.state.lastResult=result;activeQuest=null;
if((effort?.injury||intakeDamage)&&this.state.stats.health<=0){end(true);return}
const receipt=visibleStats.map(({n,k})=>({n,delta:this.state.stats[k]-before[k]})).filter(s=>s.delta).map(({n,delta})=>n+' '+(delta>0?'+':'−')+Math.abs(delta)).join(' · ');
finishQuestTalk(e,effort?.injury?{...exchange,reply:o.strainReply}:exchange,receipt);renderUI()}


}
const questController=new QuestController(()=>S);
function choose(i,paperFinished=false){return questController.choose(i,paperFinished);}
function showBag(i){if(!phoneLayout.matches && S.bag[i])playCue('bag');if(S.phase==='tutorial'){oldBag(i);return}let k=S.bag[i];if(!k)return;let use=['water','food','snack','power','hygiene'].includes(k)&&S.phase==='story'&&(k!=='power'||hasChoiceGear({need:['power','cable'],once:'charge'}));openDialog(`<div class="eyebrow">${S.phase==='prep'?'緊急避難包':'物資手帳'}</div><h2 id="dialogTitle">${ITEMS[k].n}</h2><div class="itemrow"><img class="item-icon" src="${ICONS[k]}" alt=""><div>${ITEMS[k].desc}<p>${ITEMS[k].w} 格 · 目前負重 ${capacity()}／${CAP}</p><p>行走每秒 −${walkingEnergyCost()} 體力</p>${S.phase==='prep'?`<p>丟棄後每秒 −${walkingEnergyCostFor(capacity()-ITEMS[k].w)} 體力</p>`:''}</div></div>${use?noteAtEvent({title:'自主使用物品',fact:'依自身需求合理使用物資。',source:sourceBag}):''}<div class="foot">${S.phase==='prep'?`<button data-drop="${i}">丟棄物品</button>`:''}${needsPrizeRoom()?`<button type="button" data-prize-set-aside="${i}" data-item="${k}">放下這件物品</button>`:''}${use?`<button class="primary" data-use="${i}" data-item="${k}">${rationAction[k]||(k==='power'?'充電':'使用')}</button>`:''}<button data-action="close">返回</button></div>`,'bag')}
function useItem(i){if(S.phase!=='story')return;let k=S.bag[i];if(!['water','food','snack','power','hygiene'].includes(k))return;if(k==='power'){if(!hasChoiceGear({need:['power','cable'],once:'charge'}))return;S.flags.used_charge=true;recordItem('power','背包充電');recordItem('cable','背包充電');changeStats({comm:32})}else{recordItem(k,'自主使用',true,i);if(k==='water')markIntake('water');else if(k==='food'||k==='snack')markIntake('meal');changeStats(k==='water'?{health:7,energy:8}:k==='hygiene'?{health:7}:{energy:k==='food'?17:11})}S.decisions.push({title:'自主使用物品',choice:ITEMS[k].n,result:'在安全位置使用道具。',items:[k],fact:'依自身需求合理使用物資。'});log('使用 '+ITEMS[k].n);closeDialog();renderUI();toast(`已使用 ${ITEMS[k].n}`)}
function epilogue(o){let line=characterAftermath(o.id);visitResident(o,line,true);if(!S.gains.includes(o.id)){S.gains.push(o.id);S.decisions.push({title:'最後的道別｜'+o.n,choice:'與居民道別',result:line,items:[]});renderUI()}}
