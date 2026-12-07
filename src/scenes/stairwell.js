'use strict';
const TREE_TILES=[[1,4],[24,4],[1,13],[24,13],[7,8],[19,8],[7,17],[19,17]];
function drawTree(x,y){let a=x*T+16,b=y*T+16;r(a-20,b+11,43,13,'#59765b70');r(a-3,b-8,6,28,'#775f47');r(a-19,b-24,38,31,'#3f7258');r(a-14,b-29,28,35,'#528865');r(a-18,b-17,33,15,'#619a6b');r(a-11,b-25,20,9,'#8eb17c');r(a+7,b-11,8,5,'#a4bd7c')}
// Residents descend the upper flight, turn on the landing, then disperse at B1.
// Background walkers reserve positions only for other walkers. They never obstruct player input.
function stairTraffic(now) {
  const itineraries=[
    {x:6,y:15,col:'#af877b',pace:700,voice:'stairLow',line:'才剛下班，腳又痠了。',via:[[6,4],[16,4],[16,15],[17,17]]},
    {x:9,y:16,col:'#a99b73',pace:820,voice:'stairMid',line:'這包帶子怎麼一直滑。',via:[[9,3],[19,3],[19,15],[18,17]]},
    {x:9,y:10,col:'#7a96a7',pace:770,voice:'stairLow',line:'前面怎麼又停了……',via:[[9,3],[19,3],[19,15],[19,17]]},
    {x:5,y:8,col:'#916e8a',pace:860,voice:'stairMid',line:'別催啦，他膝蓋不舒服。',via:[[5,2],[17,2],[17,15],[17,17]]},
    {x:15,y:3,col:'#8c9a74',pace:690,voice:'stairMid',line:'我還穿著家裡的拖鞋耶。',via:[[20,3],[20,15],[19,17]]},
    {x:17,y:8,col:'#a47d68',pace:735,voice:'stairLow',line:'我眼鏡起霧了，等我一下。',via:[[17,15],[18,17]]},
    {x:19,y:14,col:'#9094ad',pace:790,voice:'stairMid',line:'門邊有風，總算涼一點。',via:[[19,16],[18,17]]},
    {x:5,y:16,col:'#87a490',pace:790,voice:'stairGuide',guide:true,line:'陳伯，我在你後面。',via:[]}
  ];
  return {people:itineraries.map((p,i)=>({...p,index:0,next:now+160+(i*97)%480,_dir:p.x<12?'up':'down'})),
    uncleRoute:[[8,4],[10,3],[17,3],[17,14],[17,17]],uncleIndex:0,uncleNext:now+1250,guideTrail:[[8,13]],speakAfter:now+720,line:null};
}
function stepStairActor(actor,goal,now,pace) {
  if(!goal)return false;
  if(landingBlocked()&&actor.x>=15&&actor.y>=15&&goal[1]>15)return false;
  const destination={x:goal[0],y:goal[1]};
  if(worldDistance(actor,destination)===0)return true;
  const route=worldRoute(actor,destination,55,0);
  if(route?.length&&worldMove(actor,route[0].x,route[0].y,now))actor._walk.duration=pace*.84;
  return false;
}
function crowdTakesTile(actor,x,y) {
  return S.world?.stairTraffic?.people.some(p=>p!==actor&&p.x===x&&p.y===y);
}
function canHearStairActor(p) {
  if(Math.abs(S.px-p.x)+Math.abs(S.py-p.y)>5)return false;
  if(!camera.tile)return true;
  const x=camera.left+(p.x+.5)*camera.tile,y=camera.top+(p.y+.3)*camera.tile;
  return x>=3&&x<=camera.width-3&&y>=3&&y<=camera.height-3;
}
function tickStairTraffic(w,now) {
  const flow=w.stairTraffic||(w.stairTraffic=stairTraffic(now)),uncle=worldActor('uncle');
  const heard=S.done.includes('stairsUncle');
  if(uncle&&now>=flow.uncleNext){
    // He waits for a breath at the handrail. A tap to approach pins his target tile.
    const staying=target==='uncle'||(!heard&&(near(uncle)||flow.uncleIndex>=2));
    if(!staying){
      const pace=S.flags.stairsHelp?850:1190;
      flow.uncleNext=now+pace;
      const previous=[uncle.x,uncle.y];
      const arrived=stepStairActor(uncle,flow.uncleRoute[flow.uncleIndex],now,pace);
      if(uncle.x!==previous[0]||uncle.y!==previous[1])flow.guideTrail.push(previous);
      if(arrived){
        flow.uncleIndex++;
        if(flow.uncleIndex===flow.uncleRoute.length){objects.splice(objects.indexOf(uncle),1);flow.uncleExited=true;}
      }
    }
  }
  for(let i=flow.people.length-1;i>=0;i--){
    const p=flow.people[i];
    if(now<p.next)continue;
    p.next=now+p.pace;
    if(p.guide&&!flow.uncleExited){
      // Follow the previous tread, so the helper cannot repeatedly overtake him.
      const trailing=flow.guideTrail[0];
      if(trailing){
        const occupied=S.px===trailing[0]&&S.py===trailing[1];
        if(!occupied)stepStairActor(p,trailing,now,p.pace);
        if((p.x===trailing[0]&&p.y===trailing[1])||(occupied&&flow.guideTrail.length>1))flow.guideTrail.shift();
      }
      continue;
    }
    const goal=p.guide?[19,17]:p.via[p.index];
    if(stepStairActor(p,goal,now,p.pace)){
      p.index++;
      if(p.guide||p.index>=p.via.length){
        flow.people.splice(i,1);
        if(flow.line?.actor===p)flow.line=null;
      }
    }
  }
  if(now>=flow.speakAfter){
    const candidate=flow.people.filter(p=>!p.spoken&&canHearStairActor(p)&&(!p.guide||heard))
      .sort((a,b)=>worldDistance(a,{x:S.px,y:S.py})-worldDistance(b,{x:S.px,y:S.py}))[0];
    if(candidate){
      candidate.spoken=true;flow.line={actor:candidate,until:now+3500};
      flow.speakAfter=now+5600;
      $('stairWords').textContent=candidate.line;
      gameAudio.talk(candidate.voice,candidate.line,{ambient:true});
    }
  }
}
function paintStairWalkers(depth,now) {
  drawLandingCart(depth);
  for(const person of S.world?.stairTraffic?.people||[]){
    const pos=worldPos(person,now);
    depth.push({z:(pos.y+1)*T,order:1,paint:()=>{
      drawNPC(pos.x,pos.y,person.col,false,person._dir,pos.moving,now);
      const x=pos.x*T,y=pos.y*T;
      if(person.guide){r(x+9,y+20,13,2,'#efdb8d');r(x+12,y+17,2,8,'#ede2aa');}
      else if(person.voice==='stairLow'){r(x+10,y+3,12,3,'#5d6b72');r(x+8,y+6,12,2,'#506067');}
    }});
  }
}
function paintStairWords(now) {
  const line=S.world?.stairTraffic?.line;
  if(!line||now>=line.until||!$('overlay').hidden||!canHearStairActor(line.actor))return;
  const pos=worldPos(line.actor,now),text=line.actor.line;
  ctx.save();
  ctx.font='bold 13px system-ui,sans-serif';
  const left=camera.tile?Math.max(0,-camera.left*T/camera.tile):0;
  const right=camera.tile?Math.min(W*T,(camera.width-camera.left)*T/camera.tile):W*T;
  const visible=Math.max(60,right-left-10),maxText=Math.max(44,Math.min(230,visible-20));
  const lines=[];
  let row='';
  for(const char of Array.from(text)){
    if(row&&ctx.measureText(row+char).width>maxText){lines.push(row);row=char;}
    else row+=char;
  }
  if(row)lines.push(row);
  if(!lines.length){ctx.restore();return;}
  const width=Math.min(visible,Math.max(50,Math.ceil(Math.max(...lines.map(t=>ctx.measureText(t).width))+16)));
  const height=lines.length*18+8;
  const x=Math.max(left+3,Math.min(right-width-3,(pos.x+.5)*T-width/2));
  const y=Math.max(3,pos.y*T-height-5);
  r(x,y,width,height,'#3b473f');r(x+2,y+2,width-4,height-4,'#f3ecd7');
  lines.forEach((t,i)=>label(t,x+width/2,y+17+i*18,'#283932',13));
  r(Math.max(x+5,Math.min(x+width-9,(pos.x+.5)*T)),y+height,5,3,'#ddd5bf');
  ctx.restore();
}
function sceneEntryMark(x,y,arrow) {
  const a=x*T,b=y*T;
  r(a+2,b+T-6,T-4,3,'#537c70');r(a+3,b+T-6,T-6,1,'#e1d9b1');
  label(arrow,a+T/2,b+19,'#4a7167',13);
}

function drawStairwell(){
 r(0,0,W*T,H*T,'#22343b');for(let y=1;y<18;y++)for(let x=1;x<25;x++){if(map[y][x]==='floor'){let a=x*T,b=y*T;r(a,b,T,T,(x+y)%2?'#adaba0':'#b5b4a8');r(a,b,T,1,'#898d85');r(a,b,1,T,'#96978d')}}
 // architectural walls framing both flights; avoid painting into floor tiles.
 r(3*T,1*T,19*T,T,'#566c70');r(3*T,1*T,19*T,9,'#b9c1b4');r(3*T,2*T-5,19*T,5,'#32474c');r(3*T,2*T,T,16*T,'#4b6166');r(3*T,2*T,7,16*T,'#879992');r(22*T,2*T,T,16*T,'#4b6166');r(22*T,2*T,7,16*T,'#879992');
 // Central void and visible stair railing. The floor plan follows the collision grid exactly.
 r(11*T,5*T,4*T,13*T,'#17282f');r(11*T+9,5*T+8,4*T-18,13*T-16,'#263a41');for(let y=5;y<18;y++){r(11*T+12,y*T+8,4*T-24,2,'#344b50')}
 for(const [left,right,dir] of [[5,10,-1],[15,20,1]]){let a=left*T,w=(right-left+1)*T;for(let i=0;i<20;i++){let yy=5*T+i*16;r(a,yy,w,16,i%2?'#969c92':'#aeb2a5');r(a,yy+(dir===-1?0:13),w,3,'#5b6b6a');r(a+4,yy+(dir===-1?3:1),w-8,2,'#d7d6c4');if(i%5===0)r(a+8,yy+6,w-16,1,'#838f86')}
  for(const x of [left*T-4,(right+1)*T]){r(x,5*T,4,10*T,'#253c43');r(x+1,5*T,2,10*T,'#c6b28c');for(let i=0;i<=5;i++)r(x-2,(5+i*2)*T-2,8,5,'#e1c79d')}
  let mid=(left+right+1)*T/2;for(const yy of [7,11]){ctx.save();ctx.fillStyle='#f0d69c';ctx.beginPath();ctx.moveTo(mid,yy*T+(dir===-1?-13:22));ctx.lineTo(mid-12,yy*T+(dir===-1?5:4));ctx.lineTo(mid-4,yy*T+(dir===-1?5:4));ctx.lineTo(mid-4,yy*T+(dir===-1?17:-8));ctx.lineTo(mid+4,yy*T+(dir===-1?17:-8));ctx.lineTo(mid+4,yy*T+(dir===-1?5:4));ctx.lineTo(mid+12,yy*T+(dir===-1?5:4));ctx.closePath();ctx.fill();ctx.restore()}}
 // U-turn landing and emergency signs, realistic overhead stair diagram rather than crossed stair art.
 r(4*T+10,2*T+5,18*T-20,7,'#e0d6ba');r(11*T,4*T+9,4*T,10,'#d3b976');for(let x=11*T;x<15*T;x+=16)r(x,4*T+9,8,10,'#55655c');label('轉折平台',13*T,3*T+19,'#52625c',14);
 for(const [x,y,txt] of [[7,17,'5F · 入口'],[18,17,'B1 · 出口']]){r(x*T-28,y*T+7,88,22,'#264d49');r(x*T-26,y*T+9,84,18,'#47796a');label(txt,x*T+16,y*T+22,'#f0ebcd',12)}
 for(const [x,y] of [[4,4],[21,4],[4,14],[21,14]]){r(x*T+6,y*T+5,12,18,'#233c43');r(x*T+8,y*T+7,8,12,'#e5cba0');r(x*T+3,y*T+23,18,2,'#927d5c')}
 label('公寓樓梯間',13*T,18*T+21,'#c4d0c5',13);
}
// The hit-testing canvas follows the camera in CSS pixels. Paint the visible world
// onto a separate viewport surface so text is rasterized at the current display density.
