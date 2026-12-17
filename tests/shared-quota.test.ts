import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Firestore} from 'firebase-admin/firestore';
import {randomUUID} from 'node:crypto';
import {sharedQuota} from '../server/sharedQuota';
test('Concurrent API instances share quotas without coupling different accounts', async()=>{
 assert.match(process.env.FIRESTORE_EMULATOR_HOST||'',/^127\.0\.0\.1:\d+$/);
 const clients = [0,1].map(()=>new Firestore({projectId:'demo-city-healer'}));
 try {
  const key=randomUUID();
  const result=await Promise.all(clients.map(c=>sharedQuota(c,key,1,60000)));
  assert.equal(result.filter(x=>x.allowed).length,1);
  assert.ok(result.some(x=>!x.allowed && x.retryAfterSeconds>0));
  assert.equal((await sharedQuota(clients[1],key+'-other',1,60000)).allowed,true);
 } finally {await Promise.all(clients.map(c=>c.terminate()))}
});
