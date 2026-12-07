'use strict';
function remainingHomeCopies(k){
  return Math.max(0,S.packed.filter(item=>item===k).length-(S.spent[k]||0)-(S.setAsideHome?.[k]||0));
}
function hasHomeItem(k){
  return has(k) && remainingHomeCopies(k)>0;
}
function addPackedQuests(){
  for(const e of QUESTS){
    if(!['basement','relief'].includes(e.loc)||S.pool.includes(e.id))continue;
    if(e.options.some(o=>(o.need?.length&&o.need.every(hasHomeItem))||o.any?.some(hasHomeItem))) S.pool.push(e.id);
  }
}
function landingState(){
  return S.landingDelay??={phase:Math.random()<.40?'signal':'clear'};
}
function landingBlocked(){
  return S.landingDelay?.phase==='signal'||S.landingDelay?.phase==='shelter';
}
function drawLandingCart(depth){
  if(!landingBlocked())return;
  depth.push({z:17.45*T,order:1,paint:()=>{
    const x=18*T-6,y=17*T-12;
    r(x,y+24,65,5,'#2b353a80');r(x+7,y+18,4,8,'#586569');r(x+49,y+18,4,8,'#586569');
    for(const axle of [4,47]){r(x+axle,y+22,9,8,'#343e43');r(x+axle+3,y+24,3,3,'#93a4a4');}
    r(x,y+13,61,6,'#677b7c');r(x+4,y+6,53,9,'#ded2b2');r(x+8,y+6,17,4,'#efe6c9');
    r(x-2,y+3,3,15,'#91a09f');r(x+58,y+3,3,15,'#91a09f');
    r(x+6,y+12,47,2,'#9bafac');r(x+38,y+2,3,12,'#816a4a');r(x+41,y+2,8,6,'#d9a05d');
  }});
}
function showLandingDelay(){
  const incident=landingState();
  if(incident.phase==='clear')return false;
  const methods={
    whistle:{text:'吹哨，等對面的人回應',line:'許志工聽見哨聲，隔著轉角回喊：「聽到了！你們在平台上。」',stat:{trust:3,energy:-1}},
    flash:{text:'用手電筒照亮平台的樓層牌',line:'燈照在「B1 上方平台」的白字上。許志工看見了，回喊一聲：「找到你們了！」',stat:{comm:4,energy:-1}},
    call:{text:'朝值班人員報出平台位置',line:'你喊了兩次。等人聲靜下來，終於有人回喊：「我聽到了，在平台等我！」',stat:{energy:-4}},
    water:{text:'喝一點自備的水',line:'你喝完水，志工正好把推床轉回等候區。',stat:{energy:4},consume:true},
    blanket:{text:'披上帶來的保暖毯',line:'你把保暖毯掖在肩頭，直到聽見推床的輪子再次轉動。',stat:{energy:2}},
    jacket:{text:'穿上背包裡的外套',line:'你拉好領口。推床從轉角移開，有人朝你揮手。',stat:{energy:2}},
    wait:{text:'靠內側休息，等人員來接',line:'你讓出工作人員進出的空間。等候了一陣子，轉角終於傳來輪子聲。',stat:{energy:-3}}
  };
  const signal=incident.phase==='signal',offered=(signal?['whistle','flash','call']:['water','blanket','jacket','wait']).filter(k=>k==='call'||k==='wait'||hasHomeItem(k));
  const reply=signal?'一張推床卡在 B1 等候區的門邊。你和兩位住戶困在樓梯平台上，看不見轉角後的值班人員。隔著轉角，有人喊：「上面還有人嗎？」':incident.signalLine+' 下層正在清出通道，一股冷風吹進樓梯間。';
  openDialog('<div class="eyebrow">樓梯平台 · 通道受阻</div><h2 id="dialogTitle">'+(signal?'還有三個人在這裡':'等一盞來接你的燈')+'</h2><p>'+escapeReportText(reply)+'</p><div class="choices">'+offered.map(k=>'<button class="choice" data-landing="'+k+'"><strong>'+methods[k].text+'</strong></button>').join('')+'</div>','landingDelay');
  for(const button of $('dialog').querySelectorAll('[data-landing]'))button.onclick=()=>{
    const k=button.dataset.landing,method=methods[k];
    if(modalType!=='landingDelay'||!offered.includes(k)||((k!=='wait'&&k!=='call')&&!hasHomeItem(k)))return;
    const gear=k!=='call'&&k!=='wait';if(gear)recordItem(k,'受困的樓梯平台',!!method.consume);
    if(k==='water')markIntake('water');
    changeStats(method.stat);
    S.decisions.push({title:'樓梯平台受阻',choice:method.text,result:method.line,items:gear?[k]:[]});
    if(signal){incident.signal=k;incident.signalLine=method.line;incident.phase='shelter';showLandingDelay();return;}
    incident.phase='clear';incident.rest=k;log('樓梯平台｜'+method.line);
    const note=noteAtEvent({id:'landingDelay',topic:'bag',title:'轉角傳來的回音',fact:'避難包可以放哨子、手電筒和飲用水，出門前先試試自己背不背得動。',source:packSource});
    openDialog('<div class="eyebrow">樓梯平台</div><h2 id="dialogTitle">通道清出來了</h2><p>'+method.line+' 許志工提著營燈等你們一起下樓。</p>'+note+'<div class="foot"><button class="primary" data-landing-next>跟上志工</button></div>','landingClear');
    $('dialog').querySelector('[data-landing-next]').onclick=()=>openPortal(objects.find(o=>o.kind==='down'));
  };
  return true;
}

function openPortal(o){
 if(o.kind==='door'){finishPrep();return}
 if(o.kind==='lift'){openLiftLanding();return}
 if(o.kind==='stairs'){S.flags.stairs=true;moveScene('stairs',1+Number(!!S.flags.liftTried));return}
 if(o.kind==='down'){
  if(!S.flags.stairCrossed&&showLandingDelay())return;
  if(!S.flags.stairCrossed){playStairBlackout();let load=capacity(),risk=load>=10&&!has('shoes');openDialog(`<div class="eyebrow">B1 · 樓梯最後一段</div><h2 id="dialogTitle">綠燈下的最後幾階</h2><p>對講機傳來老周的聲音：「五樓住家走另一條迴路，有電。B1 公共照明跳掉了。」下段階梯的頂燈熄了，靠電池亮著的出口箭頭照不到腳下。${S.flags.uncleWantsRadio?'陳伯握著扶手，耐心聽著那頭的聲音。':''}${risk?'你的背包沉得讓肩膀發麻，腳上的鞋也不太穩。':''}底下有人提著營燈過來。</p>${noteAtEvent({title:'樓梯斷電',fact:'照明不足時避免冒險移動，遵循現場指引。',source:sourceMnd})}<div class="choices">${has('flash')?'<button class="choice" data-cross="flash"><strong>使用手電筒，確認台階後慢慢下樓</strong></button>':''}<button class="choice" data-cross="wait"><strong>握住扶手，等待工作人員協助通行</strong></button><button class="choice" data-cross="rush"><strong>不想等了，直接摸黑往下衝</strong></button></div><div class="foot"><button data-action="close">再等等</button></div>`,'npc');return}
  moveScene('basement',2+Number(!!S.flags.liftTried));return
 }
 if(o.kind==='transfer'&&mode==='basement'){
  if(S.clock<10){openDialog(`<div class="eyebrow">仍在防空避難</div><h2 id="dialogTitle">等候正式通知</h2><p>出口尚未開放。你可以與居民交談，也可以直接休息至收到通知。不需要完成任何人物任務。</p><div class="foot"><button data-action="close">留在場景</button><button class="primary" data-action="waitBasement">在安全處等候</button></div>`,'npc');return}
  openDialog(`<div class="eyebrow">避難廣播 · 解除警報</div><h2 id="dialogTitle">下一站，國小體育館</h2><p>廣播宣布解除警報。住宅還在等檢查，下一站是國小體育館。${S.flags.uncleRadioReply?'許志工收好對講機，跟陳伯說：「剛才那聲『坐穩啦』，樓上的人等好久了。」':S.flags.uncleWantsRadio?'陳伯向許志工指了指對講機，兩人約好集合後再聯絡。':'許志工提燈照著折角的名冊，一戶一戶等到有人應聲才翻頁。'}</p><div class="foot"><button data-action="close">再待一下</button><button class="primary" data-action="relief">前往救濟站</button></div>`,'npc');return
 }
 if(o.kind==='transfer'&&mode==='relief'){
  if(S.clock>=70 && noticeGymEvent(performance.now(),true))return;
  if(S.clock<70){openDialog(`<div class="eyebrow">臨時安置中</div><h2 id="dialogTitle">安置通知尚未公布</h2><p>你可以找居民聊聊，或到休息區等候。</p><div class="foot"><button data-action="close">繼續探索</button><button class="primary" data-action="waitRelief">休息至下一階段</button></div>`,'npc');return}
  openDialog(`<div class="eyebrow">下一階段安置通知</div><h2 id="dialogTitle">中庭開放集合</h2><p>中庭開始點名。${S.flags.managerHandoff?'這次念名的是接班的人。老周坐在人群裡，聽到自己的名字，也跟著答了一聲。':'老周把簿子翻到新的一頁。前面幾戶還在等回音，接班的人替他們記下要再聯絡的時間。'}你可以先向身邊的人道別。</p><div class="foot"><button data-action="close">繼續探索</button><button class="primary" data-action="final">前往中庭</button></div>`,'npc');return
 }
 if(o.kind==='ending'){end(false);return}
}
function openLiftLanding(){
  const heading='<div class="eyebrow">五樓 · 電梯間</div><h2 id="dialogTitle">電梯門前</h2>';
  const close='<button type="button" data-action="close">回到走廊</button>';
  const note={id:'lift_outage',title:'警報中的電梯',topic:'route',fact:'防空避難時依指示走樓梯。電梯可能因停電而讓人受困。',source:sourceMnd};
  function receipt(){
    openDialog(heading+'<p>樓層數字停在二樓。周管理員從走廊另一頭招手：「電梯停用了，樓梯往這邊。」</p>'+noteAtEvent(note)+'<div class="foot">'+close+'</div>','npc');
  }
  if(S.flags.liftTried){receipt();return}
  openDialog(heading+'<p>你走到電梯前。有人推著行李，站在呼叫鈕旁。</p><div class="foot">'+close+'<button class="primary" type="button" data-call-lift>按下呼叫鈕</button></div>','npc');
  $('dialog').querySelector('[data-call-lift]').onclick=()=>{
    if(S.flags.liftTried||mode!=='hall'||S.phase!=='story')return;
    S.flags.liftTried=true;
    const cost=Math.min(S.stats.energy,8);
    changeStats({energy:-cost});advanceStoryTime(S.clock+1);
    if(S.stats.health<=0){end(true);return}
    const result='你等過一輪，又跟著人群繞回樓梯口。';
    S.decisions.push({...note,choice:'按下電梯呼叫鈕',result,items:[]});
    log('電梯間｜'+result+' 體力 −'+cost+'，經過 1 小時。');
    receipt();queueConversationReceipt('電梯停駛',result,'體力 −'+cost+' · 經過 1 小時');
  };
}
function crossStairs(choice){if(mode!=='stairs'||S.flags.stairCrossed||!physicalWorkReady())return;let load=capacity(),shoes=has('shoes'),delta=-(4+Math.ceil(load*.7)),damage=0,result='';if(choice==='flash'&&!has('flash'))return;
 if(choice==='flash'){recordItem('flash','樓梯斷電');result='手電筒照亮了踏面，你安全抵達地下室。';}
 else if(choice==='wait'){delta-=6;result='工作人員提著營燈照亮台階，你扶著欄杆走到等候區。';}
 else {S.flags.riskCount=(S.flags.riskCount||0)+1;S.flags.stairInjury=true;damage=load>=11&&!shoes?80:load>=8&&!shoes?58:36;delta-=14;result='你在看不清台階的情況下失去平衡，受傷了。';if(load>=13&&!shoes){damage=100;result='你在黑暗中失去平衡，發生致命意外。';S.flags.deathCause='重裝時在黑暗樓梯冒險奔跑，發生致命意外。';}}
 if(shoes){recordItem('shoes','樓梯撤離');if(choice==='rush')damage=Math.max(0,damage-10)}changeStats({health:-damage,energy:delta});S.flags.stairCrossed=true;S.decisions.push({title:'樓梯斷電',choice:choice==='flash'?'手電筒照明':choice==='wait'?'等待協助':'摸黑奔跑',result,items:choice==='flash'?['flash']:[],fact:'照明不足時避免冒險移動，遵循現場指引。'});log(result);if(S.stats.health<=0){end(true);return}closeDialog();moveScene('basement',2+Number(!!S.flags.liftTried));
}
function waitGoal(){return mode==='basement'?10:S.clock<36?36:70}
const rationAction={water:'喝一瓶水',food:'吃一份乾糧',snack:'吃一份點心'};
function waitScene(){
  if(!['basement','relief'].includes(mode)||S.phase!=='story')return;
  if(waitGoal()<=S.clock){toast('已收到下一階段通知，可前往出口。');return}
  const isBas=mode==='basement',gear=waitGear();
  const situation=isBas?'許志工把營燈放在長椅旁。大家坐下來等廣播。':S.scenario==='rain'?'補給車還在路上。屋簷滴著水，休息區有點冷。':S.scenario==='network'?'手機收不到訊號，大家在等下一次公告。':'工作人員正在測試備用照明，大家輪流休息。';
  const button=(key,label)=>'<button type="button" class="choice" data-wait="'+key+'">'+label+'</button>';
  const rations=Object.keys(rationAction).filter(has).map(key=>button(key,rationAction[key])).join('');
  const packed=rations?'<details class="wait-rations"><summary>坐下來，用自己的飲食</summary><div class="choices">'+rations+'</div></details>':'';
  const note=noteAtEvent({title:'等候通知',fact:'有傷病應儘早向現場醫療及救災人員反映。',source:sourceMnd});
  openDialog('<h2 id="dialogTitle">'+(isBas?'地下室等候區':'體育館休息區')+'</h2>'+note+'<p>'+situation+(S.flags.stairInjury?' 你的腳仍在痛。':'')+'</p><div class="choices">'+packed+button('support','去服務台登記需求')+(gear&&!S.flags.stairInjury?button('gear','拿出'+ITEMS[gear].n+'休息'):'')+button('ignore','站著等下一次通知')+'</div><div class="foot"><button data-action="close">先離開</button></div>','npc');
}
function resolveWait(choice){if(S.phase!=='story'||!['basement','relief'].includes(mode)||S.clock>=(mode==='basement'?10:70))return;let isBas=mode==='basement',goal=waitGoal(),items=[],result='',hours=goal-S.clock,gear=waitGear();if(Object.hasOwn(rationAction,choice)){
    if(!has(choice))return;
    markIntake(choice==='water'?'water':'meal');
    recordItem(choice,'長時間等候',true);items.push(choice);
    changeStats({energy:1,health:S.flags.stairInjury?-12:3,comm:-5});
    result='你'+({water:'喝了一瓶水',food:'吃了一份乾糧',snack:'吃了一份點心'}[choice])+'，靠著椅背休息。';
  }else if(choice==='gear'){if(!has(gear)||S.flags.stairInjury)return;recordItem(gear,'等候期間的突發狀況');items.push(gear);changeStats({energy:-4,health:2,comm:gear==='radio'?1:-3,trust:3});result='你的'+ITEMS[gear].n+'在這段等待派上用場。';}else if(choice==='support'){changeStats({energy:isBas?-9:-(S.scenario==='rain'?15:11),health:S.flags.stairInjury||S.flags.effortInjury?24:2,comm:-5,trust:2});S.flags.stairInjury=false;S.flags.effortInjury=false;result='等候期間，你定時領取飲水和餐食，也接受所需的照護。';}else if(choice==='ignore'){S.flags.riskCount=(S.flags.riskCount||0)+1;changeStats({energy:isBas?-21:-36,health:S.flags.stairInjury?(isBas?-34:-65):(isBas?-8:(S.stats.energy<35?-43:-25)),comm:-8});result=S.flags.stairInjury?'等候時始終站著，腳傷變得更疼了。':'你一直站在等候區，聽見通知時兩條腿都在發抖。';if(S.stats.health<=0)S.flags.deathCause='長時間忽視身體不適，未及時尋求照護。';}else{return}if(!isBas&&lanternLit('crankLamp')&&choice!=='ignore'){changeStats({energy:4});result+=' 床腳亮著一盞燈。你放好水杯，踏實睡了一會。';}const intakeDamage=advanceStoryTime(goal,{provided:choice==='support'});if(intakeDamage)result+=' 飲食不足，健康 −'+intakeDamage+'。';S.decisions.push({title:'等候通知',choice:Object.hasOwn(rationAction,choice)?rationAction[choice]:choice==='gear'?'使用'+ITEMS[gear].n:choice==='support'?'接受現場安排':'忽視不適',result,items,fact:'有傷病應儘早向現場醫療及救災人員反映。'});log(result);if(S.stats.health<=0){end(true);return}closeDialog();renderUI();showConversationReceipt('等候通知',result,S.clock>=(isBas?10:70)?'收到廣播，可以前往出口。':'')}

function interactObject(o,ordinary=false){if(!o)return;if(handleRequestObject(o,ordinary))return;if(o.kind==='communitySupply'){collectCommunitySupply(o);return}if(S.phase==='story'&&near(o)&&Object.hasOwn(CHARACTERS,o.id))recordResidentMeeting(o.id);if(o.kind==='station'){if(!near(o))return;if(Object.hasOwn(localDevices,o.id))openLocalDevice(o.id);else if(Object.hasOwn(gymLanterns,o.id))openGymLantern(o.id);else openFieldGame(o.id);return}if(o.kind==='incident'){incidentInteract(o);return}if(o.kind){openPortal(o);return}if(S.phase==='prep'||S.phase==='tutorial'){pickup(o);return}if(S.phase==='story'){if(mode==='final'){epilogue(o);return}if(RESIDENT_VISITS[mode]?.id===o.id){
      if(S.world?.visit?.plan?.id===o.id){
        if(S.world.visit.offered){acceptResidentVisit();return}
        finishResidentVisit('met',performance.now());
      }
      if(!S.invitations)S.invitations={};
      if(!S.invitations[mode])S.invitations[mode]='met';
    }let es=questsFor(o.id);if(es.length===1&&!paperHost(o.id)){showQuest(es[0]);return}if(es.length){showTalkTopics(o.id,es);return}let done=QUESTS.filter(e=>e.npc===o.id&&S.done.includes(e.id));let line=characterIdle(o.id,done);visitResident(o,line)}}

function interact(){if(!$('overlay').hidden)return;let o=nearest();if(!o){toast('靠近道具、居民或出口，再按 E。');return}interactObject(o)}
function goObject(o){if(!o||!incidentVisible(o))return;if(o.kind==='door'){if(atDoor()){finishPrep();return}path=bfs(currentHome.door.x,currentHome.door.y)||[];target=o.id;return}if(near(o)){interactObject(o);return}let opts=[[o.x,o.y],[o.x+1,o.y],[o.x-1,o.y],[o.x,o.y+1],[o.x,o.y-1]].map(([x,y])=>pass(x,y)?bfs(x,y):null).filter(p=>p!==null).sort((a,b)=>a.length-b.length);if(opts.length){path=opts[0];target=o.id}else toast('無法前往，請走其他通道。')}
