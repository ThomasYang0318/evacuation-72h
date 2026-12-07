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
class MovementController {
 constructor(readState){this.readState=readState;}
 get state(){return this.readState();}
 move(dx, dy) {
  const now = performance.now();
  if (now - this.state.lastStep < stepDelay() || Math.abs(dx) + Math.abs(dy) !== 1) return false;
  if (!oldMove(dx, dy)) return false;
  this.state.lastStep = now;
  this.state.steps++;
  if(['prep','evacuate'].includes(this.state.phase)&&atDoor()){this.state.walkingUntil=0;finishPrep();return true;}
  if(this.state.phase==='story'&&mode==='hall'&&GameSystems.PassageZones.isStairTile(this.state.px,this.state.py)){this.state.flags.stairs=true;moveScene('stairs',1+Number(!!this.state.flags.liftTried));return true;}
  if (this.state.phase !== 'tutorial') {
    this.state.walkingUntil = now + stepDelay();
    this.state.nextRestAt = this.state.walkingUntil + REST_DELAY_MS;
  }
  if (this.state.phase === 'story') {
    this.state.storySteps++;
    if (mode === 'stairs' && this.state.px >= 15 && this.state.py >= 11) playStairBlackout();
    incidentStep();
  }
  anim.end = anim.start + (reduced ? 0 : Math.min(stepDelay() - 8, 170));
  renderUI();
  return true;
}

 tick(now) {
  const previous = this.state.lastStaminaTick || now;
  this.state.lastStaminaTick = now;
  if (this.state.phase === 'tutorial' || this.state.phase === 'end') return;
  if (document.hidden || !$('overlay').hidden || $('touchDrawer').open) {
    this.state.walkingUntil = 0;
    this.state.nextRestAt = now + REST_DELAY_MS;
    return;
  }
  const elapsedMs = Math.max(0, Math.min(250, now - previous));
  const walkedMs = Math.max(0, Math.min(now, this.state.walkingUntil) - (now - elapsedMs));
  const movementRequested = path.length || target || Object.values(keys).some(Boolean);
  if (walkedMs > 0) {
    this.state.nextRestAt = now + REST_DELAY_MS;
    if (this.state.stats.energy > 0) {
      this.state.staminaDrainCarry += walkedMs / 1000 * walkingEnergyCost();
      const spent = Math.floor(this.state.staminaDrainCarry);
      if (spent > 0) {
        this.state.staminaDrainCarry -= spent;
        changeStats({energy:-spent});
        renderPlayerStatus();
      }
    } else this.state.staminaDrainCarry = 0;
    return;
  }
  if (movementRequested || now < this.state.nextRestAt || this.state.stats.energy >= 100) return;
  this.state.nextRestAt = now + REST_INTERVAL_MS;
  this.state.staminaDrainCarry = 0;
  changeStats({energy:REST_GAIN});
  renderPlayerStatus();
}

}
const movementController=new MovementController(()=>S);
function move(dx,dy){return movementController.move(dx,dy);}
function updateWalkingRest(now){return movementController.tick(now);}
function recordItem(k,where,consume=false,slot=S.bag.indexOf(k)){return inventoryController.record(k,where,consume,slot)}
class VitalsController {
 constructor(readState){this.readState=readState;}
 get state(){return this.readState();}
 change(d) {
  const beforeEnergy = this.state.stats.energy;
  for (const [key, delta] of Object.entries(d || {})) {
    if (key in this.state.stats) this.state.stats[key] = clamp(this.state.stats[key] + delta);
  }
  if (d?.energy < 0) {
    this.state.nextRestAt = Math.max(this.state.nextRestAt, performance.now() + REST_DELAY_MS);
    if (this.state.stats.energy === 0) {
      this.state.exhausted = true;
      this.state.staminaDrainCarry = 0;
      if (beforeEnergy > 0) toast('體力耗盡：還能慢慢走，停下休息可恢復體力。');
    }
  }
  if (this.state.exhausted && this.state.stats.energy >= WALK_AGAIN_AT) this.state.exhausted = false;
}

}
const vitalsController=new VitalsController(()=>S);
function changeStats(delta){return vitalsController.change(delta);}
function changeRel(d){for(let [k,v] of Object.entries(d||{}))S.relations[k]=Math.max(-2,Math.min(8,(S.relations[k]||0)+v))}
