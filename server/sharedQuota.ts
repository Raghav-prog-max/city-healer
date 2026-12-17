import {createHash} from "node:crypto";
import type {Firestore} from "firebase-admin/firestore";

// One document per bucket across replicas. Configure TTL on expiresAt to prune idle keys.
export function sharedQuota(store: Firestore, key: string, limit: number, windowMs: number) {
  if (!Number.isSafeInteger(limit) || limit < 1 || !Number.isSafeInteger(windowMs) || windowMs < 1) throw Error("Invalid quota configuration");
  const ref = store.collection("serverQuotas").doc(createHash("sha256").update(key).digest("hex"));
  return store.runTransaction(async tx => {
    const data = (await tx.get(ref)).data();
    const now = Date.now();
    const fresh = !data || data.until <= now;
    const until = fresh ? now + windowMs : data.until;
    const count = fresh ? 0 : data.count;
    if (count >= limit) return {allowed: false, retryAfterSeconds: Math.max(1, Math.ceil((until-now)/1000))};
    tx.set(ref, {until, count: count+1, expiresAt: new Date(until+86400000)});
    return {allowed: true, retryAfterSeconds: 0};
  });
}
export async function productionQuota(key: string, limit: number, windowMs: number) {
  const {firestore} = await import("./firebase/admin");
  return sharedQuota(firestore,key,limit,windowMs);
}
