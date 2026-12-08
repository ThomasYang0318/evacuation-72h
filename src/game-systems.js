'use strict';
// v1.9: Small, independently testable domain objects.
const GameSystems=(()=>{
 class InventoryModel{
  static capacity(bag,items){return bag.reduce((sum,k)=>sum+(items[k]?.w||0),0)}
  static energyPerSecond(load){return 1+Math.ceil(Math.max(0,load)/5)}
  static stepDelay({phase,load,energy,exhausted}){if(phase==='tutorial')return 115;const fatigue=exhausted||energy===0?520:energy<20?160:energy<30?55:0;return (phase==='prep'||phase==='evacuate'?175+load*35:125+load*9)+fatigue}
 }
 class PassageZones{
  static isStairTile(x,y){return x>=20&&x<=22&&(y===7||y===8)}
  static isStairTap(x,y){return x>=20&&x<=22&&y>=6&&y<=8}
  static stairTargets(){return [[20,8],[21,8],[22,8],[20,7],[21,7],[22,7]]}
 }
 class ControlScheme{
  static tutorial(step,mobile){
   const phone=[
    '觀察左下體力條，背包越重每秒耗體力越多；點「練習移動」。','點亮起的地板，角色會自動移動。','點金框內的行動電源，角色會走到旁邊。','再點金框內的行動電源直接拾取。','打開背包查看負重與耗體力。','點「丟棄物品」騰出負重。','點地板走到大門；走到門口會自動完成。','背包將清空，限時內自己走到大門。'
   ],desktop=[
    '先認識健康、體力條，按「練習移動」。','用 WASD 或方向鍵移動到金色格子；也可點地板。','用 WASD／方向鍵走近行動電源。','站在物品旁按 E 拾取；滑鼠點道具也可以。','點右側背包查看負重與每秒耗力。','點「丟棄物品」減輕背包。','用 WASD 或方向鍵走到大門，抵達會自動撤離。','按「開始 60 秒挑戰」。對話用 Tab 切換、Enter 確認。'
   ];
   return (mobile?phone:desktop)[step]||'';
  }
  static intro(mobile){return mobile?'點地板移動，點物品拾取；走到門口自動撤離。':'WASD／方向鍵移動、E 拾取或交談；可用滑鼠點物品。走到門口自動撤離。'}
 }
 class Wayfinding{
  static arrows(hour){return hour<10?[]:[[5,6,'→'],[10,6,'→'],[16,6,'→'],[22,6,'→'],[24,9,'↓'],[24,13,'↓'],[23,16,'↙']]}
  static isExitOpen(hour){return hour>=10}
  static navigationHint(mode,hour){
   switch(mode){
    case 'hall':return '從右側較寬的樓梯口走入，不需再點入口圖示。';
    case 'stairs':return '沿樓梯向下；照明不足時可停下並尋求工作人員協助。';
    case 'basement':return hour<10?'仍在避難中，等候正式通知；居民對話可跳過。':'警報已解除，沿地面箭頭前往東南集合點。';
    case 'relief':return hour<70?'在體育館等待下一次通知；可以自由休息或交談。':'中庭集合已開放，沿東側連廊前往下一站。';
    case 'final':return '前往東南的點名桌查看結局；與居民道別不是必做。';
    default:return '請留意現場安全指示。';
   }
  }
 }
 return Object.freeze({InventoryModel,PassageZones,ControlScheme,Wayfinding});
})();
