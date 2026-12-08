/* No dependencies; run: node --test tests/*.test.cjs */
'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
const code=fs.readFileSync(path.join(__dirname,'../src/game-systems.js'),'utf8');
const ctx=vm.createContext({});
vm.runInContext(code+'\nthis.__GameSystems=GameSystems;',ctx);
const {InventoryModel,PassageZones,ControlScheme,Wayfinding}=ctx.__GameSystems;

test('bag load and weight drain scale together',()=>{
 assert.equal(InventoryModel.capacity(['water','radio','flash'],{water:{w:2},radio:{w:2},flash:{w:1}}),5);
 for(const [weight,rate] of [[0,1],[1,2],[5,2],[6,3],[10,3],[11,4],[14,4]])
  assert.equal(InventoryModel.energyPerSecond(weight),rate);
});

test('exhaustion still allows steps and respects load',()=>{
 const slow=InventoryModel.stepDelay({phase:'prep',load:14,energy:0,exhausted:true});
 const fit=InventoryModel.stepDelay({phase:'prep',load:14,energy:80,exhausted:false});
 assert.ok(Number.isFinite(slow)&&slow>fit,'exhaustion must slow movement, not lock it');
 assert.equal(InventoryModel.stepDelay({phase:'tutorial',load:14,energy:0,exhausted:true}),115);
});

test('5F stair entrance is a wide area, not a single tile',()=>{
 const entry=PassageZones.stairTargets();
 assert.equal(entry.length,6);
 for(const [x,y] of entry) assert.ok(PassageZones.isStairTile(x,y));
 assert.ok(PassageZones.isStairTap(20,6));
 assert.ok(PassageZones.isStairTap(22,7));
 assert.equal(PassageZones.isStairTile(19,7),false);
});

test('mobile and desktop teaching use different defaults',()=>{
 assert.match(ControlScheme.tutorial(3,true),/再點/);
 assert.match(ControlScheme.tutorial(3,false),/E/);
 assert.match(ControlScheme.tutorial(1,false),/WASD/);
 assert.match(ControlScheme.tutorial(6,true),/自動/);
 assert.match(ControlScheme.intro(false),/WASD/);
});

test('B1 wayfinding opens only after official clearance',()=>{
 assert.equal(Wayfinding.isExitOpen(9),false);
 assert.equal(Wayfinding.isExitOpen(10),true);
 assert.equal(Wayfinding.arrows(9).length,0);
 assert.ok(Wayfinding.arrows(10).length>=5);
 const last=Wayfinding.arrows(10).at(-1);
 assert.equal(last.join(','),'23,16,↙');
});

test('Story route hints update after official all-clear, and never force NPC dialogue',()=>{
 assert.match(Wayfinding.navigationHint('basement',9),/等候正式通知/);
 assert.match(Wayfinding.navigationHint('basement',10),/東南集合點/);
 assert.match(Wayfinding.navigationHint('relief',70),/東側連廊/);
 assert.match(Wayfinding.navigationHint('final',72),/道別不是必做/);
 assert.match(Wayfinding.navigationHint('hall',0),/較寬的樓梯口/);
});
