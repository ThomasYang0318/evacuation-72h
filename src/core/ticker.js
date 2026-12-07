'use strict';
/* Single simulation ticker, evaluated after the rest of the game has loaded. */
class GameLoop {
 constructor(){this.handle=null;}
 start(){if(this.handle!==null)return;this.handle=setInterval(()=>this.tick(),35);}
 tick(){const now=performance.now();syncModalCountdown(now);if(S.phase==='prep'){let prev=S.seconds;S.seconds=Math.max(0,Math.ceil((S.deadline-now)/1000));if(prev!==S.seconds){renderUI();if(S.seconds===45){toast('電視插播整備消息');playCue('notify')}if(S.seconds===30){toast('家人：留出走到出口的時間。');playCue('notify')}if(S.seconds===15){playCue('attention');toast('剩 15 秒，留時間走到大門。')}if(S.seconds<=5&&S.seconds>0)playCue('count')}if(S.seconds===0){timeUp();return}}updateWalkingRest(now);if(!$('overlay').hidden||document.hidden||$('touchDrawer').open||S.phase==='end')return;if(now-S.lastStep>=stepDelay()){let dir=Object.keys(keys).find(k=>keys[k]);if(dir){move(...dirs[dir])}else if(path.length){let p=path[0],oldPath=path;let ok=move(p.x-S.px,p.y-S.py);if(ok&&path===oldPath){path.shift();if(!path.length&&target){let o=objects.find(a=>a.id===target);target=null;if(o&&near(o))interactObject(o)}}else if(!ok){path=[];target=null}}}}
}
const gameLoop=new GameLoop();
function startGameTicker(){gameLoop.start();}
