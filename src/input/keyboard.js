'use strict';
const incidentLightControl=document.createElement('button');
incidentLightControl.id='incidentFlash';
incidentLightControl.type='button';
incidentLightControl.className='ghost';
incidentLightControl.textContent='打開手電筒';
incidentLightControl.onclick=incidentFlash;
$('peopleJournal').onclick=personJournal;
const dirs={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
const keyMap={w:'up',a:'left',s:'down',d:'right',arrowup:'up',arrowdown:'down',arrowleft:'left',arrowright:'right'};
class InputController {
 constructor(keyBindings,directions){this.keyBindings=keyBindings;this.directions=directions;}
 onKeyDown(event){
  const k=event.key.toLowerCase(),direction=this.keyBindings[k];
  if(direction&&$('overlay').hidden){
   event.preventDefault();
   if(!event.repeat){keys[direction]=true;path=[];target=null;}
  }
  if(k==='e'&&$('overlay').hidden&&!event.repeat){event.preventDefault();interact();}
  if(k==='escape'&&modalType==='result'&&$('dialog').querySelector('.exchange')){
   event.preventDefault();
   $('dialog').querySelector('[data-action=returnStory]')?.click();
   return;
  }
  if(k==='escape'&&['bag','help','confirm','quest','npc','neighborRequest','audio','achievements'].includes(modalType)){
   closeDialog();activeQuest=null;renderUI();
  }
 }
 onKeyUp(event){const direction=this.keyBindings[event.key.toLowerCase()];if(direction)keys[direction]=false;}
 attach(){
  window.addEventListener('keydown',event=>this.onKeyDown(event));
  window.addEventListener('keyup',event=>this.onKeyUp(event));
  window.addEventListener('blur',()=>{keys={};});
  document.querySelectorAll('[data-dir]').forEach(button=>{
   button.addEventListener('pointerdown',event=>{
    event.preventDefault();
    if(!$('overlay').hidden)return;
    button.setPointerCapture(event.pointerId);
    keys[button.dataset.dir]=true;
    path=[];target=null;
    move(...this.directions[button.dataset.dir]);
   });
   ['pointerup','pointercancel','lostpointercapture'].forEach(type=>
    button.addEventListener(type,()=>keys[button.dataset.dir]=false));
  });
 }
}
const inputController=new InputController(keyMap,dirs);
inputController.attach();
$('wait').onclick=waitScene;$('interact').onclick=interact;$('startprep').onclick=startPrep;$('help').onclick=help;$('sound').onclick=openAudioSettings;$('reset').onclick=()=>openDialog(`<h2 id="dialogTitle">重新開始？</h2><p>這一局將重新開始。圖鑑、成就和結局收藏會保留。</p><div class="foot"><button data-action="close">取消</button><button class="primary" data-action="restart">重新開始</button></div>`,'confirm');$('inventory').addEventListener('click',e=>{let b=e.target.closest('[data-bag]');if(b)showBag(Number(b.dataset.bag))});$('dialog').addEventListener('click',e=>{let b=e.target.closest('button');if(!b||b.disabled)return;const a=b.dataset.action;if(a==='tutorial'||a==='skipTutorial'){openPrepNotice(a==='tutorial');return}if(a==='close'||a==='returnStory'){closeDialog();activeQuest=null;if(a==='returnStory'&&(S.flags.medicalTransfer||S.stats.health<=0)){end(true)}else renderUI()}else if(a==='waitBasement'||a==='waitRelief')waitScene();else if(a==='relief')moveScene('relief',12);else if(a==='final')moveScene('final',72);else if(a==='restart'){siteAnalytics.track('game_restart');gameAudio.enterTitle();closeDialog();resetState();intro()}else if(a==='toggleAnalytics'){siteAnalytics.setOptOut(!siteAnalytics.isOptedOut());help()}else if(b.dataset.cross!==undefined)crossStairs(b.dataset.cross);else if(b.dataset.wait!==undefined)resolveWait(b.dataset.wait);else if(b.dataset.quest!==undefined){let q=byID(b.dataset.quest);if(q)showQuest(q)}else if(b.dataset.use!==undefined){const slot=Number(b.dataset.use);if(modalType==='bag'&&$('dialog').contains(b)&&S.bag[slot]===b.dataset.item)useItem(slot)}else if(b.dataset.drop!==undefined){let i=Number(b.dataset.drop);if(['prep','tutorial'].includes(S.phase)&&S.bag[i]){playCue('drop');let k=S.bag.splice(i,1)[0];log(`丟棄 ${ITEMS[k].n}`);closeDialog();if(S.phase==='tutorial'){const practice=objects.find(o=>o.id===TRAIN_ITEM);if(practice)practice.items=[k];advance(6)}else{let spots=[[S.px,S.py],[S.px+1,S.py],[S.px-1,S.py],[S.px,S.py+1],[S.px,S.py-1]];let loc=spots.find(([x,y])=>pass(x,y)&&!objects.some(o=>o.x===x&&o.y===y&&(o.items?.length||o.kind)));if(loc)objects.push({id:'drop'+frame+'-'+objects.length,x:loc[0],y:loc[1],n:'地上物品',items:[k]});renderUI()}}}else if(b.dataset.choice!==undefined)choose(Number(b.dataset.choice))});
