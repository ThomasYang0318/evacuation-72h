'use strict';
const visibleStats=[{n:'健康',k:'health'},{n:'體力',k:'energy'}];
const sourceDanas='https://den.ncdr.nat.gov.tw/special/2025%E5%A4%A9%E7%84%B6%E7%81%BD%E5%AE%B3%E7%B4%80%E5%AF%A6/events/2025-TW-07_danas/', sourceMnd='https://prepare.mnd.gov.tw/emergency-responses', sourceBag='https://prepare.mnd.gov.tw/emergency-supplies/go-bag';
const E=[
{title:'警報響起',hour:0,loc:'alarm',npc:'緊急廣播',text:'整備通知突然中斷，防空警報響起。現在不是繼續翻找物品的時候。你已經拿起避難包，該如何行動？',fact:'防空警報時，立即就近前往合適避難空間，不搭電梯，遠離窗戶。',options:[{t:'經樓梯前往附近地下避難空間',r:'你依指引迅速避難，並遠離出入口與窗戶。',d:{trust:4}},{t:'先搭電梯，下樓會比較快',r:'管理員提醒你電梯可能停電受困。你改走樓梯，延誤使你更加疲憊。',d:{energy:-14,health:-8}},{t:'再回房間補拿物品',r:'警報已經響起，不能為了物品延誤避難。你立即停止搜尋，依指引避難。',d:{energy:-12,health:-5}}]},
{title:'黑暗中的腳步聲',hour:2,loc:'basement',npc:'民防志工',text:'B1 頂燈還沒修好。志工提著營燈引導居民，旁邊有位長者看不清路。你可以怎麼做？',history:'史實啟發：2025 丹娜絲颱風曾造成廣泛停電。',source:sourceDanas,fact:'手電筒與電池是避難包建議用品。無照明時應避免冒險移動並尋求協助。',options:[{t:'打開手電筒，協助照明',need:['flash'],r:'光照讓志工順利引導居民，你也認識了隔壁的林阿姨。',d:{trust:18},flag:'light'},{t:'請志工協助，留在安全位置',r:'志工借來照明設備，你在安全處等待。',d:{trust:7}},{t:'摸黑穿過走道',r:'你撞到障礙物，手肘擦傷。所幸志工帶你到安全位置。',d:{health:-22,energy:-10}}]},
{title:'最後的 3%',hour:4,loc:'basement',npc:'林阿姨',text:'基地臺服務不穩，手機只剩3%。家人傳來「你還好嗎？」群組也不斷跳出影片。',history:'史實啟發：2025 丹娜絲颱風造成基地臺故障與通訊中斷。',source:sourceDanas,fact:'保留手機電力，優先簡短報平安；準備紙本聯絡資訊與備援電力。',options:[{t:'使用行動電源及充電線，簡短報平安',need:['power','cable'],r:'你補充手機電力，傳出平安訊息。家人終於放下心。',d:{comm:35,trust:5},flag:'family'},{t:'簡短報平安，保留剩餘電力',r:'你傳出簡短訊息，關閉非必要功能，留住最後的通訊機會。',d:{comm:-7},flag:'family'},{t:'滑完群組影片再說',r:'手機耗盡電力。你想起背包裡那些不會自己發電的電子產品。',d:{comm:-30,energy:-5}}]},
{title:'網路上的解除警報',hour:6,loc:'basement',npc:'廣播與公告',text:'有人轉傳「警報已解除」的截圖，催促大家離開。現場還沒有官方解除通知。',fact:'應等待正式解除警報，勿依未經證實的社群訊息擅自離開。',options:[{t:'用收音機核對官方消息，繼續等候',need:['radio'],r:'廣播尚未解除警報。你提醒附近居民不要轉傳未證實訊息。',d:{trust:16},flag:'truth'},{t:'向現場民防人員確認並等待',r:'志工確認警報尚未解除。你留在避難空間。',d:{trust:10},flag:'truth'},{t:'相信截圖，先跑出去',r:'志工及時阻止你，並解釋必須等待正式解除通知。',d:{health:-12,trust:-12}}]},
{title:'暫時回不了家',hour:10,loc:'basement',npc:'民防志工',text:'正式解除警報後，救災人員確認你的住宅受到損害，暫不宜返回。附近已開設救濟站。',fact:'警報解除後，若災情嚴重，應依救災人員指示前往救濟站，不擅自進入危險建築。',options:[{t:'依人員指示，帶避難包前往救濟站',r:'你隨居民安全抵達臨時收容場所。',d:{trust:8}},{t:'堅持先回受損住家拿筆電',r:'現場人員勸阻你進入危險建築。你接受指引，但多耗費了體力。',d:{health:-10,energy:-12}}]},
{title:'登記的第一天',hour:12,loc:'relief',npc:'登記志工',text:'救濟站需要登記資料，協助居民聯絡家屬、安排安置與補給。',fact:'救濟站提供暫住空間、物資、通訊等協助。攜帶證件影本與聯絡資訊有助於登記，但沒有證件仍應求助。',options:[{t:'出示證件與紙本資訊，完成登記',need:['id','contact'],r:'志工迅速核對資料，並提供家庭聯繫協助。',d:{trust:12,comm:15},flag:'family'},{t:'向志工說明情況，由人員協助登記',r:'志工依程序協助你登記，並安排暫時休息。',d:{trust:6,energy:5}}]},
{title:'今天沒有自來水',hour:20,loc:'relief',npc:'補給站',text:'道路受阻，下一批安全飲水尚未抵達。你感到口渴，旁邊有一瓶來源不明的水。',history:'史實啟發：2025 丹娜絲颱風造成停水與道路受阻。',source:sourceDanas,fact:'使用安全飲用水；物資不足時向救濟站求助，不飲用來源不明的水。',options:[{t:'飲用自備安全飲水',need:['water'],use:['water'],r:'你補充水分，保留體力，並向志工確認下一次補給時間。',d:{health:12,energy:12}},{t:'向補給人員反映需求，取得安全飲水',r:'志工了解你的需求，協助安排安全飲水。',d:{health:5,trust:5}},{t:'直接飲用來源不明的水',r:'你出現不適，急救站安排你接受評估。',d:{health:-35,energy:-15}}]},
{title:'泡麵富翁',hour:28,loc:'relief',npc:'林阿姨',text:'臨時收容空間沒有安全的煮食設備，大家正等待餐食配發。',fact:'避難包優先準備可直接食用、常溫保存的食物；不要在不安全的室內自行生火。',options:[{t:'食用自備的即食乾糧',any:['food','snack'],useAny:['food','snack'],r:'不需要熱水或爐具，你順利補充能量。',d:{energy:20}},{t:'向志工反映需求，等待配餐',r:'志工安排安全餐食，你耐心等候。',d:{energy:6,trust:5}},{t:'想辦法在室內煮泡麵',need:['noodle'],r:'志工勸阻不安全的煮食方式。你對著泡麵苦笑：熱水才是今天的限量商品。',d:{energy:-10},flag:'noodles'}]},
{title:'受傷的鄰居',hour:36,loc:'relief',npc:'急救站',text:'一位鄰居在轉移過程中擦傷，正向附近居民求助。急救站已設置。',fact:'輕微傷口可用合適的基本急救用品處理；傷勢不明時應請急救人員協助，不任意給予他人自己的處方藥。',options:[{t:'提供急救用品，協助聯絡急救站',need:['aid'],r:'急救人員接手處理。鄰居向你道謝。',d:{trust:20},flag:'helper'},{t:'請急救人員前來評估',r:'你沒有自行做超出能力的處置，急救人員順利接手。',d:{trust:10},flag:'helper'},{t:'把自己的處方藥給對方服用',need:['med'],r:'急救人員阻止了不適當的用藥。處方藥不應任意共用。',d:{trust:-10}}]},
{title:'漫長的雨夜',hour:48,loc:'relief',npc:'休息區',text:'雨勢變大，收容區夜間較冷。小孩一直睡不著，林阿姨也有些疲憊。',fact:'依季節與個人需求準備輕便保暖衣物，必要時向收容人員求助。',options:[{t:'使用保暖毯或外套，安頓休息',any:['blanket','jacket'],r:'你得到較好的休息，也陪附近居民聊了一會兒。',d:{energy:18,trust:5}},{t:'向收容人員申請保暖用品',r:'人員協助安排乾燥休息區與保暖物資。',d:{energy:8,trust:5}},{t:'不理會寒冷，硬撐整晚',r:'你睡得很差，隔天疲憊不堪。',d:{energy:-22,health:-12}}]},
{title:'重新連上世界',hour:60,loc:'relief',npc:'公告欄',text:'通訊逐漸恢復。救濟站提供聯絡管道，也公告下一階段安置資訊。你要怎麼做？',fact:'向官方或可信的人員核對消息，利用預先約定的聯絡方式報平安。',options:[{t:'核對官方公告，聯繫家人',r:'你透過救濟站的通訊協助聯繫家人，確認接下來的安置安排。',d:{comm:30,trust:10},flag:'family'},{t:'協助志工把正確資訊轉告居民',r:'你在能力範圍內協助居民，大家掌握了可靠的下一步資訊。',d:{trust:20,comm:12},flag:'truth'},{t:'轉傳未經查證的熱門訊息',r:'錯誤訊息增加居民困擾。志工提醒你先查證再轉傳。',d:{trust:-20,comm:-5}}]},
{title:'第72小時',hour:72,loc:'relief',npc:'登記志工',text:'救濟站公告最新安置安排。危機尚未完全結束，但你已度過最初的72小時。',fact:'個人準備、正確應變、公共服務與社區互助，共同提升城鎮韌性。',options:[{t:'確認後續安排，與家人及居民互相報平安',r:'你踏出暫時安置的下一步。最重要的是，大家都知道接下來要去哪裡。',d:{trust:8}},{t:'感謝現場人員，依指引繼續安置',r:'你遵循指引，安心等待後續復原。',d:{trust:4}}]}
];
let S, objects=[], furniture=[], map=[], mode='home', currentEvent=0, target=null, path=[], keys={}, lastMove=0, toastTimer, modalType='', tutorialMoved=false, tutorialSearched=false, frame=0, tutorialStep=0;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let anim={x:5,y:4,fromX:5,fromY:4,start:0,end:0}, collectFx=[], recentPickup=null, sceneTimer, lastPhaseMarker='', tutorialRouteKey='',tutorialRoute=[];
function resetMotion(){anim={x:S.px,y:S.py,fromX:S.px,fromY:S.py,start:0,end:0};resetMapCamera();collectFx=[];recentPickup=null;tutorialRouteKey='';}
function positionAt(now){let u=anim.end>anim.start?Math.min(1,Math.max(0,(now-anim.start)/(anim.end-anim.start))):1;return {x:anim.fromX+(anim.x-anim.fromX)*u,y:anim.fromY+(anim.y-anim.fromY)*u,moving:u<1};}
// Pixel vignettes follow the same folded register from the apartment to the courtyard.
let sceneFrame=0;
function drawPassageCard(canvas,place,time){
  const c=canvas.getContext('2d');
  const ink='#203338',shadow='#354c50',wall='#526768',sage='#8ea69a';
  const gold='#dbb977',paper='#e5dac0',pencil='#b26e55';
  const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),w,h);};
  const shift=Math.round(time*16);
  function windowPane(x,y,w,h){
    box(x,y,w,h,ink);box(x+2,y+2,w-4,h-4,'#8daba9');
    box(x+Math.floor(w/2),y+2,2,h-4,shadow);box(x+2,y+Math.floor(h/2),w-4,2,shadow);
  }
  function register(x,y,w,h){
    box(x-2,y+2,w+4,h+2,'#584e3d');box(x,y,w,h,paper);
    box(x+w-5,y,5,5,'#a4997e');box(x+w-3,y,3,2,ink);
    box(x+4,y+3,Math.max(5,w/2-5),2,pencil);
    for(let row=7;row<h-2;row+=4){box(x+4,y+row,w-9,1,'#9d9b81');box(x+6,y+row-1,2,1,'#677b72');}
  }
  function lamp(x,y){
    box(x+3,y-2,7,2,ink);box(x+2,y,2,4,ink);box(x+9,y,2,4,ink);
    box(x,y+4,13,3,ink);box(x+2,y+7,9,10,gold);box(x+5,y+7,3,10,'#fce8b4');
    box(x+1,y+17,11,3,ink);
  }
  box(0,0,176,58,ink);
  if(place==='hall'){
    box(0,3,176,41,wall);box(0,38,176,6,'#73847b');box(0,44,176,14,shadow);
    box(21,5,28,39,ink);box(24,8,22,35,'#ecd098');box(24,9,21-shift,34,'#796f57');
    box(55,16,12,8,sage);box(58,19,6,2,ink);
    box(82,9,63,29,'#394f50');box(86,12,55,23,'#aa9470');
    register(94,15,29,15);box(75,41,73,4,gold);box(79,45,5,13,ink);box(139,45,5,13,ink);
    box(107,37,18,2,pencil);
  }else if(place==='stairs'){
    box(0,4,176,43,shadow);box(0,37,176,21,ink);
    for(let i=0;i<8;i++){box(24+i*16,12+i*5,18,46,'#526461');box(24+i*16,12+i*5,17,2,'#b4ad8d');}
    for(let i=0;i<5;i++)box(49+i*19,8+i*6,2,14,'#7d8680');
    for(let i=0;i<98;i++)box(40+i,5+Math.floor(i*.31),1,2,sage);
    const walker=Math.min(5,Math.floor(time*6)),x=29+walker*16,y=11+walker*5;
    box(x+1,y-6,4,4,'#d5ad82');box(x,y-2,5,3,pencil);box(x-2,y+1,5,2,ink);
    lamp(146,14);
  }else if(place==='basement'){
    box(0,3,176,34,shadow);
    for(let x=10;x<176;x+=34)box(x,3,2,34,'#435958');
    box(0,37,176,21,'#586965');box(12,42,152,5,'#9a8261');box(12,47,152,4,'#635c4c');
    box(18,51,5,7,ink);box(153,51,5,7,ink);lamp(27,21);
    register(71,23,42,19);const x=102+Math.round(12*(1-time));
    box(x,27,22,3,pencil);box(x-3,28,3,2,'#c7ab85');box(x-4,29,2,1,ink);
  }else if(place==='relief'){
    box(0,3,176,42,'#637775');windowPane(12,8,32,20);windowPane(132,8,32,20);
    box(0,36,176,22,'#7d7e68');box(0,41,176,2,'#aea58b');box(0,49,176,9,shadow);
    const x=52+Math.round(20*time);
    box(17,33,x-16,7,'#475f68');box(x-1,33,12,6,'#ba967a');
    box(110,34,12,6,'#c5a486');box(121,34,36,8,'#688976');register(x+6,24,34,17);
  }else{
    box(0,2,176,31,'#9bb7ad');box(111,8-shift/3,12,10,'#ecd398');
    for(let i=0;i<8;i++)box(2+i*24,20-i%3*3,21,17,wall);
    box(0,34,176,24,'#a39d7c');box(4,52,168,2,'#ccc0a0');
    box(89,25,49,5,'#816b4d');box(88,33,51,4,'#5d5949');box(94,37,3,10,shadow);box(132,37,3,10,shadow);
    const x=37+shift;box(x+2,21,7,7,'#b69276');box(x+1,19,8,3,ink);box(x,28,11,11,'#546e6a');
    box(x+1,39,3,8,shadow);box(x+7,39,3,8,shadow);register(x+8,29,14,10);
  }
}
function dismissPassageCard(){
  clearTimeout(sceneTimer);cancelAnimationFrame(sceneFrame);
  $('sceneCurtain').classList.remove('on');
}
function sceneTransition(title,sub){
  dismissPassageCard();
  const el=$('sceneCurtain'),place=mode;
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canvas=document.createElement('canvas');canvas.width=176;canvas.height=58;
  canvas.setAttribute('aria-hidden','true');
  const small=document.createElement('small'),heading=document.createElement('strong');
  small.textContent=sub;heading.textContent=title;
  el.replaceChildren(canvas,small,heading);el.classList.add('on');
  drawPassageCard(canvas,place,still?1:0);
  if(!still){
    const start=performance.now();
    const paint=now=>{
      if(!el.classList.contains('on')||mode!==place)return;
      const t=Math.max(0,Math.min(1,(now-start)/1170));
      drawPassageCard(canvas,place,t);
      if(t<1)sceneFrame=requestAnimationFrame(paint);
    };
    sceneFrame=requestAnimationFrame(paint);
  }
  sceneTimer=setTimeout(dismissPassageCard,still?820:1570);
}
function skipPassageOnInput(){if($('sceneCurtain').classList.contains('on'))dismissPassageCard();}
document.addEventListener('pointerdown',skipPassageOnInput,true);
document.addEventListener('keydown',skipPassageOnInput,true);

function resetState(){S={phase:'tutorial',bag:[],packed:[],stats:{health:100,energy:100,comm:35,trust:0},flags:{},log:[],decisions:[],seconds:60,deadline:0,px:5,py:4,dir:'down'};currentEvent=0;target=null;path=[];keys={};tutorialMoved=false;tutorialSearched=false;tutorialStep=0;lastPhaseMarker='';dismissPassageCard();setMap('home');renderUI();}
function log(t){S.log.unshift(t);S.log=S.log.slice(0,15);renderUI()}
function base_setMap(m){mode=m;hoverId=null;map=Array.from({length:H},(_,y)=>Array.from({length:W},(_,x)=>x===0||y===0||x===W-1||y===H-1?'wall':'floor'));if(m==='home'){loadHome();}else if(m==='basement'){furniture=[{x:2,y:2,w:4,h:2,t:'bench',col:'#789384'},{x:20,y:2,w:4,h:2,t:'bench',col:'#789384'},{x:2,y:14,w:4,h:2,t:'bench',col:'#789384'},{x:20,y:14,w:4,h:2,t:'bench',col:'#789384'},{x:11,y:2,w:4,h:2,t:'table',col:'#99836a'},{x:8,y:7,w:1,h:2,t:'pillar',col:'#829086'},{x:17,y:7,w:1,h:2,t:'pillar',col:'#829086'}];objects=[{id:'volunteer',x:12,y:5,n:'民防志工',npc:true,col:'#d3a95b'},{id:'aunt',x:5,y:11,n:'林阿姨',npc:true,col:'#bc8d92'},{id:'notice',x:21,y:8,n:'廣播與公告',npc:true,col:'#87aab4'}];S.px=13;S.py=15;}else{furniture=[{x:2,y:2,w:5,h:2,t:'table',col:'#b29b78'},{x:19,y:2,w:5,h:2,t:'books',col:'#a6a47a'},{x:2,y:8,w:5,h:2,t:'bed',col:'#869d93'},{x:2,y:12,w:5,h:2,t:'bed',col:'#a394ad'},{x:19,y:9,w:5,h:2,t:'table',col:'#9eb7a5'},{x:10,y:2,w:4,h:2,t:'bench',col:'#8ca08a'},{x:10,y:13,w:5,h:2,t:'bench',col:'#8ca08a'}];objects=[{id:'registration',x:5,y:5,n:'登記志工',npc:true,col:'#d7af62'},{id:'supplies',x:21,y:5,n:'補給站',npc:true,col:'#93b598'},{id:'aunt',x:8,y:10,n:'林阿姨',npc:true,col:'#bf8b91'},{id:'medical',x:21,y:12,n:'急救站',npc:true,col:'#d9dace'},{id:'rest',x:5,y:15,n:'休息區',npc:true,col:'#a8a0bc'},{id:'notice',x:13,y:5,n:'公告欄',npc:true,col:'#86aab9'}];S.px=13;S.py=16;}path=[];target=null;resetMotion();bgCache=null;}
function pass(x,y){return x>=0&&x<W&&y>=0&&y<H&&map[y][x]!=='wall'&&!furniture.some(f=>x>=f.x&&x<f.x+f.w&&y>=f.y&&y<f.y+f.h)}
function near(o){return Math.abs(o.x-S.px)+Math.abs(o.y-S.py)<=1}
function getActive(){if(S.phase==='story'){let e=E[currentEvent];return objects.find(o=>o.n===e.npc)}return null}
function nearest(){if(S.phase==='story'){let a=getActive();return a&&near(a)?a:null}if(S.phase==='tutorial'&&tutorialStep!==3)return null;return objects.filter(o=>o.items?.length&&near(o)&&(S.phase!=='tutorial'||o.id===TRAIN_ITEM)).sort((a,b)=>(Math.abs(a.x-S.px)+Math.abs(a.y-S.py))-(Math.abs(b.x-S.px)+Math.abs(b.y-S.py)))[0]||null}
