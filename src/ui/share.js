'use strict';
// These stable public identifiers keep old result links working when the report layout changes.
const sharedEndingNames = Object.freeze({
  dusk:'未能抵達明天', care:'下一站：醫療照護', bear:'熊熊的任務完成了',
  guardian:'守護家園', brick:'最昂貴的磚頭', late:'晚了幾秒',
  kindness:'陌生人的善意', truth:'真相守門人', home:'我回來了',
  noodles:'泡麵富翁', offline:'永遠的離線', minimal:'極簡生存者', safe:'平安度過'
});

function decodeSharedResult(hash) {
  if (hash.length > 38) return null;
  const match = /^#r1=([a-z]{1,12})\.(0|[1-9]\d?)\.([0-4]{5})$/.exec(hash);
  if (!match || !Object.hasOwn(sharedEndingNames,match[1])) return null;
  const hour = Number(match[2]);
  if (hour > 72) return null;
  return {name:sharedEndingNames[match[1]],hour,scores:Array.from(match[3],Number)};
}

function ownResultShareData() {
  if (S.phase !== 'end') return null;
  const id = Object.keys(sharedEndingNames).find(key=>sharedEndingNames[key] === S.outcome);
  if (!id) return null;
  const profile = analyzeRun();
  const url = new URL('https://thomasyang0318.github.io/evacuation-72h/');
  url.hash = 'r1=' + id + '.' + S.clock + '.' + profile.scores.join('');
  return {title:'撤離倒數：72 小時',text:'我的結局是「'+S.outcome+'」，行動側寫是「'+profile.type+'」。換你了！',url:url.href};
}

function resultShareActions(shared=false) {
  return `<div class="result-share" data-share-panel>
    <div class="result-share-actions">
      ${shared?'':'<button type="button" class="primary" data-share-result>分享給好友</button>'}
      <button type="button" data-card-open aria-controls="resultCardPreview" aria-expanded="false">儲存圖卡</button>
    </div>
    <section class="card-preview" data-card-preview id="resultCardPreview" aria-labelledby="resultCardHeading" hidden>
      <h3 id="resultCardHeading" tabindex="-1">圖卡預覽</h3>
      <p class="card-touch-hint" data-card-hint hidden>手機可長按圖卡儲存圖片。</p>
      <p data-card-status role="status" aria-live="polite"></p>
      <div class="card-options">
        <button type="button" data-card-share-file hidden>分享或儲存圖片</button>
        <a data-card-file target="_blank" rel="noopener" download hidden>下載 PNG</a>
        <button type="button" data-card-retry hidden>重新製作</button>
      </div>
      <img data-card-image alt="" hidden>
      <button type="button" data-card-close>收起圖卡</button>
    </section>
    <div class="result-share-fallback" data-result-fallback hidden>
      <label>本局結果連結<input type="url" readonly aria-label="本局結果連結" data-result-url></label>
      <button type="button" data-result-copy>複製連結</button>
    </div>
    <p class="result-share-status" data-result-status role="status" aria-live="polite"></p>
  </div>`;
}

async function shareOwnResult(button) {
  const data = ownResultShareData();
  const panel = button.closest('[data-share-panel]');
  if (!data || !panel || button.disabled) return;
  const status = panel.querySelector('[data-result-status]');
  const fallback = panel.querySelector('[data-result-fallback]');
  const field = panel.querySelector('[data-result-url]');
  status.textContent = '';
  button.disabled = true;
  try {
    if (button.hasAttribute('data-share-result') && typeof navigator.share === 'function') {
      try {
        await navigator.share(data);
        return;
      } catch (error) {
        if (error?.name === 'AbortError') return;
      }
    }
    if (typeof navigator.clipboard?.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(data.url);
        fallback.hidden = true;
        status.textContent = '已複製結果連結，可以貼給好友。';
        return;
      } catch { /* The selectable field also works in embedded browsers. */ }
    }
    field.value = data.url;
    fallback.hidden = false;
    field.focus();
    field.select();
    field.setSelectionRange(0,field.value.length);
    status.textContent = '選取上方連結即可複製。';
  } finally {
    button.disabled = false;
  }
}

function showSharedResult(result) {
  const {name,hour,scores} = result;
  const profile = profileFromScores(scores);
  openDialog(`<div class="eyebrow">撤離倒數 · H + ${hour} · 好友的結局</div>
    <h1 id="dialogTitle">${name}</h1><p>${closingScenes[name]}</p>
    ${runProfileCard(profile,true)}
    <div class="shared-play"><button type="button" class="primary" data-result-play>換我挑戰</button></div>`,'sharedResult');
  $('dialog').scrollTop = 0;
  attachResultCard(name,profile,hour,name==='未能抵達明天'?deathArt():eventArt({loc:'relief'},11));
}

function clearResultFragment() {
  const url = new URL(location.href);
  url.hash = '';
  try { history.replaceState(history.state,'',url.href); }
  catch { location.replace(url.href); }
}

function openGameEntry() {
  const result = decodeSharedResult(location.hash);
  if (result) showSharedResult(result);
  else {
    if (/^#r\d+=/.test(location.hash)) clearResultFragment();
    intro();
  }
}

$('dialog').addEventListener('click',event=>{
  const button = event.target.closest('button');
  if (!button) return;
  if (modalType==='end' && button.matches('[data-share-result],[data-result-copy]')) {
    shareOwnResult(button);
  } else if (modalType==='sharedResult' && button.hasAttribute('data-result-play')) {
    clearResultFragment();
    intro();
    $('dialog').scrollTop=0;
  }
});
window.addEventListener('hashchange',()=>{
  if (S.phase==='tutorial' && (modalType==='intro'||modalType==='sharedResult')) openGameEntry();
});

