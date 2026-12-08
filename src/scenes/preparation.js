'use strict';
function startPrep(){
  if(S.phase!=='tutorial'||tutorialStep!==7)return;
  closeDialog();
  const homeIndex=S.homeIndex,alarmSeen=S.seenNotes?.includes('phone_alarm');
  S=sessionStore.create();
  if(alarmSeen)S.seenNotes=['phone_alarm'];
  S.homeIndex=homeIndex;
  S.phase='prep';
  keys={};
  lastMove=0;
  S.scenario=shuffle(['rain','network','blackout'])[0];S.pool=[...new Set([...coreIDs,'manager','stairsUncle','kidToy','gamer','kidReunion','gamerTrade','auntAfter','volunteer','shoe',...ARC_IDS,...sampleIDs('basement',4,['kidToy','gamer',...(S.scenario==='network'?['offline']:[])]),...sampleIDs('relief',6,['kidReunion','gamerTrade','volunteer',...(S.scenario==='rain'?['rain']:[])])])];setMap('home');
  S.deadline=performance.now()+60000;
  siteAnalytics.track('game_start');
  renderUI();
  log('21:21｜警報前一分鐘，整理避難包。');
  toast('21:21　從房間出發，準備避難包。');
}
function timeUp(){if(S.phase!=='prep')return;S.seconds=0;S.phase='evacuate';S.late=true;S.flags.late=true;S.readySec=0;S.bagAtAlarm=[...S.bag];changeStats({energy:-12});keys={};path=[];target=null;closeDialog();playEvacuationAlert();log('21:22｜防空警報響起，立即撤離。');toast('超時！不能再撿道具，立即撤離。');renderUI()}
function finishPrep(){if(!['prep','evacuate'].includes(S.phase))return;if(!atDoor()){toast('必須先走到大門前。');return}if(S.phase==='prep'&&performance.now()>=S.deadline)timeUp();S.readySec=S.late?0:Math.max(0,Math.ceil((S.deadline-performance.now())/1000));S.packed=[...S.bag];S.phase='story';S.clock=0;siteAnalytics.track('evacuation_complete',{late:S.late});siteAnalytics.track('chapter_enter',{chapter:'hall'});S.route.push('住宅');addPackedQuests();closeDialog();changeStats({energy:S.late?-5:0});setMap('hall');log('H + 00｜家裡和五樓大廳都還亮著。對講機通報地下層公共照明不穩，管理處已停用電梯。');log(S.late?'超時後撤離｜住宅整備挑戰未達成。':`準時撤離｜剩餘 ${S.readySec} 秒，負重 ${capacity()}。`);sceneTransition(S.late?'五樓 · 沿樓梯撤離':'五樓 · 警報響起',S.late?'警報仍在持續':'21:22 · 防空警報');playEvacuationAlert();renderUI();toast('對講機響起：「五樓正常，B1 照明不穩。請走樓梯。」')}
