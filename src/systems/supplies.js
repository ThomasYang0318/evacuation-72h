'use strict';
const communitySupplyAreas = {
  basement: {label:'共享箱', items:['battery','water','snack'], spots:[[10,14],[14,14],[12,13],[13,15]]},
  relief: {label:'配發架', items:['food','hygiene','water'], spots:[[19,4],[22,4],[18,5],[20,4]]}
};
function placeCommunitySupply(scene){
  const area=communitySupplyAreas[scene];
  if(!area || S.phase!=='story')return;
  const stock=S.communitySupplies ||= {};
  if(!stock[scene]){
    const spot=shuffle(area.spots).find(([x,y])=>pass(x,y)&&!objects.some(o=>o.x===x&&o.y===y)&&bfs(x,y)!==null);
    if(!spot)return;
    stock[scene]={x:spot[0],y:spot[1],item:shuffle(area.items)[0],taken:false};
  }
  const slot=stock[scene];
  if(slot.taken || objects.some(o=>o.kind==='communitySupply'))return;
  objects.push({...portal('community_'+scene,slot.x,slot.y,area.label+'・'+ITEMS[slot.item].n,'communitySupply'),item:slot.item});
}
function collectCommunitySupply(o){
  const slot=S.communitySupplies?.[mode];
  if(S.phase!=='story'||!near(o)||!slot||slot.taken)return;
  if(capacity()+ITEMS[slot.item].w>CAP){
    toast('背包剩餘空間不足，物資會留在這裡。');
    return;
  }
  slot.taken=true;
  S.bag.push(slot.item);
  objects.splice(objects.indexOf(o),1);
  pickupAnimation(slot.item,o);
  playCue('pickup');
  const received='領取'+ITEMS[slot.item].n;
  S.decisions.push({title:communitySupplyAreas[mode].label,choice:received,result:'已放入避難包。',items:[slot.item]});
  log(LOC[mode]+'｜'+received);
  toast(received+' · 已放入背包');
}
function paintCommunitySupply(o){
  const x=o.x*T,y=o.y*T;
  r(x+3,y+22,26,7,'#273530');
  r(x+4,y+19,24,7,'#af9264');
  r(x+6,y+24,20,2,'#715b3f');
  const sprite=SPRITES[o.item];
  if(sprite.complete&&sprite.naturalWidth)ctx.drawImage(sprite,x+4,y-2,24,24);
}
