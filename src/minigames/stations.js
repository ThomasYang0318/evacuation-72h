'use strict';
const stationNames={tuningBench:'收音機調頻台',packingBench:'物資裝箱桌',intercom:'內線電話',portionScale:'配餐秤',tapeDesk:'留言播放機',crankLamp:'休息區提燈',rosterLamp:'登記桌提燈',corridorLamp:'連廊提燈'};
const boxPieces=[
  {id:'water',name:'飲水箱',icon:'water',w:2,h:2,shade:'#a9cdd1'},
  {id:'mat',name:'睡墊卷',icon:'blanket',w:3,h:1,shade:'#d5c49d'},
  {id:'aid',name:'急救包',icon:'aid',w:2,h:1,shade:'#e4b4a4'},
  {id:'food',name:'乾糧盒',icon:'food',w:2,h:1,shade:'#c2ce99'},
  {id:'torch',name:'照明燈組',icon:'flash',w:3,h:1,shade:'#e4cc85'}
];
const crateArrangements=[
  {holes:[0,5],aidAt:11},{holes:[0,6],aidAt:13},{holes:[0,9],aidAt:2},
  {holes:[1,5],aidAt:8},{holes:[1,7],aidAt:15},{holes:[0,14],aidAt:8}
];
const stationCalls=['河畔','山線','海灣','松林','溪口'];
let fieldGame=null;

function mountStation(id,x,y){
  objects.push(portal(id,x,y,stationNames[id],'station'));
  furniture.push({x,y,w:1,h:1,t:'table',col:'#9d866b'});
}
function paintSceneFixture(o){
  const x=o.x*T,y=o.y*T;
    if(lanternLit(o.id)){
      const glow=ctx.createRadialGradient(x+16,y+16,3,x+16,y+16,36);
      glow.addColorStop(0,'#ffda8580');glow.addColorStop(1,'#ffda8500');r(x-20,y-20,72,72,glow);
    }
    r(x+12,y+3,9,2,'#a5aba0');r(x+11,y+5,2,4,'#a5aba0');r(x+20,y+5,2,4,'#a5aba0');
    r(x+9,y+8,15,17,'#334642');r(x+11,y+11,11,9,lanternLit(o.id)?'#ffe6a9':'#8c998f');
    r(x+13,y+10,1,11,'#65756c');r(x+19,y+10,1,11,'#65756c');r(x+8,y+23,17,3,'#4c5e53');
}
function closeSceneFixture(){
  closeDialog();renderUI();$('interact').focus({preventScroll:true});
}
const localDevices={
  intercom:{scene:'basement',done:'聽筒裡傳來值班桌的回鈴。',setup:setupIntercom},
  portionScale:{scene:'relief',done:'秤單已夾在配好的那一袋上。',setup:setupPortionScale},
  tapeDesk:{scene:'final',done:'播放機就緒。志工已把留言帶依序放回盒子。',setup:setupTapeDesk}
};
function paintLocalDevice(o){
  const x=o.x*T,y=o.y*T;
  if(o.id==='intercom'){
    r(x+2,y+8,27,17,'#425c58');r(x+5,y+5,21,4,'#dac9ac');r(x+4,y+7,6,7,'#d4be99');r(x+21,y+7,6,7,'#d4be99');
    for(let i=0;i<9;i++)r(x+10+i%3*4,y+14+Math.floor(i/3)*3,3,2,'#acd0bd');
  }else if(o.id==='portionScale'){
    r(x+3,y+10,26,3,'#d0dee0');r(x+5,y+13,22,3,'#829d9e');r(x+9,y+16,14,8,'#637e81');r(x+6,y+22,21,4,'#4e646d');
    r(x+11,y+17,10,4,'#c6d9a3');r(x+8,y+5,9,5,'#d0ac76');r(x+16,y+7,8,3,'#ecd2a8');
  }else{
    r(x+3,y+9,26,16,'#465764');r(x+6,y+12,20,7,'#c5bb9c');r(x+8,y+13,4,4,'#57646a');r(x+20,y+13,4,4,'#57646a');
    r(x+11,y+22,3,2,'#c6918a');r(x+15,y+22,3,2,'#dac48d');r(x+19,y+22,3,2,'#a4bead');
  }
}
function deviceButton(action,text){
  return '<button type="button" data-device-key="'+action+'">'+text+'</button>';
}
function openLocalDevice(id){
  const spec=localDevices[id];
  if(S.phase!=='story'||mode!==spec.scene)return;
  if(S.activityPrizes?.[id]){toast(spec.done);return}
  openDialog('<article class="field-game device-work"><h2 id="dialogTitle">'+stationNames[id]+'</h2><p data-device-task></p>'+
    '<div class="device-screen"><output data-device-read></output><small data-device-slip></small></div>'+
    '<div class="device-controls"></div><p role="status" class="fixture-feedback"></p><div class="fixture-foot"><button type="button" data-device-leave>回到現場</button></div></article>','sceneFixture');
  const panel=$('dialog').querySelector('.device-work'),get=sel=>panel.querySelector(sel);
  const ui={panel,task:get('[data-device-task]'),screen:get('output'),slip:get('[data-device-slip]'),keys:get('.device-controls'),note:get('.fixture-feedback')};
  get('[data-device-leave]').onclick=closeSceneFixture;
  ui.win=()=>{
    if(!panel.isConnected||S.activityPrizes?.[id])return;
    const receipt=awardActivityPrize(id);
    closeSceneFixture();playCue('pickup');toast(spec.done+' '+receipt);
  };
  S.deviceWork??={};
  spec.setup(ui,S.deviceWork[id]??={});
}
function setupIntercom(ui,state){
  if(!state.book){
    const codes=paperShuffle(Array.from({length:8},(_,i)=>'4'+(i+2)+(3+Math.floor(Math.random()*7))+(1+Math.floor(Math.random()*9))));
    state.book=['失物桌','聯絡桌','物資桌'].map((name,i)=>({name,code:codes[i]}));
    state.dest=Math.floor(Math.random()*state.book.length);
  }
  const dest=state.book[state.dest];
  let offHook=false,digits='';
  ui.task.textContent='值班員指著內線電話：「麻煩你幫我接'+dest.name+'。」';
  function draw(){
    ui.screen.textContent=offHook?(digits||'＿ ＿ ＿ ＿'):'備援內線 · 分機表';
    ui.slip.textContent=offHook?'聽筒已拿起':state.book.map(r=>r.name+' '+r.code).join('　');
    ui.keys.classList.toggle('keypad',offHook);
    ui.keys.innerHTML=offHook?['1','2','3','4','5','6','7','8','9','clear','0','hang'].map(k=>deviceButton(k,k==='clear'?'清除':k==='hang'?'掛回':k)).join(''):deviceButton('lift','拿起聽筒');
  }
  ui.keys.onclick=e=>{
    const key=e.target.closest('[data-device-key]')?.dataset.deviceKey;if(!key)return;
    ui.note.textContent='';
    if(key==='lift'||key==='hang'){offHook=key==='lift';digits='';draw();(ui.keys.querySelector(offHook?'[data-device-key="1"]':'button')).focus({preventScroll:true});return}
    if(key==='clear')digits='';
    else if(offHook&&/^\d$/.test(key)){
      digits+=key;playCue('count');
      if(digits.length===4){
        if(digits===dest.code){ui.win();return}
        ui.note.textContent='沒接到'+dest.name+'。再撥一次，或掛回去看分機表。';digits='';
      }
    }
    ui.screen.textContent=digits||'＿ ＿ ＿ ＿';
  };
  draw();
}
function setupPortionScale(ui,state){
  const packets=[{name:'圓餅',g:55},{name:'果乾',g:80},{name:'燕麥',g:105},{name:'米餅',g:130},{name:'豆子',g:160}];
  if(!state.weight)state.weight=paperShuffle(packets.slice()).slice(0,3).reduce((sum,p)=>sum+p.g,0);
  const selected=new Set();
  let zeroed=false;
  ui.task.textContent='秤單上寫著「'+state.weight+' 克」。把空籃去皮，再挑袋裝食物放上去。';
  ui.slip.textContent='每種食物各有一袋。';
  ui.keys.innerHTML=deviceButton('tare','空籃去皮')+packets.map((p,i)=>deviceButton(i,p.name+' '+p.g+' g')).join('')+deviceButton('check','核對秤單');
  function draw(){
    const weight=[...selected].reduce((sum,i)=>sum+packets[i].g,0);
    ui.screen.textContent=(weight+(zeroed?0:115))+' g';
    for(const button of ui.keys.querySelectorAll('button')){
      const key=button.dataset.deviceKey;
      button.disabled=key==='tare'?zeroed:!zeroed;
      if(/^\d$/.test(key))button.setAttribute('aria-pressed',String(selected.has(Number(key))));
    }
    return weight;
  }
  ui.keys.onclick=e=>{
    const button=e.target.closest('button');if(!button||button.disabled)return;
    const key=button.dataset.deviceKey;
    ui.note.textContent='';
    if(key==='tare'){zeroed=true;playCue('step');draw();ui.keys.querySelector('[data-device-key="0"]').focus({preventScroll:true});return}
    if(key==='check'){
      if(draw()===state.weight)ui.win();else ui.note.textContent='秤上的重量和這張單不同。再換一袋試試。';
    }else{
      const i=Number(key);if(selected.has(i))selected.delete(i);else selected.add(i);
      playCue('step');draw();
    }
  };
  draw();
}
function setupTapeDesk(ui,state){
  if(!state.pattern){
    state.pattern=paperShuffle([0,1,2]);state.pattern.push((state.pattern[2]+1+Math.floor(Math.random()*2))%3,Math.floor(Math.random()*3));
  }
  const names=['低音','中音','高音'],sounds=['tapeLow','tapeMid','tapeHigh'];
  const pattern=state.pattern;let head=0,timer,ready=false;
  ui.task.textContent='這是留言帶開頭的試音段。先播放，再按相同的順序試三個音鍵。';
  ui.slip.textContent='每個音也會顯示在小螢幕。';
  ui.keys.innerHTML=deviceButton('play','播放試音')+names.map((n,i)=>deviceButton(i,n)).join('');
  const keys=Array.from(ui.keys.querySelectorAll('button')).slice(1);
  function enable(on){ready=on;keys.forEach(k=>k.disabled=!on)}
  function playback(i){
    if(!ui.panel.isConnected)return;
    keys.forEach(k=>k.removeAttribute('data-lit'));
    if(document.hidden){ui.screen.textContent='已暫停';ui.note.textContent='按播放重新聽一次。';enable(false);return}
    if(i===pattern.length){enable(true);ui.screen.textContent='輪到你了';return}
    const pitch=pattern[i];ui.screen.textContent=(i+1)+'／'+pattern.length+'　'+names[pitch];
    keys[pitch].setAttribute('data-lit','');playCue(sounds[pitch]);timer=setTimeout(()=>playback(i+1),650);
  }
  ui.screen.textContent='試音帶';enable(false);
  ui.keys.onclick=e=>{
    const btn=e.target.closest('button');if(!btn||btn.disabled)return;
    const key=btn.dataset.deviceKey;
    if(key==='play'){clearTimeout(timer);head=0;enable(false);ui.note.textContent='';playback(0);return}
    if(!ready)return;
    const pitch=Number(key);playCue(sounds[pitch]);
    if(pattern[head]!==pitch){head=0;enable(false);ui.note.textContent='這個音不同。再播一次。';ui.screen.textContent='試音帶';return}
    head++;if(head===pattern.length){ui.win();return}
    ui.screen.textContent=head+'／'+pattern.length+'　'+names[pitch];
  };
}

const gymLanterns={
  crankLamp:{label:'休息區',x:5,y:11,hook:36,width:23,period:4300,
    before:'伯伯把拖鞋排到床腳。只靠走廊那點光，他半夜起來還是摸不到。',after:'伯伯把水杯放回床腳。這次，伸手就找得到。'},
  rosterLamp:{label:'登記桌',x:7,y:5,hook:58,width:21,period:4000,
    before:'桌上登記簿翻到第二頁。志工把本子斜著拿，才看得清鉛筆寫的小字。',after:'鉛筆字清楚了。志工把折角的那一頁攤平，接著核對名字。'},
  corridorLamp:{label:'東側連廊',x:21,y:7,hook:72,width:19,period:3700,
    before:'連廊正對穿堂風。從門口看進來，地上的方向箭頭沉在暗處。',after:'地上的箭頭亮起來。晚到的居民沿著箭頭找到登記桌。'}
};

function lanternLit(id){
  return Boolean(S.gymLights?.[id] || (id==='crankLamp' && S.flags.gymLampLit));
}
function lanternCount(){
  return Object.keys(gymLanterns).filter(lanternLit).length;
}
function paintHangingLamp(canvas,location,position,lit){
  const g=canvas.getContext('2d'),hue='#aaad96',post='#617573',ink='#26383b';
  const rect=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h)};
  rect(0,0,208,65,'#2d4247');
  rect(0,17,208,2,'#455c5e');rect(0,49,208,1,'#60706a');rect(0,50,208,15,'#384c4b');
  for(const x of [8,98,185]){rect(x,0,3,49,'#3b5153');}
  if(location===gymLanterns.rosterLamp){
    rect(13,39,53,5,'#a58a6a');rect(17,44,4,13,ink);rect(58,44,4,13,ink);
    rect(22,35,24,4,'#d0c9ae');rect(33,35,1,3,'#968e79');rect(47,37,9,1,'#515454');
  }else if(location===gymLanterns.corridorLamp){
    rect(155,15,26,35,ink);rect(158,18,20,31,'#687e79');rect(168,18,1,31,'#435556');
    rect(22,36,19,3,hue);rect(36,32,3,10,hue);rect(39,34,3,6,hue);
  }else{
    for(const x of [9,162]){rect(x,42,35,5,'#afb8a4');rect(x,45,36,4,'#879c94');rect(x+2,49,3,8,ink);rect(x+31,49,3,8,ink);rect(x+2,39,10,3,'#c5c3ac');}
  }
  const toX=v=>Math.round(19+1.7*v),hook=toX(location.hook),lamp=lit?hook:toX(position);
  rect(hook-17,3,27,4,post);rect(hook+7,6,3,8,post);rect(hook,13,10,3,'#e0bd77');rect(hook,11,3,4,'#e0bd77');
  const top=lit?16:22,bottom=top+22;
  if(lit){
    const light=g.createRadialGradient(lamp,top+18,3,lamp,top+18,39);
    light.addColorStop(0,'#ffe1a197');light.addColorStop(1,'#ffe1a100');rect(lamp-39,top-21,78,78,light);
  }
  rect(lamp-3,top,7,2,'#d4d3b8');rect(lamp-5,top+2,2,7,hue);rect(lamp+4,top+2,2,7,hue);
  rect(lamp-8,top+8,17,3,ink);rect(lamp-7,top+11,15,13,'#8c9d91');
  rect(lamp-5,top+12,11,9,lit?'#ffe5a5':'#86918b');rect(lamp-2,top+12,1,10,post);
  rect(lamp-8,bottom+1,17,4,ink);
}
function openGymLantern(id){
  if(!lanternLit(id)&&!physicalWorkReady())return;
  const spec=gymLanterns[id],liveLabel=()=>'電池提燈 · '+lanternCount()+'／3 盞已亮';
  openDialog('<article class="field-game lamp-shift"><header><small data-lamp-count></small><h2 id="dialogTitle">'+spec.label+'的提燈</h2></header>'+
    '<p data-lamp-story></p><canvas width="208" height="65" aria-hidden="true"></canvas>'+
    '<div data-lamp-work><p class="lamp-help" id="lampTimingHelp"></p>'+
    '<div class="lamp-meter" aria-hidden="true"><span data-lamp-target></span><i data-lamp-marker></i></div>'+
    '<p class="lamp-position" data-lamp-position></p>'+
    '<div class="lamp-buttons"><button type="button" class="primary" data-lamp-tap aria-describedby="lampTimingHelp">掛上提燈</button></div></div>'+
    '<p class="fixture-feedback" role="status" data-lamp-status></p><div class="fixture-foot"><button type="button" data-fixture-leave>回到體育館</button></div></article>','sceneFixture');
  const panel=$('dialog').querySelector('.lamp-shift');
  const el=s=>panel.querySelector(s),canvas=el('canvas'),marker=el('[data-lamp-marker]'),zone=el('[data-lamp-target]');
  const feedback=el('[data-lamp-status]'),align=el('[data-lamp-tap]'),hint=el('[data-lamp-position]');
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  let stage=0,frameId=0,started=0,lastAttempt=-1,lastCue=-1;
  function beatAt(now){
    const elapsed=Math.max(0,now-started)/(spec.period*(stage ? .30 : 1/3));
    const number=Math.floor(elapsed),phase=elapsed-number;
    const center=stage?100-spec.hook:spec.hook, width=stage?spec.width-5:spec.width;
    const reverse=number%2===1;
    const progress=reverse?1-phase:phase;
    // Both swing directions cross the hook halfway through their beat.
    const lead=.5-width/200,end=1-lead,low=center-width/2,high=center+width/2;
    let position;
    if(progress<lead)position=low*progress/lead;
    else if(progress>end)position=high+(100-high)*(progress-end)/lead;
    else position=low+width*(progress-lead)/(end-lead);
    return {number,position,aligned:progress>=lead&&progress<=end};
  }
  function tick(now){
    if(!panel.isConnected||lanternLit(id))return;
    const beat=beatAt(now),ready=beat.aligned&&lastAttempt!==beat.number;
    panel.dataset.aligned=ready?'yes':'no';
    const words=ready?'現在！':lastAttempt===beat.number?'錯過了，等下一拍。':'等下一拍……';
    if(hint.textContent!==words)hint.textContent=words;
    if(ready&&lastCue!==beat.number){
      lastCue=beat.number;
      if(!document.hidden)playCue('count');
    }
    if(!motion.matches){
      marker.style.left=beat.position+'%';
      paintHangingLamp(canvas,spec,stage?spec.hook:beat.position,false);
      if(stage){
        const g=canvas.getContext('2d'),x=Math.round(19+1.7*spec.hook);
        g.fillStyle='#ebce88';g.fillRect(x-4,15,4,3);g.fillStyle='#c9d9cb';g.fillRect(x-10+Math.round(beat.position/12),18,9,2);
      }
    }
    frameId=requestAnimationFrame(tick);
  }
  function startBeat(){
    cancelAnimationFrame(frameId);
    const center=stage?100-spec.hook:spec.hook,width=stage?spec.width-5:spec.width;
    zone.style.left=(center-width/2)+'%';zone.style.width=width+'%';
    panel.dataset.lampStage=String(stage+1);align.textContent=stage?'扣緊燈扣':'掛上提燈';
    el('.lamp-help').textContent=(stage?'2／2　扣緊燈扣。':'1／2　掛上提燈。')+'看到「現在！」或聽到節拍聲時按一下。';
    paintHangingLamp(canvas,spec,stage?spec.hook:0,false);
    lastAttempt=-1;lastCue=-1;started=performance.now();tick(started);
  }
  function litView(receipt=''){
    cancelAnimationFrame(frameId);el('[data-lamp-work]').hidden=true;
    el('[data-lamp-story]').textContent=spec.after;
    el('[data-lamp-count]').textContent=liveLabel();panel.dataset.lampComplete='';
    feedback.textContent=[lanternCount()===3?'三盞燈都亮了。入口到登記桌，一路都看得見。':'',receipt].filter(Boolean).join(' ');
    paintHangingLamp(canvas,spec,spec.hook,true);
  }
  function hang(beat){
    if(lanternLit(id)||!panel.isConnected||beat.number===lastAttempt)return;
    lastAttempt=beat.number;
    if(!beat.aligned){
      if(stage&&!S.lampSlips?.[id]){
        (S.lampSlips??={})[id]=true;
        const damage=Math.min(S.stats.health,has('shoes')?1:3);
        changeStats({health:-damage});
        const words='扣環滑了，燈底撞到腳背。健康 −'+damage+'。';
        feedback.textContent=words;
        log(spec.label+'｜'+words);
        if(S.stats.health<=0){S.flags.deathCause='先前的傷勢與提燈碰撞累積，身體已經撐不住。';end(true);return}
      }else feedback.textContent=stage?'扣環滑開了。燈還掛著，再試一次。':'燈耳錯開了。等它再擺回來。';
      return;
    }
    if(!stage){stage=1;playCue('step');feedback.textContent='燈掛住了。';startBeat();return;}
    if(!physicalWorkReady())return;
    const effort=spendPhysicalEffort(8);
    const result=effort.injury?'舉到最後一刻，你的手臂拉傷了。志工接手扣好提燈。':spec.label+'的提燈亮了。';
    log('安置站照明｜'+result+' '+effort.detail);
    if(S.stats.health<=0){end(true);return;}
    (S.gymLights??={})[id]=true;
    if(id==='crankLamp')S.flags.gymLampLit=true;
    changeStats({trust:2});
    let receipt=(effort.injury?result+' ':'')+effort.detail;
    if(lanternCount()===3){
      S.flags.lightKeeper=true;
      receipt+=' '+awardActivityPrize('allLamps');
      checkMilestones();
    }
    playCue('pickup');litView(receipt);queueConversationReceipt(spec.label+'提燈',result,effort.detail);
    renderUI();el('[data-fixture-leave]').focus({preventScroll:true});
  }
  el('[data-lamp-count]').textContent=liveLabel();el('[data-lamp-story]').textContent=spec.before;
  // A tap is aimed on contact. Commit only after an uncancelled click.
  let press=null;
  align.onpointerdown=e=>{
    if(e.isPrimary&&e.button===0)press={id:e.pointerId,stage,beat:beatAt(performance.now())};
  };
  align.onpointercancel=e=>{if(press?.id===e.pointerId)press=null;};
  align.onpointerup=e=>{
    if(press?.id!==e.pointerId)return;
    const r=align.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)press=null;
  };
  align.onclick=e=>{
    const sample=press;press=null;
    if(e.detail===0)hang(beatAt(performance.now())); // Assistive activation.
    else if(sample&&sample.stage===stage)hang(sample.beat);
  };
  align.onkeydown=e=>{
    if(e.key!=='Enter'&&e.key!==' ')return;
    e.preventDefault();
    if(!e.repeat)hang(beatAt(performance.now()));
  };
  el('[data-fixture-leave]').onclick=closeSceneFixture;
  if(lanternLit(id))litView();
  else {startBeat();align.focus({preventScroll:true});}
}
window.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&modalType==='sceneFixture'){e.preventDefault();closeSceneFixture();}
});

function paintStation(o){
  if(Object.hasOwn(localDevices,o.id)){paintLocalDevice(o);return}
  if(Object.hasOwn(gymLanterns,o.id)){paintSceneFixture(o);return}
  const x=o.x*T,y=o.y*T;
  if(o.id==='tuningBench'){
    r(x+17,y+3,2,10,'#d4dec8');r(x+19,y+2,5,2,'#d4dec8');
    r(x+5,y+12,22,13,'#273e42');r(x+8,y+14,15,4,'#c5d9ac');
    r(x+18,y+14,2,4,'#ce8c50');r(x+8,y+20,8,2,'#8da09a');r(x+20,y+19,3,3,'#e0c68c');
  }else{
    r(x+5,y+10,23,15,'#684e3a');r(x+7,y+11,19,11,'#dbc397');
    r(x+9,y+12,6,7,'#90baba');r(x+16,y+12,8,3,'#bd9a62');r(x+17,y+17,6,3,'#8e9f75');
    r(x+4,y+22,25,3,'#c69c68');
  }
}
function openFieldGame(id){
  if(S.phase!=='story'||!stationNames[id])return;
  if(id==='packingBench'&&!S.flags.stationPack&&!physicalWorkReady())return;
  const tuning=id==='tuningBench';
  if(tuning){
    const low=2+Math.floor(Math.random()*6),high=13+Math.floor(Math.random()*6);
    const calls=paperShuffle(stationCalls.slice()),lowFirst=Math.random()<.5;
    fieldGame={id,target:lowFirst?low:high,other:lowFirst?high:low,calls,dial:Math.random()<.5?0:20,won:false};
  }else{
    const arrangement=crateArrangements[Math.floor(Math.random()*crateArrangements.length)];
    const mirror=Math.random()<.5,flip=Math.random()<.5;
    const transformCell=i=>4*(flip?3-Math.floor(i/4):Math.floor(i/4))+(mirror?3-i%4:i%4);
    fieldGame={id,holes:arrangement.holes.map(transformCell),aidAt:transformCell(arrangement.aidAt),placed:[],piece:0,turned:false,won:false};
  }
  openDialog('<article class="field-game"><h2 id="dialogTitle">'+stationNames[id]+'</h2>'+
    '<p class="field-instruction">'+(tuning?'兩台都在試播。對照桌上的值勤卡，調到正確台呼再鎖定。':'點物資，再點格子放下它的左上角。避開兩個固定扣，讓急救包蓋住「＋」。')+'</p>'+
    '<div class="field-work"></div><p class="field-feedback" role="status"></p><div class="field-actions"></div></article>','fieldGame');
  $('dialog').scrollTop=0;
  if(tuning)renderDial();else renderCrate();
}
function fieldButton(action,text,primary=false){
  return '<button type="button"'+(primary?' class="primary"':'')+' data-station-action="'+action+'">'+text+'</button>';
}
function giveStationBadge(){
  const game=fieldGame;
  const flag=game.id==='tuningBench'?'stationTune':'stationPack';
  let packingFeedback='';
  if(!S.flags[flag]){
    if(flag==='stationPack'){
      if(!physicalWorkReady())return;
      const effort=spendPhysicalEffort(12);
      const result=effort.injury?'移動裝好的物資箱時，你拉傷了手臂。搭班的志工接手把箱子送進庫位。':'你和志工把裝好的物資箱送進庫位。';
      packingFeedback=result+' '+effort.detail;
      log('物資裝箱桌｜'+packingFeedback);
      if(S.stats.health<=0){end(true);return;}
      queueConversationReceipt('物資裝箱桌',result,effort.detail);
      renderUI();
    }else{
      log('調頻台｜在雜訊中鎖定試播頻道。');
    }
    S.flags[flag]=true;
    checkMilestones();
  }
  game.won=true;
  playCue('pickup');
  const feedback=$('dialog').querySelector('.field-feedback');
  feedback.dataset.stationWon='';
  feedback.textContent=(game.id==='tuningBench'?'訊號穩定，調頻完成。':packingFeedback||'五件物資裝齊了。急救包就在箱緣。')+' '+awardActivityPrize(game.id);
  $('dialog').querySelector('.field-actions').innerHTML=fieldButton('again','再玩一次')+fieldButton('leave','回到地圖',true);
  feedback.scrollIntoView({block:'nearest'});
  $('dialog').querySelector('[data-station-action="leave"]').focus({preventScroll:true});
}
function renderDial(){
  const panel=$('dialog').querySelector('.field-work');
  panel.innerHTML='<p class="station-slip">值勤卡 · 請接收「<strong data-station-code>'+fieldGame.calls[0]+'</strong>」</p><div class="field-radio"><div class="field-radio-head"><span>FM</span><output data-station-freq></output></div>'+
    '<div class="field-signal" data-station-strength role="meter" aria-label="試播訊號強度" aria-valuemin="0" aria-valuemax="100">'+
    Array.from({length:10},(_,i)=>'<i style="height:'+(6+i*3)+'px"></i>').join('')+'</div>'+
    '<label class="field-range"><span>調頻旋鈕</span><input type="range" min="0" max="20" step="1" data-station-dial aria-label="調整試播頻率"></label>'+
    '<div class="field-tune-buttons">'+fieldButton('minus','− 0.1')+fieldButton('plus','＋ 0.1')+'</div></div>';
  $('dialog').querySelector('.field-actions').innerHTML=fieldButton('leave','先離開')+fieldButton('lock','鎖定頻道',true);
  setStationDial(fieldGame.dial);
}
function setStationDial(value){
  const game=fieldGame,previous=game.dial;
  game.dial=Math.max(0,Math.min(20,value));
  const distance=Math.min(Math.abs(game.target-game.dial),Math.abs(game.other-game.dial));
  const strength=Math.max(0,100-20*distance);
  gameAudio.tuneReceiver(distance);
  if(previous!==game.dial && distance===0)playCue('stationSignal');
  const freq=(94+game.dial/10).toFixed(1)+' MHz';
  const slider=$('dialog').querySelector('[data-station-dial]');
  slider.value=game.dial;slider.setAttribute('aria-valuetext',freq+'，訊號 '+strength+'%');
  $('dialog').querySelector('[data-station-freq]').textContent=freq;
  const meter=$('dialog').querySelector('[data-station-strength]');
  meter.setAttribute('aria-valuenow',strength);
  [...meter.children].forEach((bar,i)=>bar.classList.toggle('lit',i<strength/10));
  const heard=distance===0?game.calls[game.dial===game.target?0:1]:'';
  const feedback=$('dialog').querySelector('.field-feedback');
  feedback.dataset.stationListen=heard;
  feedback.textContent=heard?'接收台呼「'+heard+'」 · 訊號穩定':'沙沙……訊號 '+strength+'%';
  $('dialog').querySelector('[data-station-action="minus"]').disabled=game.dial===0;
  $('dialog').querySelector('[data-station-action="plus"]').disabled=game.dial===20;
}
function boxCells(index,cell,turned){
  const piece=boxPieces[index],w=turned?piece.h:piece.w,h=turned?piece.w:piece.h;
  if(cell%4+w>4||Math.floor(cell/4)+h>4)return [];
  return Array.from({length:w*h},(_,i)=>cell+i%w+Math.floor(i/w)*4);
}
function renderCrate(focus=''){
  const g=fieldGame,piece=boxPieces[g.piece];
  const pieceButtons=boxPieces.map((p,i)=>{
    const done=g.placed.some(item=>item.piece===i);
    return '<button type="button" data-station-piece="'+p.id+'" aria-pressed="'+(!done&&i===g.piece)+'"'+(done?' disabled':'')+'>'+
      '<img alt="" src="'+ICONS[p.icon]+'"><span>'+p.name+'<small>'+(done?'已裝箱':p.w+' × '+p.h)+'</small></span></button>';
  }).join('');
  const cells=Array.from({length:16},(_,i)=>{
    const here=g.placed.find(item=>item.cells.includes(i)), p=here&&boxPieces[here.piece], blocked=g.holes.includes(i),reserved=i===g.aidAt;
    return '<button type="button" data-station-cell="'+i+'" aria-label="第'+(1+Math.floor(i/4))+'排第'+(i%4+1)+'格，'+(blocked?'固定扣':p?p.name:reserved?'急救包指定格':'空格')+'"'+
      (reserved?' data-station-anchor':'')+(blocked?' data-station-blocked disabled':p?' disabled style="background:'+p.shade+'"':'')+'>'+
      (blocked?'扣':p?(i===here.cells[0]?'<img alt="" src="'+ICONS[p.icon]+'">':'·'):reserved?'＋':'')+'</button>';
  }).join('');
  $('dialog').querySelector('.field-work').innerHTML='<div class="field-pieces" role="group" aria-label="待裝物資">'+pieceButtons+
    '</div><div class="field-crate" role="group" aria-label="物資箱，四欄四排">'+cells+'</div><div class="field-tools">'+
    '<button type="button" data-station-action="rotate"'+(g.won||piece.w===piece.h?' disabled':'')+'>轉向 ↻</button>'+
    '<button type="button" data-station-action="undo"'+(g.won||!g.placed.length?' disabled':'')+'>收回上件</button></div>';
  if(!g.won){
    $('dialog').querySelector('.field-feedback').textContent=piece.name+'　'+(g.turned?piece.h:piece.w)+' × '+(g.turned?piece.w:piece.h)+' 格';
    $('dialog').querySelector('.field-actions').innerHTML=fieldButton('leave','先離開');
    if(focus)$('dialog').querySelector(focus)?.focus({preventScroll:true});
  }
}
function placeBox(cell){
  const g=fieldGame, cells=boxCells(g.piece,cell,g.turned);
  if(cells.length&&((boxPieces[g.piece].id==='aid')!==cells.includes(g.aidAt))){
    $('dialog').querySelector('.field-feedback').textContent='「＋」留給急救包，它必須蓋住這一格。';return;
  }
  if(!cells.length||g.holes.some(c=>cells.includes(c))||g.placed.some(item=>item.cells.some(c=>cells.includes(c)))){
    $('dialog').querySelector('.field-feedback').textContent='這裡放不下。換個空格，或轉個方向。';return;
  }
  g.placed.push({piece:g.piece,cells,turned:g.turned});
  const next=boxPieces.findIndex((_,i)=>!g.placed.some(item=>item.piece===i));
  if(next===-1){g.won=true;renderCrate();giveStationBadge();return}
  playCue('step');g.piece=next;g.turned=false;
  renderCrate('[data-station-piece="'+boxPieces[next].id+'"]');
}
function leaveFieldGame(){
  fieldGame=null;closeDialog();renderUI();$('interact').focus({preventScroll:true});
}
$('dialog').addEventListener('input',e=>{
  if(modalType==='fieldGame'&&fieldGame?.id==='tuningBench'&&!fieldGame.won&&e.target.matches('[data-station-dial]'))setStationDial(Number(e.target.value));
});
$('dialog').addEventListener('click',e=>{
  const b=e.target.closest('button'),g=fieldGame;
  if(modalType!=='fieldGame'||!b||b.disabled||!g)return;
  const a=b.dataset.stationAction;
  if(a==='leave'){leaveFieldGame();return}
  if(a==='again'){openFieldGame(g.id);return}
  if(g.won)return;
  if(g.id==='tuningBench'){
    if(a==='minus'||a==='plus')setStationDial(g.dial+(a==='plus'?1:-1));
    if(a==='lock'){
      if(g.target===g.dial){
        $('dialog').querySelectorAll('.field-work input,.field-work button').forEach(el=>el.disabled=true);
        giveStationBadge();
      }else $('dialog').querySelector('.field-feedback').textContent='還有雜訊。再慢慢調整頻率。';
      if(g.dial===g.other)$('dialog').querySelector('.field-feedback').textContent='這是「'+g.calls[1]+'」。值勤卡上寫的是「'+g.calls[0]+'」。';
    }
  }else if(b.hasAttribute('data-station-piece')){
    g.piece=boxPieces.findIndex(p=>p.id===b.dataset.stationPiece);g.turned=false;renderCrate('[data-station-piece="'+b.dataset.stationPiece+'"]');
  }else if(b.hasAttribute('data-station-cell'))placeBox(Number(b.dataset.stationCell));
  else if(a==='rotate'){g.turned=!g.turned;renderCrate('[data-station-action="rotate"]')}
  else if(a==='undo'){
    const last=g.placed.pop();g.piece=last.piece;g.turned=last.turned;renderCrate('[data-station-piece="'+boxPieces[g.piece].id+'"]');
  }
});
window.addEventListener('keydown',event=>{
  if(modalType==='fieldGame'&&event.key==='Escape'){event.preventDefault();leaveFieldGame()}
});

