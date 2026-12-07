'use strict';
const BADGES = [
  {id:'lightKeeper',name:'留一盞燈',icon:'flash',task:'在體育館把三盞電池提燈掛好。',when:()=>S.flags.lightKeeper},
  {id:'stationTune',name:'雜訊裡的頻道',icon:'radio',task:'在地下室鎖定調頻台的試播訊號。',when:()=>S.flags.stationTune},
  {id:'stationPack',name:'一箱剛剛好',icon:'aid',task:'在中庭裝好五件物資，並將急救包放在指定處。',when:()=>S.flags.stationPack},
  {id:'paperRoute', name:'隊友到齊！', icon:'contact', task:'在紙上領桌號、接隊友，一起到星星報到。', when:()=>S.flags.paperRouteWin},
  {id:'paperPairs', name:'小晴的好記性搭檔', icon:'plush', task:'把小晴畫的八件物資配上各自的用途。', when:()=>S.flags.paperPairsWin},
  {id:'packed', name:'門邊的第一件', icon:'power', task:'整備時收進第一件物資。', when:()=>S.phase==='prep' && S.bag.length>0},
  {id:'pantry', name:'路上的一餐', icon:'food', task:'帶著水和即食食物離開住宅。', when:()=>S.packed.includes('water') && S.packed.some(k=>['food','snack'].includes(k))},
  {id:'early', name:'留一步給自己', icon:'shoes', task:'在整備時間內抵達大門並撤離。', when:()=>S.route.includes('住宅') && !S.late},
  {id:'neighbor', name:'原來你也住這裡', icon:'contact', task:'和第一位居民交談。', when:()=>S.metResidents?.length>0},
  {id:'visitor', name:'有人在叫你', icon:'whistle', task:'回應一位主動來找你的居民。', when:()=>Object.values(S.invitations||{}).includes('accepted')},
  {id:'tool', name:'剛好用得上', icon:'flash', task:'讓背包裡的物資在途中派上用場。', when:()=>Object.keys(S.used).length>0},
  {id:'incident', name:'現場搭把手', icon:'aid', task:'完成一件地圖上的突發事件。', when:()=>S.decisions.some(d=>d.id?.startsWith('incident_'))},
  {id:'faces', name:'九張熟面孔', icon:'plush', task:'在人物圖鑑裡認識九位居民，可跨局累積。', when:()=>typeof galleryDiscoveredCount==='function' && galleryDiscoveredCount()===9},
  {id:'homeward', name:'七十二小時以後', icon:'radio', task:'抵達中庭並完成最終安置。', when:()=>mode==='final' && S.clock>=72 && S.outcome && S.stats.health>0}
];
const badgeKey='evac72-achievements-v1';
function storedBadges(){
  try{
    const ids=JSON.parse(localStorage.getItem(badgeKey)||'[]');
    return Array.isArray(ids)?ids.filter(id=>BADGES.some(b=>b.id===id)):[];
  }catch{return []}
}
const earnedBadges=new Set(storedBadges());
const badgeQueue=[];
let badgeTimer;
window.addEventListener('storage',e=>{if(e.key===badgeKey)for(const id of storedBadges())earnedBadges.add(id)});
function attachBadgeToast(){
  const box=$('badgeToast');
  const shell=$('touchDrawer').open ? $('touchDrawer')
    : ($('overlay').hidden ? mapViewport : document.body);
  if(box.parentNode!==shell)shell.append(box);
}
function placeBadgeToast(){
  const box=$('badgeToast');
  if(box.hidden)return;
  attachBadgeToast();
  if(box.parentNode===$('touchDrawer')){
    const head=$('touchDrawer').querySelector('.drawer-head');
    box.style.position='absolute';
    box.style.left='10px';
    box.style.top=((head?.getBoundingClientRect().height||56)+9)+'px';
    box.style.right='auto';
    return;
  }
  if(box.parentNode===document.body){
    const vv=window.visualViewport;
    box.style.position='fixed';
    box.style.left=((vv?.offsetLeft||0)+12)+'px';
    box.style.top=((vv?.offsetTop||0)+12)+'px';
    box.style.right='auto';
    return;
  }
  const scene=mapViewport.getBoundingClientRect();
  let top=11;
  // Any visible top banner or conversation receipt is allowed to grow and wrap.
  // Place the badge below the banner's actual bottom edge, not at a fixed line.
  for(const el of [$('toast'),$('conversationReceipt')]){
    if(!el || (el.id==='toast'?!el.classList.contains('visible'):el.hidden))continue;
    const rect=el.getBoundingClientRect();
    if(rect.height>0 && rect.bottom>scene.top && rect.top<scene.bottom)
      top=Math.max(top,rect.bottom-scene.top+8);
  }
  // Keep the notification inside the visible scene even on short landscape phones.
  const limit=Math.max(8,mapViewport.clientHeight-box.offsetHeight-9);
  box.style.position='absolute';
  box.style.left='11px';
  box.style.right='auto';
  box.style.top=Math.min(top,limit)+'px';
}
new MutationObserver(()=>{if(!$('badgeToast').hidden)placeBadgeToast()})
  .observe($('touchDrawer'),{attributes:true,attributeFilter:['open']});
new MutationObserver(()=>{if(!$('badgeToast').hidden)placeBadgeToast()})
  .observe($('overlay'),{attributes:true,attributeFilter:['hidden']});
new MutationObserver(()=>{if(!$('badgeToast').hidden)placeBadgeToast()})
  .observe($('toast'),{attributes:true,attributeFilter:['class']});
new MutationObserver(()=>{if(!$('badgeToast').hidden)placeBadgeToast()})
  .observe($('conversationReceipt'),{attributes:true,attributeFilter:['hidden'],childList:true,subtree:true});
window.addEventListener('resize',placeBadgeToast);
window.visualViewport?.addEventListener('resize',placeBadgeToast);
function displayBadge(){
  const box=$('badgeToast'),badge=badgeQueue.shift();
  if(!badge){box.hidden=true;badgeTimer=0;return}
  attachBadgeToast();
  box.hidden=false;
  box.innerHTML=meritMark(badge)+'<div class="badge-copy"><small>成就解鎖</small><strong>'+escapeReportText(badge.name)+'</strong></div>';
  placeMapNotices();placeBadgeToast();badgeTimer=setTimeout(displayBadge,2650);
}
function checkMilestones(){
  if(!S || S.phase==='tutorial')return;
  const fresh=BADGES.filter(b=>!earnedBadges.has(b.id) && b.when());
  if(!fresh.length)return;
  for(const id of storedBadges())earnedBadges.add(id);
  for(const badge of fresh){
    if(earnedBadges.has(badge.id))continue;
    earnedBadges.add(badge.id);
    (S.newBadges ||= []).push(badge.id);
    badgeQueue.push(badge);
  }
  try{localStorage.setItem(badgeKey,JSON.stringify([...earnedBadges]))}catch{}
  if(!badgeTimer)displayBadge();
}
function resetBadgeToast(){
  clearTimeout(badgeTimer);badgeTimer=0;badgeQueue.length=0;$('badgeToast').hidden=true;
}
function badgeCollection(view){
  const notes=view==='notes',active=notes?'notes':'merits';
  const tabs='<div class="notebook-tabs" role="group" aria-label="收藏分類">'+
    '<button type="button" data-notebook-tab="merits" aria-pressed="'+(!notes)+'">成就徽章</button>'+
    '<button type="button" data-notebook-tab="notes" aria-pressed="'+notes+'">防災知識</button></div>';
  const count=notes?collectedTopics().size+'／'+Object.keys(notebookNames).length:earnedBadges.size+'／'+BADGES.length;
  openDialog('<h2 id="dialogTitle">收藏手冊</h2>'+tabs+'<p class="caption">已解鎖 '+count+'</p>'+notebookGrid(active,S.newBadges||[])+
    '<div class="foot"><button class="primary" data-action="close">返回遊戲</button></div>','achievements');
}
$('achievementBook').onclick=badgeCollection;
document.addEventListener('residentmeeting',checkMilestones);
