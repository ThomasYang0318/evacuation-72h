'use strict';
// The paper games pause the world in the ordinary dialogue overlay.
const paperLayouts = [
  {rows:['S..#K', '.#...', 'T..#.', '.#...', '..#.G'], steps:12},
  {rows:['S#..T', '...#.', '.#...', '..#K.', 'G....'], steps:14},
  {rows:['..#.G', '#...#', 'T.#..', '..#K.', 'S....'], steps:12}
];
const paperSymbols = [
  {id:'flash', name:'手電筒', use:'照亮腳下'}, {id:'water', name:'水瓶', use:'裝飲用水'},
  {id:'plush', name:'小熊', use:'抱著安心'}, {id:'radio', name:'收音機', use:'收聽廣播'},
  {id:'shoes', name:'鞋子', use:'護住腳底'}, {id:'whistle', name:'哨子', use:'吹出訊號'},
  {id:'aid', name:'急救包', use:'取用紗布'}, {id:'battery', name:'乾電池', use:'裝入電池槽'},
  {id:'blanket', name:'保暖毯', use:'披在肩上'}, {id:'power', name:'行動電源', use:'替手機充電'}
];
const paperChallenges={
  regular:{pairs:8,turns:15,prize:'snack',gift:'小晴遞來一包點心，包裝上畫著一顆星星。'},
  expert:{pairs:10,turns:18,prize:'food',gift:'小晴從桌下拿出一包乾糧：「這包給你，我在角落畫了星星。」'}
};
const activityPrizes={
  intercom:{item:'contact',source:'地下室內線電話'},
  portionScale:{item:'food',source:'體育館配餐秤'},
  tapeDesk:{item:'snack',source:'中庭留言播放機'},
  tuningBench:{item:'battery',source:'收音機調頻台'},
  packingBench:{item:'water',source:'物資裝箱桌'},
  paperRoute:{item:'snack',source:'阿哲的紙上集合點'},
  regular:{item:paperChallenges.regular.prize,source:'小晴的八對卡'},
  expert:{item:paperChallenges.expert.prize,source:'小晴的十對卡'},
  allLamps:{item:'blanket',source:'體育館三盞提燈'}
};
function claimActivityPrize(id){
  if(S.phase!=='story'||S.activityPrizes?.[id]!=='pending')return '';
  const {item,source}=activityPrizes[id],name=ITEMS[item].n;
  if(capacity()+ITEMS[item].w>CAP)return name+'已保留，騰出空間後可到背包領取。';
  S.activityPrizes[id]='claimed';
  S.bag.push(item);
  const receipt=name+'已放入背包。';
  S.decisions.push({title:source,choice:'領取'+name,result:receipt,items:[item]});
  log(source+'｜'+receipt);
  return receipt;
}
function awardActivityPrize(id){
  const ledger=S.activityPrizes??={};
  const {item,source}=activityPrizes[id];
  if(ledger[id]==='claimed')return '本局已領過'+ITEMS[item].n+'。';
  if(ledger[id]==='pending')return ITEMS[item].n+'仍可到背包領取。';
  ledger[id]='pending';
  const receipt=claimActivityPrize(id);
  if(ledger[id]==='pending')log(source+'｜'+receipt);
  return receipt;
}
function needsPrizeRoom(){
  if(S.phase!=='story')return false;
  const space=CAP-capacity();
  return Object.entries(S.activityPrizes||{}).some(([id,state])=>state==='pending'&&ITEMS[activityPrizes[id].item].w>space);
}
function renderActivityPrizes(){
  const shelf=$('activityPrizeShelf');
  const pending=Object.entries(S.activityPrizes||{}).filter(([,state])=>state==='pending');
  shelf.hidden=S.phase!=='story'||!pending.length;
  if(shelf.hidden)return;
  const room=CAP-capacity();
  $('activityRoomHint').hidden=!needsPrizeRoom();
  const buttons=pending.map(([id])=>{
    const item=ITEMS[activityPrizes[id].item],missing=item.w-room;
    return '<button type="button" data-claim-activity="'+id+'"'+(missing>0?' disabled':'')+'>'+
      (missing>0?item.n+'（需空出 '+missing+' 格）':'領取'+item.n)+'</button>';
  }).join('');
  const row=shelf.lastElementChild;
  if(row.dataset.buttons!==buttons){row.innerHTML=buttons;row.dataset.buttons=buttons;}
}
$('dialog').addEventListener('click',event=>{
  const button=event.target.closest('[data-prize-set-aside]');
  if(!button||modalType!=='bag'||!needsPrizeRoom())return;
  const index=Number(button.dataset.prizeSetAside),key=S.bag[index];
  if(!key||key!==button.dataset.item)return;
  // Keep a copy packed at home when an identical, later pickup is also available.
  if(S.bag.filter(k=>k===key).length<=remainingHomeCopies(key)){
    const left=S.setAsideHome??={};
    left[key]=(left[key]||0)+1;
  }
  S.bag.splice(index,1);
  closeDialog();
  playCue('drop');
  log('騰出背包空間｜'+ITEMS[key].n+'留在現場。');
  if(phoneLayout.matches)$('touchBag').click();
  const next=$('activityPrizeShelf').querySelector('button:not(:disabled)')||$('inventory').querySelector('[data-bag]');
  next?.focus();
});
$('activityPrizeShelf').addEventListener('click',event=>{
  const button=event.target.closest('[data-claim-activity]');
  if(!button||button.disabled)return;
  const receipt=claimActivityPrize(button.dataset.claimActivity);
  if(receipt)toast(receipt);
});
function applyActivityEffects(effects,relations={}){
  const before={...S.stats},bonds={...S.relations};
  changeStats(effects);changeRel(relations);
  const gains=[];
  const add=(label,delta)=>gains.push(label+(delta>0?' +'+delta:'已滿'));
  for(const {k,n} of visibleStats){
    if(Object.hasOwn(effects,k))add(n,S.stats[k]-before[k]);
  }
  for(const key of Object.keys(relations))add(talkName(key)+'關係',S.relations[key]-(bonds[key]||0));
  return gains.join(' · ');
}
function paperPrizeButtons(){
  return Object.keys(paperChallenges).filter(level=>S.activityPrizes?.[level]==='pending').map(level=>
    '<button type="button" class="talk-question" data-paper-prize="'+level+'">領取'+ITEMS[paperChallenges[level].prize].n+'</button>').join('');
}
function refreshPaperPrizes(){
  const slot=$('dialog').querySelector('.paper-prizes');
  if(slot)slot.innerHTML=paperPrizeButtons();
}
let paperGame=null;
function paperHost(id){return S.phase==='story' && mode==='relief' && (id==='gamer'||id==='kid')}
function nextPaperChallenge(kind){
  const tried=S.paperAttempts||{};
  if(kind==='route')return tried.route?null:'route';
  if(!tried.regular)return 'regular';
  return S.flags.paperPairsWin&&!tried.expert?'expert':null;
}
function notePaperAttempt(){
  const key=paperGame.kind==='route'?'route':paperGame.round.level;
  (S.paperAttempts??={})[key]=true;
}
function paperInvite(id){
  if(!paperHost(id))return '';
  const kind=id==='gamer'?'route':'pairs';
  const level=nextPaperChallenge(kind);
  const words=level==='route'?'阿哲，我想走走你畫的集合點。':level==='expert'?'小晴，我想試試那組十對的圖卡。':'小晴，我想玩妳的八對圖卡。';
  const button=level?'<button type="button" class="talk-question" data-paper-invite="'+kind+'">'+words+'</button>':'';
  return '<span data-paper-host="'+id+'">'+button+(id==='kid'?'<span class="paper-prizes">'+paperPrizeButtons()+'</span>':'')+'</span>';
}
function paperShuffle(list){
  for(let i=list.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [list[i],list[j]]=[list[j],list[i]];
  }
  return list;
}
function newPaperRound(kind,level=S.flags.paperPairsWin?'expert':'regular'){
  if(kind==='route'){
    const layout=paperLayouts[Math.floor(Math.random()*paperLayouts.length)];
    const rows=Math.random()<.5?layout.rows.slice().reverse():layout.rows;
    const mirror=Math.random()<.5;
    const board=rows.map(row=>mirror?Array.from(row).reverse().join(''):row).join('');
    return {board,pos:board.indexOf('S'),stage:0,steps:layout.steps,status:'playing',message:'先去①拿桌號，再到②接隊友。'};
  }
  const {pairs,turns}=paperChallenges[level];
  const images=paperShuffle(paperSymbols.slice()).slice(0,pairs);
  return {level,cards:paperShuffle([...images,...images.map(card=>({id:card.id,name:card.use,clue:true}))]),matched:new Set(),shown:[],turns,status:'playing',message:'選一張牌翻開。'};
}
function startPaperGame(kind,quest=null,choice=null){
  if(S.phase!=='story'||mode!=='relief'||!['route','pairs'].includes(kind))return;
  if(!quest && modalType!=='npc')return;
  const level=nextPaperChallenge(kind);
  if(!level)return;
  const sheet=$('dialog').querySelector('.talk-sheet-body');
  paperGame={kind,quest,choice,exchange:quest?ongoingTalk.choices.get(choice):null,round:newPaperRound(kind,level),
    previous:quest?null:{html:$('dialog').innerHTML,type:modalType,scroll:sheet?.scrollTop||0,incoming:sheet?.querySelector('[data-incoming-resident]')?.dataset.incomingResident}};
  openPaperTable();
}
function openPaperTable(){
  const route=paperGame.kind==='route';
  const host=route?'gamer':'kid';
  const {level}=paperGame.round;
  const challenge=paperChallenges[level];
  const intro=route?'我只有這麼多筆畫。先拿桌號①，再接隊友②，一起去星星報到！':(level==='expert'?'這次有十件東西。你還記得它們各自派什麼用場嗎？':(lanternLit('crankLamp')?'這盞燈下看得清楚了。我想教剛來的小朋友玩，你先跟我試一下？':'等消息的時候最怕一直看門口。我把背包裡的東西和用途畫成八對卡。一起玩？'));
  const hint=route?'點相鄰格移動。斜紋不能走，每格一筆，筆數剛好到終點。':'每回合翻兩張。把道具圖配上它的用途，例如水瓶配「裝飲用水」。';
  openDialog('<article class="paper-table"><header class="paper-head"><img src="'+galleryPortrait(host,false)+'" alt=""><div><small>'+talkName(host)+'的紙上遊戲</small><h2 id="dialogTitle">'+(route?'紙上集合點':'小晴的配對卡')+'</h2></div></header>'+
    '<div class="paper-body"><p class="paper-intro">'+intro+'</p><p class="paper-hint">'+hint+'</p><div class="paper-score"></div><div class="paper-board" role="group" aria-label="'+(route?'集合點方格紙':(challenge.pairs*2)+' 張圖卡')+'"></div><p class="paper-status" role="status" aria-live="polite" aria-atomic="true"></p></div><footer class="paper-foot"></footer></article>','paperGame');
  displayPaperRound();
  speakTurn(talkLine(host,intro));
}
function paperButton(label,action,primary=false){
  return '<button type="button"'+(primary?' class="primary"':'')+' data-paper-action="'+action+'">'+label+'</button>';
}
function paperMapTiles(r){
  return Array.from(r.board,(tile,i)=>{
    const current=i===r.pos,wall=tile==='#';
    let symbol='',name='空格';
    if(wall)name='塗掉的格子';
    if(tile==='S'){symbol='起';name='起點'}
    if(tile==='T'&&r.stage===0){symbol='①';name='第一站，拿桌號'}
    if(tile==='K'&&r.stage<2){symbol='②';name='第二站，接隊友'}
    if(tile==='G'){symbol='★';name='集合點'}
    if(current){symbol='你';name='你的位置'}
    const label='第 '+(Math.floor(i/5)+1)+' 排第 '+(i%5+1)+' 格，'+name;
    return '<button type="button" class="paper-tile'+(wall?' wall':'')+(current?' pawn':'')+(tile==='G'?' star':'')+'" data-paper-tile="'+i+'" aria-label="'+label+'"'+(wall||r.status!=='playing'?' disabled':'')+'>'+symbol+'</button>';
  }).join('');
}
function paperCards(r){
  return r.cards.map((card,i)=>{
    const matched=r.matched.has(i),revealed=matched||r.shown.includes(i);
    const label='第 '+(i+1)+' 張，'+(revealed?card.name+(matched?'，已配對':''):'牌背');
    return '<button type="button" class="paper-card'+(revealed?' face':'')+(matched?' matched':'')+'" data-paper-card="'+i+'" aria-label="'+label+'"'+(revealed||r.status!=='playing'||r.shown.length===2?' disabled':'')+'>'+
      (revealed?(card.clue?'':'<img src="'+ICONS[card.id]+'" alt="">')+'<span>'+card.name+'</span>':'<b>'+(i+1)+'</b>')+'</button>';
  }).join('');
}
function displayPaperRound(){
  const table=$('dialog').querySelector('.paper-table');
  if(!table||!paperGame)return;
  const r=paperGame.round,route=paperGame.kind==='route',playing=r.status==='playing';
  const active=document.activeElement;
  const board=table.querySelector('.paper-board'),footer=table.querySelector('.paper-foot');
  const hadFocus=table.contains(active);
  let focusSelector='';
  if(active?.dataset.paperTile!==undefined)focusSelector='[data-paper-tile="'+active.dataset.paperTile+'"]';
  if(active?.dataset.paperCard!==undefined)focusSelector='[data-paper-card="'+active.dataset.paperCard+'"]';
  table.querySelector('.paper-score').textContent=route?'剩 '+r.steps+' 筆　·　'+['先去①拿桌號','到②接隊友','前往★報到'][r.stage]:'剩 '+r.turns+' 回合　·　已配對 '+r.matched.size/2+'／'+r.cards.length/2;
  board.className='paper-board '+(route?'paper-map':'paper-deck');
  board.innerHTML=route?paperMapTiles(r):paperCards(r);
  table.querySelector('.paper-status').textContent=r.message;
  const finish=paperGame.quest?'收好遊戲，繼續對話':'回到對話';
  footer.innerHTML=playing?
    (route||r.shown.length!==2?'':paperButton('蓋回這兩張','hide',true))+paperButton('先收起來','cancel'):
    (r.status==='lost'?paperButton('再試一次','retry'):'')+(!paperGame.quest&&!route&&r.level==='regular'&&nextPaperChallenge('pairs')==='expert'?paperButton('挑戰 10 對','switch'):'')+paperButton(finish,'finish',true);
  if(!route)footer.insertAdjacentHTML('beforeend','<span class="paper-prizes">'+paperPrizeButtons()+'</span>');
  if(r.status==='won')table.querySelector('.paper-status').scrollIntoView({block:'nearest'});
  if(hadFocus){
    const next=(!playing?footer.querySelector('[data-paper-action="finish"]'):null)||
      footer.querySelector('[data-paper-action="hide"]')||
      (focusSelector?board.querySelector(focusSelector+':not(:disabled)'):null)||board.querySelector('button:not(:disabled)');
    next?.focus({preventScroll:true});
  }
}
function finishPaperRound(won,message){
  const g=paperGame;
  S.flags.playedWithNeighbor=true;
  g.round.status=won?'won':'lost';
  g.round.message=message;
  if(won){
    S.flags[g.kind==='route'?'paperRouteWin':'paperPairsWin']=true;
    const id=g.kind==='route'?'paperRoute':g.round.level;
    if(!S.activityPrizes?.[id]&&g.kind==='pairs')g.round.message+=' '+paperChallenges[id].gift;
    g.round.message+=' '+awardActivityPrize(id);
    checkMilestones();
    playCue('pickup');
  }
}
function movePaperToken(index){
  const r=paperGame.round;
  if(r.status!=='playing'||index<0||index>=25)return;
  const distance=Math.abs((index%5)-(r.pos%5))+Math.abs(Math.floor(index/5)-Math.floor(r.pos/5));
  if(distance!==1||r.board[index]==='#'){
    r.message=distance!==1?'要移動到上下左右相鄰的一格。':'這格被塗掉了。換一格走。';
  }else{
    notePaperAttempt();r.pos=index;r.steps--;
    const tile=r.board[index];
    if(tile==='T'&&r.stage===0){r.stage=1;r.message='拿到桌號了，去②接隊友。';playCue('pickup')}
    else if(tile==='K'&&r.stage===1){r.stage=2;r.message='隊友跟上了，帶他到★報到。';playCue('pickup')}
    else if(tile==='G'&&r.stage===2)finishPaperRound(true,'你把桌號交給阿哲。兩個人都到齊了。');
    else if(tile==='K'&&r.stage===0)r.message='隊友問：「桌號呢？」先到①拿桌號。';
    else r.message='你用了一筆。';
    if(!r.steps&&r.status==='playing')finishPaperRound(false,'筆畫用完了。再看看①到②之間哪條路最短。');
  }
  displayPaperRound();
}
function flipPaperCard(i){
  const r=paperGame.round;
  if(r.status!=='playing'||!r.cards[i]||r.matched.has(i)||r.shown.includes(i)||r.shown.length>=2)return;
  notePaperAttempt();r.shown.push(i);
  if(r.shown.length===1)r.message='第 '+(i+1)+' 張是'+r.cards[i].name+'，再翻一張。';
  else{
    const [first,second]=r.shown;
    r.turns--;
    if(r.cards[first].id===r.cards[second].id){
      r.matched.add(first);r.matched.add(second);r.shown=[];
      r.message=r.cards[first].name+'配對成功！';
      if(r.matched.size<r.cards.length)playCue('pickup');
    }else r.message=r.cards[first].name+'和'+r.cards[second].name+'。記住位置，再蓋回去。';
    if(r.matched.size===r.cards.length)finishPaperRound(true,'找到全部 '+r.cards.length/2+' 對了！');
    else if(!r.turns)finishPaperRound(false,'回合用完了，還差 '+(r.cards.length-r.matched.size)/2+' 對。');
  }
  displayPaperRound();
}
function leavePaperTable(commit){
  const g=paperGame;
  if(!g||modalType!=='paperGame')return;
  paperGame=null;
  if(g.quest && activeQuest===g.quest && questAvailable(g.quest)){
    presentQuest(g.quest,null);
    if(commit&&g.round.status!=='playing'){ongoingTalk.choices.set(g.choice,g.exchange);choose(g.choice,true)}
    else $('dialog').querySelector('[data-choice="'+g.choice+'"]')?.focus({preventScroll:true});
  }else if(g.previous){
    if(g.previous.incoming==='gamer'&&!nextPaperChallenge('route')){
      showIncomingTalk(worldActor('gamer'),{line:RESIDENT_VISITS.relief.line()},questsFor('gamer').length);
      return;
    }
    openDialog(g.previous.html,g.previous.type);
    for(const holder of $('dialog').querySelectorAll('[data-paper-host]')){
      holder.outerHTML=paperInvite(holder.dataset.paperHost);
    }
    const sheet=$('dialog').querySelector('.talk-sheet-body');
    if(sheet)sheet.scrollTop=g.previous.scroll;
    $('dialog').querySelector('[data-paper-invite]')?.focus({preventScroll:true});
  }else closeDialog();
}
$('dialog').addEventListener('click',event=>{
  const button=event.target.closest('button');
  if(!button||button.disabled)return;
  const {paperInvite:invite,paperTile:tile,paperCard:card,paperAction:action}=button.dataset;
  const prize=button.dataset.paperPrize;
  if(prize&&S.phase==='story'&&mode==='relief'&&S.activityPrizes?.[prize]==='pending'){
    const note=claimActivityPrize(prize);
    if(modalType==='paperGame'){
      paperGame.round.message=note;
      displayPaperRound();
    }else{refreshPaperPrizes();toast(note)}
    return;
  }
  if(invite){startPaperGame(invite);return}
  if(!paperGame||modalType!=='paperGame')return;
  if(tile!==undefined&&paperGame.kind==='route'){movePaperToken(Number(tile));return}
  if(card!==undefined&&paperGame.kind==='pairs'){flipPaperCard(Number(card));return}
  if(action==='retry'&&paperGame.round.status==='lost'){
    paperGame.round=newPaperRound(paperGame.kind,paperGame.round.level);openPaperTable();
  }else if(action==='switch'&&!paperGame.quest&&paperGame.kind==='pairs'&&paperGame.round.level==='regular'&&nextPaperChallenge('pairs')==='expert'&&paperGame.round.status==='won'){
    paperGame.round=newPaperRound('pairs','expert');openPaperTable();
  }else if(action==='cancel'||action==='finish')leavePaperTable(action==='finish');
  else if(action==='hide'&&paperGame.kind==='pairs'&&paperGame.round.status==='playing'&&paperGame.round.shown.length===2){
    paperGame.round.shown=[];paperGame.round.message='換下一回合。';displayPaperRound();
  }
});
window.addEventListener('keydown',event=>{
  if(modalType!=='paperGame'||!paperGame||event.defaultPrevented||event.altKey||event.ctrlKey||event.metaKey)return;
  const key=event.key.toLowerCase();
  if(key==='escape'){
    event.preventDefault();event.stopImmediatePropagation();
    // Closing during play returns the player to the uncommitted dialogue option.
    leavePaperTable(paperGame.round.status!=='playing');return;
  }
  if(paperGame.round.status!=='playing'||event.repeat)return;
  if(paperGame.kind==='pairs' && /^[1-9]$/.test(key)){event.preventDefault();flipPaperCard(Number(key)-1);return}
  const deltas={arrowleft:-1,a:-1,arrowright:1,d:1,arrowup:-5,w:-5,arrowdown:5,s:5};
  if(paperGame.kind==='route'&&Object.hasOwn(deltas,key)){
    event.preventDefault();movePaperToken(paperGame.round.pos+deltas[key]);
  }
},true);

