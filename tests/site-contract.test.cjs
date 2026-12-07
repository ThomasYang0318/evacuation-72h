'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.join(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');

test('published HTML loads scoped game files in correct order',()=>{
 const html=read('index.html');
 const actual=[...html.matchAll(/<script\s+src="([^"]+)"/g)].map(x=>x[1]);
 assert.deepEqual(actual,['./src/game-systems.js','./src/game.js','./src/mobile-shell.js']);
 assert.match(html,/href="\.\/styles\/game\.css"/);
 assert.doesNotMatch(html,/<style\b/);
});

test('historical v1.9 remains standalone',()=>{
 const archived=read('versions/v1.9.html');
 assert.match(archived,/<style\b/);
 assert.match(archived,/const GameSystems=/);
 assert.match(archived,/<script>/);
 assert.doesNotMatch(archived,/src\/game\.js/);
});

test('extra door and pickup action controls are absent from preparations',()=>{
 const html=read('index.html'),css=read('styles/game.css'),code=read('src/game.js');
 assert.doesNotMatch(html,/id="finishprep"/);
 assert.match(css,/\#interact\{display:none!important\}/);
 assert.match(code,/atDoor\(\)\)\{S\.walkingUntil=0;finishPrep\(\)/);
});

test('5F stair and B1 direction handling are wired into rendering',()=>{
 const game=read('src/game.js');
 assert.match(game,/GameSystems\.PassageZones\.isStairTile/);
 assert.match(game,/GameSystems\.PassageZones\.isStairTap/);
 assert.match(game,/paintOpenStairs\(\)/);
 assert.match(game,/paintB1Directions\(\)/);
 assert.match(game,/GameSystems\.Wayfinding\.isExitOpen/);
});
