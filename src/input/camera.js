'use strict';
const phoneLayout = matchMedia('(max-width: 740px), (pointer: coarse) and (max-width: 1100px)');
const mapCanvas = $('map');
const mapViewport = mapCanvas.parentElement;
const camera = { width: 0, height: 0, tile: 0, left: 0, top: 0, follow: true, overview: false, transform: null };
let gesture = null;
let tapMark = null;

const miniMap = $('miniMap');
const miniInk = miniMap.getContext('2d');
const miniTerrain = document.createElement('canvas');

const miniPortals = {home: 'door', hall: 'stairs', stairs: 'down', basement: 'transfer', relief: 'transfer', final: 'ending'};
let miniWorld, miniFurniture, miniLastFrame;
let miniWidth = miniMap.clientWidth;

if (typeof ResizeObserver !== 'undefined') {
  new ResizeObserver(([entry]) => { miniWidth = entry.contentRect.width; }).observe(miniMap);
} else {
  window.addEventListener('resize', () => { miniWidth = miniMap.clientWidth; });
}

function miniGoal() {
  if (S.phase === 'tutorial') {
    const goal = homeTutorialGoal(tutorialStep);
    return goal && {x: goal[0], y: goal[1]};
  }
  if (S.phase === 'end' || (mode === 'basement' && S.clock < 10) || (mode === 'relief' && S.clock < 70)) return null;
  return objects.find(o => o.kind === miniPortals[mode]);
}

// Cache only the architecture. Doors, player and camera are placed over it from live state.
function buildMiniTerrain(width, height) {
  miniTerrain.width = width;
  miniTerrain.height = height;
  const c = miniTerrain.getContext('2d');
  const col = x => Math.round(x * width / W);
  const row = y => Math.round(y * height / H);
  c.fillStyle = '#20363b';
  c.fillRect(0, 0, width, height);
  c.fillStyle = '#78918b';
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (map[y][x] !== 'wall') {
        c.fillRect(col(x), row(y), col(x+1)-col(x), row(y+1)-row(y));
      }
    }
  }
  c.fillStyle = '#435958';
  for (const f of furniture) c.fillRect(col(f.x), row(f.y), col(f.x+f.w)-col(f.x), row(f.y+f.h)-row(f.y));
  for (const o of objects) if(o.kind==='station'){
    const x=col(o.x+.5), y=row(o.y+.5), size=Math.max(2,width/W*.85);
    c.fillStyle='#5d4733';c.fillRect(x-size,y-size,2*size,2*size);
    c.fillStyle='#f1c78c';c.fillRect(x-size*.65,y-size*.65,size*1.3,size*1.3);
  }
  miniWorld = map;
  miniFurniture = furniture;
  miniLastFrame = null;
}

function drawMiniMap(now) {
  if (!miniWidth || !map?.length || !camera.tile) return;
  const ratio = window.devicePixelRatio || 1;
  const width = Math.max(1, Math.round(miniWidth*ratio));
  const height = Math.max(1, Math.round(miniWidth*H/W*ratio));
  if (miniMap.width !== width || miniMap.height !== height) {
    miniMap.width = width;
    miniMap.height = height;
  }
  if (miniWorld !== map || miniFurniture !== furniture || miniTerrain.width !== width || miniTerrain.height !== height) {
    buildMiniTerrain(width, height);
  }
  const pos = positionAt(now);
  const goal = miniGoal(), task = requestGoal();
  const cx = Math.round((pos.x+.5)*width/W), cy = Math.round((pos.y+.5)*height/H);
  const clip = (value, max) => Math.max(0, Math.min(max, Math.round(value)));
  const left = clip(-camera.left / camera.tile * width / W, width);
  const top = clip(-camera.top / camera.tile * height / H, height);
  const right = clip((camera.width-camera.left) / camera.tile * width / W, width);
  const bottom = clip((camera.height-camera.top) / camera.tile * height / H, height);
  const frameKey = [cx,cy,S.dir,left,top,right,bottom,goal?.x,goal?.y,task?.x,task?.y].join('/');
  if (frameKey === miniLastFrame) return;
  miniLastFrame = frameKey;

  miniInk.drawImage(miniTerrain, 0, 0);
  const stroke = Math.max(1, ratio);
  miniInk.fillStyle = 'rgba(208,245,231,.12)';
  miniInk.fillRect(left, top, right-left, bottom-top);
  miniInk.strokeStyle = '#d8f1e7';
  miniInk.lineWidth = stroke;
  miniInk.strokeRect(left+stroke/2, top+stroke/2, right-left-stroke, bottom-top-stroke);

  if (task) {
    const x=(task.x+.5)*width/W, y=(task.y+.5)*height/H;
    miniInk.beginPath();miniInk.arc(x,y,3.3*ratio,0,Math.PI*2);
    miniInk.fillStyle='#b7ffe4';miniInk.fill();miniInk.strokeStyle='#284b44';miniInk.lineWidth=1.3*ratio;miniInk.stroke();
  }
  if (goal) {
    const gx = (goal.x+.5)*width/W, gy = (goal.y+.5)*height/H, radius = 3.6*ratio;
    miniInk.beginPath();
    miniInk.moveTo(gx, gy-radius);
    miniInk.lineTo(gx+radius, gy);
    miniInk.lineTo(gx, gy+radius);
    miniInk.lineTo(gx-radius, gy);
    miniInk.closePath();
    miniInk.lineWidth = 1.4*ratio;
    miniInk.strokeStyle = '#302915';
    miniInk.stroke();
    miniInk.fillStyle = '#ffd476';
    miniInk.fill();
  }
  miniInk.save();
  miniInk.translate(cx, cy);
  miniInk.scale(ratio, ratio);
  miniInk.rotate({up:0, right:Math.PI/2, down:Math.PI, left:-Math.PI/2}[S.dir] || 0);
  miniInk.beginPath();
  miniInk.moveTo(0,-4.7);
  miniInk.lineTo(3.8,3.5);
  miniInk.lineTo(0,2.1);
  miniInk.lineTo(-3.8,3.5);
  miniInk.closePath();
  miniInk.lineJoin = 'round';
  miniInk.lineWidth = 2;
  miniInk.strokeStyle = '#0d3237';
  miniInk.stroke();
  miniInk.fillStyle = '#79ffea';
  miniInk.fill();
  miniInk.restore();
}

function setMapView(overview, follow = true) {
  camera.overview = overview;
  camera.follow = follow;
  $('mapOverview').setAttribute('aria-pressed', String(overview));
  $('mapOverview').setAttribute('aria-label', overview ? '收合全圖，回到角色' : '小地圖，展開全圖');
  $('miniMapCaption').textContent = overview ? '收合全圖' : '小地圖';
  $('mapRecenter').hidden = follow || overview;
  updateMapCamera(performance.now());
}

function updateMapCamera(now) {
  if (!S || !camera.width || !camera.height) return;
  // Keep the return control clear of the tiles on the expanded map.
  const w = camera.width, h = camera.overview ? Math.max(1, camera.height - 56) : camera.height;
  const tile = camera.overview ? Math.min(w / W, h / H) : phoneLayout.matches ? Math.max(44,w/W,h/H) : Math.max(48,Math.min(72,w/17),Math.min(72,h/12));
  const width = W * tile, height = H * tile;
  let left = camera.left, top = camera.top;
  if ((camera.follow && !gesture) || camera.overview) {
    const player = positionAt(now);
    left = w / 2 - (player.x + 0.5) * tile;
    top = h / 2 - (player.y + 0.5) * tile;
  }
  left = width <= w ? (w - width) / 2 : Math.max(w - width, Math.min(0, left));
  top = height <= h ? (h - height) / 2 : Math.max(h - height, Math.min(0, top));
  left = Math.round(left * 100) / 100;
  top = Math.round(top * 100) / 100;
  if (tile !== camera.tile) {
    mapCanvas.style.width = width + 'px';
    mapCanvas.style.height = height + 'px';
    camera.tile = tile;
  }
  const transform = 'translate3d(' + left + 'px,' + top + 'px,0)';
  if (transform !== camera.transform) {
    mapCanvas.style.transform = transform;
    camera.transform = transform;
  }
  camera.left = left;
  camera.top = top;
  drawMiniMap(now);
}

function measureMap() {
  desktopMapBounds = null;
  camera.width = mapViewport.clientWidth;
  camera.height = mapViewport.clientHeight;
  updateMapCamera(performance.now());
}

function resetMapCamera() {
  tapMark = null;
  gesture = null;
  setMapView(false);
}

function showTapMark(x, y, blocked = false) {
  tapMark = {x, y, blocked, time: performance.now()};
}

function drawTouchMarks(now) {
  if (!camera.tile || !$('overlay').hidden) return;
  if (camera.overview) {
    const p = positionAt(now);
    const x = (p.x + 0.5) * T, y = (p.y + 0.5) * T;
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, 17, 0, 2 * Math.PI);
    ctx.lineWidth = 7;
    ctx.strokeStyle = '#142525';
    ctx.stroke();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#a8f4e3';
    ctx.stroke();
    ctx.restore();
  }
  if (!tapMark || now - tapMark.time > 700) return;
  const {x, y, blocked} = tapMark;
  const size = reduced ? 9 : 7 + 5 * Math.min(1, (now - tapMark.time) / 300);
  const cx = (x + 0.5) * T, cy = (y + 0.5) * T;
  ctx.save();
  ctx.strokeStyle = blocked ? '#ffad93' : '#fff1bd';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  if (blocked) {
    ctx.moveTo(cx-size, cy-size); ctx.lineTo(cx+size, cy+size);
    ctx.moveTo(cx+size, cy-size); ctx.lineTo(cx-size, cy+size);
  } else {
    ctx.moveTo(cx, cy-size); ctx.lineTo(cx+size, cy);
    ctx.lineTo(cx, cy+size); ctx.lineTo(cx-size, cy); ctx.closePath();
  }
  ctx.stroke();
  ctx.restore();
}

