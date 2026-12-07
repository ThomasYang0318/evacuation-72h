'use strict';
let rooms = [], currentHome = null;
const homeNames = ['長廊端景', '轉角側廊', '折角短廊', '中央環廊', '雙徑客廳', '內核迴廊', '開放客餐廳', '橫向連廳', '錯位連廳'];
let remainingHomes = [], lastHome = -1;

function nextHomeIndex() {
  const key = 'evac72.home.deck.v1';
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (saved && Number.isInteger(saved.last) && saved.last >= 0 && saved.last < 9 &&
        Array.isArray(saved.deck) && saved.deck.length < 9 && new Set(saved.deck).size === saved.deck.length &&
        saved.deck.every(i => Number.isInteger(i) && i >= 0 && i < 9 && i !== saved.last)) {
      remainingHomes = saved.deck;
      lastHome = saved.last;
    }
  } catch {}
  if (!remainingHomes.length) {
    remainingHomes = Array.from({length:9}, (_, i) => i);
    for (let i = 8; i > 0; i--) {
      const j = Math.floor(Math.random() * (i+1));
      [remainingHomes[i], remainingHomes[j]] = [remainingHomes[j], remainingHomes[i]];
    }
    if (remainingHomes[8] === lastHome) [remainingHomes[8], remainingHomes[0]] = [remainingHomes[0], remainingHomes[8]];
  }
  lastHome = remainingHomes.pop();
  try { localStorage.setItem(key, JSON.stringify({deck:remainingHomes, last:lastHome})); } catch {}
  return lastHome;
}


// Each room contributes one item before any room gets a second.

function drawHomeSupplies() {
  // Water and shelf-stable meals are repeatable portions; the player still has
  // to decide which ones fit in the emergency bag.
  const pools=[
    ['plush','console','shoes','jacket','id','whistle'],
    ['blanket','med','aid','id','jacket'],
    ['radio','contact','laptop','battery','flash'],
    ['food','snack','noodle'],
    ['hygiene','aid'],
    ['flash','shoes','whistle','jacket','battery','snack','noodle']
  ];
  const bins=pools.map(()=>[]),used=new Set();
  function add(room,item,repeat=false){
    if(!repeat&&used.has(item))return false;
    bins[room].push(item);used.add(item);return true;
  }
  function pick(room,options){
    const available=options.filter(item=>!used.has(item));
    return available.length&&add(room,available[Math.floor(Math.random()*available.length)]);
  }
  const chargerPair=Math.random()<.35;
  pick(0,chargerPair?['power']:pools[0]);
  pick(1,pools[1]);pick(2,['radio','contact']);pick(4,pools[4]);
  if(chargerPair)pick(2,['cable']);

  // Kitchen pantry and fridge: two bottles, two meals and a snack/noodle.
  for(const item of ['water','food','water','food'])add(3,item,true);
  add(3,Math.random()<.5?'noodle':'snack',true);
  // Dining area and bedroom: readily accessible backup drink and food.
  for(const item of ['water','snack',Math.random()<.55?'food':'noodle'])add(5,item,true);
  add(0,'water',true);add(0,'snack',true);

  const roomLimits=[4,3,4,6,2,5],targetCount=19+Math.floor(Math.random()*3);
  let count=bins.reduce((n,items)=>n+items.length,0);
  while(count<targetCount){
    const eligible=shuffle(pools.map((_,i)=>i)).filter(i=>
      bins[i].length<roomLimits[i]&&pools[i].some(item=>!used.has(item)));
    if(!eligible.length)break;
    eligible.sort((a,b)=>bins[a].length-bins[b].length);
    if(pick(eligible[0],pools[eligible[0]]))count++;
    else break;
  }
  return bins;
}

function buildHome(index, practice=false) {
  const v = index % 3, family = Math.floor(index/3), flip = v === 1;
  const names = ['我的房間', '家人房間', '書房', '廚房', '浴室', '客餐廳'];
  const specs = [];
  let entrance;
  // Each tuple gives an interior footprint followed by the direction and coordinate of its door.
  if (family === 0) {
    const a = [8,9,7][v], b = [5,6,5][v], c = [11,12,10][v];
    specs.push([1,1,a,b,'E',b-1], [1,b+2,a+1,c,'E',c-1], [1,c+2,a-1,17,'E',c+3],
      [17-v,7,24,11+v,'W',9+v], [18,1,24,5,'W',4], [11,14,23,17]);
    entrance = [11,13,15][v];
  } else if (family === 1) {
    const a = [17,16,18][v], b = [7,8,6][v], c = [10,11,10][v];
    specs.push([a,1,24,5+v,'S',a+1], [1,1,b,5+(v===1?1:0),'S',b-1],
      [1,12+Number(v===2),6+v,17,'E',15], [19,10+Number(v===2),24,15+Number(v===2),'W',13],
      [c,10,c+3,12+Number(v===1),'W',11], [9,14,16,17]);
    entrance = [10,14,12][v];
  } else {
    const a = [7,6,8][v], b = [16,15,17][v];
    specs.push([a+2,1,b,6+Number(v===1),'S',a+4], [1,1,a,7+Number(v===2),'S',a-2],
      [b+2,1,24,5+Number(v===1),'S',b+4], [17,14,24,17,'W',15],
      [19,10,24,12,'W',11], [2,11,14,17]);
    entrance = [9,7,11][v];
  }
  const mirrorX = x => flip ? W-1-x : x;
  const point = (x,y) => ({x:mirrorX(x), y});
  const tileMap = Array.from({length:H}, (_,y) => Array.from({length:W}, (_,x) =>
    x===0 || x===W-1 || y===0 || y===H-1 ? 'wall' : 'floor'));
  const doors = [], windows = [], reserved = new Set();
  const key = (x,y) => x+','+y;
  const reserve = p => reserved.add(key(p.x,p.y));
  const zones = specs.map(([l,t,r,b,side,offset],i) => {
    if (side) {
      for (let x=l-1;x<=r+1;x++) tileMap[t-1][mirrorX(x)] = tileMap[b+1][mirrorX(x)] = 'wall';
      for (let y=t-1;y<=b+1;y++) tileMap[y][mirrorX(l-1)] = tileMap[y][mirrorX(r+1)] = 'wall';
      const upright = side !== 'S';
      const x = upright ? (side==='E'?r+1:l-1) : offset;
      const y = upright ? offset : b+1;
      // A wide kitchen opening connects the dining room directly to the work area.
      for (let k=0;k<(i===3?2:1);k++) doors.push({...point(x+(upright?0:k),y+(upright?k:0)),upright});
      if (t===1) windows.push({...point(Math.floor((l+r)/2),0), upright:false});
      else if (l===1 || r===W-2) windows.push({...point(l===1?0:W-1,Math.floor((t+b)/2)),upright:true});
    }
    return {x:Math.min(mirrorX(l),mirrorX(r)),y:t,w:r-l+1,h:b-t+1,n:names[i],floor:i===3||i===4?'tile':'wood'};
  });
  const door=point(entrance,H-2);
  reserve(door);
  reserve(point(entrance,H-3));
  reserve(point(entrance,H-4));
  reserve(point(entrance-1,H-2));
  reserve(point(entrance+1,H-2));
  for (const d of doors) {
    tileMap[d.y][d.x]='floor';
    reserve(d);
    for(const dir of [-1,1]) reserve({x:d.x+(d.upright?dir:0),y:d.y+(d.upright?0:dir)});
  }
  const [l,t,r] = specs[0];
  const spawnX=Math.max(l+2,r-4);
  const spawn=point(spawnX,t+2), first=point(spawnX,t+3), battery=point(r-1,t+2);
  for(const p of [spawn,first,battery]) reserve(p);
  const furnishings=[];
  function layoutConnected() {
    // A furniture candidate must leave the apartment entry and every room reachable.
    const blocked=new Set();
    for(const f of furnishings)for(let y=f.y;y<f.y+f.h;y++)
      for(let x=f.x;x<f.x+f.w;x++)blocked.add(key(x,y));
    const visited=new Set([key(spawn.x,spawn.y)]),queue=[spawn];
    for(let i=0;i<queue.length;i++){
      const p=queue[i];
      for(const [dx,dy] of [[0,1],[0,-1],[1,0],[-1,0]]){
        const x=p.x+dx,y=p.y+dy,k=key(x,y);
        if(tileMap[y]?.[x]!=='floor'||blocked.has(k)||visited.has(k))continue;
        visited.add(k);queue.push({x,y});
      }
    }
    if(!visited.has(key(door.x,door.y))||
       doors.some(d=>!visited.has(key(d.x,d.y))))return false;
    return zones.every(z=>{
      for(let y=z.y;y<z.y+z.h;y++)for(let x=z.x;x<z.x+z.w;x++)
        if(visited.has(key(x,y)))return true;
      return false;
    });
  }
  const within=(x,y,z)=>x>=z.x&&x<z.x+z.w&&y>=z.y&&y<z.y+z.h;
  function addFurniture(i,type,dx,dy,w,h,col) {
    const [l,t,r,b]=specs[i];
    for(let radius=0;radius<=r-l+b-t;radius++) for(let yy=t;yy<=b-h+1;yy++) for(let xx=l;xx<=r-w+1;xx++){
      if(Math.abs(xx-l-dx)+Math.abs(yy-t-dy)!==radius) continue;
      const x=Math.min(mirrorX(xx),mirrorX(xx+w-1));
      let clear=true;
      for(let j=yy;j<yy+h;j++) for(let k=x;k<x+w;k++) {
        if(tileMap[j][k]==='wall'||reserved.has(key(k,j))||furnishings.some(f=>within(k,j,f))) clear=false;
      }
      if(clear){const f={x,y:yy,w,h,t:type,col};furnishings.push(f);if(layoutConnected())return f;furnishings.pop();}
    }
    return null;
  }
  // Placing the counter, refrigerator, WC and living room furniture near
  // logical walls keeps the central walking route free.
  const dims=i=>({w:specs[i][2]-specs[i][0]+1,h:specs[i][3]-specs[i][1]+1});
  const bathSize=dims(4),livingSize=dims(5);
  addFurniture(0,'bed',0,0,2,3,'#809899');
  addFurniture(0,'desk',r-l-2,0,3,2,'#a48760');
  addFurniture(1,'bed',0,0,3,2,'#b18f81');
  addFurniture(1,'cabinet',Math.max(0,dims(1).w-2),0,2,2,'#a28261');
  addFurniture(2,'books',0,0,3,2,'#99734b');
  addFurniture(2,'desk',Math.max(0,dims(2).w-2),0,2,2,'#a58c6c');
  addFurniture(3,'kitchen',0,0,4,2,'#c0bfa2');
  addFurniture(3,'fridge',4,0,2,2,'#b9c6ba');
  addFurniture(4,'sink',0,0,2,1,'#afc2b8');
  addFurniture(4,'wc',Math.max(0,bathSize.w-1),Math.max(1,bathSize.h-2),1,1,'#e0e2d0');
  const sofaX=Math.max(1,Math.min(livingSize.w-4,livingSize.w<=9?livingSize.w-5:3));
  addFurniture(5,'sofa',sofaX,0,3,2,'#73907a');
  if(!addFurniture(5,'table',Math.max(0,livingSize.w-2),1,2,2,'#a88a62'))
    addFurniture(5,'table',Math.max(0,livingSize.w-2),1,2,1,'#a88a62');
  addFurniture(5,'tv',sofaX+1,Math.min(4,livingSize.h-1),2,1,'#666a60');
  const stocked = [];
  if (practice) {
    stocked.push({id:TRAIN_ITEM,...battery,n:'書桌旁',items:['power']});
  } else {
    const supplies = drawHomeSupplies();
    const reachable = new Set([key(spawn.x,spawn.y)]), queue = [spawn];
    for (let i=0;i<queue.length;i++) {
      const p=queue[i];
      for (const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
        const x=p.x+dx,y=p.y+dy,k=key(x,y);
        if (tileMap[y]?.[x]!=='floor'||reachable.has(k)||furnishings.some(f=>within(x,y,f))) continue;
        reachable.add(k);queue.push({x,y});
      }
    }
    zones.forEach((z,room)=>{
      const roomFurniture = furnishings.filter(f=>within(f.x,f.y,z));
      const slots = [];
      for (let y=z.y; y<z.y+z.h; y++) for (let x=z.x; x<z.x+z.w; x++) {
        if (!reachable.has(key(x,y)) || reserved.has(key(x,y)) ||
            furnishings.some(f=>within(x,y,f))) continue;
        const distance = Math.min(...roomFurniture.map(f=>
          Math.max(f.x-x, x-(f.x+f.w-1), 0) + Math.max(f.y-y, y-(f.y+f.h-1), 0)));
        slots.push({x,y,distance});
      }
      const placed=[];
      const candidates=shuffle(slots.filter(p=>Math.abs(p.x-door.x)+Math.abs(p.y-door.y)>=4));
      const gap=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
      function score(p){
        const separation=placed.length?Math.min(...placed.map(other=>gap(p,other))):5;
        const clearance=Math.min(...doors.map(d=>gap(p,d)),gap(p,door));
        return Math.min(5,separation)*3+Math.min(4,clearance)-Math.abs(p.distance-1)*1.5;
      }
      supplies[room].forEach(item=>{
        candidates.sort((a,b)=>score(b)-score(a));
        const spot=candidates.shift();
        if(!spot) return;
        placed.push(spot);const {x,y}=spot;
        stocked.push({id:'supply-'+room+'-'+placed.length+'-'+item,x,y,n:z.n,items:[item]});
      });
    });
  }
  return {name:homeNames[index],map:tileMap,rooms:zones,furniture:furnishings,objects:stocked,spawn,first,battery,door,doors,windows};
}

function loadHome() {
  if (!Number.isInteger(S.homeIndex)) S.homeIndex = nextHomeIndex();
  currentHome = buildHome(S.homeIndex, S.phase==='tutorial');
  map=currentHome.map; rooms=currentHome.rooms; furniture=currentHome.furniture; objects=currentHome.objects;
  S.px=currentHome.spawn.x; S.py=currentHome.spawn.y;
}
function homeTutorialGoal(step) {
  const p=step===1?currentHome.first:step===2||step===3?currentHome.battery:step===6?currentHome.door:null;
  return p?[p.x,p.y]:null;
}
function homeDoorTap(x,y) {
  return mode==='home' && x===currentHome.door.x && (y===currentHome.door.y || y===H-1);
}
function drawHomeDetails() {
  for(const d of currentHome.doors) {
    const a=d.x*T,b=d.y*T;
    if(d.upright){r(a+3,b+1,T-6,3,'#997755');r(a+3,b+T-4,T-6,3,'#a98058');}
    else{r(a+1,b+3,3,T-6,'#997755');r(a+T-4,b+3,3,T-6,'#a98058');}
  }
  for(const p of currentHome.windows) {
    const x=p.x*T,y=p.y*T;
    if(p.upright){r(x+8,y-6,12,44,'#536f79');r(x+11,y-4,6,40,'#a2c6cc');r(x+8,y+15,12,3,'#e9dfc8');}
    else{r(x-7,y+1,46,11,'#536f79');r(x-5,y+3,42,6,'#a2c6cc');r(x+15,y+1,3,11,'#e9dfc8');}
  }
  for(const z of rooms){
    label(z.n,(z.x+z.w/2)*T,(z.y+z.h)*T-5,'#554839',11);
  }
  const x=currentHome.door.x*T;
  rug(x+1,(H-2)*T+7,T-2,21,'#8ca594');
  r(x,(H-1)*T,T,T,'#567c6a');r(x+2,(H-1)*T+2,T-4,3,'#d0dabc');
  label('大門',x+T/2,(H-1)*T+21,'#fff1ca',11);
}


