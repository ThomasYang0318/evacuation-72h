'use strict';

'use strict';

const $=id=>document.getElementById(id), T=32,W=26,H=19,CAP=14;
const sceneSurface=$('mapSurface'), sceneContext=sceneSurface.getContext('2d');
let ctx=sceneContext;
const ITEMS={water:{n:'飲用水',w:2,c:'水與食物',desc:'安全飲水，應依個人需求準備。',color:'#70adcc',type:'bottle'},food:{n:'即食乾糧',w:2,c:'水與食物',desc:'常溫保存、不需烹煮的食物。',color:'#c7a66d',type:'food'},snack:{n:'能量點心',w:1,c:'水與食物',desc:'適合補充能量的點心。',color:'#ad7951',type:'food'},flash:{n:'手電筒',w:1,c:'照明',desc:'自備電池的照明工具。',color:'#e8ca6f',type:'flash'},radio:{n:'可攜式收音機',w:2,c:'通訊',desc:'無網路時可接收廣播資訊。',color:'#85a9a2',type:'radio'},power:{n:'行動電源',w:2,c:'通訊',desc:'預先充飽電，搭配相容充電線。',color:'#7e9fb9',type:'power'},aid:{n:'急救包',w:2,c:'醫療',desc:'基本包紮與清潔用品。',color:'#d8dfd6',type:'aid'},med:{n:'個人常備藥',w:1,c:'醫療',desc:'依自身需要攜帶，不與他人任意共用。',color:'#e7b9a4',type:'aid'},blanket:{n:'輕便保暖毯',w:1,c:'保暖',desc:'體積小的保暖用品。',color:'#b5b2c7',type:'cloth'},jacket:{n:'雨衣外套',w:1,c:'保暖',desc:'防雨與保暖。',color:'#a1bc85',type:'cloth'},id:{n:'證件與少量現金',w:1,c:'證件',desc:'證件影本與少量現金。',color:'#d1b879',type:'paper'},contact:{n:'紙本避難資訊',w:1,c:'通訊',desc:'緊急聯絡資訊、集合點與避難地圖。',color:'#e3d7a9',type:'paper'},whistle:{n:'哨子',w:1,c:'求救',desc:'緊急情況可發出求救訊號。',color:'#e4b76b',type:'whistle'},hygiene:{n:'清潔衛生包',w:1,c:'衛生',desc:'口罩、衛生紙、濕紙巾。',color:'#c6dbcd',type:'paper'},battery:{n:'備用電池',w:1,c:'照明',desc:'需與設備型號相容。',color:'#a4b5a2',type:'battery'},console:{n:'遊戲主機',w:4,c:'非優先',desc:'很好玩，但相當占空間。',color:'#7b82a2',type:'radio'},noodle:{n:'泡麵',w:2,c:'次要',desc:'通常需要熱水，無烹煮條件時不方便。',color:'#d9a55d',type:'food'},plush:{n:'大型玩偶',w:3,c:'非優先',desc:'可愛不能直接補充水分。',color:'#d4a7af',type:'cloth'},laptop:{n:'筆記型電腦',w:4,c:'非優先',desc:'較重，且需要電力。',color:'#9ba4a7',type:'power'},shoes:{n:'耐走鞋',w:1,c:'防護',desc:'保護雙腳，實際避難時應穿上。',color:'#aa9477',type:'cloth'},cable:{n:'充電線',w:1,c:'通訊',desc:'配合手機與行動電源使用。',color:'#cbd3bf',type:'battery'}};
const groups=[['飲水','water'],['即食食物','food','snack'],['照明','flash'],['備援資訊','radio','contact'],['備援電力','power'],['醫療','aid','med'],['保暖','blanket','jacket'],['身分證明','id'],['衛生','hygiene'],['求救','whistle']];
function iconData(id){const a=ITEMS[id],cv=document.createElement('canvas');cv.width=cv.height=16;const c=cv.getContext('2d');const p=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(x,y,w,h)},dark='#29343c',cream='#fff0ce',col=a.color;const box=(x,y,w,h,co)=>{p(x,y,w,h,dark);p(x+1,y+1,w-2,h-2,co);p(x+1,y+1,w-2,1,cream)};
if(id==='water'){p(6,0,4,3,dark);p(7,0,2,2,'#9ee4ef');p(5,3,6,2,dark);box(4,5,8,11,'#6fbdde');p(6,6,2,8,'#c8f7fa');p(5,9,6,3,'#f4ebd6');p(8,9,2,3,'#4ca0bd')}
else if(id==='flash'){box(1,6,10,6,'#ce9c47');box(10,4,5,10,'#f9d879');p(14,5,2,8,'#fff4b3');p(4,7,3,2,'#755b39')}
else if(id==='radio'){box(1,5,14,10,'#759e96');p(3,7,5,6,'#314b4b');p(3,8,5,1,'#a6c9b8');p(3,10,5,1,'#a6c9b8');p(10,7,4,2,cream);p(11,11,2,2,'#edb75f');p(11,1,1,4,dark);p(12,0,1,3,'#e3e7cf')}
else if(id==='aid'){box(1,5,14,10,'#eee6d7');p(5,2,6,3,dark);p(6,3,4,2,'#c7bbab');p(7,6,2,7,'#c34f49');p(5,8,6,2,'#c34f49')}
else if(id==='med'){box(5,1,7,14,'#e7d5aa');p(5,1,7,3,'#7d999b');p(6,7,5,4,'#f9ead4');p(8,8,1,2,'#b25d52')}
else if(id==='plush'){p(2,1,4,4,dark);p(10,1,4,4,dark);p(3,2,2,2,'#dc9c95');p(11,2,2,2,'#dc9c95');box(3,3,10,7,'#d49992');p(5,6,1,1,dark);p(10,6,1,1,dark);p(7,7,2,2,cream);box(4,10,8,6,'#cd8e8b');p(6,11,4,3,'#f2b8ac')}
else if(id==='console'){box(0,5,16,9,'#818ea5');p(4,6,8,6,'#263947');p(5,7,6,4,'#7aaec3');p(1,8,3,1,'#a6b9d0');p(2,7,1,3,dark);p(13,8,2,2,'#e3b06a')}
else if(id==='laptop'){box(2,1,12,10,'#a2adad');p(4,3,8,5,'#527f9a');box(0,11,16,4,'#a2adad');p(5,12,6,1,dark)}
else if(id==='power'){box(3,1,10,14,'#89b3d1');p(5,4,6,3,'#334b64');p(6,5,1,1,'#8ff0ae');p(8,5,1,1,'#8ff0ae');p(6,12,4,1,cream)}
else if(id==='battery'){box(2,3,5,12,'#c1b06f');box(9,3,5,12,'#c1b06f');p(3,1,3,2,dark);p(10,1,3,2,dark);p(3,8,3,5,'#658977');p(10,8,3,5,'#658977')}
else if(id==='cable'){p(3,2,5,2,dark);p(2,4,2,7,dark);p(4,11,8,2,dark);p(12,5,2,6,dark);p(9,3,5,2,dark);p(3,4,1,6,cream);p(4,11,8,1,cream);p(12,5,1,6,cream);box(7,1,4,4,'#cdd4be')}
else if(id==='jacket'){p(4,2,8,2,dark);p(1,4,14,4,dark);p(3,7,10,8,dark);p(5,3,6,10,'#93bc83');p(2,5,3,3,'#93bc83');p(11,5,3,3,'#93bc83');p(8,4,1,10,cream)}
else if(id==='shoes'){box(1,5,6,10,'#ba9c75');box(9,5,6,10,'#ba9c75');p(3,6,2,5,'#5e5545');p(11,6,2,5,'#5e5545');p(1,13,6,1,cream);p(9,13,6,1,cream)}
else if(id==='whistle'){box(2,5,12,6,'#edc45f');box(2,10,6,4,'#e6a94d');p(10,7,3,2,dark)}
else if(id==='blanket'){box(2,3,12,11,'#b7a0c8');p(4,5,8,2,'#d4c3df');p(4,9,8,1,'#695f88');p(10,4,1,9,'#88749d')}
else if(id==='id'||id==='contact'||id==='hygiene'){box(2,3,12,10,col);if(id==='id'){p(4,5,3,5,'#789b9c');p(9,5,3,1,dark);p(9,8,3,1,dark)}else{p(4,6,8,1,'#7b8f86');p(4,9,6,1,'#7b8f86');if(id==='hygiene')p(6,3,4,3,cream)}}
else if(id==='noodle'){box(2,5,12,9,'#dc8551');p(1,4,14,3,'#f0d58d');p(5,8,6,3,'#eed1a3');p(6,9,4,1,'#9d643d')}
else {box(2,2,12,12,id==='food'?'#c4aa68':'#b96c50');p(4,5,8,5,cream);p(5,6,6,1,'#9c6e49');p(5,8,4,1,'#9c6e49');p(4,12,8,1,'#755c42')}
return cv.toDataURL()}

const ICONS=Object.fromEntries(Object.keys(ITEMS).map(k=>[k,iconData(k)]));const SPRITES=Object.fromEntries(Object.entries(ICONS).map(([k,url])=>{let im=new Image();im.src=url;return [k,im]}));
const TRAIN_ITEM = 'item0';
