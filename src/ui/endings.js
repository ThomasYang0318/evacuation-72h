'use strict';
const profileStyles=[
  {id:'supplies',axis:'物資運用',name:'物資調度員',icon:'food',copy:'你會先看手上有什麼，再決定下一步。'},
  {id:'people',axis:'街坊互助',name:'街坊連結者',icon:'plush',copy:'你願意停下腳步，聽聽身邊的人需要什麼。'},
  {id:'signal',axis:'資訊聯絡',name:'訊息聯絡員',icon:'radio',copy:'你花時間把消息弄清楚，也替聯絡留一條路。'},
  {id:'route',axis:'安置行動',name:'穩步行動派',icon:'shoes',copy:'遇到看不清的路，你會留意時機和現場指引。'},
  {id:'adapt',axis:'臨場應變',name:'臨場應變者',icon:'flash',copy:'燈暗了、原本的安排變了，你能就地找到下一步。'}
];
function analyzeRun(){
  const hasPacked=k=>S.packed.includes(k);
  const used=Object.keys(S.used),d=S.decisions;
  const count=signals=>signals.filter(Boolean).length;
  const scores=[
    count([hasPacked('water')&&(hasPacked('food')||hasPacked('snack')),
      groups.filter(g=>g.slice(1).some(hasPacked)).length>=3,used.length>=1,used.length>=2 || S.flags.stationPack]),
    count([(S.metResidents||[]).length>=2,S.flags.playedWithNeighbor || Object.values(S.invitations||{}).includes('accepted'),
      d.some(v=>v.effects?.trust>0&&Object.values(v.rel||{}).some(n=>n>0)),d.some(v=>v.id?.startsWith('incident_'))]),
    count([S.flags.truth,S.flags.family,S.flags.contactPlan,used.includes('radio')||used.includes('contact')||S.flags.stationTune]),
    count([S.route.includes('住宅')&&!S.late,d.some(v=>v.title==='樓梯斷電'&&['等待協助','手電筒照明'].includes(v.choice)),
      d.some(v=>v.title==='等候通知'&&v.choice==='接受現場安排'),S.flags.registered]),
    count([d.some(v=>v.id==='gym_quake'),
      d.some(v=>v.id==='blackout'||v.id==='incident_blackout'),
      d.some(v=>['gym_delivery','gym_signal','rain'].includes(v.id)),
      d.some(v=>['shoe','medical','incident_wet','incident_unwell'].includes(v.id))])
  ];
  return profileFromScores(scores);
}

function profileFromScores(scores){
  const highest=Math.max(...scores), leaders=profileStyles.filter((_,i)=>scores[i]===highest);
  if(highest<2)return {type:'路線初探者',icon:'contact',copy:'陌生的地方，你喜歡先走一段，認認路。',scores};
  if(leaders.length>1)return {type:'彈性應變型',icon:'whistle',copy:'你願意換個做法，照顧眼前最需要的事。',scores};
  const style=leaders[0];
  return {type:style.name,icon:style.icon,copy:style.copy,scores};
}

function radarGeometry(scores){
  const center={x:132,y:94},radius=61;
  function point(axis,score){
    const angle=2*Math.PI*axis/5-Math.PI/2, distance=radius*score/4;
    return {x:(center.x+distance*Math.cos(angle)).toFixed(2),y:(center.y+distance*Math.sin(angle)).toFixed(2)};
  }
  const vertices=scores.map((value,i)=>point(i,value));
  const rings=[4,3,2,1].map(level=>profileStyles.map((_,i)=>point(i,level)));
  const labels=[[132,12],[229,66],[188,160],[76,160],[35,66]];
  return {center,vertices,rings,labels};
}
function profileRadar(scores){
  const {center,vertices,rings:levels,labels:positions}=radarGeometry(scores);
  const coords=points=>points.map(p=>p.x+','+p.y).join(' ');
  const rings=levels.map((points,i)=>{
    const level=4-i;
    return '<polygon points="'+coords(points)+'" fill="'+(level===4?'#d8dfc9':'none')+'" stroke="'+(level===4?'#879b83':'#a8b79f')+'" stroke-width=".85"/>';
  }).join('');
  const spokes=levels[0].map(p=>{
    return '<line x1="'+center.x+'" y1="'+center.y+'" x2="'+p.x+'" y2="'+p.y+'" stroke="#9eae98" stroke-width=".8"/>';
  }).join('');
  const markers=vertices.map(p=>'<circle cx="'+p.x+'" cy="'+p.y+'" r="2.7" fill="#fbefd3" stroke="#365d4b" stroke-width="1.4"/>').join('');
  const labels=profileStyles.map((style,i)=>{
    const [x,y]=positions[i];
    return '<g text-anchor="middle"><text class="radar-label" x="'+x+'" y="'+y+'" font-size="14.5" font-weight="650" fill="#283d32">'+style.axis+'</text>'+
      '<text x="'+x+'" y="'+(y+14)+'" fill="#344f40" font-size="12.5" font-weight="650">'+scores[i]+' / 4</text></g>';
  }).join('');
  const description=profileStyles.map((style,i)=>style.axis+' '+scores[i]+'／4').join('，');
  return '<figure class="run-radar"><figcaption>能力分布</figcaption>'+
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -4 264 186" role="img" aria-label="'+description+'" font-family="system-ui, sans-serif">'+
    rings+spokes+'<polygon class="radar-value" points="'+coords(vertices)+'" fill="#408165" fill-opacity=".54" stroke="#335d49" stroke-width="2.4" stroke-linejoin="round"/>'+
    markers+labels+'</svg></figure>';
}

function runProfileCard(profile,shared=false){
  return `<section class="run-profile" aria-labelledby="profileName"><div class="profile-head"><img src="${ICONS[profile.icon]}" alt=""><div><small>${shared?'好友的行動側寫':'本局行動側寫'}</small><h2 id="profileName">${profile.type}</h2></div></div>
    <p>${profile.copy}</p>${profileRadar(profile.scores)}${resultShareActions(shared)}</section>`;
}

function knowledgeForRun(){
  const picked=[],topics=new Set();
  for(const note of recentNotes()){
    if(topics.has(note.topic))continue;
    picked.push(note);topics.add(note.topic);
    if(picked.length===2)break;
  }
  return picked;
}
const closingScenes={"未能抵達明天": "時鐘停了。窗外，城市的聲音還在繼續。", "下一站：醫療照護": "護理師把椅子拉近，陪你等候下一站的照護。", "熊熊的任務完成了": "小晴把熊的手舉高，替牠向你揮了揮。", "守護家園": "換班前，許志工在住戶名冊的空白處替你留了一句謝謝。", "最昂貴的磚頭": "阿哲看了一眼那台主機。你們對到眼，又一起笑了出來。", "晚了幾秒": "門外的人替你留了位置。這一次，大家一起等到下一站。", "陌生人的善意": "有人替你挪出一張椅子，輕聲問：「要不要一起坐？」", "真相守門人": "公告欄換上了新的一頁。這一次，大家圍過來讀完了它。", "我回來了": "那頭終於傳來熟悉的聲音：「我知道了。你平安就好。」", "泡麵富翁": "熱水終於來了。有人探頭問：「你那包是什麼口味？」", "永遠的離線": "螢幕暗著，你把工作人員剛說的集合時間寫在紙上。", "極簡生存者": "你把背包往肩上一勾，跟上往下一站的人群。", "平安度過": "第七十二小時，點名桌前的人一個接一個應了聲「在」。"};
// Export the screen chart at full image resolution without loading an SVG image.
function paintResultRadar(g, scores, left, top, width){
  const {rings,vertices,labels,center}=radarGeometry(scores);
  g.save();
  g.translate(left,top);
  const scale=width/264;
  g.scale(scale,scale);
  g.translate(0,4); // The screen chart's viewBox starts at y = -4.
  function polygon(points, fill, stroke, lineWidth){
    g.beginPath();
    points.forEach((p,i)=>i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y));
    g.closePath();
    if(fill){g.fillStyle=fill;g.fill();}
    g.strokeStyle=stroke;g.lineWidth=lineWidth;g.stroke();
  }
  rings.forEach((points,i)=>polygon(points,i===0?'#d8dfc9':null,i===0?'#879b83':'#a8b79f',.85));
  g.beginPath();
  rings[0].forEach(p=>{g.moveTo(center.x,center.y);g.lineTo(p.x,p.y);});
  g.strokeStyle='#9eae98';g.lineWidth=.8;g.stroke();
  g.lineJoin='round';
  polygon(vertices,'rgba(64,129,101,.54)','#335d49',2.4);
  vertices.forEach(p=>{
    g.beginPath();g.arc(p.x,p.y,2.7,0,Math.PI*2);
    g.fillStyle='#fbefd3';g.fill();g.strokeStyle='#365d4b';g.lineWidth=1.4;g.stroke();
  });
  g.textAlign='center';
  labels.forEach(([x,y],i)=>{
    g.fillStyle='#283d32';g.font='650 14.5px system-ui, sans-serif';
    g.fillText(profileStyles[i].axis,x,y);
    g.fillStyle='#344f40';g.font='650 12.5px system-ui, sans-serif';
    g.fillText(scores[i]+' / 4',x,y+14);
  });
  g.restore();
}

async function renderResultCard(name, profile, hour, art) {
  const graphWidth=664, graphHeight=Math.round(graphWidth*186/264);
  function loadImage(src) {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = reject;
      image.src = src;
    });
  }
  const [scene,icon]=await Promise.all([loadImage(art),loadImage(ICONS[profile.icon])]);
  const canvas = document.createElement('canvas');
  canvas.width = 840;
  canvas.height = 584 + graphHeight;
  const g = canvas.getContext('2d');
  function box(x, y, w, h, color) {
    g.fillStyle = color;
    g.fillRect(x,y,w,h);
  }
  function write(value,x,y,size,weight,color,align='left') {
    g.fillStyle = color;
    g.textAlign = align;
    g.font = weight + ' ' + size + 'px system-ui, "PingFang TC", "Noto Sans CJK TC", sans-serif';
    g.fillText(value,x,y);
  }
  box(0,0,canvas.width,canvas.height,'#26373b');
  write('撤離倒數：72 小時',40,57,29,700,'#f1e4bd');
  write('H + ' + hour,800,56,27,650,'#f1e4bd','right');
  g.imageSmoothingEnabled = false;
  const stripHeight = 138;
  const cropHeight = stripHeight * scene.width / 760;
  g.drawImage(scene,0,(scene.height-cropHeight)/2,scene.width,cropHeight,40,84,760,stripHeight);
  write('結局',40,296,24,650,'#e8c580');
  write(name,112,302,48,750,'#fff2db');
  box(40,339,760,canvas.height-374,'#e6e4cb');
  box(40,339,7,canvas.height-374,'#c09a58');
  box(70,370,82,82,'#cbd2b8');
  g.drawImage(icon,79,379,64,64);
  write('本局行動側寫',174,390,22,650,'#516354');
  write(profile.type,172,445,49,750,'#233731');
  write(profile.copy,72,501,25,550,'#304039');
  box(72,530,696,2,'#b8c0a7');
  g.imageSmoothingEnabled = true;
  g.imageSmoothingQuality = 'high';
  paintResultRadar(g,profile.scores,(canvas.width-graphWidth)/2,548,graphWidth);
  return canvas;
}
let releaseResultCardUrl=null;
function clearResultCardUrl(){
  if(releaseResultCardUrl){URL.revokeObjectURL(releaseResultCardUrl);releaseResultCardUrl=null;}
}
function attachResultCard(name,profile,hour,art){
  const opener=$('dialog').querySelector('[data-card-open]');
  const panel=$('dialog').querySelector('[data-card-preview]');
  const image=panel.querySelector('[data-card-image]');
  const fileLink=panel.querySelector('[data-card-file]');
  const share=panel.querySelector('[data-card-share-file]');
  const status=panel.querySelector('[data-card-status]');
  const retry=panel.querySelector('[data-card-retry]');
  const hint=panel.querySelector('[data-card-hint]');
  const heading=panel.querySelector('h3');
  const filename='撤離倒數72小時－'+name+'－'+profile.type+'.png';
  let preparing=false;
  let file;
  function collapse(){
    panel.hidden=true;
    opener.setAttribute('aria-expanded','false');
    opener.focus();
  }
  async function build(){
    if(preparing || image.hasAttribute('src'))return;
    preparing=true;
    retry.hidden=true;
    status.textContent='正在製作圖卡…';
    try{
      const canvas=await renderResultCard(name,profile,hour,art);
      if(!panel.isConnected)return;
      const data=canvas.toDataURL('image/png');
      if(!data.startsWith('data:image/png;base64,'))throw new Error('PNG unavailable');
      image.alt=name+'・'+profile.type+'，第 '+hour+' 小時。'+profileStyles.map((s,i)=>s.axis+' '+profile.scores[i]+'／4').join('，');
      image.src=data;image.hidden=false;hint.hidden=false;
      status.textContent='';
      // Some embedded browsers have no usable download manager but still support
      // the image's native long-press menu. Keep this PNG in the document.
      fileLink.download=filename;
      fileLink.href=data;
      fileLink.hidden=false;
      const bytes=Uint8Array.from(atob(data.substring(data.indexOf(',')+1)),c=>c.charCodeAt(0));
      const blob=new Blob([bytes],{type:'image/png'});
      if(typeof URL.createObjectURL==='function'){
        releaseResultCardUrl=URL.createObjectURL(blob);
        fileLink.href=releaseResultCardUrl;
      }
      if(typeof File==='function' && typeof navigator.share==='function' && typeof navigator.canShare==='function'){
        file=new File([blob],filename,{type:'image/png'});
        share.hidden=!navigator.canShare({files:[file]});
      }
    }catch{
      if(!image.hasAttribute('src')){
        status.textContent='圖卡產生失敗，請再試一次。';
        retry.hidden=false;
      }
    }finally{preparing=false;}
  }
  opener.onclick=()=>{
    if(!panel.hidden){collapse();return;}
    panel.hidden=false;
    opener.setAttribute('aria-expanded','true');
    heading.focus({preventScroll:true});
    panel.scrollIntoView({block:'start'});
    build();
  };
  panel.querySelector('[data-card-close]').onclick=collapse;
  retry.onclick=build;
  share.onclick=async()=>{
    if(!file||share.disabled)return;
    share.disabled=true;
    status.textContent='';
    try{
      // This fresh tap supplies user activation, including in mobile Safari.
      await navigator.share({files:[file]});
    }catch(error){
      if(error?.name!=='AbortError')status.textContent='可改用「下載 PNG」，或長按圖卡儲存。';
    }finally{share.disabled=false;}
  };
}

function courtyardCoda(name){
  if(mode!=='final'||name==='未能抵達明天'||name==='下一站：醫療照護')return '';
  if(S.flags.managerHandoff && S.flags.uncleRadioReply)return ' 接班的人用短鉛筆寫下最後一筆。老周空著兩隻手，終於能自己端一杯水。陳伯把旁邊的椅子拉給他。';
  if(S.flags.uncleRadioReply)return ' 陳伯經過你身邊，指了指自己的耳朵：「四號，收到。」這次換你答他。';
  if(S.flags.managerHandoff)return ' 你認出新值班員手上那枝短鉛筆。換下來的老周在聯絡桌前坐下，這次要找的是他自己的女兒。';
  return ' 簽完到，那枝短鉛筆又回到你手上。原本答應明天帶給老周的新鉛筆，你到現在還記得。';
}
function showEndReport(name,unlocked){
  const profile=analyzeRun(),dead=name==='未能抵達明天',ledger=Object.entries(S.used);
  const names=ids=>ids.map(k=>ITEMS[k]?.n).filter(Boolean).join('、')||'無';
  const art=dead?deathArt():eventArt({loc:'relief'},11);
  const tipCards=knowledgeForRun().map(n=>'<li>'+noteDisclosure(n,n.title)+'</li>').join('');
  const timeline=S.decisions.map(d=>'<div><b>'+d.title+'</b><small>'+d.choice+' · '+d.result+'</small></div>').join('');
  const inRun=S.newBadges||[];
  openDialog(`<div class="eyebrow">終章 · H + ${S.clock} · 已收集結局 ${unlocked.length}/13</div>
    <img class="event-art" src="${art}" alt=""><h1 id="dialogTitle">${name}</h1><p>${closingScenes[name]}${courtyardCoda(name)}</p>
    ${runProfileCard(profile)}
    ${tipCards?'<h2 class="endHeading">這一局的防災筆記</h2><ul class="run-tips">'+tipCards+'</ul>':''}
    <div class="foot"><button class="primary" data-action="restart">換個住家，再玩一次</button></div>
    <details class="review"><summary>沿途的人與選擇</summary><div class="timeline">${timeline||'<p>這一局沒有留下選擇紀錄。</p>'}</div>${characterEndingCards()}${worldHistory()}${incidentHistory()}</details>
    <details class="review"><summary>物資與狀態</summary><p>出門帶走　${names(S.packed)}<br>目前剩餘　${names(S.bag)}</p>${ledger.map(([k,events])=>'<p><b>'+ITEMS[k].n+'</b>　'+events.join('、')+(S.spent[k]?'（用掉 '+S.spent[k]+' 件）':'')+'</p>').join('')}<div class="effect">${visibleStats.map(s=>'<span class="chip">'+s.n+' '+S.stats[s.k]+'</span>').join('')}</div><div class="result-grid">${groups.map(g=>{const ok=g.slice(1).some(k=>S.packed.includes(k));return '<div class="check '+(ok?'good':'miss')+'">'+(ok?'✓ ':'○ ')+g[0]+'</div>'}).join('')}</div></details>
    <details class="review"><summary>防災知識圖鑑 · ${collectedTopics().size}／${Object.keys(notebookNames).length}</summary>${notebookGrid('notes')}</details>
    <details class="review"><summary>成就與結局收藏</summary><p>已解鎖成就　${earnedBadges.size}／${BADGES.length}</p>${earnedMerits(inRun)}<p>已收集的結局　${unlocked.map(escapeReportText).join('、')}</p></details>`,'end');
  $('dialog').classList.toggle('death',dead);
  attachResultCard(name,profile,S.clock,art);
}
function escapeReportText(value){
  return String(value).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
}

function end(failed){S.phase='end';let name;let rel=S.relations, flags=S.flags;if(S.stats.health<=0||S.flags.deathCause){name='未能抵達明天'}else if(failed){name='下一站：醫療照護'}else if(S.stats.health<30){name='下一站：醫療照護'}else if(flags.bear&&flags.kidReunion){name='熊熊的任務完成了'}else if(flags.helper&&S.stats.trust>=48&&S.stats.health>=55){name='守護家園'}else if(flags.consoleAward&&(rel.gamer||0)>=3){name='最昂貴的磚頭'}else if(flags.late){name='晚了幾秒'}else if(S.stats.health<50||S.stats.energy<28){name='陌生人的善意'}else if(flags.truth&&S.stats.trust>=32){name='真相守門人'}else if(flags.family){name='我回來了'}else if(flags.noodles){name='泡麵富翁'}else if(S.stats.comm<15){name='永遠的離線'}else if(S.packed.length<=3&&!S.late){name='極簡生存者'}else{name='平安度過'}S.outcome=name;siteAnalytics.track('game_complete',{ending:name,completed:!(failed||S.stats.health<=0||S.flags.deathCause)});playCue(failed||S.stats.health<30?'loss':'ending');let unlocked=[];try{const saved=JSON.parse(localStorage.getItem('evac72-v5-endings')||'[]');unlocked=Array.isArray(saved)?saved.filter(n=>typeof n==='string'):[];if(!unlocked.includes(name))unlocked.push(name);localStorage.setItem('evac72-v5-endings',JSON.stringify(unlocked))}catch{unlocked=[name]};renderUI();showEndReport(name,unlocked)}
function intro() {
  const controls = GameSystems.ControlScheme.intro(phoneLayout.matches);
  openDialog(`<time class="eyebrow" datetime="21:21">21:21</time>
    <h1 id="dialogTitle">撤離倒數：72小時</h1>
    <p><strong>行動</strong>　${controls}</p>
    <div class="mission"><strong>目標</strong>　60 秒內裝好背包，到大門撤離。</div>
    <div class="foot"><button class="ghost" data-action="skipTutorial">跳過教學</button><button class="primary" data-action="tutorial">開始教學</button></div>`, 'intro');
}
function help(){
 const phone=phoneLayout.matches;
 const controls=phone?
  '<li>手機：點地板移動、點物品拾取；地圖可以拖曳與縮放視野。</li><li>點右下小地圖查看全圖，背包／人物手帳從手機選單開啟。</li>':
  '<li>電腦：WASD／方向鍵移動，E 拾取／交談；滑鼠也可點地板與物品。</li><li>對話使用 Tab／Shift+Tab 切換、Enter 確認，Esc 返回可關閉的選單。</li>';
 const privacy=siteAnalytics.getPreferenceLabel();
 const toggle=siteAnalytics.hasConfig()&&siteAnalytics.isGameOrigin()&&!siteAnalytics.privacyBlocked()?
  '<button type="button" data-action="toggleAnalytics">'+(siteAnalytics.isOptedOut()?'重新允許匿名統計':'停止匿名統計')+'</button>':'';
 openDialog(`<h2 id="dialogTitle">操作說明</h2>
  <ul class="help-points">${controls}
  <li>走進住宅大門即自動撤離；五樓開放式樓梯口可直接走入。</li>
  <li>60 秒整備期間開啟背包、選單或說明仍持續倒數；倒數結束請立即撤離。</li>
  <li>背包越重移動越慢、每秒耗力越多；停下約一秒體力會恢復，即使歸零仍能慢走。</li>
  <li>到 B1 後遵循現場正式通知，解除警報前不要擅自離開；人物支線可自由選擇，不會強迫交談。</li>
  <li>知識卡可查看避難原則與資料出處；現實發生警報時請立即依官方指示就近避難。</li></ul>
  <details class="analytics-privacy"><summary>隱私與遊玩統計</summary>
   <p>網站作者可能統計匿名網頁造訪、開始遊戲、抵達章節與結局等彙總數據，用來改善遊戲；不公開人數、不傳送姓名或對話、也不建立玩家帳號。</p>
   <p>統計服務使用 Umami，未啟用時不會傳送任何統計資料。啟用後 Umami 會處理裝置與網路技術資訊以估算訪客和場次；不使用本站設定的追蹤 Cookie。你可以在此停用統計，也可在瀏覽器設定「Do Not Track」。</p>
   <p><strong>${privacy}</strong></p>${toggle}
  </details>
  <div class="foot"><button class="primary" data-action="close">返回遊戲</button></div>`,'help');
}


