'use strict';
function walkToTile(x, y) {
  const route = bfs(x, y);
  if (!route) {
    showTapMark(x, y, true);
    toast('這裡走不到，請點通道或空地。');
    return false;
  }
  target = null;
  path = route;
  return true;
}

function walkToDoor() {
  const inTutorial = S.phase === 'tutorial' && tutorialStep === 6;
  if (!inTutorial && !['prep', 'evacuate'].includes(S.phase)) return;
  if (!inTutorial && atDoor()) { finishPrep(); return; }
  if (walkToTile(currentHome.door.x, currentHome.door.y)) {
    setMapView(false);
    showTapMark(currentHome.door.x, currentHome.door.y);
    if (!inTutorial) toast('正前往大門，抵達後自動撤離。');
  }
}

function objectAtTouch(wx, wy) {
  const x = Math.floor(wx), y = Math.floor(wy);
  const visible = objects.filter(o => (o.npc || o.items?.length) && incidentVisible(o));
  const exact = visible.find(o => o.x === x && o.y === y);
  if (exact) return exact;
  // Follow the sprite while a resident is walking between two grid squares.
  const now = performance.now();
  return visible.find(o => {
    if (!o.npc) return false;
    const p = worldPos(o, now);
    return Math.abs(wx - p.x - 0.5) < 0.48 && Math.abs(wy - p.y - 0.5) < 0.60;
  });
}

function tapMap(clientX, clientY) {
  if (!$('overlay').hidden || S.phase === 'end') return;
  const rect = mapCanvas.getBoundingClientRect();
  const wx = (clientX - rect.left) * W / rect.width, wy = (clientY - rect.top) * H / rect.height;
  const x = Math.floor(wx), y = Math.floor(wy);
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  path = [];
  target = null;
  let object = objectAtTouch(wx, wy);
  if (S.phase === 'tutorial') {
    const goal = homeTutorialGoal(tutorialStep);
    if (!goal) return;
    const [gx, gy] = goal;
    const rectPad = Math.min(1.2, Math.max(0.5, 22 / camera.tile));
    const cueHit = Math.abs(wx - gx - 0.5) <= rectPad && Math.abs(wy - gy - 0.5) <= rectPad;
    // The text plaque is drawn beside the glowing tile by targetTile().
    const cueTexts = ['', '走到這裡', '靠近行動電源', '拾取行動電源', '', '', '前往出口'];
    const plaqueWidth = Math.max(58, cueTexts[tutorialStep].length * 13 + 12);
    const plaqueX = Math.max(2, Math.min(W*T-plaqueWidth-2, gx*T+T+5));
    const labelHit = wx*T >= plaqueX && wx*T <= plaqueX+plaqueWidth && wy*T >= gy*T+4 && wy*T <= gy*T+28;
    if (cueHit || labelHit || (tutorialStep === 6 && homeDoorTap(x,y))) {
      setMapView(false);
      showTapMark(gx, gy);
      if (tutorialStep === 2 || tutorialStep === 3) {
        const item = objects.find(o => o.id === TRAIN_ITEM);
        if (tutorialStep === 2) goObject(item); else pickup(item);
      } else walkToTile(gx, gy);
      return;
    }
    if (tutorialStep === 1 || tutorialStep === 3) {
      toast(tutorialStep === 1 ? '點一下角色下方的金色方格。' : '點金框內物品拾取，電腦也可以按 E。');
      return;
    }
    object = null;
  }
  if(mode==='hall'&&S.phase==='story'&&GameSystems.PassageZones.isStairTap(x,y)){
    const routes=GameSystems.PassageZones.stairTargets().map(([tx,ty])=>bfs(tx,ty)).filter(Boolean).sort((a,b)=>a.length-b.length);
    if(routes.length){path=routes[0];target=null;setMapView(false);showTapMark(x,y);}else toast('請沿走廊走到樓梯通道。');return;
  }
  if (mode === 'home' && S.phase !== 'tutorial' && homeDoorTap(x,y)) {
    walkToDoor();
    return;
  }
  if (object && (S.phase !== 'evacuate' || object.kind)) {
    setMapView(false);
    showTapMark(object.x, object.y);
    goObject(object);
    return;
  }
  if (walkToTile(x, y)) {
    setMapView(false);
    showTapMark(x, y);
  }
}

// Commit a tap on release so a drag, cancelled touch or second finger can't issue a move.
// Map actions run on pointerup. Suppress the touch-generated click that can
// otherwise land on a dialog opened under the player's finger by that action.
mapCanvas.addEventListener('touchend', event => {
  if (phoneLayout.matches && event.cancelable) event.preventDefault();
}, {passive:false});
mapCanvas.addEventListener('pointerdown', event => {
  if (!$('overlay').hidden || event.button !== 0) return;
  if (gesture) {
    gesture.cancelled = true;
    return;
  }
  gesture = {id: event.pointerId, x: event.clientX, y: event.clientY,
             left: camera.left, top: camera.top, dragging: false, cancelled: false};
  mapCanvas.setPointerCapture(event.pointerId);
});
mapCanvas.addEventListener('pointermove', event => {
  if (!gesture || event.pointerId !== gesture.id || gesture.cancelled) return;
  const dx = event.clientX - gesture.x, dy = event.clientY - gesture.y;
  if (!gesture.dragging && Math.hypot(dx, dy) > 8) gesture.dragging = true;
  if (!gesture.dragging || camera.overview) return;
  camera.follow = false;
  camera.left = gesture.left + dx;
  camera.top = gesture.top + dy;
  $('mapRecenter').hidden = false;
  updateMapCamera(performance.now());
});
mapCanvas.addEventListener('pointerup', event => {
  if (!gesture || gesture.id !== event.pointerId) return;
  const isTap = !gesture.dragging && !gesture.cancelled && Math.hypot(event.clientX-gesture.x,event.clientY-gesture.y) <= 8;
  gesture = null;
  if (isTap) tapMap(event.clientX, event.clientY);
});
['pointercancel', 'lostpointercapture'].forEach(type => {
  mapCanvas.addEventListener(type, event => {
    if (gesture?.id === event.pointerId) gesture = null;
  });
});
$('mapOverview').onclick = () => setMapView(!camera.overview);
$('mapRecenter').onclick = () => setMapView(false);
if (typeof ResizeObserver !== 'undefined') {
  new ResizeObserver(measureMap).observe(mapViewport);
  new ResizeObserver(() => { desktopMapBounds = null; }).observe(mapCanvas);
}
window.addEventListener('resize', measureMap);
phoneLayout.addEventListener('change', () => {
  resetMapCamera();
  measureMap();
  if (S) renderUI();
});
measureMap();

function syncStoryTouch(o) {
  const action = $('interact');
  action.toggleAttribute('data-inviting',Boolean(S.world?.visit?.offered && o?.id===S.world.visit.plan?.id));
  const label = o ? o.kind ? o.n : '交談・' + o.n : '互動';
  if (action.textContent !== label) action.textContent = label;
}
function renderTouchCopy() {
  document.body.dataset.uiPhase = S.phase;
  const controls = document.querySelector('.controls');
  controls.classList.toggle('touch-at-door', phoneLayout.matches && atDoor());
  const phase = S.phase, action = $('interact');
  if (phase === 'tutorial') {
    $('timerLabel').textContent = '教學演練';
    $('timer').textContent = '不限時';
    const instructions=GameSystems.ControlScheme.tutorial(tutorialStep,phoneLayout.matches)||STEPS[tutorialStep][1];
    $('stepCopy').textContent = instructions;
    $('hint').textContent = instructions;
    action.textContent = phoneLayout.matches?'拾取':'E｜拾取';
    $('startprep').textContent = '開始 60 秒挑戰';
  } else if (phase === 'prep' || phase === 'evacuate') {
    const o = nearest();
    action.textContent = o?.items?.length ? '拾取・' + ITEMS[o.items[0]].n : '拾取';
    $('hint').textContent = atDoor() ? '走到大門，自動撤離。' :
      phase === 'evacuate' ? '警報已響，直接走到大門撤離。' : '倒數結束前，自己走到大門撤離。';
    $('sceneStatus').textContent = phase === 'evacuate' ? '立即撤離' : atDoor() ? '已到大門' : '整備中';
  } else if (phase === 'story') {
    syncStoryTouch(nearest());
    const exitReady=(mode==='basement'&&S.clock>=10)||(mode==='relief'&&S.clock>=70);
    $('hint').textContent = exitReady ? GameSystems.Wayfinding.navigationHint(mode,S.clock) : nearest() ? '點人物交談（可略過），或點空地移動。' : GameSystems.Wayfinding.navigationHint(mode,S.clock);
  }
}

