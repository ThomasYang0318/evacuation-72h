'use strict';
function advance(n){if(n===7&&S.phase==='tutorial')siteAnalytics.track('tutorial_complete');oldAdvance(n);requestAnimationFrame(updateCoach)}
function updateCoach(){const active=S.phase==='tutorial'&&$('overlay').hidden;document.body.classList.toggle('coaching',active);document.body.dataset.coach=active?String(tutorialStep):'';}
const statusStrip=$('playerStatus');
const vitalCells=Object.fromEntries(Array.from(statusStrip.children,cell=>[
  cell.dataset.vital,{cell,value:cell.querySelector('.vital-value'),meter:cell.querySelector('.vital-reading'),fill:cell.querySelector('.vital-fill')}
]));
const healthNote=$('vitalHealthNote'), energyNote=$('vitalEnergyNote');
function showVital(key,reading,tone='normal'){
  const {cell,value,meter,fill}=vitalCells[key];
  const text=String(clamp(reading));
  if(value.textContent!==text){
    value.textContent=text;
    meter.setAttribute('aria-valuenow',text);
    fill.style.width=text+'%';
  }
  if(cell.dataset.tone!==tone)cell.dataset.tone=tone;
}
// These intervals balance the 72-hour story and use its simulated clock.
const intakeRules={
  water:{warn:4,first:8,every:4,damage:3},
  meal:{warn:8,first:16,every:8,damage:2}
};
function markIntake(...kinds){
  for(const kind of kinds)S.intake[kind]=S.clock;
}
function intakeLoss(from,to,last){
  let loss=0;
  for(const [kind,rule] of Object.entries(intakeRules)){
    const ticks=hour=>Math.max(0,1+Math.floor((hour-last[kind]-rule.first)/rule.every));
    loss+=(ticks(to)-ticks(from))*rule.damage;
  }
  return loss;
}
function advanceStoryTime(target,{provided=false}={}){
  const from=S.clock;
  if(S.phase!=='story'||target<=from)return 0;
  if(provided){
    S.clock=target;
    markIntake('water','meal');
    return 0;
  }
  const health=S.stats.health;
  let loss=intakeLoss(from,target,S.intake);
  if(health>0&&loss>=health){
    for(let hour=from+1;hour<=target;hour++){
      if(intakeLoss(from,hour,S.intake)>=health){target=hour;break;}
    }
    loss=health;
    S.flags.deathCause='長時間缺少補給，身體沒能撐到下一站。';
  }
  S.clock=target;
  loss=Math.min(loss,health);
  if(loss>0){
    changeStats({health:-loss});
    log('H + '+target+'｜飲食不足，健康 −'+loss+'。');
  }
  return loss;
}
function renderIntakeHint(){
  const hint=$('intakeHint'),needs=[];
  if(S.phase==='story'){
    if(S.clock-S.intake.water>=intakeRules.water.warn)needs.push('缺水');
    if(S.clock-S.intake.meal>=intakeRules.meal.warn)needs.push('肚子餓');
  }
  const message=needs.join('、');
  if(hint.textContent!==message)hint.textContent=message;
  hint.hidden=!message;
}
function renderPlayerStatus(){
  renderIntakeHint();
  statusStrip.hidden=S.phase==='end';
  const movementState=$('movementState');
  if(movementState&&statusStrip.hidden)movementState.hidden=true;
  if(statusStrip.hidden)return;
  const {health,energy}=S.stats;
  const condition=health<30?'需照護':S.flags.stairInjury||S.flags.effortInjury?'受傷':'';
  if(healthNote.textContent!==condition)healthNote.textContent=condition;
  healthNote.hidden=!condition;
  const fatigue=S.exhausted?(energy>0?'疲勞・慢行':'體力耗盡・仍可慢行'):'';
  if(energyNote.textContent!==fatigue)energyNote.textContent=fatigue;
  energyNote.hidden=!fatigue;
  if(movementState){const info=S.exhausted?(energy===0?'慢行 · 停下可恢復':'恢復中 · 仍慢行'):'';if(movementState.textContent!==info)movementState.textContent=info;movementState.hidden=!info;}
  showVital('health',health,health<30?'low':condition||health<50?'watch':'normal');
  showVital('energy',energy,energy<30?'low':energy<40?'watch':'normal');
}
function relationLabel(id){
 const score=S.relations[id]||0;
 return ['陌生','認識','熟悉','信任','夥伴'][Math.max(0,Math.min(4,Math.ceil(score/2)))];
}
function renderUI(){checkMilestones();oldRender();renderPlayerStatus();renderActivityPrizes();let p=S.phase;let prep=p==='prep'||p==='evacuate';$('location').textContent=mode==='home'?'自家公寓 · '+currentHome.name:LOC[mode];$('capacity').textContent=`負重 ${capacity()}／${CAP}`;let b=$('weightReadout');if(b){let factor=Math.round(175/stepDelay()*100);b.innerHTML=prep?`<strong>移速 ${factor}%</strong> · 行走每秒 −${walkingEnergyCost()} 體力<span>負重 ${capacity()}／${CAP} · 回門口估計 ${Math.ceil(doorDistance()*stepDelay()/1000)} 秒${S.exhausted?' · 疲勞慢走':''}</span>`:p==='story'?`負重 ${capacity()}／${CAP} · 行走每秒 −${walkingEnergyCost()} 體力${S.exhausted?' · 疲勞慢走':''}`:`負重 ${capacity()}／${CAP} · 行走每秒 −${walkingEnergyCost()} 體力（教學不扣體力）`}
 if(prep){$('timerLabel').textContent='撤離剩餘時間';$('timer').textContent=`${String(Math.floor(S.seconds/60)).padStart(2,'0')}:${String(S.seconds%60).padStart(2,'0')}`;$('timer').classList.toggle('urgent',S.seconds<=10);$('chapter').textContent=p==='evacuate'?'第二章 · 警報響起':'第一章 · 緊急整備';$('hint').innerHTML=atDoor()?'<b>出口</b> 走進大門即可撤離。':p==='evacuate'?'<b>正式警報</b> 立即走向大門，已停止拾取。':`<b>撤離任務</b> 收集物資，到大門撤離。${nearest()?.items?.length?'｜E 拾取 '+ITEMS[nearest().items[0]].n:''}`;$('interact').disabled=!nearest();$('interact').textContent=atDoor()?'已到出口':p==='evacuate'?'停止搜集':'E｜拾取';$('bagHint').textContent=p==='prep'?'點物品可丟棄。':'警報後不能再整理或搜尋物資。';$('sceneStatus').hidden=false;$('sceneStatus').innerHTML=`<b>${p==='evacuate'?'已超時 · 立即撤離':atDoor()?'到大門就自動撤離':'走到大門即可自動撤離'}</b>`}
 if(p==='story'){const cnt=S.done.filter(id=>byID(id)?.loc===mode).length, needed=mode==='basement'?2:mode==='relief'?5:0;$('chapter').textContent=mode==='hall'?'第二章 · 警報之後':mode==='stairs'?'第二章 · 樓梯間':mode==='basement'?'第三章 · 地下避難':mode==='relief'?'第四章 · 城鎮韌性':'終章 · 中庭集合';$('timerLabel').textContent='模擬時間';$('timer').textContent=`H + ${String(Math.floor(S.clock)).padStart(2,'0')}`;const exitReady=(mode==='basement'&&S.clock>=10)||(mode==='relief'&&S.clock>=70);$('hint').innerHTML=exitReady?`<b>路線提示</b> ${GameSystems.Wayfinding.navigationHint(mode,S.clock)}`:nearest()?`<b>E</b> 與「${nearest().n}」互動`:`<b>自由探索</b> ${GameSystems.Wayfinding.navigationHint(mode,S.clock)}`;$('sceneStatus').hidden=false;$('sceneStatus').innerHTML=`<b>${mode==='basement'?(S.clock>=10?'解除警報 · 集合點開放':'等候解除警報 · NPC 故事可選'):mode==='relief'?(S.clock>=70?'安置通知 · 出口開放':'休息或探索 · 人物故事可選'):mode==='final'?'結局手帳已開放 · 道別可選':'沿安全通道撤離'}</b>`;$('interact').disabled=!nearest();$('interact').textContent='E｜互動';$('bagHint').textContent='點物品查看或使用。'}
 if(p==='tutorial'){$('hint').innerHTML=`<b>STEP ${tutorialStep+1}</b> ${STEPS[tutorialStep][1]}`;$('inventory').querySelectorAll('.slot.filled').forEach(el=>el.classList.toggle('coach-hot',tutorialStep===4));$('interact').classList.toggle('coach-hot',tutorialStep===3);$('startprep').classList.toggle('coach-hot',tutorialStep===7)}
 if($('tutorialEnergyRate'))$('tutorialEnergyRate').textContent=`目前背包 ${capacity()}／${CAP} 格 · 行走每秒 −${walkingEnergyCost()} 體力（教學練習不扣體力）`;
 if($('relList')){$('relList').innerHTML=p==='story'||p==='end'?Object.keys(PERSON).filter(k=>!['notice','rest','family'].includes(k)&&(S.relations[k]||S.done.some(id=>byID(id)?.npc===k))).map(k=>`<span class="relchip">${PERSON[k][0]} <b>${relationLabel(k)}</b></span>`).join('')||'':''}
 $('wait').hidden=!(p==='story'&&['basement','relief'].includes(mode)&&S.clock<(mode==='basement'?10:70));updateCoach();renderTouchCopy();gameAudio.sync()}
