'use strict';
function addNPCs(arr){for(const n of arr)if(!objects.some(o=>o.id===n.id))objects.push(n)}
class SceneManager {
 constructor(readState){this.readState=readState;}
 get state(){return this.readState();}
 setMap(m){gameAudio.tuneReceiver(null);gameAudio.stopTalk();$('stairWords').textContent='';if(['home','basement','relief'].includes(m)){oldSetMap(m);if(m==='home'&&this.state.phase==='prep'){addNPCs([portal('exit',currentHome.door.x,currentHome.door.y,'住宅大門','door')]);}if(m==='basement'){objects= [person('volunteer',12,5),person('aunt',5,11),person('notice',21,8),person('uncle',3,7),person('kid',11,11),person('gamer',19,12),portal('toRelief',23,16,'東南集合點','transfer')];mountStation('tuningBench',10,8);mountStation('intercom',19,4);furniture=[...furniture,{x:3,y:5,w:2,h:1,t:'bench',col:'#789384'},{x:21,y:10,w:3,h:1,t:'bench',col:'#789384'},{x:11,y:14,w:3,h:1,t:'table',col:'#a08c6a'}];this.state.px=2;this.state.py=6;}if(m==='relief'){objects=[person('reg',5,5),person('supply',21,5),person('aunt',8,10),person('nurse',21,12),person('rest',5,15),person('notice',13,5),person('kid',8,15),person('gamer',15,8),person('volunteer',17,15),person('uncle',3,11),portal('toFinal',23,5,'東側連廊','transfer')];furniture=[...furniture,{x:15,y:2,w:3,h:2,t:'books',col:'#b29a78'},{x:8,y:7,w:2,h:2,t:'bed',col:'#a6b6a5'},{x:15,y:10,w:3,h:2,t:'table',col:'#94b0a0'},{x:19,y:15,w:4,h:2,t:'bench',col:'#849c8a'}];this.state.px=3;this.state.py=16;addReachablePerson('manager',[[11,7],[12,7],[12,11],[10,13],[18,13]]);for(const [id,lamp] of Object.entries(gymLanterns))mountStation(id,lamp.x,lamp.y);mountStation('portionScale',17,5);}resetMotion();bgCache=null;lightCache=null;return}
 mode=m;hoverId=null;map=Array.from({length:H},(_,y)=>Array.from({length:W},(_,x)=>x===0||y===0||x===W-1||y===H-1?'wall':'floor'));furniture=[];objects=[];if(m==='hall'){for(let y=1;y<9;y++){map[y][9]='wall';map[y][17]='wall'}for(let x=1;x<25;x++)if(![5,13,21].includes(x))map[9][x]='wall';furniture=[{x:2,y:1,w:5,h:2,t:'bench',col:'#8a9684'},{x:11,y:2,w:5,h:2,t:'table',col:'#8c8575'},{x:22,y:1,w:2,h:2,t:'cabinet',col:'#899b97'},{x:2,y:13,w:4,h:2,t:'bench',col:'#9e947f'},{x:20,y:13,w:4,h:2,t:'bench',col:'#9e947f'}];objects=[person('manager',13,6),portal('elevator',5,7,'電梯','lift'),portal('stairsDoor',21,7,'樓梯入口','stairs')];this.state.px=13;this.state.py=16;for(let y=4;y<=6;y++){for(const x of [4,5,20,21,22])map[y][x]='wall'}}
 else if(m==='stairs'){
  landingState();
  // Two real flights joined by an upper landing, central stairwell is impassable.
  map=Array.from({length:H},(_,y)=>Array.from({length:W},(_,x)=>((y>=2&&y<=4&&x>=4&&x<=21)||(y>=5&&y<=14&&((x>=5&&x<=10)||(x>=15&&x<=20)))||(y>=15&&y<=17&&((x>=4&&x<=10)||(x>=15&&x<=21))))?'floor':'wall'));
  furniture=[];objects=[person('uncle',8,12),portal('downstairs',18,16,'B1 避難入口','down')];this.state.px=7;this.state.py=16;
 }
 else{furniture=[{x:2,y:3,w:6,h:1,t:'bench',col:'#8aa393'},{x:18,y:3,w:6,h:1,t:'bench',col:'#8aa393'},{x:10,y:3,w:6,h:1,t:'table',col:'#b49e79'},{x:2,y:12,w:5,h:2,t:'bench',col:'#8aa393'},{x:19,y:12,w:5,h:2,t:'bench',col:'#8aa393'},{x:11,y:8,w:4,h:2,t:'table',col:'#a88b62'}];objects=[{...person('family',13,5),n:this.state.flags.family?'家人':'聯絡服務桌'},person('aunt',5,6),person('kid',8,11),person('gamer',18,11),person('uncle',4,15),person('volunteer',21,6),person('manager',9,5),person('nurse',16,15),portal('ending',22,16,'點名桌・結局手帳','ending')];this.state.px=13;this.state.py=4;for(let y=1;y<=2;y++)for(let x=1;x<25;x++)map[y][x]='wall';for(const [x,y] of [[1,4],[24,4],[1,13],[24,13],[7,8],[19,8],[7,17],[19,17]])map[y][x]='wall';addReachablePerson('reg',[[4,10],[5,10],[6,10],[8,7]]);addReachablePerson('supply',[[21,10],[22,10],[23,10],[20,7]]);mountStation('packingBench',14,11);mountStation('tapeDesk',6,15);}path=[];target=null;resetMotion();bgCache=null;lightCache=null}


 transition(m,clock){incidentLeave();closeDialog();$('toast').classList.remove('visible');clearTimeout(toastTimer);advanceStoryTime(clock);if(this.state.stats.health<=0){end(true);return}this.state.route.push(LOC[m]);siteAnalytics.track('chapter_enter',{chapter:m});setMap(m);placeCommunitySupply(m);renderUI();sceneTransition(LOC[m],`H + ${String(this.state.clock).padStart(2,'0')}`);playCue('arrival');log(`抵達｜${LOC[m]}`);if(m==='relief'){log('體育館只開著入口的備用燈。三座提燈分別掛在登記桌、休息區和東側連廊。');toast('入口有燈。登記桌、床位和連廊還暗著。');}if(m==='basement'){incidentState().next=performance.now()+3200;if(this.state.landingDelay?.signal){const line=this.state.landingDelay.signal==='whistle'?'陳伯把哨聲聽得很清楚。「剛才我數了兩次，這下三個人都到了。」':this.state.landingDelay.signal==='flash'?'許志工指著樓層牌。「剛才那束光一照，我就知道你們在哪了。」':'值班員在三個名字旁畫了勾。「剛才回喊的，就是你吧？」';log(line);toast(line);}else{log('H + '+String(this.state.clock).padStart(2,'0')+'｜B1 頂燈仍未恢復。許志工已點亮營燈，在長椅旁引導居民就座。');toast('長椅旁亮著幾盞營燈。許志工招呼居民坐下。')}}}
}
const sceneManager=new SceneManager(()=>S);
function setMap(m){return sceneManager.setMap(m);}
function moveScene(m,clock){return sceneManager.transition(m,clock);}
function paintOpenStairs(){
 r(20*T-6,6*T-8,3*T+12,2*T+14,'#263b40');
 r(20*T-2,6*T-3,3*T+4,2*T+5,'#567574');
 r(20*T,6*T-12,3*T,17,'#25463f');r(20*T+3,6*T-10,3*T-6,13,'#8abca4');
 label('樓梯通道',21.5*T,6*T+1,'#192f2c',12);
 for(let col=20;col<=22;col++){
  let x=col*T;r(x+3,7*T+6,T-6,7,'#c4c9b4');r(x+3,7*T+15,T-6,7,'#9daea6');r(x+3,7*T+23,T-6,5,'#667f7a');
  label('↓',x+T/2,8*T+19,'#f4dda3',16);
 }
}
function paintB1Directions(){
 if(mode!=='basement'||S.phase!=='story')return;
 if(!GameSystems.Wayfinding.isExitOpen(S.clock)){
  r(21.2*T,15*T+2,3*T-6,19,'#334847db');label('等待解除警報',22.5*T,15*T+16,'#efe1ba',11);return;
 }
 for(const [x,y,a] of GameSystems.Wayfinding.arrows(S.clock)){
  r(x*T+4,y*T+3,T-8,T-6,'#3d746354');label(a,x*T+T/2,y*T+23,'#255948',19);
 }
 r(21*T,15*T+2,3.5*T,21,'#23584bdc');label('東南集合點',22.75*T,15*T+18,'#f4e6b4',12);
}
function drawBase(){oldDrawBase();if(mode==='hall'){rug(10*T+3,11*T+3,6*T-6,3*T-6,'#9eb0a1');r(0,18*T,W*T,T,'#384b50');label('五 樓 公 共 大 廳',13*T,18*T+21,'#ece3c7',14);for(const x of [5,21]){let a=x*T-28,b=5*T-25;tileRect(a,b,56,73,x===5?'#9da9a6':'#7c9290','#4b595b');if(x===5){r(a+27,b+5,2,62,'#4f6063');r(a+6,b+7,18,58,'#c2ccbe');r(a+31,b+7,18,58,'#bbc4b7');r(a+18,b-11,20,9,'#192b33');label('停用',a+28,b-3,'#f7b679',8)}else{for(let i=0;i<7;i++){r(a+5,b+7+i*8,46,7,'#b0b9aa');r(a+5,b+13+i*8,46,2,'#657a76')}label('↓',a+28,b+42,'#294a45',24)}label(x===5?'電梯':'樓梯',a+28,b+85,'#354e4d',12)}for(let x=10;x<16;x++){r(x*T+2,12*T+2,T-4,T-4,'#a6b1a0');r(x*T+5,12*T+25,T-10,3,'#b8c2b1')}label('5F',13*T,8*T+18,'#455b58',18);paintOpenStairs()}
  if(mode==='stairs')drawStairwell();
 if(mode==='basement'){sceneEntryMark(2,6,'B1');r(4*T,18*T,W*T-8*T,26,'#304649');label('地下等候區 · 營燈照明',13*T,18*T+20,'#dce8cf',13);}
 if(mode==='relief'){sceneEntryMark(3,16,'↑');r(24*T,5*T+2,12,28,'#517d73');r(24*T+2,5*T+5,8,22,'#bed0b0');// gym markings, station signs, boxes and folded blankets
 ctx.save();ctx.strokeStyle='#e9e1c8';ctx.lineWidth=2;ctx.strokeRect(8*T,5.5*T,10*T,9.5*T);ctx.beginPath();ctx.arc(13*T,10*T,2*T,0,Math.PI*2);ctx.stroke();ctx.restore();for(const [x,y,t] of [[5,1,'登記服務'],[21,1,'物資配發'],[21,8,'急救服務'],[4,7,'臨時休息']]){let a=x*T,b=y*T;r(a-48,b+4,96,17,'#395454');r(a-46,b+6,92,13,'#597b73');label(t,a,b+16,'#f5ebce',10)};r(0,18*T,W*T,T,'#536e69');label('國小體育館 · 臨時安置',13*T,18*T+27,'#f3e7c9',12)}
 if(mode==='final'){r(0,0,W*T,H*T,'#798e74');for(let y=0;y<H;y++)for(let x=0;x<W;x++){let q=(x*13+y*17)%5;r(x*T,y*T,T,T,['#8da485','#92a987','#879d80','#8ea583','#95aa89'][q]);if(q===0){r(x*T+5,y*T+13,3,5,'#69896e');r(x*T+20,y*T+21,4,2,'#b5bf87')}}
 // school entrance and facade along upper boundary
 r(0,0,W*T,3*T,'#586e65');r(0,2*T+10,W*T,13,'#3d5955');r(1*T,3,24*T,19,'#aeb8a4');for(let x=2;x<24;x+=4){let a=x*T;r(a,26,3*T,42,'#526d77');r(a+4,30,3*T-8,34,'#a1bcc4');r(a+47,30,4,34,'#526d77');r(a+4,44,3*T-8,3,'#6f8f93')};r(10*T,25,6*T,54,'#435956');r(10*T+5,30,6*T-10,16,'#dacda8');label('臨 時 安 置 · 聯 絡 服 務',13*T,42,'#3e5551',11);r(12*T,49,2*T,29,'#839c98');r(13*T-1,50,2,28,'#405b5a');
 // winding tiled courtyard path, open square and decorative garden edging
 for(let y=3;y<18;y++)for(let x=1;x<25;x++){if((x>=11&&x<=14)||(y>=5&&y<=7)||(y>=10&&y<=12)||(y>=15&&y<=16)){let a=x*T,b=y*T;let z=(x+y)%3;r(a,b,T,T,['#c6bba0','#d1c7aa','#cabfa5'][z]);r(a,b,T,1,'#a49f8b');r(a,b,1,T,'#a49f8b');r(a+4,b+5,8,1,'#e4d8bd')}}
 // flowerbeds, trees and shade in the corners, avoiding traversable NPC targets
  // Tree trunks and canopies are drawn by the depth-sorted scene renderer.

 sceneEntryMark(13,4,'↓');rug(21*T+3,16*T+2,3*T-6,T-4,'#8aa78b');for(const [x,y] of [[2,4],[22,4],[2,16]]){let a=x*T+6,b=y*T+8;for(let i=0;i<3;i++){r(a+i*8,b+4,7,5,'#6d825b');r(a+i*8+2,b,3,6,i%2?'#e1b37f':'#d1c98d')}}r(0,18*T,W*T,T,'#576e62');label('雨 過 之 後 · 仍 然 在 路 上',13*T,18*T+21,'#f5e8c8',13);}
}
