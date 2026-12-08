'use strict';
const chipSpeakers = {
  stairLow:   {wave:'soft',pitch:53,pace:.12,glide:-1.4},
  stairMid:   {wave:'triangle',pitch:66,pace:.10,glide:1.1},
  stairGuide: {wave:'triangle',pitch:60,pace:.11,glide:-.6},
  manager:   { wave: 'soft',     pitch: 56, pace: .117, glide: -1.8 },
  uncle:     { wave: 'triangle', pitch: 50, pace: .142, glide: -2.7 },
  aunt:      { wave: 'soft',     pitch: 65, pace: .091, glide:  1.2 },
  kid:       { wave: 'pulse',    pitch: 74, pace: .082, glide:  2.3 },
  gamer:     { wave: 'pulse',    pitch: 61, pace: .086, glide: -1.3 },
  volunteer: { wave: 'triangle', pitch: 64, pace: .109, glide: -1.0 },
  nurse:     { wave: 'soft',     pitch: 69, pace: .101, glide: -1.6 },
  reg:       { wave: 'triangle', pitch: 60, pace: .099, glide:  1.8 },
  supply:    { wave: 'pulse',    pitch: 57, pace: .122, glide:  1.0 }
};

function speakChipLine(speakerId, text, voice) {
  const tone = chipSpeakers[speakerId];
  if (!tone || !text) return;
  const rises = /[？?][。！!？?]*$/.test(text.trim());
  const units = Array.from(text.trim());
  const spokenUnits = units.filter(char => /[\p{L}\p{N}]/u.test(char));
  const limit = Math.min(7, spokenUnits.length);
  let time = 0, syllable = 0;
  for (const char of units) {
    if (syllable >= limit || time > .84) break;
    if (!/[\p{L}\p{N}]/u.test(char)) {
      if (syllable && /[，、,。!！…？?]/.test(char)) time += char === '…' ? .035 : .076;
      continue;
    }
    const shape = char.codePointAt(0) % 5;
    const pitch = tone.pitch + [0, 2, -2, 3, -1][shape];
    const last = syllable + 1 === limit;
    const length = tone.pace * (last ? .88 : .49 + .055 * shape);
    const endPitch = last ? (rises ? tone.pitch + 4 : tone.pitch - 2) : pitch + tone.glide;
    voice(tone.wave, pitch, length, syllable % 3 === 0 ? .48 : .34, time, endPitch);
    time += tone.pace * (.88 + .08 * shape);
    syllable++;
  }
}

// Typeset direct speech carries sentence punctuation inside its quotes. The shorter
// unpunctuated quotation here is spoken aloud; most others are notes, labels or texts.
function playQuotedDialogue(speaker, questId, prose) {
  const quotes = Array.from(prose.matchAll(/「([^」]+)」/g), match => match[1]);
  const words = quotes.find(line => /[。？！?!…]$/.test(line) || line === '路上小心');
  if (!words) return;
  // Some scenes are hosted by a different resident (or by the notice board).
  if (questId === 'rumor') speaker = 'gamer';
  if (questId === 'sharedNeighbors') speaker = 'uncle';
  if (questId === 'sharedLetters') speaker = 'kid';
  if (questId === 'sharedStock' && prose.includes('美霞阿姨說')) speaker = 'supply';
  if (chipSpeakers[speaker]) gameAudio.talk(speaker, words);
}

function playNearbyDialogue(bubble, part, actor, line, pos) {
  if (bubble.voicedPart === part || document.hidden || $('touchDrawer').open) return;
  if (worldDistance(actor, {x:S.px, y:S.py}) > 5) return;
  if (camera.tile) {
    const x = camera.left + (pos.x + .5) * camera.tile;
    const y = camera.top + pos.y * camera.tile;
    if (x < 0 || x > camera.width || y < 0 || y > camera.height) return;
  }
  bubble.voicedPart = part;
  gameAudio.talk(actor.id, line, {ambient:true});
}


let pendingConversationReceipt=null,conversationReceiptTimer=0;
const noticeAnchor=$('mapNoticeAnchor'),noticeDock=$('mapNotices');
function placeMapNotices(){
  if($('overlay').hidden){
    if(noticeDock.parentNode!==noticeAnchor){noticeAnchor.append(noticeDock);noticeDock.removeAttribute('style')}
    return;
  }
  if($('conversationReceipt').hidden&&$('badgeToast').hidden)return;
  // Keep a just-finished exchange readable when its last reply opens another dialog.
  if(noticeDock.parentNode!==document.body)document.body.append(noticeDock);
  const rect=noticeAnchor.getBoundingClientRect(),vp=window.visualViewport;
  const left=vp?.offsetLeft||0,top=vp?.offsetTop||0;
  const right=left+(vp?.width||innerWidth),bottom=top+(vp?.height||innerHeight);
  const x=Math.max(left,rect.left),width=Math.min(right,rect.right)-x;
  noticeDock.style.left=(width>0?x:left)+'px';
  noticeDock.style.width=(width>0?width:right-left)+'px';
  noticeDock.style.top=Math.min(Math.max(top+6,rect.bottom),Math.max(top+4,bottom-noticeDock.offsetHeight-6))+'px';
}
window.addEventListener('scroll',placeMapNotices,{passive:true});
window.addEventListener('resize',placeMapNotices);
window.visualViewport?.addEventListener('resize',placeMapNotices);
window.visualViewport?.addEventListener('scroll',placeMapNotices);
function showConversationReceipt(title,result,detail=''){
  const box=$('conversationReceipt');
  const heading=document.createElement('strong'),line=document.createElement('span');
  heading.textContent=title;line.textContent=result;box.replaceChildren(heading,line);
  if(detail){const small=document.createElement('small');small.textContent=detail;box.append(small)}
  clearTimeout(conversationReceiptTimer);box.hidden=false;placeMapNotices();
  conversationReceiptTimer=setTimeout(()=>{box.hidden=true},6500);
}
function queueConversationReceipt(title,result,detail=''){
  pendingConversationReceipt={title,result,detail};
}
function flushConversationReceipt(){
  if(!pendingConversationReceipt)return;
  const {title,result,detail}=pendingConversationReceipt;
  pendingConversationReceipt=null;
  showConversationReceipt(title,result,detail);
}
function mountDialogNote(){
  const dialog=$('dialog'),note=dialog.querySelector('.event-field-note');
  if(!note || note.closest('.run-tips') || dialog.querySelectorAll('.event-field-note').length!==1)return;
  const title=dialog.querySelector('#dialogTitle'),copy=note.querySelector('.note-copy');
  if(!title||!copy)return;
  const trigger=document.createElement('button');
  trigger.type='button';trigger.className='dialog-note-button';
  trigger.textContent='小知識';
  const mark=note.querySelector('.knowledge-mark');
  if(mark)trigger.prepend(mark);
  trigger.setAttribute('aria-label',note.querySelector('summary')?.textContent.trim()||'防災小知識');
  trigger.setAttribute('aria-expanded','false');
  trigger.setAttribute('aria-controls','dialogKnowledge');
  copy.id='dialogKnowledge';copy.classList.add('dialog-note-copy');copy.hidden=true;
  copy.setAttribute('role','region');copy.setAttribute('aria-label','防災小知識');
  const head=title.closest('.talk-head');
  if(head){
    head.append(trigger);
    dialog.querySelector('.talk-sheet-body').prepend(copy);
  }else{
    const row=document.createElement('div');row.className='dialog-note-row';
    title.before(row);row.append(title,trigger);row.after(copy);
  }
  note.remove();
}
$('dialog').addEventListener('click',event=>{
  const trigger=event.target.closest('.dialog-note-button');
  if(!trigger)return;
  const panel=$('dialogKnowledge');
  if(!panel)return;
  const expand=trigger.getAttribute('aria-expanded')!=='true';
  trigger.setAttribute('aria-expanded',String(expand));panel.hidden=!expand;
  const scroller=panel.closest('.talk-sheet-body');
  if(scroller&&expand)scroller.scrollTop=0;
});

function syncModalCountdown(now=performance.now()){
  const marker=$('modalCountdown');
  if(!marker||!S)return;
  const active=S.phase==='prep'||S.phase==='evacuate';
  marker.hidden=!active;
  if(!active)return;
  const left=S.phase==='prep'?Math.max(0,Math.ceil((S.deadline-now)/1000)):0;
  const message=S.phase==='evacuate'?'警報已響 · 停止搜集，立即撤離':`撤離倒數 ${String(Math.floor(left/60)).padStart(2,'0')}:${String(left%60).padStart(2,'0')} · 開啟選單仍計時`;
  if(marker.textContent!==message)marker.textContent=message;
  marker.classList.toggle('critical',S.phase==='evacuate'||left<=15);
}
// Keep keyboard focus within a modal, then restore it to the invoking control.
let focusBeforeOverlay=null;
function visibleDialogControls(){
 return Array.from($('dialog').querySelectorAll('button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),summary,[tabindex]:not([tabindex="-1"])'))
  .filter(element=>element.getClientRects().length&&!element.closest('[hidden]'));
}
document.addEventListener('keydown',event=>{
 if(event.key!=='Tab'||$('overlay').hidden)return;
 const elements=visibleDialogControls();
 if(!elements.length){event.preventDefault();$('dialog').focus();return;}
 const first=elements[0],last=elements[elements.length-1],active=document.activeElement;
 if(event.shiftKey&&(!elements.includes(active)||active===first)){event.preventDefault();last.focus();}
 else if(!event.shiftKey&&(!elements.includes(active)||active===last)){event.preventDefault();first.focus();}
},true);
function openDialog(html,type='general',speaker=null,questId=null){flushConversationReceipt();gameAudio.tuneReceiver(null);clearResultCardUrl();stopBroadcast();gameAudio.stopTalk();modalType=type;$('dialog').classList.remove('death');$('overlay').classList.toggle('phone-alert-open',type==='prepNotice');$('overlay').classList.toggle('phone-alert-vibrates',type==='prepNotice'&&gameAudio.prefs.vibration);$('dialog').classList.toggle('alarm',type==='event'&&currentEvent===0);keys={};path=[];if($('overlay').hidden&&document.activeElement!==$('dialog'))focusBeforeOverlay=document.activeElement;$('dialog').innerHTML=html;if(S&&(S.phase==='prep'||S.phase==='evacuate')){const timer=document.createElement('div');timer.id='modalCountdown';timer.className='modal-countdown';timer.setAttribute('role','timer');timer.setAttribute('aria-live','off');$('dialog').prepend(timer);}mountDialogNote();$('overlay').hidden=false;syncModalCountdown();placeMapNotices();$('dialog').focus();if(speaker)playQuotedDialogue(speaker,questId,$('dialog').querySelector(':scope > p')?.textContent||'')}
function closeDialog(){flushConversationReceipt();gameAudio.tuneReceiver(null);clearResultCardUrl();if(!$('overlay').hidden)stopBroadcast();gameAudio.stopTalk();modalType='';$('overlay').hidden=true;placeMapNotices();$('dialog').innerHTML='';$('overlay').classList.remove('phone-alert-open','phone-alert-vibrates');const toRestore=focusBeforeOverlay;focusBeforeOverlay=null;if(toRestore?.isConnected&&typeof toRestore.focus==='function')toRestore.focus({preventScroll:true});else $('map')?.focus({preventScroll:true})}
function help(){openDialog(`<div class="eyebrow">操作指南</div><h2 id="dialogTitle">如何遊玩</h2><p>① 使用 WASD、方向鍵、下方方向控制或點擊地圖移動。</p><p>② 靠近地上的可視化物品，按 E 或點擊物品即可拾取；黃色驚嘆號用於劇情 NPC。</p><p>③ 物資占用不同背包格數；整備時可點選背包物品丟棄。</p><p>④ 警報後，依官方指引避難，前往地圖標記的 NPC 觸發故事。</p><p>⑤ 物品會解鎖特定行動，缺少道具仍可求助。</p><div class="notice">倒數期間開啟說明或背包不會暫停時間。</div><div class="foot"><button data-action="close">返回遊戲</button></div>`,'help')}
