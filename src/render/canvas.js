'use strict';
let desktopMapBounds = null;
const terrainSurface = document.createElement('canvas');

function beginSceneFrame() {
  const viewWidth = camera.width, viewHeight = camera.height;
  if (viewWidth <= 0 || viewHeight <= 0) return false;

  let mapWidth, mapHeight, left, top;
  if (camera.tile) {
    mapWidth = W * camera.tile;
    mapHeight = H * camera.tile;
    left = camera.left;
    top = camera.top;
  } else {
    if (!desktopMapBounds) {
      const mapBox = mapCanvas.getBoundingClientRect();
      const viewBox = mapViewport.getBoundingClientRect();
      desktopMapBounds = {width: mapBox.width, height: mapBox.height,
                          x: mapBox.left - viewBox.left, y: mapBox.top - viewBox.top};
    }
    ({width: mapWidth, height: mapHeight, x: left, y: top} = desktopMapBounds);
  }
  if (mapWidth <= 0 || mapHeight <= 0) return false;

  // Pinch zoom changes visualViewport.scale on iOS without changing devicePixelRatio.
  // Bound unusual viewport sizes so a zoom gesture cannot allocate a full zoomed world.
  const pixelRatio = Math.min((window.devicePixelRatio || 1) * (window.visualViewport?.scale || 1),
                              4096 / Math.max(viewWidth, viewHeight),
                              Math.sqrt(4000000 / (viewWidth * viewHeight)));
  const width = Math.max(1, Math.round(viewWidth * pixelRatio));
  const height = Math.max(1, Math.round(viewHeight * pixelRatio));
  if (sceneSurface.width !== width) sceneSurface.width = width;
  if (sceneSurface.height !== height) sceneSurface.height = height;

  const worldWidth = Math.max(1, Math.round(mapWidth * width / viewWidth));
  const worldHeight = Math.max(1, Math.round(mapHeight * height / viewHeight));
  const scaleX = worldWidth / (W * T), scaleY = worldHeight / (H * T);
  const offsetX = Math.round(left * width / viewWidth), offsetY = Math.round(top * height / viewHeight);
  const fromX = Math.max(0, -offsetX), fromY = Math.max(0, -offsetY);
  const toX = Math.min(worldWidth, width - offsetX), toY = Math.min(worldHeight, height - offsetY);

  // Cache only the current area plus one tile on each side, which avoids rerasterizing
  // room names on every movement frame. Keep images and world art in their tile coordinates.
  const marginX = Math.ceil(T * scaleX), marginY = Math.ceil(T * scaleY);
  const cacheWidth = Math.min(worldWidth, width + 2 * marginX);
  const cacheHeight = Math.min(worldHeight, height + 2 * marginY);
  if (!bgCache || bgMode !== mode || bgCache.worldWidth !== worldWidth || bgCache.worldHeight !== worldHeight ||
      terrainSurface.width !== cacheWidth || terrainSurface.height !== cacheHeight ||
      fromX < bgCache.x || toX > bgCache.x + cacheWidth || fromY < bgCache.y || toY > bgCache.y + cacheHeight) {
    const x = Math.max(0, Math.min(worldWidth - cacheWidth, fromX - marginX));
    const y = Math.max(0, Math.min(worldHeight - cacheHeight, fromY - marginY));
    if (terrainSurface.width !== cacheWidth) terrainSurface.width = cacheWidth;
    if (terrainSurface.height !== cacheHeight) terrainSurface.height = cacheHeight;
    ctx = terrainSurface.getContext('2d');
    ctx.setTransform(scaleX, 0, 0, scaleY, -x, -y);
    ctx.imageSmoothingEnabled = false;
    try {
      drawBase();
    } finally {
      ctx = sceneContext;
    }
    bgCache = {x, y, worldWidth, worldHeight};
    bgMode = mode;
  }

  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, width, height);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(terrainSurface, offsetX + bgCache.x, offsetY + bgCache.y);
  ctx.setTransform(scaleX, 0, 0, scaleY, offsetX, offsetY);
  ctx.beginPath();
  ctx.rect(0, 0, W * T, H * T);
  ctx.clip();
  return true;
}

class SceneRenderer {
 constructor(surface){this.surface=surface;}
 render(now){worldTick(now);incidentTick(now);frame++;updateMapCamera(now);
 if(!beginSceneFrame()){requestAnimationFrame(draw);return}

 incidentFloor();paintB1Directions();const pos=positionAt(now),nearId=nearest()?.id,depth=[];
 for(const f of furniture)depth.push({z:(f.y+f.h)*T-3,order:0,paint:()=>{drawFurniture(f);if(mode==='relief'&&f.t==='table'){let a=f.x*T+8,b=f.y*T+8;for(let x=0;x<Math.min(3,f.w);x++){tileRect(a+x*26,b,22,16,'#bb9b69','#806b4c');r(a+x*26+8,b+2,4,12,'#e1cda6')}}}});
 if(mode==='stairs')paintStairWalkers(depth,now);
 if(mode==='final')for(const [x,y] of TREE_TILES)depth.push({z:(y+1)*T+2,order:0,paint:()=>drawTree(x,y)});
 for(const o of objects){if(o.npc){let np=worldPos(o,now);depth.push({z:(np.y+1)*T,order:1,paint:()=>{if(o.kind==='stairs'&&mode==='hall')return;if(o.kind==='neighborTask'){paintRequestMarker(o);return}if(o.kind==='communitySupply'){paintCommunitySupply(o);return}if(o.kind==='station'){paintStation(o)}else if(o.kind==='incident'){incidentPaint(o,now)}else if(o.kind){let a=o.x*T,b=o.y*T;r(a+3,b+3,26,26,'#304c4e');r(a+5,b+5,22,22,'#c7d1a3');label(o.kind==='lift'?'⇅':o.kind==='ending'?'★':'➜',a+16,b+23,'#354e4e',18)}else drawNPC(np.x,np.y,o.col,false,o._dir||'down',np.moving,now)}})}else if(o.items?.length){depth.push({z:(o.y+1)*T-4,order:1,paint:()=>{let k=o.items[0],a=o.x*T,b=o.y*T,dy=reduced?0:Math.round(Math.sin(now/390+(o.x+o.y))*1.5);r(a+5,b+24,22,5,'#17222a50');if(S.phase==='prep'&&nearId===o.id){r(a+2,b+2,28,27,'#fff0ac45');ctx.strokeStyle='#f7dd91';ctx.strokeRect(a+1,b+1,29,28)}let im=SPRITES[k];if(im.complete&&im.naturalWidth)ctx.drawImage(im,a+2,b+1-dy,28,28)}})}}
 depth.push({z:(pos.y+1)*T,order:2,paint:()=>drawNPC(pos.x,pos.y,'#426d98',true,S.dir,pos.moving,now)});depth.sort((a,b)=>a.z-b.z||a.order-b.order);depth.forEach(d=>d.paint());ambient(now);worldAtmosphere(now);incidentDark(now);
 // labels and interaction prompts are screen overlays, never mixed into sprite depth.
 for(const o of objects){if(o.npc){if(o.kind==='incident'&&!incidentVisible(o))continue;let np=worldPos(o,now),a=np.x*T,b=np.y*T;if(o.kind!=='communitySupply'&&(o.kind||questsFor(o.id).length)){let bx=a+16,by=b+3+(frame%60<30?0:2);r(bx-7,by-7,14,14,'#3c3528');r(bx-5,by-5,10,10,o.kind==='incident'?'#eec98a':o.kind?'#b8d8b0':'#f5d081');label(o.kind==='station'?'+':o.kind==='incident'?'!':o.kind?'➜':'·',bx,by+3,'#594627',11)}if(mode==='stairs'&&o.kind==='down')continue;let tw=o.n.length*12+10,x=Math.max(1,Math.min(W*T-tw-1,a+16-tw/2));r(x,b+33,tw,15,'#23383be0');label(o.n,x+tw/2,b+44,'#e9ebd3',11)}else if(o.items?.length&&S.phase==='prep'&&(hoverId===o.id||(!hoverId&&nearId===o.id))){let k=o.items[0],a=o.x*T,b=o.y*T,t=ITEMS[k].n+' · '+ITEMS[k].w+'格',tw=t.length*10+14,xx=Math.max(2,Math.min(W*T-tw-2,a+16-tw/2));r(xx,b-20,tw,18,'#273a3cf8');label(t,xx+tw/2,b-7,'#fff0ce',11)}}
 if(path.length){const last=path[path.length-1];ctx.strokeStyle='#f8e1a6';ctx.lineWidth=2;ctx.strokeRect(last.x*T+4,last.y*T+4,T-8,T-8)}drawCollect(now);worldBubble(now);if(mode==='stairs')paintStairWords(now);if(S.phase==='tutorial'&&$('overlay').hidden){if(homeTutorialGoal(tutorialStep)) tutorialFocus()}if(['prep','evacuate'].includes(S.phase)&&S.seconds<=10){ctx.strokeStyle='#dca076';ctx.lineWidth=6;ctx.strokeRect(3,3,W*T-6,H*T-6)}drawTouchMarks(now);sceneContext.restore();requestAnimationFrame(draw)}
}
const sceneRenderer=new SceneRenderer(sceneSurface);
function draw(now){return sceneRenderer.render(now);}
