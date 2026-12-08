'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const id='23456789-1234-4234-a234-123456789abc';
const liveID='a209b55b-5865-4054-bd4a-562de759ad06';
function createTracker({active=false,host='thomasyang0318.github.io',path='/evacuation-72h/',optOut=false,dnt=false,portrait=false}={}){
 const scripts=[],sent=[],store=new Map(optOut?[['evac72.stats.optout','1']]:[]);
 const storage={getItem:key=>store.get(key)||null,setItem:(k,v)=>store.set(k,v),removeItem:key=>store.delete(key)};
 const win={
  navigator:{doNotTrack:dnt?'1':'0',globalPrivacyControl:false},
  location:{protocol:host==='localhost'?'http:':'https:',hostname:host,pathname:path},
  matchMedia:()=>({matches:portrait}),innerWidth:portrait?390:1366,innerHeight:portrait?844:768,
  localStorage:storage,document:{createElement:tag=>({tagName:tag,dataset:{}}),head:{appendChild:node=>scripts.push(node)}}
 };
 const context=vm.createContext({window:win});
 const config=read('src/analytics/config.js').replace(/websiteId:'[^']*'/,active?"websiteId:'"+id+"'":"websiteId:''");
 vm.runInContext(config,context);
 vm.runInContext(read('src/analytics/private-analytics.js')+'\nthis.__analytics=siteAnalytics;',context);
 return {tracker:context.__analytics,scripts,sent,window:win,storage,
  loadScript:()=>{win.umami={track:(...args)=>sent.push(args)};scripts.at(-1).onload();}};
}
test('Owner-provided Umami Website ID is deployed to production configuration',()=>{
 const source=read('src/analytics/config.js');
 assert.match(source,/websiteId:'a209b55b-5865-4054-bd4a-562de759ad06'/);
 assert.match(source,/version:'v2\.2'/);
 assert.match(source,/cloud\.umami\.is\/script\.js/);
});
test('Simulated missing website ID means no analytics network requests',()=>{
 const a=createTracker();
 assert.equal(a.tracker.hasConfig(),false);
 assert.equal(a.tracker.canTrack(),false);
 assert.equal(a.scripts.length,0);
 assert.equal(a.tracker.track('game_start'),false);
});
test('Only the real game root is measured, never CI, localhost or old versions',()=>{
 for(const variation of [{host:'localhost'},{host:'example.org'},{path:'/evacuation-72h/versions/v2.0.html'}]){
  const a=createTracker({active:true,...variation});
  assert.equal(a.scripts.length,0);
  assert.equal(a.tracker.track('game_start'),false);
 }
});
test('Allowed game events are queued, typed and anonymized',()=>{
 const a=createTracker({active:true});
 assert.equal(a.scripts.length,1);
 assert.equal(a.scripts[0].dataset.websiteId,id);
 assert.equal(a.scripts[0].dataset.hostUrl,'https://cloud.umami.is');
 assert.equal(a.tracker.track('game_start',{email:'secret@example.com',bag:['plush'],chapter:'basement',late:false}),true);
 assert.equal(a.tracker.track('page_fake',{email:'do-not-send'}),false);
 assert.equal(a.sent.length,0);
 a.loadScript();
 assert.equal(a.sent.length,1);
 assert.equal(a.sent[0][0],'game_start');
 const payload=a.sent[0][1];
 assert.equal(payload.version,'v2.2');
 assert.equal(payload.device,'desktop');
 assert.equal(payload.chapter,'basement');
 assert.equal(payload.late,false);
 assert.equal(Object.prototype.hasOwnProperty.call(payload,'email'),false);
 assert.equal(Object.prototype.hasOwnProperty.call(payload,'bag'),false);
});
test('DNT or explicit opt-out disables transmission without storing identity',()=>{
 const dnt=createTracker({active:true,dnt:true});
 assert.equal(dnt.tracker.canTrack(),false);
 assert.equal(dnt.scripts.length,0);
 const a=createTracker({active:true,portrait:true});
 a.loadScript();
 assert.equal(a.tracker.device(),'mobile-portrait');
 assert.equal(a.tracker.setOptOut(true),true);
 assert.equal(a.tracker.isOptedOut(),true);
 assert.equal(a.tracker.track('game_start'),false);
 assert.equal(a.sent.length,0);
 assert.equal(a.tracker.setOptOut(false),true);
 assert.equal(a.tracker.track('game_start'),true);
 assert.equal(a.sent.length,1);
 assert.equal(a.storage.getItem('evac72.stats.optout'),null,'the preference is cleared; no user identifier is stored');
});
