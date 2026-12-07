#!/usr/bin/env node
'use strict';
// GitHub Actions: publish ONLY reproduced P0/P1/P2 browser findings and a coordinator digest.
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const json=path.join(root,process.env.PANEL_OUTPUT||'player-panel-artifacts','report.json');
if(!fs.existsSync(json)){console.log('No player report; skip Issue publication.');process.exit(0);}
const report=JSON.parse(fs.readFileSync(json,'utf8'));
const token=process.env.GITHUB_TOKEN,repo=process.env.GITHUB_REPOSITORY;
if(!token||!repo){console.log('Dry run: '+report.findings.length+' confirmed issues.');process.exit(0);}
const base='https://api.github.com/repos/'+repo;
const runUrl=(process.env.GITHUB_SERVER_URL||'https://github.com')+'/'+repo+'/actions/runs/'+process.env.GITHUB_RUN_ID;
async function api(method,endpoint,data){
 const r=await fetch(base+endpoint,{method,headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28','Content-Type':'application/json'},body:data?JSON.stringify(data):undefined});
 if(!r.ok)throw Error(method+' '+endpoint+' HTTP '+r.status+' '+(await r.text()).slice(0,350));
 return r.json();
}
const boardMarker='<!-- player-panel-coordinator -->';
(async()=>{
 const open=[];
 for(let page=1;page<=4;page++){
  const data=await api('GET','/issues?state=open&per_page=100&page='+page);
  open.push(...data.filter(i=>!i.pull_request));
  if(data.length<100)break;
 }
 let board=open.find(i=>(i.body||'').includes(boardMarker));
 if(!board){
  board=await api('POST','/issues',{title:'[Player Panel] 不同興趣玩家評審總控台（電腦／手機分測）',
   body:boardMarker+'\n## 玩家研究統籌\n七種模擬玩家視角，分三種裝置的截圖與可重現問題。\n\n請依 agents/player-research/PROTOCOL.md 執行：蒐集 → 去重 → 分派劇情／UX／美術／國防內容／遊戲系統 Agent → PR → 同裝置驗收。\n\n自動化模擬不是實際招募真人，也不會自動啟動 Copilot LLM；主觀美術、劇情及合理性須由對應評審角色另外回填。'});
  open.push(board);
 }
 let created=0;
 for(const f of report.findings.filter(x=>['P0','P1','P2'].includes(x.severity))){
  const marker='<!-- player-panel:'+f.id+' -->';
  if(open.some(i=>(i.body||'').includes(marker)))continue;
  const title='[Player Panel]['+f.device+']['+f.severity+']['+f.persona+'] '+f.stage;
  const body=[
   marker,'## 交給 '+f.ownerAgent,'',
   '- 測試版本：'+report.commit,
   '- 玩家取向：'+f.persona,
   '- 裝置（必須分別回歸）：'+f.device,
   '- 嚴重度：'+f.severity,
   '- 情境：'+f.stage,
   '- 證據等級：'+f.confidence+'（腳本模擬，不是人類問卷）',
   '- 觀測：'+f.actual,
   '- 預期：'+f.expected,
   '- 截圖與報告：'+runUrl,
   '- 驗收：'+f.acceptance,'',
   '## 重現操作',...f.steps.map((s,i)=>(i+1)+'. '+s),'',
   '請由負責 Agent 開修復 PR，回填桌面與手機分別驗收的結果。'
  ].join('\n');
  const issue=await api('POST','/issues',{title,body});
  open.push(issue);created++;console.log('Created #'+issue.number);
 }
 const fingerprint='<!-- player-panel-run:'+report.commit+':'+process.env.GITHUB_RUN_ID+' -->';
 const comments=await api('GET','/issues/'+board.number+'/comments?per_page=100');
 if(!comments.some(c=>(c.body||'').includes(fingerprint))){
  const desktop=report.cases.filter(x=>x.device==='desktop').length,
    portrait=report.cases.filter(x=>x.device==='mobile-portrait').length,
    landscape=report.cases.filter(x=>x.device==='mobile-landscape').length;
  const summary=[fingerprint,'## 分裝置玩家模擬報告',
   '版本 '+report.commit+'，'+report.generatedAt,
   '- Desktop：'+desktop+' 個獨立情境',
   '- Mobile Portrait：'+portrait+' 個獨立情境',
   '- Mobile Landscape：'+landscape+' 個獨立情境',
   '- 可重現問題：'+report.findings.length+'，新建立 Issue：'+created,
   '- 截圖、JSON、Markdown：'+runUrl,
   '',
   '主觀評分尚待七位 GitHub Custom Agent（或真人）逐一看圖／實際操作後回填。已建立的問題不等於已完成修復。'].join('\n');
  await api('POST','/issues/'+board.number+'/comments',{body:summary});
 }
 console.log('Panel board #'+board.number+', created '+created+' findings.');
})().catch(e=>{console.error(e.stack||String(e));process.exitCode=1});
