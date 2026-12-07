#!/usr/bin/env node
'use strict';
// Synthetic player-persona browser sessions, not human interviews or autonomous LLM opinions.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),panel=require('../agents/player-research/panel.json');
const out=path.join(root,process.env.PANEL_OUTPUT||'player-panel-artifacts');
const shots=path.join(out,'screenshots');fs.mkdirSync(shots,{recursive:true});
const mime={'.html':'text/html;charset=utf-8','.css':'text/css;charset=utf-8','.js':'application/javascript;charset=utf-8','.json':'application/json;charset=utf-8'};
const server=http.createServer((req,res)=>{
 let u;try{u=decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/+/,'')||'index.html';}
 catch{res.writeHead(400).end();return;}
 const file=path.resolve(root,u);
 if(file!==root&&!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
 fs.readFile(file,(err,buf)=>{if(err){res.writeHead(404).end('Not found');return;}res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');res.end(buf);});
});
const report={schemaVersion:1,generatedAt:new Date().toISOString(),commit:process.env.GITHUB_SHA||'local',
 evidenceType:'scripted browser personas (NOT human participants or independently launched LLM agents)',
 cases:[],findings:[],manualReviewRequired:true};
function finding(c,slug,severity,stage,actual,expected,steps){
 return {id:'PLAYER-'+c.device+'-'+c.persona+'-'+slug,device:c.device,persona:c.persona,severity,
  confidence:'verified-scripted-browser',stage,actual,expected,steps,ownerAgent:c.ownerAgent,
  evidence:[...c.screenshots],acceptance:'相同裝置重新測試並提供修正前後截圖'};
}
async function run(browser,persona,device,url){
 const c={caseId:persona.id+'-'+device.id,device:device.id,deviceLabel:device.label,persona:persona.id,
  personaName:persona.name,ownerAgent:persona.owner,viewport:{width:device.width,height:device.height},
  tests:[],screenshots:[],notes:[],subjectiveScore:null,subjectiveQuestions:persona.questions,issues:[],
  simulated:true,scenarioSetup:'界面按鈕實際點擊；長距離移動和劇情分支使用明確標記的程式狀態設定'};
 const ctx=await browser.newContext({viewport:{width:device.width,height:device.height},isMobile:device.isMobile,hasTouch:device.hasTouch,deviceScaleFactor:device.isMobile?2:1});
 const page=await ctx.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(String(e)));
 page.on('response',r=>{if(r.status()>=400&&r.url().startsWith(url))errors.push('HTTP '+r.status()+' '+r.url());});
 async function snapshot(stage){
  const name=c.caseId+'-'+stage+'.png';
  await page.screenshot({path:path.join(shots,name),animations:'disabled'});
  c.screenshots.push('screenshots/'+name);
 }
 function verify(slug,ok,actual,expected,severity,stage,steps){
  c.tests.push({id:slug,pass:!!ok,actual:String(actual)});
  if(!ok)c.issues.push(finding(c,slug,severity,stage,String(actual),expected,steps));
 }
 try{
  await page.goto(url,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>document.getElementById('dialogTitle')?.textContent.includes('撤離倒數'),{timeout:15000});
  await snapshot('intro');
  const home=await page.evaluate(()=>({tutorial:!!document.querySelector('[data-action="tutorial"]'),exit:!!document.getElementById('finishprep'),
   wide:document.documentElement.scrollWidth>innerWidth+3,device:phoneLayout.matches?'touch':'keyboard'}));
  verify('intro-entry',home.tutorial,JSON.stringify(home),'初始畫面有教學入口','P1','開場',['開啟遊戲']);
  verify('no-extra-exit-button',!home.exit,String(home.exit),'不需額外前往大門按鈕','P2','開場',['開啟遊戲']);
  verify('no-horizontal-overflow',!home.wide,String(home.wide),'無水平溢出','P2','開場',['開啟遊戲']);
  verify('correct-device',home.device===(device.isMobile?'touch':'keyboard'),home.device,'依裝置預設輸入方式','P1','開場',['開啟遊戲']);
  await page.locator('[data-action="tutorial"]').click();
  if(persona.id==='realism'||persona.id==='education'){
   const rewind=await page.locator('#prepTimeShift').textContent();
   c.notes.push({stage:'防空警報',text:rewind});
   verify('alarm-is-preview',rewind.includes('警報前一分鐘')||rewind.includes('倒回'),rewind,'真實警報前後的時間差清楚','P1','情境預告',['開始教學','觀看警報通知']);
  }
  await page.locator('[data-ack-prep="practice"]').click();
  await page.locator('#practiceMovement').click();
  const text=await page.locator('#stepCopy').textContent();
  verify('tutorial-mode',device.isMobile?text.includes('點亮起的地板'):text.includes('WASD'),text,'手機教觸控、桌面教 WASD','P1','新手教學',['進入教學','點練習移動']);
  await snapshot('tutorial');
  const prep=await page.evaluate(()=>{
   tutorialStep=7;startPrep();
   const d=currentHome.door;
   const v=[[0,-1],[1,0],[-1,0],[0,1]].find(([dx,dy])=>pass(d.x+dx,d.y+dy));
   if(!v)return {ok:false,why:'door unreachable'};
   S.px=d.x+v[0];S.py=d.y+v[1];S.lastStep=performance.now()-10000;resetMotion();
   return {ok:move(-v[0],-v[1]),mode,phase:S.phase};
  });
  verify('door-crossing',prep.ok&&prep.mode==='hall'&&prep.phase==='story',JSON.stringify(prep),'走到住宅門口自動進五樓','P1','整備與撤離',['教學完成','開始整備','走到大門']);
  await page.evaluate(()=>dismissPassageCard());
  await snapshot('hall');
  const stair=await page.evaluate(()=>{
   S.px=21;S.py=9;S.lastStep=performance.now()-10000;resetMotion();
   return {ok:move(0,-1),mode};
  });
  verify('wide-stair-entry',stair.ok&&stair.mode==='stairs',JSON.stringify(stair),'進入多格樓梯口即可換場','P1','五樓',['抵達五樓','從樓梯前方進入']);
  const b1=await page.evaluate(()=>{
   moveScene('basement',2);
   const before=GameSystems.Wayfinding.arrows(S.clock).length;
   S.clock=10;renderUI();
   return {before,after:GameSystems.Wayfinding.arrows(S.clock).length};
  });
  verify('b1-arrow-time',b1.before===0&&b1.after>0,JSON.stringify(b1),'警報解除前不引導離開；解除後有東南出口指向','P1','B1',['進入 B1','比較解除警報前後']);
  await page.evaluate(()=>dismissPassageCard());
  await snapshot('b1');
  if(['story','realism'].includes(persona.id)){
   const plot=await page.evaluate(()=>{
    resetState();S.phase='story';S.pool=['kidToy','kidReunion'];S.done=[];S.bag=['plush','water'];S.packed=[...S.bag];S.clock=2;setMap('basement');
    showQuest(byID('kidToy'));choose(0);
    const gift={spent:S.spent.plush||0,has:has('plush'),flag:!!S.flags.bear};closeDialog();
    setMap('relief');const familiar=questConversation(byID('kidReunion')).opening;
    S.done=[];S.flags.bear=false;const stranger=questConversation(byID('kidReunion')).opening;
    return {gift,familiar,stranger};
   });
   verify('bear-transfer',plot.gift.spent===1&&!plot.gift.has&&plot.gift.flag,JSON.stringify(plot.gift),'玩偶送出後從背包移除','P1','角色道具',['攜帶玩偶','在地下室送給小晴','檢查背包']);
   verify('kid-memory',plot.familiar.includes('熊熊')&&plot.stranger.includes('你好，我叫小晴'),
    JSON.stringify({familiar:plot.familiar,stranger:plot.stranger}),'初見與重逢台詞分支一致','P1','人物關係',['比較未相識和已送熊支線']);
  }
  if(['visual','accessibility'].includes(persona.id)){
   const a=await page.evaluate(()=>{
    const box=id=>{const e=document.getElementById(id);if(!e)return null;const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height};};
    const x=box('playerStatus'),y=box('mapOverview');
    const overlap=x&&y&&Math.min(x.x+x.w,y.x+y.w)>Math.max(x.x,y.x)&&Math.min(x.y+x.h,y.y+y.h)>Math.max(x.y,y.y);
    const small=[...document.querySelectorAll('button')].filter(e=>{
     const r=e.getBoundingClientRect(),css=getComputedStyle(e);
     return r.width>0&&r.height>0&&r.x>=0&&r.y>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&!e.disabled&&css.visibility!=='hidden'&&(r.width<44||r.height<44);
    }).map(e=>({name:e.id||e.textContent.trim().slice(0,12),w:Math.round(e.getBoundingClientRect().width),h:Math.round(e.getBoundingClientRect().height)}));
    return {overlap,horizontalOverflow:document.documentElement.scrollWidth>innerWidth+3,small};
   });
   c.notes.push({stage:'B1 版面',measurement:a});
   verify('hud-minimap',!a.overlap,JSON.stringify(a),'右下小地圖與狀態條不應重疊','P2','B1 UI',['進入 B1','觀察 HUD 和小地圖']);
   verify('scene-width',!a.horizontalOverflow,JSON.stringify(a),'無水平溢出','P2','B1 UI',['觀察場景版面']);
   if(persona.id==='accessibility'&&device.isMobile&&a.small.length){
    c.issues.push(finding(c,'mobile-tap-area','P2','手機點按','低於 44px 的按鈕：'+JSON.stringify(a.small.slice(0,8)),
     '主要觸控按鈕應有約 44×44 px 觸控區域',['進入 B1','檢查實際可見按鈕尺寸']));
   }
  }
  // Later chapters are scenario-assisted coverage, not a claim of natural full playthrough.
  const relief=await page.evaluate(()=>{
   resetState();S.phase='story';S.clock=70;S.intake={water:70,meal:70};
   S.bag=['water'];S.packed=[...S.bag];S.scenario='rain';
   setMap('relief');renderUI();
   return {scene:mode,phase:S.phase};
  });
  verify('relief-scene',relief.scene==='relief'&&relief.phase==='story',JSON.stringify(relief),
   '救濟站場景能載入','P1','救濟站',['從 B1 依指引前往救濟站']);
  await snapshot('relief');
  const ending=await page.evaluate(()=>{
   S.clock=70;S.intake={water:70,meal:70};moveScene('final',72);dismissPassageCard();
   if(mode==='final')end(false);
   return {scene:mode,phase:S.phase,outcome:S.outcome};
  });
  verify('ending-scene',ending.scene==='final'&&ending.phase==='end',JSON.stringify(ending),
   '中庭可以觸發結局與回顧','P1','中庭與結局',['通過救濟站','前往中庭','觸發結局']);
  await snapshot('ending');
  if(persona.id==='visual')c.notes.push({stage:'視覺評審',text:'已收集開場、教學、五樓及 B1 截圖；需人工或可觀圖的 AI 評估畫面質感、角色與場景層級。'});
  if(persona.id==='newcomer')c.notes.push({stage:'首次玩家',text:'使用程式快速設定中段場景；不是首次真人從頭完整通關，需手動補評。'});
  if(persona.id==='education')c.notes.push({stage:'國防教育',text:'現實防災知識與資料出處仍需內容 Agent 逐條核對。'});
 }catch(e){
  c.issues.push(finding(c,'runtime-exception','P1','自動測試',String(e.stack||e),'遊戲情境能完整執行',['重跑 '+c.caseId]));
 }finally{
  if(errors.length)c.issues.push(finding(c,'page-errors','P1','瀏覽器程式',errors.join('\n'),'無 JavaScript 錯誤或本地資源失敗',['啟動遊戲並查看 Console']));
  c.passed=c.issues.length===0;
  await ctx.close();
 }
 return c;
}
function markdown(){
 const a=['# 玩家研究統籌 Agent 首輪回報','',
  '> 七種「合成玩家角色」各自啟動獨立瀏覽器環境，不代表真人受試者或七個已自動啟動的 LLM。主觀感受欄位保留待評，不以程式通過數冒充美術／劇情評價。','',
  '- Commit：'+report.commit,'- 執行：'+report.generatedAt,'- 獨立情境：'+report.cases.length+' 次','- 可重現問題：'+report.findings.length+' 件',''];
 for(const d of panel.devices){
  a.push('## '+d.label+'（'+d.width+'×'+d.height+'）','','| 玩家評審 | 自動檢查通過 | 有證據問題 | 美術／劇情等主觀評分 |','|---|---:|---:|---|');
  for(const c of report.cases.filter(x=>x.device===d.id))
   a.push('| '+c.personaName+' | '+c.tests.filter(x=>x.pass).length+'／'+c.tests.length+' | '+c.issues.length+' | 待獨立評審 |');
  a.push('');
 }
 a.push('## 分派給開發 Agent 的問題','');
 if(!report.findings.length)a.push('本輪自動情境未找到可重現 P0–P2 問題；這不能推論玩家主觀滿意度。');
 for(const f of report.findings){
  a.push('### '+f.id+'（'+f.severity+'）→ '+f.ownerAgent,'- 裝置：'+f.device,'- 階段：'+f.stage,'- 實際：'+f.actual,
   '- 預期：'+f.expected,'- 截圖：'+f.evidence.join('、'),'');
 }
 a.push('## 需要各角色另外評審的問題','');
 for(const p of panel.personas){a.push('### '+p.name+' → '+p.owner);for(const q of p.questions)a.push('- [ ] '+q);a.push('');}
 a.push('## 修復循環','','研究統籌確認證據 → 開 GitHub Issue → 領域 Agent 修復 → PR → 三種裝置分開重測 → 驗證關閉。');
 return a.join('\n')+'\n';
}
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const url='http://127.0.0.1:'+server.address().port+'/';
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 try{
  for(const d of panel.devices)for(const p of panel.personas){
   const c=await run(browser,p,d,url);
   report.cases.push(c);report.findings.push(...c.issues);
   console.log((c.passed?'PASS ':'FAIL ')+c.caseId+' '+c.tests.filter(t=>t.pass).length+'/'+c.tests.length+' issues='+c.issues.length);
  }
 }finally{await browser.close();await new Promise(resolve=>server.close(resolve));}
 fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n');
 fs.writeFileSync(path.join(out,'report.md'),markdown());
 console.log('SYNTHETIC PLAYER PANEL: '+report.cases.length+' cases, '+report.findings.length+' issues');
 if(report.findings.some(x=>['P0','P1'].includes(x.severity)))process.exitCode=1;
})().catch(e=>{console.error(e.stack||String(e));server.close();process.exitCode=1});
