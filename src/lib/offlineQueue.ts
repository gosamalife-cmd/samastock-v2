'use client';
import { openDB } from 'idb';
const DB_NAME='samastock-queue';
const STORE='mutations';
export async function getDB(){
  return openDB(DB_NAME,1,{upgrade(db){ if(!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE,{keyPath:'id'}); }});
}
export async function enqueue(item){ const db=await getDB(); await db.put(STORE,item);}
export async function drain(perform){ const db=await getDB(); const tx=db.transaction(STORE,'readwrite'); const store=tx.store; let c=await store.openCursor(); while(c){ const m=c.value; try{ await perform(m); await c.delete(); }catch(e){ console.warn('retry later',e);} c=await c.continue(); } await tx.done; }
export function onReconnect(cb){ window.addEventListener('online', cb); }