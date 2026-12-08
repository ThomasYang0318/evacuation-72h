// A smoke-level, browser-executed check of the independently configured device UIs.
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');
const output=path.join(root,'test-artifacts');
fs.mkdirSync(output,{recursive:true});
const types={'.html':'text/html;charset=utf-8','.css':'text/css;charset=utf-8','.js':'application/javascript;charset=utf-8'};
const server=http.createServer((req,res)=>{
 let rel;
 try{rel=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname).replace(/^\/+/, '')||'index.html';}catch{res.writeHead(400).end();return;}
 const filename=path.resolve(root,rel);
 if(filename!==root&&!filename.startsWith(root+path.sep)){res.writeHead(403).end();return;}
 fs.readFile(filename,(err,data)=>{
  if(err){res.writeHead(404).end('Not found');return;}
  res.setHeader('Content-Type',types[path.extname(filename)]||'application/octet-stream');
  res.end(data);
 });
});
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const port=server.address().port;
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 const run=async({label,viewport,mobile,landscape=false})=>{
  const context=await browser.newContext({viewport,isMobile:mobile,hasTouch:mobile,deviceScaleFactor:mobile?2:1});
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(String(e)));
  page.on('response',r=>{if(r.status()>=400&&r.url().startsWith('http://127.0.0.1'))errors.push(r.status()+' '+r.url());});
  await page.goto('http://127.0.0.1:'+port+'/',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>document.getElementById('dialogTitle')?.textContent.includes('撤離倒數'),{timeout:15000});
  assert.equal(await page.locator('#finishprep').count(),0);
  assert.equal(await page.locator('#interact').isVisible(),false,'unused desktop/touch tutorial pickup control');
  if(landscape){
   const wide=await page.evaluate(()=>document.querySelector('.game-stage').classList.contains('touch-wide'));
   assert.equal(wide,true,'landscape phone must use split layout');
  }
  await page.locator('[data-action="tutorial"]').click();
  await page.locator('[data-ack-prep="practice"]').click();
  await page.evaluate(()=>advance(1));
  const copy=await page.locator('#stepCopy').textContent();
  assert.match(copy,mobile?/點亮起的地板/:/WASD/);
  await page.screenshot({path:path.join(output,label+'-tutorial.png'),fullPage:false});
  const state=await page.evaluate(()=>{
   tutorialStep=7;startPrep();
   const d=currentHome.door;
   const neighbor=[[0,-1],[1,0],[-1,0],[0,1]].find(([dx,dy])=>pass(d.x+dx,d.y+dy));
   if(!neighbor)return {fail:'door neighbor missing'};
   S.px=d.x+neighbor[0];S.py=d.y+neighbor[1];S.lastStep=performance.now()-10000;
   resetMotion();
   const crossed=move(-neighbor[0],-neighbor[1]);
   return {crossed,phase:S.phase,scene:mode};
  });
  assert.equal(state.crossed,true,'door step should be walkable');
  assert.equal(state.phase,'story','door should auto-finish preparation');
  assert.equal(state.scene,'hall','door should lead to 5F hall');
  await page.screenshot({path:path.join(output,label+'-5f.png'),fullPage:false});
  const stair=await page.evaluate(()=>{
   S.px=21;S.py=9;S.lastStep=performance.now()-10000;resetMotion();
   const entered=move(0,-1);
   return {entered,scene:mode};
  });
  assert.equal(stair.entered,true);
  assert.equal(stair.scene,'stairs','wide 5F stair entrance must switch scenes');
  const b1=await page.evaluate(()=>{
   moveScene('basement',2);
   const before=GameSystems.Wayfinding.arrows(S.clock).length;
   S.clock=10;renderUI();
   const after=GameSystems.Wayfinding.arrows(S.clock).length;
   return {before,after,scene:mode};
  });
  assert.equal(b1.scene,'basement');
  assert.equal(b1.before,0,'B1 should not direct escape before clearance');
  assert.ok(b1.after>0,'B1 should point to SE exit when all-clear');
  const guidance=await page.locator('#hint').textContent();
  assert.match(guidance,/東南集合點/,'B1 route hint: '+JSON.stringify(await page.evaluate(()=>({hint:document.getElementById('hint').textContent,mode,clock:S.clock,phase:S.phase,near:nearest()?.id||null,expected:GameSystems.Wayfinding.navigationHint(mode,S.clock)}))));
  await page.screenshot({path:path.join(output,label+'-b1.png'),fullPage:false});
  // Deep-regression checks exercise the actual controllers and an optional quest.
  if(!mobile){
   const story=await page.evaluate(()=>{
    const controllerTypes={
     session:sessionStore instanceof SessionStore,
     inventory:inventoryController instanceof InventoryController,
     movement:movementController instanceof MovementController,
     vitals:vitalsController instanceof VitalsController,
     scene:sceneManager instanceof SceneManager,
     render:sceneRenderer instanceof SceneRenderer,
     dialogue:dialogueManager instanceof DialogueManager,
     quest:questController instanceof QuestController,
     input:inputController instanceof InputController,
     loop:gameLoop instanceof GameLoop
    };
    resetState();
    const first=S,initialVersion=sessionStore.version;
    S.phase='story';S.clock=2;S.pool=['kidToy','kidReunion'];S.done=[];S.bag=['plush','water'];
    S.packed=[...S.bag];
    setMap('basement');
    showQuest(byID('kidToy'));
    const offered=[...ongoingTalk.choices.keys()];
    choose(0); // Give the teddy bear to the child with persistent inventory consumption.
    const gaveBear={spent:S.spent.plush,hasBear:has('plush'),flag:S.flags.bear,done:S.done.includes('kidToy')};
    closeDialog();
    setMap('relief');
    const reunion=questConversation(byID('kidReunion')).opening;
    S.done=[];S.flags.bear=false;
    const stranger=questConversation(byID('kidReunion')).opening;
    resetState();
    return {controllerTypes,offered,gaveBear,reunion,stranger,
      sessionChanged:S!==first,sessionMatches:sessionStore.state===S,
      versionAdvanced:sessionStore.version>initialVersion};
   });
   assert.ok(Object.values(story.controllerTypes).every(Boolean),'all major classes must own runtime instances');
   assert.ok(story.offered.includes(0),'teddy bear choice must be available');
   assert.equal(story.gaveBear.spent,1);
   assert.equal(story.gaveBear.hasBear,false);
   assert.equal(story.gaveBear.flag,true);
   assert.equal(story.gaveBear.done,true);
   assert.match(story.reunion,/熊熊/);
   assert.match(story.stranger,/你好，我叫小晴/);
   assert.ok(story.sessionChanged&&story.sessionMatches&&story.versionAdvanced);
   process.stdout.write('PASS deep-controllers-and-story '+JSON.stringify(story.gaveBear)+'\n');
  }
  // New v2.1 accessibility and privacy checks, separately for each viewport.
  const privacy=await page.evaluate(()=>{
    const config=siteAnalytics.hasConfig();
    const local=siteAnalytics.canTrack();
    return {config,local,externalScript:!!document.querySelector('script[src="https://cloud.umami.is/script.js"]'),
      counter:!!document.querySelector('#publicVisitorCount,#visitorCounter,[data-public-player-count]')};
  });
  assert.equal(privacy.config,false,'owner must configure analytics before collection begins');
  assert.equal(privacy.local,false,'CI/localhost never collects player traffic');
  assert.equal(privacy.externalScript,false,'no third-party requests before setup');
  assert.equal(privacy.counter,false,'private analytics never prints public totals');
  const opener=mobile?'touchMenu':'help';
  await page.evaluate(id=>{closeDialog();const b=document.getElementById(id);b.focus();help();},opener);
  const helpText=await page.locator('#dialog').textContent();
  assert.match(helpText,mobile?/手機：點地板移動/:/電腦：WASD/);
  assert.match(helpText,/隱私與遊玩統計/);
  await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(()=>document.querySelector('#dialog').contains(document.activeElement)),true,
    'Tab must remain in open dialog');
  await page.keyboard.press('Shift+Tab');
  assert.equal(await page.evaluate(()=>document.querySelector('#dialog').contains(document.activeElement)),true,
    'Reverse Tab must remain in open dialog');
  assert.equal(await page.evaluate(()=>focusBeforeOverlay?.id),opener,'modal should remember its visible opener');
  await page.locator('#dialog [data-action="close"]').click();
  assert.equal(await page.evaluate(()=>document.activeElement?.id),opener,
    'Closing the modal should restore focus to the help button');
  assert.deepEqual(errors,[],'no console page errors or failed local resources');
  await context.close();
  process.stdout.write('PASS '+label+' '+JSON.stringify({tutorial:copy.slice(0,45),door:state.scene,stairs:stair.scene,b1:b1.after})+'\n');
 };
 try{
  await run({label:'desktop-1366',viewport:{width:1366,height:768},mobile:false});
  await run({label:'mobile-portrait-393',viewport:{width:393,height:852},mobile:true});
  await run({label:'mobile-landscape-844',viewport:{width:844,height:390},mobile:true,landscape:true});
 }finally{
  await browser.close();
 }
})().catch(err=>{console.error(err.stack||String(err));process.exitCode=1;}).finally(()=>server.close());
