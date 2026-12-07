'use strict';
function stepDelay(){return GameSystems.InventoryModel.stepDelay({phase:S.phase,load:capacity(),energy:S.stats.energy,exhausted:S.exhausted});}
function doorDistance(){if(mode!=='home')return 0;return bfs(currentHome.door.x,currentHome.door.y)?.length??99}
const REST_DELAY_MS = 1000, REST_INTERVAL_MS = 500, REST_GAIN = 4, WALK_AGAIN_AT = 12;
// Carrying weight changes stamina drained per second of actual walking:
// empty bag 1/s; 1–5 load units 2/s; 6–10 load units 3/s; 11–14 load units 4/s.
function walkingEnergyCostFor(load) { return GameSystems.InventoryModel.energyPerSecond(load); }
function walkingEnergyCost() { return walkingEnergyCostFor(capacity()); }
function clearMovementInput() {
  keys = {};
  path = [];
  target = null;
}
function move(dx, dy) {
  const now = performance.now();
  if (now - S.lastStep < stepDelay() || Math.abs(dx) + Math.abs(dy) !== 1) return false;
  if (!oldMove(dx, dy)) return false;
  S.lastStep = now;
  S.steps++;
  if(['prep','evacuate'].includes(S.phase)&&atDoor()){S.walkingUntil=0;finishPrep();return true;}
  if(S.phase==='story'&&mode==='hall'&&GameSystems.PassageZones.isStairTile(S.px,S.py)){S.flags.stairs=true;moveScene('stairs',1+Number(!!S.flags.liftTried));return true;}
  if (S.phase !== 'tutorial') {
    S.walkingUntil = now + stepDelay();
    S.nextRestAt = S.walkingUntil + REST_DELAY_MS;
  }
  if (S.phase === 'story') {
    S.storySteps++;
    if (mode === 'stairs' && S.px >= 15 && S.py >= 11) playStairBlackout();
    incidentStep();
  }
  anim.end = anim.start + (reduced ? 0 : Math.min(stepDelay() - 8, 170));
  renderUI();
  return true;
}
function updateWalkingRest(now) {
  const previous = S.lastStaminaTick || now;
  S.lastStaminaTick = now;
  if (S.phase === 'tutorial' || S.phase === 'end') return;
  if (document.hidden || !$('overlay').hidden || $('touchDrawer').open) {
    S.walkingUntil = 0;
    S.nextRestAt = now + REST_DELAY_MS;
    return;
  }
  const elapsedMs = Math.max(0, Math.min(250, now - previous));
  const walkedMs = Math.max(0, Math.min(now, S.walkingUntil) - (now - elapsedMs));
  const movementRequested = path.length || target || Object.values(keys).some(Boolean);
  if (walkedMs > 0) {
    S.nextRestAt = now + REST_DELAY_MS;
    if (S.stats.energy > 0) {
      S.staminaDrainCarry += walkedMs / 1000 * walkingEnergyCost();
      const spent = Math.floor(S.staminaDrainCarry);
      if (spent > 0) {
        S.staminaDrainCarry -= spent;
        changeStats({energy:-spent});
        renderPlayerStatus();
      }
    } else S.staminaDrainCarry = 0;
    return;
  }
  if (movementRequested || now < S.nextRestAt || S.stats.energy >= 100) return;
  S.nextRestAt = now + REST_INTERVAL_MS;
  S.staminaDrainCarry = 0;
  changeStats({energy:REST_GAIN});
  renderPlayerStatus();
}
function recordItem(k,where,consume=false,slot=S.bag.indexOf(k)){if(slot<0||S.bag[slot]!==k)return;S.used[k]??=[];S.used[k].push(where);if(consume){S.bag.splice(slot,1);S.spent[k]=(S.spent[k]||0)+1}}
function changeStats(d) {
  const beforeEnergy = S.stats.energy;
  for (const [key, delta] of Object.entries(d || {})) {
    if (key in S.stats) S.stats[key] = clamp(S.stats[key] + delta);
  }
  if (d?.energy < 0) {
    S.nextRestAt = Math.max(S.nextRestAt, performance.now() + REST_DELAY_MS);
    if (S.stats.energy === 0) {
      S.exhausted = true;
      S.staminaDrainCarry = 0;
      if (beforeEnergy > 0) toast('體力耗盡：還能慢慢走，停下休息可恢復體力。');
    }
  }
  if (S.exhausted && S.stats.energy >= WALK_AGAIN_AT) S.exhausted = false;
}
function changeRel(d){for(let [k,v] of Object.entries(d||{}))S.relations[k]=Math.max(-2,Math.min(8,(S.relations[k]||0)+v))}
