'use strict';
// v0.8 — optional, spatially resolved incidents; no compulsory conversations.
const INCIDENTS={
 boardCopy:{title:'白板上的新消息',color:'#b8d6cb',steps:['戴助聽器的住戶','服務台白板','等消息的住戶'],hint:['和拿著筆記本的住戶說話','去看值班員更新的白板','回去把消息寫給住戶'],reward:{trust:5},rel:{reg:1},fact:'留意現場人員更新的消息，並依個人需要詢問可用的協助。'},
 apronTag:{title:'輪到晚班了',color:'#edd1a5',steps:['準備換班的居民','物資架','等候交接的居民'],hint:['和穿圍裙的居民說說話','找出她說的那一只夾袋','把夾袋送回交班處'],reward:{trust:4,energy:2},rel:{supply:1},fact:'依現場安排協助物資整理，有疑問時先與工作人員確認。'},
 blackout:{title:'等候區需要一盞燈',color:'#f0ca78',steps:['照明服務點','安全等候區'],hint:['到服務點借燈，或打開自備手電筒','把燈帶到標記的等候區'],reward:{trust:5,energy:3},rel:{volunteer:2},fact:'停電時優先留在安全位置，使用手電筒或請現場人員安排照明。'},
 lost:{title:'小晴的畫不見了',color:'#e0b8d3',steps:['尋找掉落的畫紙','交給照護志工'],hint:['在附近安全區域尋找地上的畫紙','把找到的畫交給照護志工所在服務點'],reward:{trust:7,energy:3},rel:{kid:3,volunteer:1},fact:'拾獲兒童的物品交給負責照護的工作人員。'},
 queue:{title:'到底還要等多久？',color:'#a2c8d5',steps:['核對配發公告','依序等候配發'],hint:['先走到公告欄確認正式資訊','到標示的配發等候點，按 E 開始等候'],reward:{trust:5,energy:8},rel:{reg:2,supply:2},fact:'依現場公告及實際需求領取物資，不因持有證件而獲優先。'},
 wet:{title:'地上的一灘水',color:'#93c8d5',steps:['濕滑區外側','通知值班人員'],hint:['沿乾燥通道接近濕滑區外側','到服務點通知工作人員處理，不自行搬動設施'],reward:{trust:6},rel:{volunteer:2},fact:'避開濕滑處，向工作人員反映；穿著合適鞋具。'},
 unwell:{title:'長椅旁的求助聲',color:'#e9a89b',steps:['確認求助位置','通知醫護人員'],hint:['靠近標記的居民，確認需要協助','前往醫護服務點通報，讓專業人員處理'],reward:{trust:8,energy:2},rel:{nurse:3},fact:'居民不適應尋求現場醫療協助，不自行施藥或超出能力救援。'}
};
const quakeSource='https://www.nfa.gov.tw/pro/index.php?article_id=16075&code=list&flag=detail&ids=113';
const packSource='https://prepare.mnd.gov.tw/emergency-supplies/go-bag';
const gymArtCache=new Map();
function gymIllustration(kind){
  if(gymArtCache.has(kind))return gymArtCache.get(kind);
  const canvas=document.createElement('canvas');canvas.width=240;canvas.height=71;
  const c=canvas.getContext('2d');
  const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
  const person=(x,y,bent)=>{
    const shift=bent?5:0;
    box(x+1+shift,y,9,7,'#423f38');box(x+2+shift,y+4,8,7,'#deb48a');
    box(x,y+11,bent?16:12,bent?9:15,'#79988f');
    if(bent){box(x+9,y+1,4,12,'#dbb68d');box(x+3,y+17,16,5,'#46585a');box(x+14,y+19,8,4,'#344446')}
    else{box(x+1,y+25,4,11,'#485651');box(x+8,y+25,4,11,'#455450')}
  };
  box(0,0,240,71,'#344a50');box(0,54,240,17,'#8b8065');box(0,54,240,2,'#b7ac83');
  for(let x=7;x<230;x+=38){box(x,5,30,20,'#253c43');box(x+2,7,26,16,'#91b8b9');box(x+14,7,2,16,'#59787b');box(x+2,14,26,2,'#678487')}
  box(0,28,240,2,'#566b64');box(0,46,240,4,'#89937b');
  for(const x of [24,70,185,222]){box(x,50,12,4,'#5f7469');box(x+1,54,2,8,'#405551');box(x+9,54,2,8,'#405551')}
  const covered=kind==='cover'||kind==='settled';
  box(96,43,61,5,'#463e34');box(95,40,63,4,'#c4a079');
  box(100,47,5,19,'#6f5845');box(149,47,5,19,'#715b45');
  person(covered?129:79,covered?44:29,covered);
  box(171,32,16,12,'#4b5e58');box(173,34,4,6,'#b7ac83');box(180,35,4,2,'#c9d1ae');
  if(kind==='shaking'){box(92,21,2,5,'#f3c885');box(89,26,2,4,'#f3c885');box(164,24,2,5,'#f3c885');box(167,29,2,3,'#f3c885')}
  const src=canvas.toDataURL();gymArtCache.set(kind,src);return src;
}
function gymTimeline(now){
  if(!S.gymEvents)S.gymEvents={last:now,freeMs:0,quakeAt:9000+Math.floor(Math.random()*6500),
    stepOrigin:S.storySteps,stepTrigger:6+Math.floor(Math.random()*5),stage:'before',
    bulletin:S.scenario==='rain'?'delivery':S.scenario==='network'?'signal':Math.random()<.5?'delivery':'signal'};
  return S.gymEvents;
}
// Only unobstructed time counts. A player can finish a conversation or a game of cards first.
function noticeGymEvent(now,leaving=false){
  if(S.phase!=='story'||mode!=='relief')return false;
  const t=gymTimeline(now),dt=Math.min(250,Math.max(0,now-t.last));t.last=now;
  if(document.hidden||!$('overlay').hidden||$('touchDrawer').open)return false;
  t.freeMs+=dt;
  if(t.stage==='before'&&(leaving||S.clock>=24||S.storySteps-t.stepOrigin>=t.stepTrigger||t.freeMs>=t.quakeAt)){
    beginGymQuake(t);return true;
  }
  if(t.stage==='walk'&&(leaving||t.freeMs>=t.bulletinAt||(S.clock>=36&&t.freeMs>=t.quietUntil))){
    openSupplyNotice(t);return true;
  }
  return false;
}
function gymCard(label,title,art,contents,actions){
  return '<article class="gym-card"><div class="gym-meta">'+label+' · 國小體育館</div><h2 id="dialogTitle">'+title+'</h2>'+art+contents+'<div class="gym-actions">'+actions+'</div></article>';
}
function gymButton(key,label,primary=false){
  return '<button type="button" class="'+(primary?'primary':'ghost')+'" data-gym="'+key+'">'+label+'</button>';
}
function quakeArt(kind){
  return '<img class="gym-art"'+(kind==='shaking'?' data-tremor':'')+' src="'+gymIllustration(kind)+'" alt="'+(kind==='shaking'?'體育館裡，身旁有一張堅固的長桌。':'角色在長桌下護住頭頸。')+'">';
}
function beginGymQuake(t){
  t.stage='shaking';target=null;path=[];keys={};showResidentOffer(false);
  openDialog(gymCard('地震','腳底的地板在晃',quakeArt('shaking'),
    '<p class="quake-lead">體育館的燈罩開始搖晃。你身旁就有一張牢固的長桌。</p>'+noteAtEvent({id:'gym_quake',title:'體育館的地震',fact:'地震時先保護頭頸，在身旁堅固桌下掩護、握住桌腳，直到搖晃停止。',source:quakeSource}),
    gymButton('cover','趴下，躲進桌下，握穩桌腳',true)),'quake');
  $('dialog').scrollTop=0;
  notifyQuake();
}
function takeCover(t){
  t.stage='covered';
  const card=$('dialog').querySelector('.gym-card');
  card.querySelector('.gym-art').removeAttribute('data-tremor');
  card.querySelector('.gym-art').src=gymIllustration('cover');
  card.querySelector('.gym-art').alt='你護住頭頸，握著桌腳。';
  card.querySelector('h2').textContent='桌子在動，你跟著它移動';
  card.querySelector('.quake-lead').textContent='你用一隻手護住頭頸，另一隻手握緊桌腳，留在掩護處。';
  card.querySelector('.gym-actions').innerHTML='<p class="gym-wait" role="status">等待搖晃停止…</p>';
  // The animation compresses story time. No response speed or button hold is graded.
  setTimeout(()=>{
    if(S.gymEvents!==t||t.stage!=='covered'||modalType!=='quake'||!card.isConnected)return;
    t.stage='still';
    card.querySelector('h2').textContent='留在掩護處';
    card.querySelector('.quake-lead').textContent='桌腳在你手裡晃動。你留在桌下，等四周靜下來。';
    card.querySelector('.gym-actions').innerHTML=gymButton('stand','等搖晃停止，再確認周圍安全',true);
    card.querySelector('button').focus({preventScroll:true});
  },1250);
}
function leaveCover(t){
  t.stage='walk';t.quietUntil=t.freeMs+2800;t.bulletinAt=t.freeMs+16500;
  S.decisions.push({id:'gym_quake',title:'體育館的地震',choice:'趴下、掩護、穩住',result:'你在桌下保護頭頸，握著桌腳等搖晃停止。',items:[],
    fact:'地震時先保護頭頸，在身旁堅固桌下掩護、握住桌腳，直到搖晃停止。',source:quakeSource});
  log('體育館地震｜搖晃已停，等待現場通知。');
  closeDialog();renderUI();toast('地板靜了。先確認身邊安全，留意餘震。');
}
const gymBulletins={
  delivery:{
    title:'補給車晚了一班',lead:'車還在路上。你手邊有水，或是能直接吃的東西嗎？',
    icon:'water',fact:'避難包可備飲用水和能直接吃的食物；沒有熱水時，也能先補充飲食。',
    tip:'瓶裝水和即食乾糧用得到。停水或熱水不足時，泡麵還得另外找水烹煮。',
    answers:[
      {key:'drink',intake:['water'],ready:()=>has('water'),words:'我先喝一瓶水。',items:()=>['water'],consume:true,effects:{energy:3},reply:'好，你的餐我幫你記上。',result:'喝了自備飲用水一瓶。美霞阿姨替你登記了餐食。'},
      {key:'ration',intake:['meal'],ready:()=>has('food'),words:'我包裡還有乾糧，先吃一份。',items:()=>['food'],consume:true,effects:{energy:5},reply:'水車來了，我叫你。',result:'吃了一份乾糧。美霞阿姨替你登記了飲水需求。'},
      {key:'snack',intake:['meal'],ready:()=>has('snack'),words:'我先吃一份點心。',items:()=>['snack'],consume:true,effects:{energy:4},reply:'好，等水到了，我給你留一杯。',result:'吃了一份點心。美霞阿姨替你登記了飲水需求。'},
      {key:'desk',reply:'先坐。你叫什麼名字？我把你寫上去。',words:'我到服務台登記需要的飲食',effects:{trust:1},result:'美霞阿姨記下你的需要，指給你供水桌和等候配餐的位置。'}
    ]
  },
  signal:{
    title:'群組停在最後一則訊息',lead:'你看，我的訊息一直送不出去。我家人還不知道我在這裡。',
    icon:'radio',fact:'可攜式收音機可用來接收廣播；紙本聯絡資料與集合點在手機失去連線或電力時仍可查閱。',
    tip:'收音機能收聽對外廣播；家人的電話和約定會合點要另外寫在紙上。',
    answers:[
      {key:'radio',ready:()=>has('radio'),reply:'我聽到了。我們去問問這一站怎麼安排。',words:'我用收音機聽正式廣播',items:()=>['radio'],effects:{comm:5},result:'收音機傳來最新的區域公告。你們再向服務台核對這一站的安置安排。'},
      {key:'paper',ready:()=>has('contact'),reply:'幸好你把號碼抄下來了。我也來寫一份。',words:'我用紙本資料登記聯絡需求',items:()=>['contact'],effects:{comm:4},result:'你翻出紙本電話和約定會合點，服務台留下你的聯絡需求。'},
      {key:'counter',reply:'好，陪我看一下。我想讓家人知道我在哪裡。',words:'我和你一起去看現場公告',effects:{trust:1},result:'你和阿哲核對有更新時間的公告，再到服務台登記聯絡需求。'}
    ]
  }
};
function openSupplyNotice(t){
  t.stage='bulletin';
  const scene=gymBulletins[t.bulletin],speaker=t.bulletin==='signal'?'gamer':'supply';
  const choices=scene.answers.filter(answer=>!answer.ready||answer.ready());
  const buttons=choices.map(answer=>'<button type="button" class="talk-answer" data-gym="'+answer.key+'">'+answer.words+'</button>').join('');
  const line=talkLine(speaker,scene.lead);
  openTalk({type:'gymNotice',speaker,title:scene.title,turns:[line],newest:line,
    body:'<div class="talk-replies" role="group" aria-label="選擇回覆">'+buttons+'</div>'+noteAtEvent({id:'gym_'+t.bulletin,title:scene.title,fact:scene.fact,source:packSource}),
    foot:gymButton('pass','先離開')});
  notifyStationNotice(t.bulletin);
}
function respondToSupply(t,key){
  const scene=gymBulletins[t.bulletin],answer=scene.answers.find(o=>o.key===key);
  if(!answer || (answer.ready&&!answer.ready()))return;
  const items=answer.items?answer.items():[];
  t.stage='receipt';
  for(const k of items)recordItem(k,scene.title,answer.consume===true);
  if(answer.intake)markIntake(...answer.intake);
  changeStats(answer.effects);
  S.decisions.push({id:'gym_'+t.bulletin,title:scene.title,choice:answer.words,result:answer.result,items,fact:scene.fact,source:packSource});
  log(scene.title+'｜'+answer.words);
  const gear=noteDisclosure({topic:t.bulletin==='signal'?'radio':'water',fact:scene.tip,source:packSource},'避難包小筆記');
  const speaker=t.bulletin==='signal'?'gamer':'supply',reply=talkLine(speaker,answer.reply);
  openTalk({type:'gymNotice',speaker,title:scene.title,turns:[talkLine('player',answer.words),reply],newest:reply,
    body:gear,foot:gymButton('done','回到體育館',true)});
  queueConversationReceipt(scene.title,answer.result);renderUI();
}
$('dialog').addEventListener('click',event=>{
  const key=event.target.closest('[data-gym]')?.dataset.gym,t=S.gymEvents;
  if(!key||!t||S.phase!=='story'||mode!=='relief')return;
  if(modalType==='quake'){
    if(key==='cover' && t.stage==='shaking')takeCover(t);
    else if(key==='stand' && t.stage==='still')leaveCover(t);
  }else if(modalType==='gymNotice'){
    if(t.stage==='bulletin' && key==='pass'){t.stage='done';closeDialog();renderUI()}
    else if(t.stage==='bulletin')respondToSupply(t,key);
    else if(key==='done' && t.stage==='receipt'){t.stage='done';closeDialog();renderUI()}
  }
});

function incidentPlan(scenario){
 const first=scenario==='blackout'?'blackout':shuffle(['lost','blackout','boardCopy'])[0];
 const pool=['queue','wet','unwell','lost','blackout','boardCopy','apronTag'].filter(id=>id!==first);
 const second=scenario==='rain'?'wet':scenario==='network'?'queue':shuffle(pool)[0];
 const newcomers=['boardCopy','apronTag'].filter(id=>id!==first&&id!==second);
 const third=shuffle(newcomers.length?newcomers:pool.filter(id=>id!==second))[0];
 const fourth=shuffle(pool.filter(id=>id!==second&&id!==third))[0];
 return [{id:first,loc:'basement',at:2},{id:second,loc:'relief',at:12},{id:third,loc:'relief',at:22},{id:fourth,loc:'relief',at:38}];
}
function incidentState(){if(!S.incidents)S.incidents={plan:incidentPlan(S.scenario),done:{},history:[],active:null,next:0,last:0};return S.incidents}
function incidentCandidates(id,stage){
 if(id==='boardCopy'||id==='apronTag'){
   if(stage===1)return mode==='basement'?[[18,8],[20,7],[19,9]]:[[14,6],[19,7],[17,4]];
   return mode==='basement'?[[5,10],[7,11],[6,9]]:[[8,12],[11,12],[10,10]];
 }
 if(mode==='basement'){
  if(id==='lost'&&stage===0)return [[4,10],[6,12],[10,9],[14,8],[19,6],[22,12],[4,8]];
  return stage===0?[[12,6],[11,5],[13,5],[13,7],[10,6]]:[[13,12],[14,11],[12,12],[10,13],[14,13]];
 }
 if(id==='lost'&&stage===0)return [[7,10],[10,11],[13,8],[18,8],[20,6],[16,16],[7,16]];
 if(id==='queue')return stage===0?[[13,6],[14,5],[12,5],[14,6]]:[[21,6],[20,5],[22,6],[23,5],[21,7]];
 if(id==='wet')return stage===0?[[11,8],[12,9],[17,6],[7,11],[18,12]]:[[16,14],[17,14],[18,13],[16,13],[18,14]];
 if(id==='unwell')return stage===0?[[7,11],[10,10],[6,11],[9,11],[7,15]]:[[21,13],[22,12],[23,12],[20,12],[21,14]];
 return stage===0?[[13,6],[14,6],[17,6],[16,5]]:[[13,12],[14,12],[16,9],[12,12]];
}
function incidentFree(x,y){
 if(!pass(x,y)||x===S.px&&y===S.py||objects.some(o=>o.x===x&&o.y===y))return false;
 if(objects.some(o=>o.kind&&Math.abs(o.x-x)+Math.abs(o.y-y)<=1))return false;
 return bfs(x,y)!==null;
}
function incidentPoint(id,stage,exclude=[]){
 let pref=incidentCandidates(id,stage),spots=(id==='lost'&&stage===0?shuffle(pref):pref).filter(([x,y])=>!exclude.some(p=>p.x===x&&p.y===y)&&incidentFree(x,y));
 if(!spots.length)for(let y=2;y<H-2;y++)for(let x=2;x<W-2;x++)if(incidentFree(x,y)&&!exclude.some(p=>p.x===x&&p.y===y))spots.push([x,y]);
 if(!spots.length)return null;
 const [x,y]=spots[0];return {x,y};
}
function incidentMarker(a,stage){
 const home=stage===2&&a.startPoint;
 const free=home&&incidentFree(home.x,home.y);
 const p=free?home:incidentPoint(a.id,stage,a.puddles||[]);
 if(!p)return false;
 const d=INCIDENTS[a.id];let o={...p,id:'incident_'+a.id+'_'+stage,n:d.steps[stage],kind:'incident',npc:true,incidentId:a.id,stage,col:d.color};
 objects.push(o);a.marker=o.id;a.stage=stage;return true;
}
function incidentRemove(a){if(!a)return;let i=objects.findIndex(o=>o.id===a.marker&&o.kind==='incident');if(i>=0)objects.splice(i,1);if(target===a.marker){target=null;path=[]}}
function incidentStart(item){
 let st=incidentState(),a={id:item.id,loc:item.loc,stage:0,remaining:85000,marker:null,light:false,queueWait:0,waiting:false,items:[],puddles:[],slipped:false};
 if(idIsResidentIncident(item.id))a.detail=Math.floor(Math.random()*3);
 if(!incidentMarker(a,0)){st.done[item.id]='skipped';return false}
 if(a.id==='wet'){let m=objects.find(o=>o.id===a.marker);for(let [dx,dy] of [[1,0],[1,1],[0,1],[-1,1]]){let x=m.x+dx,y=m.y+dy;if(incidentFree(x,y))a.puddles.push({x,y});if(a.puddles.length===2)break}}
 if(idIsResidentIncident(item.id)){const marker=objects.find(o=>o.id===a.marker);a.startPoint={x:marker.x,y:marker.y};}
 st.active=a;playCue('attention');if(a.id==='unwell')alertVibration([60,60,85]);toast(INCIDENTS[a.id].title+'｜可選事件');return true;
}
const boardTables=['入口旁的登記桌','門邊的長桌','貼著綠葉的桌子'];
const apronTags=['紅夾、三號','藍夾、三號','紅夾、六號'];
const errandVoices={boardCopy:'戴助聽器的住戶',apronTag:'穿圍裙的居民',shiftDesk:'值班員'};
function idIsResidentIncident(id){return id==='boardCopy'||id==='apronTag'}
function residentIncidentTalk(a){
  const board=a.id==='boardCopy',options=[];
  let who=a.id,line,slip='';
  function answer(action,label){options.push('<button type="button" class="talk-answer" data-scene-errand="'+action+'">'+label+'</button>')}
  if(a.stage===0){
    line=board?'這裡回音好重，我的助聽器只收到最後兩個字。下一班在哪張桌子領號？你能幫我看看白板嗎？':
      '要換晚班了，我那只夾袋還在物資架上。上面是'+apronTags[a.detail]+'。袋裡有前一班留給我的交接單，你能幫我拿來嗎？';
    answer('accept',board?'我去看看白板，回來寫給你。':'我去架上找那只夾袋。');
    answer('pass','我現在要先走。');
  }else if(a.stage===1 && board){
    who='shiftDesk';line='剛剛換了領號的位置，我把新的一行寫在下面。';
    slip='<p class="device-screen">上一班｜'+boardTables[(a.detail+1)%3]+'<br>下一班｜'+boardTables[a.detail]+'</p>';
    answer('copy','把下一班的位置抄下來。');
  }else if(a.stage===1){
    who='shiftDesk';line='這裡有三只夾袋，你幫誰來拿？';
    slip='<details><summary>想一想她剛才的話</summary><p>「上面是'+apronTags[a.detail]+'。」</p></details>';
    apronTags.forEach((tag,i)=>answer(String(i),'拿'+tag+'的夾袋。'));
  }else if(board){
    line='你回來啦。麻煩你寫在這裡，我待會兒照著走。';
    slip='<details><summary>翻開剛剛的筆記</summary><p>下一班｜'+boardTables[a.detail]+'</p></details>';
    boardTables.forEach((name,i)=>answer(String(i),'寫下「'+name+'」。'));
  }else{
    line='就是這只。上一班還有幾戶沒點到，我得先看他們留了什麼。';
    answer('deliver','把夾袋交給她。');
  }
  const turn=talkLine(who,line);
  const note=noteAtEvent({id:'incident_'+a.id,title:INCIDENTS[a.id].title,fact:INCIDENTS[a.id].fact,source:sourceMnd});
  openTalk({type:'residentIncident',speaker:who,title:INCIDENTS[a.id].title,turns:[turn],body:slip+
    '<div class="talk-replies">'+options.join('')+'</div><p aria-live="polite" data-errand-feedback></p>'+note,
    foot:'<button class="talk-leave" type="button" data-action="close">先離開</button>',newest:turn});
}
$('dialog').addEventListener('click',event=>{
  const key=event.target.closest('[data-scene-errand]')?.dataset.sceneErrand;
  const a=S?.incidents?.active;
  if(key===undefined||modalType!=='residentIncident'||S.phase!=='story'||!a||!idIsResidentIncident(a.id))return;
  const active=objects.find(o=>o.id===a.marker);
  if(!active||!near(active))return;
  function go(stage,message){
    closeDialog();incidentRemove(a);
    if(incidentMarker(a,stage)){toast(message);renderUI();incidentHUD()}
    else incidentFinish('skipped','值班員接手了。');
  }
  if(a.stage===0){
    if(key==='pass'){closeDialog();incidentFinish('skipped','你告訴住戶要先走，值班員接手了。');toast('值班員接手了。')}
    if(key==='accept')go(1,a.id==='boardCopy'?'住戶把一本小筆記交給你。':'你記下了夾袋上的號碼。');
    return;
  }
  if(a.stage===1&&a.id==='boardCopy'&&key==='copy'){go(2,'下一班的位置已記在紙上。');return}
  if(a.stage===2&&a.id==='apronTag'&&key==='deliver'){closeDialog();incidentFinish('completed');return}
  if(!/^[0-2]$/.test(key))return;
  if(Number(key)!==a.detail){
    $('dialog').querySelector('[data-errand-feedback]').textContent=a.id==='boardCopy'?'和筆記對不上。翻開看一下吧。':'「這不是她的夾袋，再看看夾子和編號。」';
    return;
  }
  if(a.stage===1&&a.id==='apronTag'){go(2,'你拿到了貼著她的號碼的夾袋。');return}
  if(a.stage===2&&a.id==='boardCopy'){closeDialog();incidentFinish('completed')}
});

function incidentRecord(a,k,label,consume=false){if(!has(k)||a.items.includes(k))return;recordItem(k,label,consume);a.items.push(k)}
function incidentFinish(status,reason){
 let st=S.incidents,a=st?.active;if(!a)return;
 let d=INCIDENTS[a.id],result=reason;
 if(status==='completed'){
  const receipt=applyActivityEffects(d.reward,d.rel);S.flags['incident_'+a.id]=true;
  if(a.id==='boardCopy')result='住戶拿著你寫下的桌位，自己去領了號碼。';
  if(a.id==='apronTag')result='晚班居民接過夾袋，挪了一張椅子讓你歇腳。';
  if(a.id==='lost')result='畫紙交給照護志工，小晴終於找到她畫的星星。';
  if(a.id==='blackout')result=a.ownLight?'你的手電筒照亮等候區，大家可以安心留在安全位置。':'你依照志工安排取得照明，安全等候。';
  if(a.id==='queue')result='你確認正式公告並依序等候，工作人員依需求安排物資。';
  if(a.id==='wet')result='工作人員確認濕滑位置並安排清理，你避開了危險區域。';
  if(a.id==='unwell')result='醫護人員接手照護，居民不必獨自硬撐。';
  if(receipt)result+=' '+receipt;
  S.decisions.push({id:'incident_'+a.id,title:d.title,choice:'完成地圖事件',result,items:[...a.items],fact:d.fact,source:sourceMnd,rel:d.rel});
  log(d.title+'｜'+result);
  if(idIsResidentIncident(a.id)&&typeof showConversationReceipt==='function')showConversationReceipt(d.title,result);
  else toast(idIsResidentIncident(a.id)||!receipt?result:d.title+'｜'+receipt);
 }else result=reason||'你優先處理自己的安置，現場人員接手。';
 st.history.push({id:a.id,title:d.title,status,hour:S.clock,result,items:[...a.items]});
 st.done[a.id]=status;incidentRemove(a);st.active=null;st.next=performance.now()+3500;renderUI();
}
function incidentLeave(){if(S.incidents?.active)incidentFinish('skipped','你依現場安排前往下一站，未完成的事件交由工作人員處理。')}
function incidentInteract(o){
 let a=S.incidents?.active;if(S.phase!=='story'||!a||o.id!==a.marker||!near(o))return;
 if(idIsResidentIncident(a.id)){residentIncidentTalk(a);return}
 if(a.stage===0){
  if(a.id==='blackout'){a.ownLight=has('flash');if(a.ownLight)incidentRecord(a,'flash','地圖事件：安全照明');a.light=true;toast(a.ownLight?'打開自備手電筒':'志工已安排安全照明')}
  else if(a.id==='lost')toast('找到畫紙！帶到照護服務點');
  else if(a.id==='queue'){if(has('radio'))incidentRecord(a,'radio','地圖事件：接收正式消息');toast('核對公告完成，前往配發等候點')}
  else if(a.id==='wet')toast('記下濕滑區位置，通知值班人員');
  else toast('已確認求助位置，請通知醫護人員');
  incidentRemove(a);if(!incidentMarker(a,1)){incidentFinish('skipped','服務點暫時無法使用，由現場人員接手。');return}
  renderUI();return
 }
 if(a.id==='queue'){if(!a.waiting){a.waiting=true;a.queueWait=0;toast('依序等候 3 秒，離開須重新等候')}return}
 incidentFinish('completed')
}
function incidentStep(){
 let a=S.incidents?.active;if(S.phase!=='story'||!a||a.id!=='wet'||a.slipped)return;
 if(!a.puddles.some(p=>p.x===S.px&&p.y===S.py))return;
 a.slipped=true;playCue('attention');if(has('shoes')){incidentRecord(a,'shoes','地圖事件：濕滑地面');changeStats({energy:-1});toast('地面濕滑，耐走鞋減輕遊戲中的滑倒風險。')}
 else {changeStats({health:-4,energy:-4});toast('踩到濕滑處！請改走乾燥通道。');if(S.stats.health<=0){S.flags.deathCause='先前傷勢與滑倒意外累積。';end(true)}}
}
function incidentFlash(){let a=S.incidents?.active;if(S.phase!=='story'||!$('overlay').hidden||a?.id!=='blackout'||a.stage!==0||!has('flash'))return;a.ownLight=true;a.light=true;incidentRecord(a,'flash','地圖事件：安全照明');incidentRemove(a);if(!incidentMarker(a,1)){incidentFinish('skipped','由工作人員接手照明。');return}toast('已開啟手電筒，前往安全等候區');renderUI();incidentHUD()}
function incidentHUD(){
 let el=$('incidentHUD');if(!el)return;let a=S?.incidents?.active;el.hidden=S?.phase!=='story'||!a;
 const showFlash=!el.hidden && a.id==='blackout' && a.stage===0 && has('flash');
 if(showFlash!==incidentLightControl.isConnected){
   if(showFlash)el.append(incidentLightControl);
   else incidentLightControl.remove();
 }
 if(el.hidden){el.querySelector('.notebook-source')?.remove();delete el.dataset.notebookIncident;return}
 if(el.dataset.notebookIncident!==a.id){
   el.querySelector('.notebook-source')?.remove();
   const def=INCIDENTS[a.id],note=rememberNote({id:'incident_'+a.id,title:def.title,fact:def.fact,source:sourceMnd});
   el.insertAdjacentHTML('beforeend',noteLink(note));
   el.dataset.notebookIncident=a.id;
 }
 let d=INCIDENTS[a.id],line=a.id==='blackout'&&a.stage===0&&!has('flash')?'到照明服務點向志工借燈':d.hint[a.stage],sec=Math.max(0,Math.ceil(a.remaining/1000)),wait=a.waiting?' · 排隊 '+Math.min(3,Math.floor(a.queueWait/1000))+'/3 秒':'';
 let msg=d.title+' ｜ '+sec+' 秒'+wait+' — '+line;
 let text=$('incidentText');if(text.textContent!==msg)text.textContent=msg;
}
function incidentTick(now){
 if(noticeGymEvent(now))return;
 if(S.phase!=='story'||!['basement','relief'].includes(mode)){incidentHUD();return}
 let st=incidentState(),dt=st.last?Math.max(0,Math.min(250,now-st.last)):0;st.last=now;
 if(!$('overlay').hidden||document.hidden||$('touchDrawer').open){incidentHUD();return}
 let a=st.active;
 if(a&&a.loc!==mode){incidentFinish('skipped');a=null}
 if(a){
  a.remaining-=dt;
  if(a.remaining<=0){incidentFinish('expired','時間到了，現場人員接手；你仍可繼續安置。');incidentHUD();return}
  if(a.waiting){let m=objects.find(o=>o.id===a.marker);if(m&&near(m)){a.queueWait+=dt;if(a.queueWait>=3000){incidentFinish('completed');incidentHUD();return}}else a.waiting=false}
 }else if(now>=st.next&&!target&&!path.length){
  let cap=mode==='basement'?10:70,plan=st.plan.find(p=>p.loc===mode&&p.at<=S.clock&&!st.done[p.id]);
  if(plan&&S.clock<cap)incidentStart(plan)
 }
 incidentHUD()
}
function incidentVisible(o){if(o.kind!=='incident')return true;let a=S.incidents?.active;if(!a||a.marker!==o.id)return false;return !(a.id==='lost'&&a.stage===0&&Math.abs(o.x-S.px)+Math.abs(o.y-S.py)>6)}
function incidentPaint(o,now){
 if(!incidentVisible(o))return;let x=o.x*T,y=o.y*T,a=S.incidents?.active,d=INCIDENTS[o.incidentId];if(!a||!d)return;
 r(x+4,y+24,24,4,'#17262e68');if(idIsResidentIncident(a.id)&&a.stage!==1){drawNPC(o.x,o.y,a.id==='boardCopy'?'#598c8a':'#ac7855',false,'down',false,now)}
 else if(a.id==='lost'&&a.stage===0){r(x+7,y+6,18,21,'#564e4e');r(x+8,y+7,16,19,'#fff0cb');r(x+10,y+11,12,2,'#c99480');r(x+13,y+14,4,8,'#b7a3c5');r(x+10,y+18,4,2,'#92a4a7')}
 else if(a.id==='blackout'){r(x+9,y+5,14,22,'#25363c');r(x+11,y+7,10,12,'#f7dda0');r(x+13,y+20,6,5,'#b29b75')}
 else if(a.id==='wet'){r(x+14,y+5,4,19,'#d7b26c');r(x+8,y+22,16,4,'#9b7750');r(x+10,y+13,12,3,'#e9d49a')}
 else if(a.id==='unwell'&&a.stage===0){drawNPC(o.x,o.y,'#ae8b82',false,'down',false,now);r(x+22,y+6,7,7,'#e8b3a2')}
 else if(a.id==='unwell'){r(x+5,y+5,22,22,'#ece1ce');r(x+13,y+8,6,16,'#ad6660');r(x+8,y+13,16,6,'#ad6660')}
 else {r(x+5,y+6,22,21,'#534f3f');r(x+7,y+8,18,17,'#e6dcb4');for(let i=0;i<3;i++)r(x+10,y+11+i*4,12,1,'#708c89')}
 ctx.strokeStyle=d.color;ctx.lineWidth=2;ctx.strokeRect(x+2,y+2,T-4,T-4);
}
function incidentFloor(){let a=S.incidents?.active;if(S.phase!=='story'||!a)return;
 if(a.id==='wet')for(const p of a.puddles){let x=p.x*T,y=p.y*T;r(x+3,y+7,26,20,'#6fa8baaa');r(x+6,y+10,20,14,'#98c9d2ba');r(x+8,y+12,12,2,'#d2e2de')}
 if(a.id==='queue'&&a.stage===1){let m=objects.find(o=>o.id===a.marker);if(m)for(let i=1;i<4;i++){let x=m.x-i,y=m.y;if(pass(x,y)&&!objects.some(o=>o.x===x&&o.y===y)){r(x*T+5,y*T+24,22,3,'#d5bb80');r(x*T+9,y*T+19,5,3,'#697b73');r(x*T+18,y*T+19,5,3,'#697b73')}}}
}
// v0.9 — tile DDA ray casting, shared facing and distance falloff.
function flashlightRay(x,y,angle,range,blocked){
 const dx=Math.cos(angle),dy=Math.sin(angle);
 let ix=Math.floor(x/T),iy=Math.floor(y/T);
 const sx=dx>=0?1:-1,sy=dy>=0?1:-1;
 const tx=Math.abs(dx)<1e-9?Infinity:T/Math.abs(dx),ty=Math.abs(dy)<1e-9?Infinity:T/Math.abs(dy);
 let nx=tx===Infinity?Infinity:((sx>0?(ix+1)*T-x:x-ix*T)/Math.abs(dx));
 let ny=ty===Infinity?Infinity:((sy>0?(iy+1)*T-y:y-iy*T)/Math.abs(dy));
 while(Math.min(nx,ny)<range){
  const d=Math.min(nx,ny);
  if(Math.abs(nx-ny)<1e-7){
   if(blocked(ix+sx,iy)||blocked(ix,iy+sy))return d;
   ix+=sx;iy+=sy;nx+=tx;ny+=ty;
  }else if(nx<ny){ix+=sx;nx+=tx}else{iy+=sy;ny+=ty}
  if(blocked(ix,iy))return d;
 }
 return range;
}
let flashlightMask=null;
function incidentDark(now){
 const a=S.incidents?.active;if(S.phase!=='story'||a?.id!=='blackout'||!a.light)return;
 const p=positionAt(now),x=(p.x+.5)*T,y=(p.y+.5)*T;
 if(!flashlightMask){flashlightMask=document.createElement('canvas');flashlightMask.width=W*T;flashlightMask.height=H*T}
 const c=flashlightMask.getContext('2d');
 c.globalCompositeOperation='source-over';c.clearRect(0,0,W*T,H*T);
 const blocked=(i,j)=>i<0||j<0||i>=W||j>=H||map[j][i]==='wall';
 const facing={right:0,down:Math.PI/2,left:Math.PI,up:-Math.PI/2}[S.dir]??Math.PI/2;
 function light(angle,half,range,strength,count){
  c.save();c.beginPath();c.moveTo(x,y);
  for(let i=0;i<=count;i++){const t=angle-half+2*half*i/count,d=flashlightRay(x,y,t,range,blocked);c.lineTo(x+Math.cos(t)*d,y+Math.sin(t)*d)}
  c.closePath();c.clip();c.globalCompositeOperation='source-over';
  const g=c.createRadialGradient(x,y,0,x,y,range);
  g.addColorStop(0,'rgba(255,232,172,'+strength+')');g.addColorStop(.5,'rgba(255,230,170,'+strength*.45+')');g.addColorStop(1,'rgba(255,226,162,0)');
  c.fillStyle=g;c.fillRect(0,0,W*T,H*T);c.restore();
 }
 light(0,Math.PI,(a.ownLight?1.6:3.5)*T,a.ownLight?.12:.32,48);
 if(a.ownLight)light(facing,35*Math.PI/180,5.8*T,.50,56);
 ctx.save();ctx.globalCompositeOperation='screen';ctx.drawImage(flashlightMask,0,0);ctx.restore();
}
function incidentAftermath(id){let F=S.flags;
 if(id==='reg'&&F.incident_boardCopy)return ' 登記桌的住戶朝你晃晃領好的號碼牌。';
 if(id==='supply'&&F.incident_apronTag)return ' 晚班的夾袋已經打開，兩班的名字接在同一行。';
 return id==='kid'&&F.incident_lost?' 她把找回的畫紙放進書包。':id==='nurse'&&F.incident_unwell?' 她記得你及時通知醫護人員。':id==='supply'&&F.incident_queue?' 她記得你耐心核對配發資訊。':id==='volunteer'&&(F.incident_blackout||F.incident_wet)?' 她記得你留意過場地安全。':''}
function incidentHistory(){let h=S.incidents?.history||[];return h.length?'<h2 class="endHeading">途中發生的事情</h2><div class="timeline">'+h.map(e=>'<div><b>'+e.title+' · '+(e.status==='completed'?'完成':e.status==='expired'?'工作人員接手':'略過')+'</b><small>'+e.result+'</small></div>').join('')+'</div>':''}

// Mobile map coordinates stay in world tiles. Only the view of the canvas changes.
