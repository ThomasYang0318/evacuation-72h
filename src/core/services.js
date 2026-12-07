'use strict';
/**
 * Domain controllers have injected state factories, so reset never leaves them
 * holding stale references. No DOM ownership and no background side effects.
 */
class SessionStore {
 constructor(makeInitial){this.makeInitial=makeInitial;this.current=null;this.version=0;}
 create(){const next=this.makeInitial();this.current=next;this.version++;return next;}
 get state(){return this.current;}
}
class InventoryController {
 constructor(readState,catalog,model,limit){this.readState=readState;this.catalog=catalog;this.model=model;this.limit=limit;}
 get state(){return this.readState();}
 has(id){return this.state.bag.includes(id);}
 capacity(){return this.model.capacity(this.state.bag,this.catalog);}
 canAdd(id){return !!this.catalog[id]&&this.capacity()+this.catalog[id].w<=this.limit;}
 add(id){if(!this.canAdd(id))return false;this.state.bag.push(id);return true;}
 record(id,where,consume=false,slot=this.state.bag.indexOf(id)){
  const state=this.state;
  if(slot<0||state.bag[slot]!==id)return;
  state.used[id]??=[];
  state.used[id].push(where);
  if(consume){
   state.bag.splice(slot,1);
   state.spent[id]=(state.spent[id]||0)+1;
  }
 }
}
const sessionStore=new SessionStore(()=>initialRunState());
const inventoryController=new InventoryController(()=>S,ITEMS,GameSystems.InventoryModel,CAP);
