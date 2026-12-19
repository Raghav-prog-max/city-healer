import express from "express";
import {triage,TRIAGE_MODEL_LABEL} from "../showcase/shared/triageModel";
import {detectEmergency} from "../showcase/shared/emergencySafety";
import {createFixedWindowLimiter} from "../server/rateLimit";
import {scoreHospital,topK} from "../showcase/shared/hospitalRanking";
import {coords,roster} from "./facilities";
import config from "./web.json";
const api=express();
api.disable("x-powered-by");
const limits=createFixedWindowLimiter({limit:30,windowMs:60000});
const origins=new Set(["https://city-healer.web.app","https://city-healer.firebaseapp.com"]);
api.use((req,res,next)=>{
 res.set({"Cache-Control":"no-store","X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer"});
 const origin=req.get("origin");
 if(origin&&!origins.has(origin))return res.sendStatus(403);
 if(origin)res.set({"Access-Control-Allow-Origin":origin,"Access-Control-Allow-Headers":"Authorization, Content-Type","Access-Control-Allow-Methods":"POST, GET, OPTIONS","Vary":"Origin"});
 if(req.method==="OPTIONS")return res.sendStatus(204);
 next();
});
api.get("/api/health",(_,res)=>res.json({status:"ok",runtime:"express",inference:"server",model:TRIAGE_MODEL_LABEL}));
const db="https://firestore.googleapis.com/v1/projects/"+config.projectId+"/databases/(default)/documents/";
async function identity(token:string){
 const r=await fetch("https://identitytoolkit.googleapis.com/v1/accounts:lookup?key="+config.apiKey,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({idToken:token}),signal:AbortSignal.timeout(6500)});
 if(r.status===400||r.status===401)return null;
 if(!r.ok)throw Error("auth");
 const user=(await r.json()).users?.[0];
 if(!user?.emailVerified||user.disabled||!user.localId||!user.email)return null;
 const payload=JSON.parse(Buffer.from(token.split(".")[1],"base64url").toString());
 if(payload.aud!==config.projectId||payload.sub!==user.localId||!payload.email_verified||payload.email!==user.email||payload.iss!=="https://securetoken.google.com/"+config.projectId||payload.exp*1000<=Date.now()||payload.auth_time<Number(user.validSince||0))return null;
 return user;
}
import {transport} from './transport'
transport(api,identity,db,limits)
import {mint} from './realtime'
const liveQuota=createFixedWindowLimiter({limit:4,windowMs:60000})
import {interview} from './interview'
api.post(["/api/symptoms/check","/api/voice/turn","/api/voice/session"],express.json({limit:"24kb"}),async(req,res)=>{
 const token=req.get("Authorization")?.match(/^Bearer ([\w.-]{30,5000})$/)?.[1];
 if(!token)return res.status(401).json({error:"LOGIN_REQUIRED"});
 const {history,lang="en",city=0}=req.body||{}
 const session=req.path==='/api/voice/session'
 const voice=req.path==='/api/voice/turn'
 if(voice&&(req.body?.consent!==true||!Array.isArray(history)||history.length%2!==1||history.length>13||history.some(x=>typeof x!=='string'||!x.trim()||x.length>500)))return res.status(400).json({error:'INVALID_HISTORY'})
 const symptoms=session?'session':voice?history.at(-1):req.body?.symptoms;
 if(typeof symptoms!=="string"||!symptoms.trim()||symptoms.length>500||!["en","hi"].includes(lang)||!Number.isInteger(city)||!coords[city])return res.status(400).json({error:"INVALID_INPUT"});
 try{
  const user=await identity(token);
  if(!user)return res.status(401).json({error:"INVALID_SESSION"});
  const quota=limits.hit(user.localId);
  if(!quota.allowed)return res.set("Retry-After",String(quota.retryAfterSeconds)).status(429).json({error:"RATE_LIMITED"});
  const read=(path:string)=>fetch(db+path,{headers:{Authorization:"Bearer "+token},signal:AbortSignal.timeout(6500)});
  const [consent,role]=await Promise.all([read("consents/"+encodeURIComponent(user.localId)),read("roles/"+encodeURIComponent(user.email))]);
  if(!consent.ok||role.status!==404||(await consent.json()).fields?.active?.booleanValue!==true)return res.status(403).json({error:"PATIENT_CONSENT_REQUIRED"});
  const urgent=()=>res.json({inference:"server",source:"safety-rules",flagUrgentSOS:true,urgencyLevel:"CRITICAL",recommendedHospitals:[]});
  if(session){
   if(req.body.consent!==true)return res.sendStatus(403)
   if(!liveQuota.hit(user.localId).allowed)return res.sendStatus(429)
   const handle=req.body.handle
   if(handle!==undefined&&(typeof handle!=='string'||!handle.length||handle.length>16000))return res.sendStatus(400)
   return res.json(await mint(process.env.GEMINI_API_KEY?.trim(),lang==='hi',handle))
  }
  if(voice){
   if(history.some((x,i)=>i%2===0&&detectEmergency(x)))return res.json({action:'urgent'})
   return await interview(history,lang,res)
  }
  if(detectEmergency(symptoms))return urgent();
  const result=triage(symptoms.trim(),lang);
  if(result.flagUrgentSOS||result.urgencyLevel==="CRITICAL")return urgent();
  const options=roster.filter(h=>!h.specialties.includes("Oncology") || h.specialties.length>1 || /onco/i.test(result.specialistEn||result.specialistType)).map(facility=>{
    const score=scoreHospital(facility,result.specialistEn||result.specialistType,result.urgencyLevel,{lat:coords[city][0],lng:coords[city][1]});
    return {...facility,...score};
  });
  return res.json({inference:"server",model:TRIAGE_MODEL_LABEL,source:result.source,flagUrgentSOS:false,specialistType:result.specialistType,urgencyLevel:result.urgencyLevel,recommendedHospitals:topK(options,3,x=>x.score)});
 }catch{return res.status(503).json({error:"SERVICE_UNAVAILABLE"})}
});
api.use((_,res)=>res.status(404).json({error:"NOT_FOUND"}));
api.use((error:any,_req:express.Request,res:express.Response,_next:express.NextFunction)=>res.status(error.status===413?413:400).json({error:"INVALID_REQUEST"}));
module.exports=api;





