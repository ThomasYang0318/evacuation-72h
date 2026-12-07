'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const config=JSON.parse(read('agents/player-research/panel.json'));
test('Player agent roster includes seven unique interest types',()=>{
 assert.equal(config.personas.length,7);
 assert.equal(new Set(config.personas.map(p=>p.id)).size,7);
 for(const id of ['story','gameplay','visual','realism','newcomer','accessibility','education'])
  assert.ok(config.personas.some(p=>p.id===id));
 for(const p of config.personas){
  assert.equal(p.targets.length,3);
  assert.ok(p.questions.length>=4);
  assert.ok(p.owner);
  assert.ok(fs.existsSync(path.join(root,'.github/agents/player-'+p.id+'.agent.md')));
 }
});
test('Desktop and mobile test records cannot be merged',()=>{
 assert.deepEqual(config.devices.map(d=>d.id),['desktop','mobile-portrait','mobile-landscape']);
 assert.ok(config.devices[0].isMobile===false);
 assert.ok(config.devices[1].isMobile&&config.devices[2].isMobile);
 const combos=config.personas.flatMap(p=>config.devices.map(d=>p.id+'-'+d.id));
 assert.equal(combos.length,21);
 assert.equal(new Set(combos).size,21);
});
test('Coordinator, fix router, evidence schema and automation exist',()=>{
 const coordinator=read('.github/agents/player-research-coordinator.agent.md');
 const protocol=read('agents/player-research/PROTOCOL.md');
 const workflow=read('.github/workflows/player-panel.yml');
 const runner=read('tools/player-panel.cjs');
 const publisher=read('tools/publish-player-panel.cjs');
 assert.match(coordinator,/桌面與手機必須完全分開/);
 assert.match(protocol,/不能自動斷言/);
 assert.match(workflow,/workflow_dispatch/);
 assert.match(workflow,/cron:/);
 assert.match(runner,/subjectiveScore:null/);
 assert.match(publisher,/issues/);
 assert.ok(fs.existsSync(path.join(root,'.github/agents/player-fix-orchestrator.agent.md')));
});
