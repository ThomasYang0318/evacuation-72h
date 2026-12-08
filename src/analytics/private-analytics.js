'use strict';
/**
 * Anonymous aggregated game analytics; there is no public counter.
 * Analytics runs only on the explicitly allowed live GitHub Pages origin/path.
 * Never send names, inventory, conversation text, photos, or persistent IDs.
 */
class PrivateGameAnalytics {
 constructor(config,env=window){
  this.config=config;this.env=env;this.ready=false;this.scriptStarted=false;this.pending=[];
  this.allowedNames=new Set(['game_start','tutorial_complete','evacuation_complete','chapter_enter','game_complete','game_restart']);
  this.allowedChapters=new Set(['hall','stairs','basement','relief','final']);
 }
 hasConfig(){return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(this.config.websiteId||'');}
 isOptedOut(){try{return this.env.localStorage.getItem('evac72.stats.optout')==='1';}catch{return false;}}
 privacyBlocked(){
  const n=this.env.navigator||{};
  return n.doNotTrack==='1'||n.globalPrivacyControl===true;
 }
 isGameOrigin(){
  const loc=this.env.location||{};
  return loc.protocol==='https:'&&loc.hostname===this.config.hostname&&this.config.paths.includes(loc.pathname);
 }
 canTrack(){return this.hasConfig()&&this.isGameOrigin()&&!this.isOptedOut()&&!this.privacyBlocked();}
 device(){
  const w=this.env;
  const touch=w.matchMedia?.('(max-width: 740px), (pointer: coarse) and (max-width: 1100px)').matches||false;
  return !touch?'desktop':w.innerWidth>w.innerHeight?'mobile-landscape':'mobile-portrait';
 }
 init(){
  if(!this.canTrack()||this.scriptStarted)return false;
  this.scriptStarted=true;
  const doc=this.env.document,script=doc.createElement('script');
  script.src=this.config.trackerUrl;
  script.defer=true;
  script.dataset.websiteId=this.config.websiteId;
  // Explicit host for dynamically inserted trackers (recommended by Umami).
  script.dataset.hostUrl='https://cloud.umami.is';
  script.dataset.domains=this.config.hostname;
  script.dataset.excludeHash='true';
  script.onload=()=>{
   this.ready=typeof this.env.umami?.track==='function';
   if(this.ready&&this.canTrack())for(const event of this.pending.splice(0))this.dispatch(event);
   else this.pending=[];
  };
  script.onerror=()=>{this.ready=false;this.pending=[];};
  doc.head.appendChild(script);
  return true;
 }
 // Limit payload fields to content-neutral, enumerable game progress categories.
 sanitize(data={}){
  const clean={version:this.config.version,device:this.device()};
  if(this.allowedChapters.has(data.chapter))clean.chapter=data.chapter;
  if(typeof data.ending==='string'&&data.ending.length<=30&&/^[\p{L}\p{N}：·\s]+$/u.test(data.ending))clean.ending=data.ending;
  if(typeof data.late==='boolean')clean.late=data.late;
  if(typeof data.completed==='boolean')clean.completed=data.completed;
  return clean;
 }
 dispatch(event){
  if(!this.canTrack()||typeof this.env.umami?.track!=='function')return false;
  try{this.env.umami.track(event.name,event.data);return true;}catch{return false;}
 }
 track(name,data={}){
  if(!this.allowedNames.has(name)||!this.canTrack())return false;
  const event={name,data:this.sanitize(data)};
  if(!this.scriptStarted)this.init();
  if(this.ready)return this.dispatch(event);
  if(this.pending.length<20)this.pending.push(event);
  return true;
 }
 setOptOut(disabled){
  try{
   if(disabled)this.env.localStorage.setItem('evac72.stats.optout','1');
   else this.env.localStorage.removeItem('evac72.stats.optout');
  }catch{return false;}
  if(disabled)this.pending=[];
  else this.init();
  return true;
 }
 getPreferenceLabel(){
  if(!this.hasConfig()||!this.isGameOrigin())return '網站目前未啟用匿名遊玩統計';
  if(this.privacyBlocked())return '瀏覽器已要求不要追蹤，匿名統計不會啟用';
  return this.isOptedOut()?'已關閉匿名遊玩統計':'目前允許匿名遊玩統計';
 }
}
const siteAnalytics=new PrivateGameAnalytics(GAME_ANALYTICS_CONFIG);
siteAnalytics.init();
