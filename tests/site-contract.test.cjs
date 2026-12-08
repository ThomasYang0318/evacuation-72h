'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const manifest=require('../src/manifest.cjs');
test('Ordered script and CSS dependency contracts',()=>{
 const html=read('index.html');
 const scripts=[...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1].replace(/^\.\//,''));
 const styles=[...html.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map(m=>m[1].replace(/^\.\//,''));
 assert.deepEqual(scripts,manifest.scripts);assert.deepEqual(styles,manifest.styles);
 for(const p of [...scripts,...styles])assert.ok(fs.statSync(path.join(root,p)).size>0);
 assert.equal(fs.existsSync(path.join(root,'src/game.js')),false);
 assert.equal(fs.existsSync(path.join(root,'styles/game.css')),false);
});
test('Functional boundaries are present',()=>{
 assert.match(read('src/core/bootstrap.js'),/const ITEMS=/);
 assert.match(read('src/data/quest-catalog.js'),/const QUESTS=/);
 assert.match(read('src/data/dialogues.js'),/const QUEST_DIALOGUE\s*=/);
 assert.match(read('src/scenes/manager.js'),/function setMap\(/);
 assert.match(read('src/systems/movement.js'),/function move\(/);
 assert.match(read('src/audio/audio.js'),/const gameAudio/);
 assert.match(read('src/world/incidents.js'),/function incidentTick/);
});
test('Historical versions are unmodified standalone HTML files',()=>{
 for(const v of ['v1.7','v1.8','v1.9']){
  const html=read('versions/'+v+'.html');
  assert.match(html,/<style\b/);assert.match(html,/<script>/);
  assert.doesNotMatch(html,/src\/game\.js/);
 }
});
test('No extra exit button and stair triggers on walking',()=>{
 const html=read('index.html'),move=read('src/systems/movement.js'),css=read('styles/overrides.css');
 assert.doesNotMatch(html,/id="finishprep"/);
 assert.match(css,/#interact\{display:none!important\}/);
 assert.match(move,/atDoor\(\)\)\{this\.state\.walkingUntil=0;finishPrep\(\)/);
 assert.match(move,/GameSystems\.PassageZones\.isStairTile/);
});

test('Ticker is initialized only after the boot scene is ready',()=>{
 const ticker=read('src/core/ticker.js'),entry=read('src/core/entry.js');
 assert.match(ticker,/class GameLoop/);
 assert.match(ticker,/function startGameTicker\(\)/);
 assert.match(entry,/resetState\(\);openGameEntry\(\);reflectAudioControls\(\);startGameTicker\(\);requestAnimationFrame\(draw\)/);
});

test('Production Umami ID is configured, but script only loads on the canonical website',()=>{
 const html=read('index.html'),config=read('src/analytics/config.js'),telemetry=read('src/analytics/private-analytics.js');
 const links=[...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
 const configIndex=links.indexOf('./src/analytics/config.js'),engineIndex=links.indexOf('./src/core/bootstrap.js');
 assert.ok(configIndex>=0&&configIndex<engineIndex);
 assert.match(config,/websiteId:'a209b55b-5865-4054-bd4a-562de759ad06'/);
 assert.match(telemetry,/privacyBlocked/);
 assert.match(telemetry,/allowedNames=new Set/);
 assert.doesNotMatch(html,/publicVisitorCount|visitorCounter|data-public-player-count/);
});

test('Autonomous world updates cannot overwrite the all-clear route hint',()=>{
 const world=read('src/world/citizens.js');
 assert.match(world,/const allClear=\(mode==='basement'&&S\.clock>=10\)/);
 assert.match(world,/GameSystems\.Wayfinding\.navigationHint\(mode,S\.clock\)/);
 assert.doesNotMatch(world,/可在此等候解除警報。/);
});
