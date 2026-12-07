'use strict';
function r(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function label(text,x,y,color='#e9e9d7',size=12){ctx.font=`bold ${size}px system-ui,sans-serif`;ctx.textAlign='center';ctx.fillStyle=color;ctx.fillText(text,x,y)}
function tileRect(x,y,w,h,base,edge='#58483d'){r(x,y,w,h,edge);r(x+2,y+2,w-4,h-4,base);r(x+3,y+3,w-6,2,'#fff1c34c');r(x+3,y+h-5,w-6,2,'#312b2f40')}
function plant(x,y){r(x-2,y+12,17,5,'#2c33313a');r(x+2,y+6,11,10,'#a97452');r(x+3,y+8,8,6,'#d79d6d');r(x+6,y-5,3,12,'#326c56');r(x+2,y-5,5,5,'#558a65');r(x+8,y-7,6,6,'#82a66e');r(x-1,y,6,5,'#71a274');r(x+8,y,7,5,'#4d8c61')}
function rug(x,y,w,h,col='#bc8067'){r(x+2,y+3,w,h,'#47392b30');r(x,y,w,h,'#725b53');r(x+3,y+3,w-6,h-6,col);r(x+7,y+7,w-14,h-14,'#edc69c');r(x+10,y+10,w-20,h-20,col);for(let i=12;i<w-8;i+=12){r(x+i,y+4,3,3,'#f0d6ae');r(x+i,y+h-7,3,3,'#f0d6ae')}}
function drawFurniture(f){let x=f.x*T+3,y=f.y*T+3,w=f.w*T-6,h=f.h*T-6,c=f.col;let edge='#5b4639';r(x+5,y+7,w,h,'#302b3240');switch(f.t){
case'bed':tileRect(x,y,w,h,'#bd9a76',edge);r(x+5,y+6,w-10,h-12,'#e5d5b7');let pw=w>100?(w-18)/2:w-14;r(x+7,y+9,pw,19,'#f5e7cc');if(w>100)r(x+11+pw,y+9,pw,19,'#f5e7cc');r(x+9,y+29,w-18,h-39,c);r(x+9,y+29,w-18,5,'#d1d9c17a');r(x+9,y+h-20,w-18,4,'#425c6265');for(let i=14;i<w-16;i+=12)r(x+i,y+37,2,h-62,'#dce2ca28');r(x+5,y+h-9,w-10,6,'#8d6d52');break;
case'desk':case'table':tileRect(x,y,w,h,'#b68a60',edge);r(x+5,y+5,w-10,h-12,'#c99d71');r(x+7,y+h-8,w-14,5,'#865d46');for(let i=12;i<w-8;i+=18)r(x+i,y+7,1,h-16,'#a47c544e');if(f.t==='desk'){r(x+10,y+7,39,23,'#35404a');r(x+13,y+10,33,16,'#638a9a');r(x+15,y+12,27,2,'#91bec2');r(x+26,y+30,7,5,'#4b504d');r(x+14,y+36,33,8,'#ded2b7');for(let i=17;i<43;i+=5)r(x+i,y+38,3,2,'#807e71');r(x+w-24,y+10,13,19,'#eee3bf');r(x+w-21,y+14,7,1,'#857765');}else{r(x+w/2-9,y+h/2-7,18,14,'#e8d2ad');r(x+w/2-5,y+h/2-4,10,8,'#7d9c82');}break;
case'cabinet':tileRect(x,y,w,h,'#a77c55',edge);for(let i=0;i<3;i++){let yy=y+5+i*(h-10)/3;r(x+5,yy,w-10,(h-10)/3-3,'#c49a6e');r(x+7,yy+2,w-14,2,'#d8b486');r(x+w/2-8,yy+7,16,3,'#795e48');r(x+w/2-7,yy+7,14,1,'#f0d39d');}break;
case'books':tileRect(x,y,w,h,'#8f6748',edge);for(let j=0;j<3;j++){let yy=y+5+j*(h-8)/3;r(x+5,yy,w-10,(h-8)/3-2,'#554d44');for(let i=7,k=0;i<w-12;i+=7,k++){let cc=['#b87964','#8daba4','#d0b678','#a3a37a','#668b9c'][((k*3+j)%5)];r(x+i,yy+3+(k%3)*2,5,(h-8)/3-8-(k%3)*2,cc);r(x+i,yy+5+(k%3)*2,5,1,'#eed6ae66')}r(x+4,yy+(h-8)/3-3,w-8,3,'#d0a579')}break;
case'kitchen':tileRect(x,y,w,h,'#b0b8aa','#5b6b65');r(x+6,y+6,w-12,h-16,'#e1d9bf');r(x+10,y+10,48,h-25,'#677f80');r(x+14,y+14,40,h-33,'#a6c4c5');r(x+31,y+8,6,8,'#f0f4e9');r(x+w-65,y+9,54,h-23,'#36454b');for(let i=0;i<2;i++){r(x+w-60+i*24,y+13,19,19,'#637575');r(x+w-57+i*24,y+16,13,13,'#273941')}r(x+68,y+10,22,17,'#a48660');r(x+71,y+13,16,11,'#d3b987');break;
case'fridge':tileRect(x,y,w,h,'#bacfd0','#536d70');r(x+6,y+5,w-12,h*.34,'#d5e1d7');r(x+6,y+h*.43,w-12,h*.5,'#d3e0d5');r(x+9,y+15,4,15,'#789697');r(x+9,y+h*.52,4,17,'#789697');r(x+w-18,y+h*.48,8,10,'#e7c486');break;
case'sofa':case'bench':tileRect(x,y,w,h,c,'#4e6658');r(x+5,y+5,w-10,h-10,'#799585');r(x+7,y+8,w-14,h/2-10,'#a6b9a3');r(x+7,y+h/2+2,w-14,h/2-10,'#92ad99');r(x+3,y+6,7,h-12,'#628170');r(x+w-10,y+6,7,h-12,'#628170');r(x+11,y+10,14,15,'#d4b57c');break;
case'tv':tileRect(x,y,w,h,'#aa805b',edge);r(x+5,y+7,w-10,h-19,'#273a41');r(x+9,y+11,w-18,h-27,'#5c8090');r(x+10,y+12,w-20,3,'#a9c6c5');r(x+w/2-7,y+h-11,14,5,'#32434b');break;
case'wc':tileRect(x+5,y+2,w-10,8,'#e9e9db','#839791');tileRect(x+6,y+9,w-12,h-11,'#e5e8df','#8b9f98');r(x+10,y+13,w-20,h-20,'#abc6c3');break;
case'sink':tileRect(x,y,w,h,'#bacdc5','#607d7b');r(x+6,y+6,w-12,h-12,'#e8e6d6');r(x+12,y+13,w-24,h-26,'#8db2b6');r(x+w/2-2,y+6,4,10,'#f5f3df');r(x+w/2-4,y+h/2-2,8,4,'#647e80');break;
case'pillar':tileRect(x,y,w,h,'#a5b3ad','#687e79');break;
} // extra pixel detail on existing collision footprints
if(f.t==='bed'){for(let xx=12;xx<w-12;xx+=9){r(x+xx,y+h-18,3,2,'#d7d9c287')}r(x+8,y+28,w-16,2,'#fff1c570');r(x+8,y+5,2,h-14,'#e6c8a4a0')}
if(f.t==='desk'){r(x+12,y+9,35,2,'#c8e3de88');r(x+52,y+15,4,14,'#5d715e');r(x+49,y+16,9,3,'#85a98b');r(x+51,y+27,7,5,'#a67f5b')}
if(f.t==='kitchen'){for(let i=0;i<3;i++){r(x+9+i*12,y+h-12,9,3,'#737d77');r(x+9+i*12,y+h-12,9,1,'#d6e0cb')}r(x+70,y+20,7,5,'#f2d3a3');r(x+78,y+19,3,6,'#be9871')}
if(f.t==='tv'){r(x+12,y+16,w-24,2,'#8fb0b5a0');r(x+w-16,y+h-12,3,2,'#a8d49c')}
if(f.t==='sofa'||f.t==='bench'){r(x+w-20,y+13,10,10,'#c6ad86');r(x+w-19,y+14,8,1,'#e8cd9b')}
} 
function drawNPC(x,y,col,isPlayer=false,dir='down',moving=false,now=0){
 let a=x*T,b=y*T,side=dir==='left'||dir==='right',back=dir==='up';const stride=moving&&!reduced?Math.sin(now/45):0,bob=moving&&!reduced?Math.round(Math.abs(stride)*1.7):0;
 r(a+5,b+27,22,4,'#15232755');r(a+7,b+28,18,2,'#15232755');b-=bob;let outline='#26313d',skin='#dfb38c',hair='#443634';
 r(a+9,b+3,14,14,outline);r(a+10,b+3,12,7,hair);r(a+11,b+2,10,2,'#695044');r(a+10,b+9,12,7,back?hair:skin);r(a+11,b+9,2,5,back?'#60493d':'#bc8c69');
 if(!back){if(side){r(a+(dir==='left'?11:20),b+11,2,2,outline);r(a+(dir==='left'?9:21),b+12,2,3,skin)}else{r(a+12,b+11,2,2,outline);r(a+19,b+11,2,2,outline);r(a+14,b+15,4,1,'#ac795d')}}
 r(a+8,b+16,16,11,outline);r(a+9,b+17,14,9,col);r(a+9,b+17,14,2,'#ffffff27');
 let arm=Math.round(stride*2);r(a+5,b+18+arm,4,7,skin);r(a+23,b+18-arm,4,7,skin);r(a+6,b+18+arm,3,3,col);r(a+23,b+18-arm,3,3,col);
 let left=Math.round(stride*3),right=-left;r(a+10,b+26+left,5,4,'#344650');r(a+17,b+26+right,5,4,'#344650');r(a+10,b+29+left,6,2,'#232e39');r(a+17,b+29+right,6,2,'#232e39');
 if(isPlayer){let bx=back?11:dir==='left'?22:dir==='right'?4:22;r(a+bx,b+16,back?11:6,10,'#5b4235');r(a+bx+1,b+17,back?9:4,8,'#dcaf6c');r(a+bx+1,b+17,back?9:4,2,'#f1d298');r(a+bx+1,b+23,back?9:4,2,'#9f744a');if(!back)r(a+10,b+19,3,4,'#99b9cf')}
}
let bgCache=null,bgMode='',hoverId=null;function base_drawBase(){for(let y=0;y<H;y++)for(let x=0;x<W;x++){let a=x*T,b=y*T,seed=(x*73+y*37+x*y*11)%13;if(map[y][x]==='wall'){let horizontal=(x>0&&map[y][x-1]==='wall')||(x<W-1&&map[y][x+1]==='wall');r(a,b,T,T,mode==='home'?'#544d46':'#536665');r(a+1,b+1,T-2,9,mode==='home'?'#dbceb4':'#acb8ad');r(a+1,b+10,T-2,5,mode==='home'?'#bba98f':'#889f95');r(a,b+T-5,T,5,'#333b3a');if(!horizontal){r(a+1,b,T-2,T,mode==='home'?'#71604f':'#677c78');r(a+2,b,7,T,mode==='home'?'#e4d4b7':'#b7c2b5');r(a+9,b,8,T,mode==='home'?'#cbb799':'#9dafa0');r(a+17,b,3,T,mode==='home'?'#a58e72':'#7d948b');r(a+20,b,8,T,mode==='home'?'#534940':'#506663');r(a+28,b,4,T,'#333b3a');if(y%2===0)r(a+2,b,15,1,'#8c7a6850')}continue}if(mode==='home'){let room=rooms.find(o=>x>=o.x&&x<o.x+o.w&&y>=o.y&&y<o.y+o.h);if(room?.floor==='tile'){r(a,b,T,T,['#ced4c3','#d8dccb','#c5cfc0'][seed%3]);r(a,b,T,1,'#8fa59c');r(a,b,1,T,'#8fa59c');r(a+2,b+2,T-4,1,'#f1eee0');r(a+15,b+15,2,2,'#bec9ba')}else{let colors=room?.n==='書房'?['#be9b78','#c5a380','#c8a684','#b9916d']:['#d1ad81','#c9a477','#d6b58a','#c39e73'];for(let z=0;z<4;z++){let yy=b+z*8;r(a,yy,T,8,colors[(seed+z*3)%4]);r(a,yy+7,T,1,'#90745255');let xx=(x%2*11+z*9+seed)%32;r(a+xx,yy,1,7,'#916e4a65');r(a+((seed*3+z*5)%19),yy+2,7,1,'#f3d3a660')}}}else{let co=mode==='basement'?['#8c9f9d','#879a98','#91a3a0']:['#c7d0ba','#c1cbb6','#cbd4bf'];r(a,b,T,T,co[seed%3]);r(a,b,T,1,'#667f7928');r(a,b,1,T,'#667f7928')}}
if(mode==='home'){drawHomeDetails()}else{label(mode==='basement'?'地 下 避 難 空 間':'臨 時 救 濟 站',13*T,18*T+20,'#e9e5c7',13);if(mode==='basement'){r(9*T,12*T,8*T,3,'#d2bb77');r(9*T,12*T+6,8*T,2,'#4a6453')}else if(mode==='relief'){/* 体育館球場線直接畫在地板；不疊加跨越家具的地毯 */}}}
function spotlight(x,y,w,h){ctx.save();ctx.fillStyle='#0e1a22bd';ctx.beginPath();ctx.rect(0,0,W*T,H*T);ctx.rect(x,y,w,h);ctx.fill('evenodd');ctx.strokeStyle='#fbe5a1';ctx.lineWidth=3;ctx.strokeRect(x+1,y+1,w-2,h-2);ctx.restore()}
function targetTile(x,y,text){const a=x*T,b=y*T;ctx.strokeStyle='#fff0a2';ctx.lineWidth=3;ctx.strokeRect(a+2,b+2,T-4,T-4);if([1,6].includes(tutorialStep)){r(a+4,b+4,T-8,T-8,'#fff0ac40');r(a+12,b+10,8,8,'#f8d97a')}if(text){let tw=Math.max(58,text.length*13+12),xx=Math.max(2,Math.min(W*T-tw-2,a+T+5));r(xx,b+6,tw,20,'#26383aed');label(text,xx+tw/2,b+20,'#ffebba',12)}}
let lightCache=null,lightMode='';
// Map positions of the fixtures that still have power. Portable lamps sit on furniture.
const waitingLamps = [[12.3,2.7],[4.1,14.5],[21.3,14.6]];
const basementExitLight = [23.5,16.0];
const stairExitLight = [21.3,15.5];

function drawBuildingLight(c,w,h) {
  c.save();
  const cutPool = (x,y,reach,strength) => {
    const g=c.createRadialGradient(x*T,y*T,0,x*T,y*T,reach*T);
    g.addColorStop(0,'rgba(0,0,0,'+strength+')');
    g.addColorStop(1,'transparent');
    c.fillStyle=g;c.fillRect((x-reach)*T,(y-reach)*T,reach*2*T,reach*2*T);
  };
  if(mode==='basement'){
    c.fillStyle='rgba(9,21,35,.72)';c.fillRect(0,0,w,h);
    c.globalCompositeOperation='destination-out';
    for(const [x,y] of waitingLamps)cutPool(x,y,5.6,.94);
    cutPool(...basementExitLight,1.5,.62);
  }else{
    c.fillStyle='rgba(22,39,49,.19)';c.fillRect(0,0,w,h);
    if(S.flags.stairBlackout){
      // Only the lower flight on the right shares the B1 lighting circuit.
      c.save();c.beginPath();c.rect(14.6*T,4.7*T,7.7*T,13.3*T);c.clip();
      const falloff=c.createLinearGradient(0,5*T,0,12*T);
      falloff.addColorStop(0,'transparent');falloff.addColorStop(1,'rgba(8,19,34,.81)');
      c.fillStyle=falloff;c.fillRect(14*T,4*T,9*T,14*T);c.restore();
    }
    c.globalCompositeOperation='destination-out';
    cutPool(...stairExitLight,1.4,.70);
  }
  c.restore();
}

function drawWorkingLights(){
  function exitSign([x,y]) {
    const a=Math.round(x*T),b=Math.round(y*T);
    r(a-16,b-8,32,16,'#284a45');r(a-14,b-6,28,12,'#7ac9a4');
    r(a-8,b-1,13,3,'#edf6cf');r(a+2,b-4,4,9,'#edf6cf');r(a+6,b-2,2,5,'#edf6cf');
  }
  if(mode==='stairs'){
    exitSign(stairExitLight);
    // Keep the light housing visible when the failed tube goes out.
    r(21*T+5,14*T+4,14,20,'#263941');
    r(21*T+8,14*T+7,8,12,S.flags.stairBlackout?'#485257':'#e5cba0');
  }
  if(mode==='basement'){
    if(GameSystems.Wayfinding.isExitOpen(S.clock))exitSign(basementExitLight);
    for(const [x,y] of waitingLamps){
      const a=Math.round(x*T),b=Math.round(y*T);
      r(a-4,b-13,8,2,'#a1ada0');r(a-5,b-12,2,5,'#a1ada0');r(a+3,b-12,2,5,'#a1ada0');
      r(a-7,b-8,14,19,'#3d514e');r(a-5,b-6,10,12,'#e6bf7e');
      r(a-3,b-5,6,10,'#fff3bd');r(a-7,b+7,14,4,'#5c6755');
    }
  }
}

function drawGymLighting(c,w,h) {
  c.save();c.fillStyle='rgba(9,20,33,.71)';c.fillRect(0,0,w,h);
  function pool(x,y,radius,clear,warm){
    x*=T;y*=T;radius*=T;
    const fade=(inner,outer,op)=>{
      const g=c.createRadialGradient(x,y,0,x,y,radius);
      g.addColorStop(0,inner);g.addColorStop(.30,inner);g.addColorStop(1,outer);
      c.globalCompositeOperation=op;c.fillStyle=g;c.fillRect(x-radius,y-radius,2*radius,2*radius);
    };
    fade('rgba(0,0,0,'+clear+')','transparent','destination-out');
    if(warm)fade('rgba(255,210,120,.14)','rgba(255,210,120,0)','source-over');
  }
  pool(3.5,16.5,3.3,.81,false);pool(23.5,5.5,1.55,.62,false);
  for (const [id,lamp] of Object.entries(gymLanterns)){
    if(lanternLit(id))pool(lamp.x+.5,lamp.y+.5,id==='corridorLamp'?5.7:5.0,.99,true);
  }
  c.restore();
}
function paintGymFloorDetails(){
  // Reflective corridor arrows, clipboard paper and a bedside cup catch their local light.
  if(lanternLit('corridorLamp')){
    for(const [x,y] of [[19,8],[20,8],[22,7],[23,6]]){
      const a=x*T+9,b=y*T+18;
      r(a,b,12,3,'#d4bd81');r(a+7,b-3,4,2,'#ead79b');r(a+10,b-1,4,3,'#ead79b');
    }
  }
  if(lanternLit('rosterLamp')){
    const x=7*T,y=5*T;r(x+21,y+27,12,4,'#e2d9bb');r(x+23,y+28,7,1,'#7e8978');
  }
  if(lanternLit('crankLamp')){
    const x=5*T,y=11*T;r(x+24,y+23,7,7,'#b8d7d1');r(x+30,y+24,3,3,'#92b6b3');
  }
}

function makeLight(){let cv=document.createElement('canvas');cv.width=W*T;cv.height=H*T;let c=cv.getContext('2d');let w=cv.width,h=cv.height;
 const glow=(x,y,radius,color)=>{let g=c.createRadialGradient(x,y,0,x,y,radius);g.addColorStop(0,color);g.addColorStop(1,'transparent');c.fillStyle=g;c.fillRect(x-radius,y-radius,radius*2,radius*2)};
 if(mode==='home'){
      c.fillStyle='#1b28371a';c.fillRect(0,0,w,h);c.globalCompositeOperation='screen';
      for(const z of rooms) glow((z.x+z.w/2)*T,(z.y+z.h/2)*T,Math.max(z.w,z.h)*T/2,'#c69b573e');
      for(const p of currentHome.windows) glow((p.x+.5)*T,(p.y+.5)*T,3*T,'#79c7e440');
      c.globalCompositeOperation='source-over';
    }
    else if(mode==='basement'||mode==='stairs'){drawBuildingLight(c,w,h);}
    else if(mode==='relief')drawGymLighting(c,w,h);
 else{c.fillStyle='#23374416';c.fillRect(0,0,w,h);c.globalCompositeOperation='screen';for(const x of [4,13,22])glow(x*T,6*T,4*T,'#c6ca9350');c.globalCompositeOperation='source-over';}
 let v=c.createRadialGradient(w/2,h/2,h*.3,w/2,h/2,w*.65);v.addColorStop(0,'transparent');v.addColorStop(1,'#101f2b55');c.fillStyle=v;c.fillRect(0,0,w,h);return cv;}
function ambient(now){
 const key=mode==='relief'?mode+Number(lanternLit('crankLamp'))+Number(lanternLit('rosterLamp'))+Number(lanternLit('corridorLamp')):mode;
 if(!lightCache||lightMode!==key){lightCache=makeLight();lightMode=key}
 if(mode==='relief')paintGymFloorDetails();
 ctx.drawImage(lightCache,0,0);drawWorkingLights();

}
function pickupAnimation(k,o){let now=performance.now();recentPickup={k,time:now};if(!reduced)collectFx.push({k,x:(o.x+.5)*T,y:(o.y+.5)*T,at:now});}
function drawCollect(now){collectFx=collectFx.filter(f=>now-f.at<650);for(const f of collectFx){let t=(now-f.at)/650;ctx.save();ctx.globalAlpha=1-t;for(let j=0;j<5;j++){let theta=j*1.256,dist=9+t*20;r(f.x+Math.cos(theta)*dist,f.y+Math.sin(theta)*dist-t*15,3,3,'#ffe1a0')}let im=SPRITES[f.k];if(im.complete&&im.naturalWidth)ctx.drawImage(im,Math.round(f.x-10),Math.round(f.y-12-t*30),20,20);ctx.restore();}}
$('practiceMovement').addEventListener('click',()=>{
  if (S.phase === 'tutorial' && tutorialStep === 0 && $('overlay').hidden) advance(1);
});
function tutorialFocus(){const [tx,ty]=homeTutorialGoal(tutorialStep);let k=[S.px,S.py,tutorialStep].join(':');if(k!==tutorialRouteKey){tutorialRouteKey=k;tutorialRoute=bfs(tx,ty)||[];}
 if(tutorialStep!==3){for(const p of tutorialRoute){if(p.x===tx&&p.y===ty)continue;r(p.x*T+13,p.y*T+13,6,6,'#f0d18b99')}}targetTile(tx,ty,tutorialStep===1?'走到這裡':tutorialStep===6?'前往出口':tutorialStep===2?'靠近行動電源':'拾取行動電源');let a=tx*T,b=ty*T,pulse=(Math.sin(performance.now()/180)+1)/2;ctx.strokeStyle=`rgba(255,224,135,${0.5+pulse*0.5})`;ctx.lineWidth=3;ctx.strokeRect(a-3,b-3,T+6,T+6);ctx.fillStyle='#ffefac';ctx.beginPath();ctx.moveTo(a+16,b-2);ctx.lineTo(a+9,b-12);ctx.lineTo(a+23,b-12);ctx.closePath();ctx.fill();}
