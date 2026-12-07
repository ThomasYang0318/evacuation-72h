'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
function setupServices(){
 const context=vm.createContext({
  ITEMS:{water:{w:2},flash:{w:1},laptop:{w:4}},
  CAP:14,
  S:{bag:[],used:{},spent:{}},
  initialRunState:()=>({bag:[],used:{},spent:{},stats:{energy:100,health:100}}),
 });
 vm.runInContext(read('src/game-systems.js'),context);
 vm.runInContext(read('src/core/services.js')+'\nthis.__services={SessionStore,InventoryController,sessionStore,inventoryController};',context);
 return {context,...context.__services};
}
test('SessionStore never holds an old run after reset',()=>{
 const {sessionStore,inventoryController,context}=setupServices();
 const a=sessionStore.create();context.S=a;
 assert.equal(sessionStore.state,a);
 assert.equal(inventoryController.add('water'),true);
 const b=sessionStore.create();context.S=b;
 assert.notEqual(a,b);
 assert.deepEqual([...b.bag],[]);
 assert.equal(inventoryController.has('water'),false);
 assert.equal(sessionStore.version,2);
});
test('InventoryController enforces capacity and tracks consumed copies',()=>{
 const {inventoryController:inventory,context}=setupServices();
 assert.equal(inventory.has('water'),false);
 assert.equal(inventory.add('water'),true);
 assert.equal(inventory.add('water'),true);
 assert.equal(inventory.capacity(),4);
 inventory.record('water','送給鄰居',true,0);
 assert.equal(inventory.capacity(),2);
 assert.equal(context.S.spent.water,1);
 assert.deepEqual([...context.S.used.water],['送給鄰居']);
 assert.equal(inventory.has('water'),true,'one of two water bottles remains');
 for(let i=0;i<3;i++)assert.equal(inventory.add('laptop'),true);
 assert.equal(inventory.canAdd('laptop'),false);
});
test('Movement and Vitals controllers preserve 0-energy slow walking',()=>{
 let now=5000,uiUpdates=0;
 const S={phase:'prep',bag:[],stats:{health:100,energy:10},flags:{},steps:0,lastStep:-10000,exhausted:false,
  nextRestAt:0,walkingUntil:0,lastStaminaTick:0,staminaDrainCarry:0,px:5,py:5,storySteps:0};
 const context=vm.createContext({
  S,GameSystems:null,capacity:()=>14,document:{hidden:false},$:(id)=>id==='overlay'?{hidden:true}:{open:false},
  path:[],target:null,keys:{},oldMove:(dx,dy)=>{S.px+=dx;S.py+=dy;return true;},
  atDoor:()=>false,moveScene:()=>{},renderUI:()=>uiUpdates++,renderPlayerStatus:()=>{},
  performance:{now:()=>now},anim:{start:0,end:0},reduced:true,mode:'home',
  clamp:value=>Math.max(0,Math.min(100,value)),toast:()=>{},
 });
 vm.runInContext(read('src/game-systems.js')+'\nthis.__model=GameSystems;',context);
 vm.runInContext(read('src/systems/movement.js')+'\nthis.__controllers={move,changeStats,stepDelay,movementController,vitalsController};',context);
 const api=context.__controllers;
 api.changeStats({energy:-10});
 assert.equal(S.stats.energy,0);
 assert.equal(S.exhausted,true);
 const crossed=api.move(1,0);
 assert.equal(crossed,true,'stamina zero should slow movement but not stop walking');
 assert.equal(S.px,6);
 assert.ok(api.stepDelay()>1000);
 api.changeStats({energy:12});
 assert.equal(S.exhausted,false);
 assert.equal(S.stats.energy,12);
 assert.ok(uiUpdates>0);
});
