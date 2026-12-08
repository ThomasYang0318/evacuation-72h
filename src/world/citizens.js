'use strict';
// v0.7 — autonomous activity, conversations, cross-character events and timed surroundings.
const WORLD_TALK=[
 {id:'care',loc:'basement',a:'aunt',b:'kid',at:2,lines:['小晴，先坐我旁邊。','我把媽媽畫在這裡。'],note:'林阿姨替小晴留了位置。'},
 {id:'quiet',loc:'basement',a:'gamer',b:'uncle',at:2,lines:['阿伯，這關好難喔。','少年仔，慢慢來。'],note:'陳伯把等待當成一趟慢車。'},
 {id:'lightTalk',loc:'basement',a:'volunteer',b:'uncle',at:4,lines:['陳伯，這邊有照明。','好，我不急著走。'],note:'許志工和陳伯確認安全等候的位置。'},
 {id:'neighbors',loc:'relief',a:'uncle',b:'manager',at:12,lines:['老周，你也坐一下吧。','這次換你念我了？'],note:'陳伯和周管理員互相提醒休息。'},
 {id:'careAgain',loc:'relief',a:'aunt',b:'kid',at:12,lines:['畫紙先交給志工喔。','阿姨，妳也畫一張！'],note:'小晴想替林阿姨畫一張給家人的圖。'},
 {id:'gameArt',loc:'relief',a:'gamer',b:'kid',at:18,lines:['這隻熊是隱藏角色？','牠叫不會沒電！'],note:'阿哲和小晴想做一張不用電的遊戲圖。',conditional:'bear',alt:['妳在畫遊戲地圖嗎？','這是我們的集合點！']},
 {id:'shift',loc:'relief',a:'volunteer',b:'nurse',at:18,lines:['我再做完這一張。','先交班，換妳休息。'],note:'小周護理師提醒許志工安排交班。'},
 {id:'stock',loc:'relief',a:'reg',b:'supply',at:12,lines:['缺貨也要寫進公告嗎？','要啊，大家才不會猜。'],note:'蔡志工向美霞阿姨學習核對配發資訊。'},
 {id:'laterCare',loc:'relief',a:'kid',b:'aunt',at:36,lines:['阿姨，妳的信寫好了嗎？','還差最後一句。'],note:'小晴想起林阿姨還有一封信沒送出。'},
 {id:'nextDay',loc:'relief',a:'gamer',b:'uncle',at:36,lines:['阿伯，這次我先帶水。','你總算學會配裝啦。'],note:'阿哲把先前的玩笑變成下次整備清單。'},
 {id:'handover',loc:'relief',a:'manager',b:'reg',at:36,lines:['這本簿子交給你們。','我請前輩一起核對。'],note:'住戶資料交由服務人員接續處理。'},
 {id:'goodbye',loc:'final',a:'gamer',b:'kid',at:72,lines:['下次見，要平安喔。','我畫一張新地圖給你！'],note:'阿哲和小晴約好以後再分享畫作。'}
];
const WORLD_ARCS=[
 ev('sharedNeighbors','relief','manager','老周，這次換我提醒你',()=>S.flags.unclePromise?'陳伯拿出新寫的聯絡紙。老周看了半天，承認自己也沒留下完整資料。兩個老人你一句我一句，像在搶著當對方的家長。':'陳伯叫老周先坐下。老周嘴上說還有一戶沒核對，手卻把簿子交給同事。陳伯小聲說：「這傢伙跟我一樣，什麼都想自己來。」',[
 opt('把紙本聯絡資訊交給兩人參考，請服務人員協助更新','兩人各自填好聯絡需求。陳伯指著老周笑：「下次可不能只記別人的名字。」',{trust:8,energy:-2},{need:['contact'],rel:{uncle:2,manager:2},flag:'sharedNeighbors'}),
 opt('請他們一起休息，讓值班同事處理交接','老周終於坐下，陳伯把相片拿給他看，兩人開始聊起以前的工作。',{trust:5,energy:3},{rel:{uncle:2,manager:2},flag:'sharedNeighbors'}),
 opt('笑著道別，不打擾兩人','他們仍有說有笑地等候安排。',{}, {rel:{manager:1}})],'依現場分工協助，預留自己的聯絡資料。',{optional:true,link:['neighbors','handover'],linkAfter:['managerHandoff','unclePhoto','stairsUncle']}),
 ev('sharedLetters','relief','aunt','一封信和一張畫',()=>S.flags.auntRecipe?'林阿姨拿著已寫好的短訊，小晴幫忙畫上一顆星。「阿姨，這樣哥哥就知道妳想他了。」':'小晴看見林阿姨的空便當盒，問：「妳也在等人嗎？」阿姨愣住，第一次不急著念別人，只點點頭。',[
 opt('陪她們把聯絡需求交給照顧小晴的志工','林阿姨把話寫短了，小晴把星星畫大了。兩人各自留下訊息。',{trust:8,energy:-2},{rel:{aunt:3,kid:2},flag:'sharedLetters'}),
 opt('分享點心，由照護志工確認後分給需要的人','阿姨笑說這是不加蔥的點心，小晴替包裝畫上星星。',{energy:4,trust:5},{need:['snack'],use:['snack'],rel:{aunt:2,kid:2},flag:'sharedLetters'}),
 opt('讓兩人繼續畫畫','她們安靜坐著，沒有要求你留下。',{}, {rel:{aunt:1}})],'透過正式管道辦理家庭聯繫；兒童由工作人員照顧。',{optional:true,link:['care','careAgain','laterCare'],linkAfter:['phone','kidToy','auntRecipe','kidDrawing']}),
 ev('sharedGame','relief','gamer','不插電的合作遊戲',()=>S.flags.bear?'小晴把熊放在畫紙中央，阿哲拿紙當遊戲地圖：「這是隱藏隊友，不用充電。」旁邊的居民忍不住笑。':'阿哲看見小晴的畫，提議做一張不用電的遊戲地圖。每個人畫一個集合點，合在一起變成一座小城。',[
 opt('用紙本資料陪他們畫集合點遊戲','你在阿哲的方格紙上走了一局。他把畫好的集合點地圖收進口袋。',{energy:6,trust:7},{need:['contact'],rel:{gamer:3,kid:2},flag:'sharedGame'}),
 opt('拿出遊戲主機，開玩笑說熊才是最強角色','阿哲沒有開機，小晴替主機畫上低電量符號，大家笑了。',{energy:6,trust:5},{need:['console'],rel:{gamer:3,kid:2},flag:'sharedGame'}),
 opt('一起用畫紙玩，不消耗電力','你翻著小晴手畫的道具配對卡，等待沒那麼漫長。',{energy:5,trust:3},{rel:{gamer:2,kid:2},flag:'sharedGame'}),
 opt('一起收拾桌上的畫紙','你把畫紙和鉛筆留給下一桌。',{trust:3},{rel:{gamer:1,kid:1},flag:'sharedGame'})],'適度休息與互助；娛樂用品不是優先維生物資。',{optional:true,link:['gameArt'],linkAfter:['gamerTrade','kidDrawing','gamerPromise']}),
 ev('sharedShift','relief','volunteer','把名字留給下一班',()=>S.flags.nurseCake?'小周拿著生日卡，許志工填好自己的聯絡欄。兩人同時發現，彼此都忘了安排休息。':'小周看見許志工還捧著沒喝完的水，請接班同事過來。許志工想拒絕，最後還是把值班簿放在桌上。',[
 opt('依分工協助轉告已確認的服務資訊','兩人完成交班，有時間辦理家庭聯繫；你只處理安全範圍內的工作。',{trust:9,energy:-5},{min:{energy:40,health:45},rel:{volunteer:3,nurse:2},flag:'sharedShift'}),
 opt('如實告知需要，讓接班人員處理','她們確認你的需求有人接手，終於安心坐下。',{health:4,trust:4},{rel:{volunteer:2,nurse:2},flag:'sharedShift'}),
 opt('向她們道謝，去休息區','小周提醒你有不適要找接班醫護。',{energy:3},{rel:{volunteer:1}})],'遵循工作分配，醫療及安置需求由工作人員處理。',{optional:true,link:['shift'],linkAfter:['volunteerLetter','nurseShift','volunteerRelay']}),
 ev('sharedStock','relief','reg','沒有寫完的庫存欄',()=>S.flags.supplyNotebook?'美霞阿姨把「待補」圈起來。蔡志工問：「大家問我還有多少水，我怎麼回答？」阿姨遞給他已確認的公告。':'蔡志工被問到補給何時抵達，手上的筆蓋又開開關關。美霞阿姨說：「不知道就說不知道，我們一起問負責人。」',[
 opt('用收音機與現場公告核對資訊','蔡志工向負責人確認安排，不把尚未證實的消息當承諾。',{trust:7,energy:-2},{need:['radio'],rel:{reg:2,supply:2},flag:'sharedStock'}),
 opt('依正式公告詢問需求，不猜測配發數量','美霞阿姨說：「有需要就說。」蔡志工終於扣好筆蓋。',{trust:5,energy:2},{rel:{reg:2,supply:2},flag:'sharedStock'}),
 opt('讓他們完成工作','你等候公告，沒有增加他們的工作負擔。',{}, {rel:{reg:1}})],'配發資訊以負責人及正式公告為準。',{optional:true,link:['stock'],linkAfter:['register','water','regNames','supplyNotebook']})
];
QUESTS.push(...WORLD_ARCS);ARC_IDS.push(...WORLD_ARCS.map(e=>e.id));
const worldDistance=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
const worldActor=id=>objects.find(o=>o.id===id&&!o.kind);
const worldMobile=id=>!['notice','rest','family','reg','supply','nurse'].includes(id);
// One resident in each of these scenes can approach the player. The invitation is optional.
// A resident can ask for help while both the main story and local incidents remain available.
const NEIGHBOR_REQUESTS = {
  basement: {
    key:'request_glasses', id:'uncle', title:'袋口的兩針藍線', call:'能幫我看看椅腳嗎？', gear:'flash',
    opening:'我把眼鏡摘下來擦，袋子就不見了。灰布的，女兒在袋口用藍線補了兩針。能幫我看一下長椅嗎？',
    marker:{
      find:{name:'長椅下方',at:[4,6],icon:'flash'},
      verify:{name:'值班桌的失物籃',at:[13,6],icon:'contact'}
    },
    objective:{find:'去長椅旁查看',verify:'到值班桌的失物籃核對',report:'把眼鏡袋帶回給陳伯'},
    fact:'手電筒或頭燈可以放進避難包，並為它備好電池。',topic:'community'
  },
  relief: {
    key:'request_sister', id:'aunt', title:'兩張椅子的約定', call:'你有空陪我找個消息嗎？', gear:'contact',
    opening:'我跟姊姊說好在西側長椅碰面。兩張椅子我都擦過了，她還沒來。你能幫我問服務台嗎？別在大家面前喊她的名字。',
    marker:{
      find:{name:'體育館值班公告',at:[13,6],icon:'contact'},
      verify:{name:'聯絡服務桌',at:[6,6],icon:'radio'}
    },
    objective:{find:'去看體育館值班公告',verify:'去聯絡服務桌確認口信',report:'把口信帶回給林阿姨'},
    fact:'出門前與家人約好會合地點，把地點和聯絡方式一起寫進避難包裡的聯絡卡。',topic:'contact'
  }
};

function requestState(spec) {
  return S.neighborRequests?.[spec.key];
}
function requestHasGear(spec) {
  return typeof hasHomeItem==='function'?hasHomeItem(spec.gear):S.packed.includes(spec.gear)&&has(spec.gear)&&!S.spent[spec.gear];
}
function nextResidentPlan() {
  const spec=NEIGHBOR_REQUESTS[mode];
  if(spec && !requestState(spec) && !S.invitations?.[spec.key])
    return {id:spec.id,call:spec.call,line:()=>spec.opening,request:spec};
  return RESIDENT_VISITS[mode];
}
function requestGoal() {
  if(S.phase!=='story')return null;
  const spec=NEIGHBOR_REQUESTS[mode], state=spec&&requestState(spec);
  if(!state||!spec.objective[state.stage])return null;
  return state.stage==='report'?worldActor(spec.id):objects.find(o=>o.kind==='neighborTask'&&o.requestKey===spec.key);
}
function requestObjective() {
  const spec=NEIGHBOR_REQUESTS[mode],state=spec&&requestState(spec);
  if(!state||!spec.objective[state.stage])return '';
  return PERSON[spec.id][0]+'的託付 · '+spec.objective[state.stage];
}
function placeRequestMarker(spec,stage) {
  const clue=spec.marker[stage];
  if(!clue)return;
  const id=spec.key+'_'+stage;
  if(objects.some(o=>o.id===id))return;
  const [cx,cy]=clue.at;
  const spots=[];
  for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++)
    spots.push({x,y,d:Math.abs(x-cx)+Math.abs(y-cy)});
  const puddles=S.incidents?.active?.puddles||[];
  const pos=spots.sort((a,b)=>a.d-b.d).find(p=>incidentFree(p.x,p.y)&&!puddles.some(q=>q.x===p.x&&q.y===p.y));
  if(pos)objects.push({id,n:clue.name,kind:'neighborTask',npc:true,requestKey:spec.key,
    stage,icon:clue.icon,x:pos.x,y:pos.y,col:'#d9b969'});
}
function clearRequestMarker(spec) {
  const index=objects.findIndex(o=>o.kind==='neighborTask'&&o.requestKey===spec.key);
  if(index<0)return;
  if(target===objects[index].id){target=null;path=[]}
  objects.splice(index,1);
}
function resumeRequestMarker() {
  const spec=NEIGHBOR_REQUESTS[mode],state=spec&&requestState(spec);
  if(state)placeRequestMarker(spec,state.stage);
}
function setRequestStage(spec,stage) {
  S.neighborRequests??={};
  const state=S.neighborRequests[spec.key]??={};
  clearRequestMarker(spec);
  state.stage=stage;
  placeRequestMarker(spec,stage);
  return state;
}
function paintRequestMarker(o) {
  const x=o.x*T,y=o.y*T;
  r(x+2,y+22,28,6,'#1b292b');r(x+3,y+16,26,8,'#a78053');r(x+5,y+24,3,5,'#796045');r(x+24,y+24,3,5,'#796045');
  const sprite=SPRITES[o.icon];if(sprite?.naturalWidth)ctx.drawImage(sprite,x+7,y-1,18,20);
}
function requestButton(action,text) {
  return '<button type="button" class="talk-answer" data-help="'+action+'">'+escapeReportText(text)+'</button>';
}
function requestTalk(spec,speaker,text,buttons,player='',extra='',closeLabel='先離開') {
  const turns=player?[talkLine('player',player),talkLine(speaker,text)]:[talkLine(speaker,text)];
  const body=extra+(buttons.length?'<div class="talk-replies">'+buttons.map(b=>requestButton(...b)).join('')+'</div>':'');
  openTalk({type:'neighborRequest',speaker,title:spec.title,turns,body,
    foot:'<button type="button" class="talk-leave" data-action="close">'+closeLabel+'</button>',newest:turns.at(-1)});
}
function showRequestOffer(spec) {
  const buttons=[['accept',spec.id==='uncle'?'我去長椅那裡找找。':'我先去看看公告。']];
  if(spec.id==='aunt'&&requestHasGear(spec))buttons.unshift(['acceptGear','我有紙本避難資訊，可以直接找聯絡服務桌。']);
  buttons.push(['decline','我得先走，這次幫不上忙。'],['ordinary','我想先跟你聊別的。']);
  requestTalk(spec,spec.id,spec.opening,buttons);
}
function showRequestAtGiver(spec,state) {
  if(!state)return showRequestOffer(spec);
  if(state.stage==='report'){
    const glasses=spec.id==='uncle';
    return requestTalk(spec,spec.id,glasses?'你看過袋口了嗎？她補的兩針有一長一短。':'有她的口信嗎？我把旁邊的位子留著了。',
      [['give',glasses?'是這個嗎？你看看藍線。':'她請我把這句話帶給你。'],['ordinary','我先問你另一件事。']]);
  }
  requestTalk(spec,spec.id,spec.id==='uncle'?'灰布、藍線，在袋口。我在這裡等。':'我們約在西側長椅。她留給我的話，服務台會知道。',
    [['ordinary','我還想問你另一件事。']],'我再確認一下。','<p>'+spec.objective[state.stage]+'</p>');
}
function requestClue(spec,state,wrong=false) {
  const glasses=spec.id==='uncle';
  if(state.stage==='find'){
    if(glasses){
      const buttons=[];
      if(requestHasGear(spec))buttons.push(['flash','我帶了手電筒。照一下椅腳後面。']);
      buttons.push(['desk','帶我去值班桌核對失物。']);
      requestTalk(spec,'volunteer','剛才有兩個灰布袋掉下來。我把撿到的送去了失物籃，還有一個角落照不到。',buttons);
    }else{
      requestTalk(spec,'volunteer','公告寫著：「聯絡服務移到登記桌旁。」我剛換過這張，你去那裡可以私下問。',[['desk','我去新的聯絡服務桌。']]);
    }
    return;
  }
  if(glasses){
    requestTalk(spec,'volunteer',wrong?'這個袋子先留在籃裡。再想一下，陳伯怎麼形容的？':'這裡有兩個灰布袋。我打開籃蓋，你說的是哪個？',
      [['wrong','長拉鍊上綁著藍繩的。'],['match','袋口用藍線補了兩針的。']]);
  }else{
    const greeting=lanternLit('rosterLamp')?'你們把這盞燈點起來了，我能看清這張剛送來的小字條。她同意我代轉，你們原先約在哪裡？':'有人留了給妹妹的話，也同意我代轉。你來問的這位，原先約在哪裡？';
    requestTalk(spec,'reg',wrong?'我手上的口信對不上這個地方。再確認一下她們原先的約定。':greeting,
      [['match','西側的長椅。'],['wrong','東側的入口。']]);
  }
}
function completeRequest(spec,state) {
  if(state?.stage!=='report')return;
  const glasses=spec.id==='uncle',equipped=state.route==='equipped';
  const result=glasses?(equipped?'還真卡在椅腳！這光一照，連那短短的一針都看清了。下一張公告，換我念給旁邊的人聽。':'就是這一長一短。還好你有問清楚，另外那個袋子一定也有人在等。'):
    (equipped?'你照紙上的地圖直接找到她了！她說要把西邊這張椅子留給我……那是我平常跟她說的話。':'她託你說「靠窗那張留給我」？是她。她跟下一班志工一起來，我就在這裡等。');
  const record={id:spec.key,title:spec.title,choice:glasses?(equipped?'用手電筒找到眼鏡袋':'在失物籃核對補線'):(equipped?'用紙本資訊找到服務桌':state.byLamp?'在登記桌燈下確認留言':'循公告等到家人回訊'),result,
    items:equipped?[spec.gear]:[],fact:spec.fact,source:sourceBag,topic:spec.topic};
  setRequestStage(spec,'done');
  record.effects={trust:3};
  record.rel={[spec.id]:1};
  const receipt=applyActivityEffects(record.effects,record.rel);
  S.decisions.push(record);
  const note=typeof noteAtEvent==='function'?noteAtEvent(record):'<p>'+spec.fact+' <a href="'+sourceBag+'" target="_blank" rel="noopener noreferrer">避難包清單 ↗</a></p>';
  log(talkName(spec.id)+' · '+record.choice+'｜'+receipt);
  requestTalk(spec,spec.id,result,[],glasses?'你的眼鏡在這裡。':(equipped?'你姊姊親口說，西邊那張椅子留給你。':'她託我帶話，靠窗那張留給她。'),note,'回到現場');
  queueConversationReceipt(spec.title,glasses?'已將眼鏡袋交還陳伯。':'已把家人的口信帶給林阿姨。',receipt);
}
function handleRequestObject(o,ordinary) {
  const spec=NEIGHBOR_REQUESTS[mode];
  if(ordinary||S.phase!=='story'||!spec||!near(o))return false;
  const state=requestState(spec);
  if(o.kind==='neighborTask'){
    if(o.requestKey===spec.key&&o.stage===state?.stage)requestClue(spec,state);
    return true;
  }
  if(o.id!==spec.id||state?.stage==='done'||state?.stage==='declined')return false;
  if(S.world?.visit?.plan?.request===spec)finishResidentVisit('met',performance.now());
  recordResidentMeeting(spec.id);
  showRequestAtGiver(spec,state);
  return true;
}
$('dialog').addEventListener('click',event=>{
  const action=event.target.closest('[data-help]')?.dataset.help;
  const spec=NEIGHBOR_REQUESTS[mode];
  if(!action||!spec||modalType!=='neighborRequest'||S.phase!=='story')return;
  const state=requestState(spec),actor=worldActor(spec.id),glasses=spec.id==='uncle';
  if(action==='ordinary'){
    if(S.invitations)S.invitations[spec.key]='met';
    closeDialog();interactObject(actor,true);return;
  }
  if(!state){
    if(!actor||!near(actor))return;
    if(action==='decline'){
      setRequestStage(spec,'declined');
      requestTalk(spec,spec.id,'好，路上小心。我再問問值班的人。',[],'我這次得先走。','','回到現場');return;
    }
    if(action!=='accept'&&action!=='acceptGear')return;
    const gear=action==='acceptGear';
    if(gear&&(glasses||!requestHasGear(spec)))return;
    const next=setRequestStage(spec,gear?'verify':'find');
    next.route=gear?'equipped':'ordinary';
    if(gear)recordItem(spec.gear,spec.title);
    closeDialog();worldSync();toast(spec.objective[next.stage]);return;
  }
  if(state.stage==='report'&&action==='give'&&actor&&near(actor)){completeRequest(spec,state);return}
  const marker=requestGoal();
  if(!marker||!near(marker))return;
  if(state.stage==='find'&&action==='flash'&&glasses&&requestHasGear(spec)){
    state.route='equipped';recordItem(spec.gear,spec.title);setRequestStage(spec,'report');
    requestTalk(spec,'volunteer','椅腳後面露出一截藍線。你看，袋口真的有兩針！你把袋子拿給他認一認。',[],'我把光打低一點。','','去找陳伯');return;
  }
  if(state.stage==='find'&&action==='desk'){
    setRequestStage(spec,'verify');closeDialog();worldSync();toast(spec.objective.verify);return;
  }
  if(state.stage!=='verify')return;
  if(action==='wrong'){requestClue(spec,state,true);return}
  if(action!=='match')return;
  const equipped=state.route==='equipped';
  state.byLamp=!glasses&&lanternLit('rosterLamp');
  if(!equipped&&!state.byLamp){
    advanceStoryTime(Math.min(mode==='basement'?10:70,S.clock+1));
    if(S.stats.health<=0){end(true);return}
  }
  setRequestStage(spec,'report');renderUI();
  const answer=glasses?'核對過了，就是這個。輪到你領的時候，下一班值班人員都已經到了。':equipped?'服務桌就在圖上這裡。你趕上了！她姊姊正要換班，親口請你跟妹妹說：「西邊那張椅子留給你。」':state.byLamp?'志工用桌燈讀出她姊姊剛留下的字：「靠窗那張留給我。」你趕得及在換班前帶話。':'下一班志工帶回她姊姊的回訊：「靠窗那張留給我，我等一下就到。」';
  requestTalk(spec,glasses?'volunteer':(equipped?'reg':'volunteer'),answer,[],glasses?'是這道補線。':'她們約在西側長椅。','',glasses?'把袋子帶回去':'回去轉達');
});

const RESIDENT_VISITS = {
  hall: {
    id:'manager', call:'你也住這層？',
    line:() => '樓梯口的燈還亮著。我拿著鑰匙，沿這排門再問一遍。你有看到陳伯嗎？'
  },
  basement: {
    id:'volunteer', call:'這邊有位置！',
    line:() => S.flags.stairInjury
      ? '你剛才扶著腿下來，我看見了。值班人員在這裡，有需要就跟我們說。'
      : '我把這張椅子留給剛下樓的人。等廣播播出集合通知，我們再一起走。'
  },
  relief: {
    id:'gamer', get call(){return nextPaperChallenge('route')?'要玩紙上集合點嗎？':'你看，那桌也在畫地圖。'},
    line:() => !nextPaperChallenge('route')?'剛才有人來借鉛筆，說想把集合點畫給家人看。你看，這張紙已經傳到隔壁桌了。':S.metResidents?.includes('gamer') || ['gamer','offline','rumor'].some(id=>S.done.includes(id))
      ? '又見面了！我把體育館畫成一張方格地圖。要不要走一局？'
      : '我叫阿哲。手機要省電，我把體育館畫成紙上的小城。看這顆星！要不要試試能不能走到那裡？'
  }
};
const offerBox = $('residentOffer');

function showResidentOffer(visible) {
  if (offerBox.hidden === !visible) return;
  offerBox.hidden = !visible;
  document.querySelector('.game-stage').classList.toggle('has-resident-offer', visible);
}

function finishResidentVisit(status, now) {
  const visit = S.world?.visit;
  if (!visit) return;
  S.invitations[visit.key||mode] = status;
  S.world.visitAfter=now+4500;
  S.world.visit = null;
  S.world.nextTalk = now + 3700;
  showResidentOffer(false);
}

function acceptResidentVisit() {
  const visit = S.world?.visit;
  const plan = visit?.plan;
  if (!visit?.offered || !plan || S.phase !== 'story' || !$('overlay').hidden || $('touchDrawer').open) return;
  const actor = worldActor(plan.id);
  if (!actor || !near(actor)) return;
  finishResidentVisit('accepted',performance.now());
  if (typeof recordResidentMeeting === 'function') recordResidentMeeting(actor.id);
  if(plan.request){showRequestOffer(plan.request);renderUI();return}
  const topics = questsFor(actor.id).length;
  showIncomingTalk(actor,visit,topics);
  renderUI();
}
$('residentAnswer').addEventListener('click',acceptResidentVisit);
$('residentPass').addEventListener('click',() => {
  if (!S.world?.visit?.offered) return;
  gameAudio.stopTalk();
  finishResidentVisit('declined',performance.now());
});
$('dialog').addEventListener('click',event => {
  const id = event.target.closest('[data-resident-followup]')?.dataset.residentFollowup;
  if (!id || S.phase !== 'story' || modalType !== 'npc') return;
  const actor = worldActor(id);
  if (actor && near(actor)) {closeDialog();interactObject(actor);}
});

function tickResidentVisit(w,now) {
  const plan = w.visit?.plan||nextResidentPlan();
  if (!plan || w.meeting || w.bubble) return false;
  if (!S.invitations) S.invitations = {};
  let visit = w.visit;
  if (!visit) {
    const key=plan.request?.key||mode;
    if (S.invitations[key] || now < w.visitAfter || target || path.length || Object.values(keys).some(Boolean)) return false;
    if (mode === 'basement' && S.clock >= 10 || mode === 'relief' && S.clock >= 70) return false;
    visit = w.visit = {plan,key,offered:false,nextStep:now,expires:now+16000};
  }
  const actor = worldActor(plan.id);
  const distance = actor ? worldDistance(actor,{x:S.px,y:S.py}) : Infinity;
  if (!actor || now >= visit.expires || (visit.offered && distance > 1)) {
    finishResidentVisit(visit.offered?'passed':'unavailable',now);
    return false;
  }
  if (target || path.length || Object.values(keys).some(Boolean)) return true;
  if (distance <= 1) {
    if (!visit.offered && (!actor._walk || now-actor._walk.at >= 360)) {
      visit.offered = true;
      visit.line = plan.line();
      visit.expires = now+14500;
      S.invitations[visit.key] = 'offered';
      actor._dir = S.px<actor.x?'left':S.px>actor.x?'right':S.py<actor.y?'up':'down';
      $('residentCall').textContent = actor.n+'：「'+plan.call+'」';
      gameAudio.talk(actor.id,plan.call,{ambient:true});
    }
    if (visit.offered) showResidentOffer(true);
    return true;
  }
  if (now >= visit.nextStep) {
    const route = worldRoute(actor,{x:S.px,y:S.py});
    visit.nextStep = now+430;
    if (route?.length) worldMove(actor,route[0].x,route[0].y,now);
  }
  return true;
}

function playSceneNotice() {
  if (S.phase !== 'story') return;
  const cap = mode==='basement'?10:mode==='relief'?70:Infinity;
  if (S.clock < cap) return;
  const key = 'noticePlayed_'+mode;
  if (S.flags[key]) return;
  S.flags[key] = true;
  radioCall(mode==='basement'?'shelter':'courtyard');
}

function playEvacuationAlert() {
  if (S.flags.evacuationAlert) return;
  S.flags.evacuationAlert = true;
  radioCall('evacuate');
}

function playStairBlackout() {
  if (S.flags.stairBlackout) return;
  S.flags.stairBlackout = true;
  lightCache = null;
  playCue('powerCut');alertVibration([65]);
  log('H + '+String(S.clock).padStart(2,'0')+'｜B1 公共照明迴路跳脫。下段樓梯和等候區頂燈熄滅，電池供電的出口燈仍亮著。');
  toast('喀。下段樓梯暗了，綠色出口燈還亮著。');
}

function worldStage(){if(mode==='hall')return '對講機：五樓正常，B1 公共照明不穩。';if(mode==='stairs')return S.flags.stairBlackout?'下段頂燈熄滅 · 沿綠色出口標示前進':'上段仍亮 · 下方就是 B1';if(mode==='basement')return S.clock>=10?'解除警報 · 前往東南集合點':'B1 頂燈熄滅 · 營燈照亮等候區';if(mode==='relief')return S.clock>=70?'前往東側連廊，到中庭集合':S.clock>=36?'居民輪流值班':S.clock>=24?'居民輪流休息':'救濟站已開放';if(mode==='final')return '到中庭東南的點名桌，翻開手帳';return '撤離中 · 沿安全通道行動'}
function worldInit(now){resumeRequestMarker();if(!S.worldNotes)S.worldNotes=[];showResidentOffer(false);S.world={objects,last:now,clockMs:0,visitAfter:now+900,nextWalk:now+700,nextTalk:now+2600,meeting:null,bubble:null,played:new Set(),turn:0};for(const o of objects){if(o.npc&&!o.kind){o._anchor={x:o.x,y:o.y};o._walk=null;o._dir='down'}}}
function worldTile(x,y,o){if(mode==='stairs'&&crowdTakesTile(o,x,y))return false;if(!pass(x,y))return false;if(x===S.px&&y===S.py)return false;if(objects.some(a=>a!==o&&a.npc&&a.x===x&&a.y===y))return false;if(S.incidents?.active?.puddles.some(p=>p.x===x&&p.y===y))return false;if(mode==='final'&&TREE_TILES.some(([tx,ty])=>tx===x&&ty===y))return false;return true}
function worldRoute(o,other,max=28,stopDistance=1){const q=[{x:o.x,y:o.y,path:[]}],seen=new Set([o.x+','+o.y]);for(let i=0;i<q.length;i++){let a=q[i];if(worldDistance(a,other)===stopDistance)return a.path;if(a.path.length>=max)continue;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){let x=a.x+dx,y=a.y+dy,k=x+','+y;if(!seen.has(k)&&worldTile(x,y,o)){seen.add(k);q.push({x,y,path:[...a.path,{x,y}]})}}}return null}
function worldMove(o,x,y,now){if(!worldTile(x,y,o)||worldDistance(o,{x,y})!==1)return false;let ox=o.x,oy=o.y;o._dir=x<ox?'left':x>ox?'right':y<oy?'up':'down';o._walk={x:ox,y:oy,at:now};o.x=x;o.y=y;return true}
function worldPos(o,now){const m=o._walk,duration=m?.duration||360;if(!m||reduced||now-m.at>=duration)return {x:o.x,y:o.y,moving:false};let t=Math.max(0,Math.min(1,(now-m.at)/duration));return {x:m.x+(o.x-m.x)*t,y:m.y+(o.y-m.y)*t,moving:true}}
function worldChatterLines(t){return t.conditional&&!S.flags[t.conditional]?t.alt:t.lines}
function worldWitness(t){const k='heard_'+t.id;if(S.flags[k])return;S.flags[k]=true;S.worldNotes.push({id:t.id,hour:S.clock,note:t.note});if(S.worldNotes.length>24)S.worldNotes.shift()}
function worldTalkStart(w,now){let candidates=WORLD_TALK.filter(t=>t.loc===mode&&S.clock>=t.at&&!w.played.has(t.id)&&worldActor(t.a)&&worldActor(t.b));let p={x:S.px,y:S.py};candidates.sort((a,b)=>Math.min(worldDistance(worldActor(a.a),p),worldDistance(worldActor(a.b),p))-Math.min(worldDistance(worldActor(b.a),p),worldDistance(worldActor(b.b),p)));
 for(const t of candidates){let a=worldActor(t.a),b=worldActor(t.b);let movers=worldDistance(a,b)<=1?[a]:[a,b].filter(x=>worldMobile(x.id)&&x.id!=='kid');if(t.id==='stock')movers=[a];for(const mover of movers){let other=mover===a?b:a;let steps=worldRoute(mover,other);if(steps!==null){w.meeting={t,mover:mover.id,other:other.id,expires:now+18000};w.nextWalk=now;return true}}}w.nextTalk=now+5000;return false}
function worldMeeting(w,now){let m=w.meeting;if(!m)return false;let a=worldActor(m.mover),b=worldActor(m.other);if(!a||!b||now>m.expires){w.meeting=null;w.nextTalk=now+5000;return false}if(worldDistance(a,b)===1){w.played.add(m.t.id);w.bubble={t:m.t,start:now,end:now+7800};w.meeting=null;w.nextTalk=now+14000;return true}if(now>=w.nextWalk){let steps=worldRoute(a,b);if(!steps||!steps.length){w.meeting=null;w.nextTalk=now+4000;return false}worldMove(a,steps[0].x,steps[0].y,now);w.nextWalk=now+520}return true}
function worldWander(w,now){let movers=objects.filter(o=>o.npc&&!o.kind&&(worldMobile(o.id)||(o._anchor&&worldDistance(o,o._anchor)>0)));w.nextWalk=now+850;if(!movers.length)return;let o=movers[w.turn++%movers.length],anchor=o._anchor||{x:o.x,y:o.y},rad=!worldMobile(o.id)?0:o.id==='kid'?1:3;if(worldDistance(o,anchor)>rad){let route=worldRoute(o,anchor,24,0);if(!route?.length)route=worldRoute(o,anchor,24,1);if(route?.length)worldMove(o,route[0].x,route[0].y,now);return}if(rad===0)return;let options=[[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy])=>({x:o.x+dx,y:o.y+dy})).filter(p=>worldTile(p.x,p.y,o)&&worldDistance(p,anchor)<=rad&&worldDistance(p,{x:S.px,y:S.py})>1);if(options.length){let p=options[Math.floor(Math.random()*options.length)];worldMove(o,p.x,p.y,now)}}
function worldSync(){let el=$('worldActivity');if(!el)return;el.hidden=S.phase!=='story';if(el.hidden)return;let w=S.world,stage=worldStage(),note=w?.bubble&&S.flags['heard_'+w.bubble.t.id]?w.bubble.t.note:'';const task=requestObjective(),canLeave=mode==='basement'&&S.clock>=10||mode==='relief'&&S.clock>=70;let next=task?(canLeave?stage+'｜':'')+task:stage+(note?'｜'+note:'');if(el.textContent!==next)el.textContent=next;let o=nearest(),b=$('interact');b.disabled=!o;syncStoryTouch(o);const allClear=(mode==='basement'&&S.clock>=10)||(mode==='relief'&&S.clock>=70);let hint=allClear?GameSystems.Wayfinding.navigationHint(mode,S.clock):o?'點「'+o.n+'」互動（可略過）':GameSystems.Wayfinding.navigationHint(mode,S.clock);if($('hint').textContent!==hint)$('hint').textContent=hint}
function worldTick(now){if(!S||S.phase!=='story'){showResidentOffer(false);if($('worldActivity'))$('worldActivity').hidden=true;return}if(!S.world||S.world.objects!==objects)worldInit(now);let w=S.world,dt=Math.max(0,Math.min(500,now-w.last));w.last=now;if(!$('overlay').hidden||document.hidden||$('touchDrawer').open){showResidentOffer(false);if(w.visit)w.visit.expires+=dt;w.nextWalk=Math.max(w.nextWalk,now+300);w.nextTalk=Math.max(w.nextTalk,now+300);if(w.bubble){w.bubble.start+=dt;w.bubble.end+=dt}if(w.meeting)w.meeting.expires+=dt;return}
 if(mode==='stairs')tickStairTraffic(w,now);
 playSceneNotice();if(['basement','relief'].includes(mode)){let cap=mode==='basement'?10:70;if(S.clock<cap){w.clockMs+=dt;if(w.clockMs>=24000){w.clockMs-=24000;advanceStoryTime(Math.min(cap,S.clock+1));if(S.stats.health<=0){end(true);return}if(S.clock%2===0)changeStats({energy:-1});renderUI();if(S.clock===cap)toast('收到通知，集合點已開放。')}}else w.clockMs=0}
 if(w.bubble){if(now>=w.bubble.end)w.bubble=null;else{let t=w.bubble.t,a=worldActor(t.a),b=worldActor(t.b),p={x:S.px,y:S.py};if(a&&b&&Math.min(worldDistance(a,p),worldDistance(b,p))<=7)worldWitness(t)}}
 if(tickResidentVisit(w,now)){worldSync();return}
 if(target||path.length){if(w.meeting)w.meeting.expires+=dt;worldSync();return}
 if(!w.bubble&&!w.meeting&&now>=w.nextTalk&&['basement','relief','final'].includes(mode))worldTalkStart(w,now);
 if(!w.bubble){if(w.meeting)worldMeeting(w,now);else if(now>=w.nextWalk&&['basement','relief','final'].includes(mode))worldWander(w,now)}
 worldSync()
}
function worldAtmosphere(now){if(S.phase!=='story')return;if(mode==='relief'){const hour=(19+S.clock)%24;if(hour>=17&&hour<19)r(0,0,W*T,H*T,'#f1cb8320');else if(hour>=19||hour<6)r(0,0,W*T,H*T,'#122a4a32');else if(S.scenario==='rain')r(0,0,W*T,H*T,'#304d6330');}if(mode==='final')r(0,0,W*T,H*T,'#f5dc8c15')}
function worldBubble(now){let b=S.world?.bubble;if(!b||S.phase!=='story'||now>=b.end||!$('overlay').hidden)return;let i=now-b.start<3900?0:1,o=worldActor(i?b.t.b:b.t.a);if(!o||!S.flags['heard_'+b.t.id])return;let p=worldPos(o,now),line=worldChatterLines(b.t)[i];playNearbyDialogue(b,i,o,line,p);ctx.save();ctx.font='bold 13px system-ui, sans-serif';let width=Math.min(W*T-8,Math.max(92,ctx.measureText(line).width+22)),x=Math.max(4,Math.min(W*T-width-4,(p.x+.5)*T-width/2)),y=Math.max(5,p.y*T-31);r(x,y,width,27,'#e9e2c8');r(x+2,y+2,width-4,23,'#fff4da');label(line,x+width/2,y+18,'#263e41',13);r(Math.max(x+6,Math.min(x+width-10,(p.x+.5)*T-3)),y+27,6,4,'#e9e2c8');ctx.restore()}
function worldHistory(){let notes=S.worldNotes||[];return notes.length?'<h2 class="endHeading">你聽見的街坊故事</h2><div class="timeline">'+notes.map(n=>'<div><b>H + '+n.hour+'</b><small>'+n.note+'</small></div>').join('')+'</div>':''}
function worldAftermath(id){let F=S.flags,lines={manager:F.sharedNeighbors?'他和陳伯互相提醒，住戶聯絡簿由接班人員接手。':'',uncle:F.sharedNeighbors?'老周把椅子拉過來，兩人約好之後一起喝茶。':'',aunt:F.sharedLetters?'她把小晴畫的星星留在聯絡紙上。':'',kid:F.sharedLetters?'她還記得那位一起寫信的阿姨。':F.sharedGame?'她把不用電的遊戲地圖收進書包。':'',gamer:F.sharedGame?'他把不用電的遊戲地圖摺好，說下次要畫兩個玩家。':'',volunteer:F.sharedShift?'她和小周都已把工作交給接班同事。':'',nurse:F.sharedShift?'她看到許志工也開始休息，終於笑了。':'',reg:F.sharedStock?'他把確認過的公告交給負責人，沒有猜測補給數量。':'',supply:F.sharedStock?'她拍拍蔡志工肩膀，讓他和前輩一起核對庫存。':''};return lines[id]||''}


