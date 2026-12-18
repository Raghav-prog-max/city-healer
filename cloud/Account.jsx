import {HeartPulse,Phone,MapPin,Languages,Eye,EyeOff,ArrowRight} from 'lucide-react'
import Skyline from './Skyline'
import {Access} from './Access'
import React,{useState,useEffect} from 'react'
import {initializeApp} from 'firebase/app'
import {getAuth,createUserWithEmailAndPassword,signInWithEmailAndPassword,onAuthStateChanged,signOut,sendEmailVerification,sendPasswordResetEmail} from 'firebase/auth'
import {getFirestore,doc,getDoc,setDoc,deleteDoc,updateDoc,collection,query,where,onSnapshot,serverTimestamp,addDoc,writeBatch} from 'firebase/firestore'
import config from './web.json'
import City from '../showcase/City'
const firebase=initializeApp(config),auth=getAuth(firebase)
export const db=getFirestore(firebase),logout=()=>signOut(auth)
const fail=e=>e.code==='auth/too-many-requests'?'Too many attempts. Try again later.':e.code==='auth/network-request-failed'?'Network error. Check your connection.':'Unable to continue. Check your credentials or reset your password.'
export function useRows(name,field,value){
 const [rows,set]=useState([])
 useEffect(()=>{let c=collection(db,name);return onSnapshot(field?query(c,where(field,'==',value)):c,s=>set(s.docs.map(d=>({...d.data(),id:d.id}))),()=>{set([]);window.dispatchEvent(new Event('read-denied'))})},[name,field,value])
 return rows
}
function Login({user}){
 const [email,E]=useState(''),[pass,P]=useState(''),[create,C]=useState(false),[msg,M]=useState(''),[busy,B]=useState(false),[hi,H]=useState(false)
 const t=(x,y)=>hi?y:x
 async function run(fn){B(true);M('');try{await fn()}catch(e){M(fail(e))}finally{B(false)}}
 function submit(e){e.preventDefault();run(async()=>{if(create){let r=await createUserWithEmailAndPassword(auth,email.trim(),pass);await sendEmailVerification(r.user)}else await signInWithEmailAndPassword(auth,email.trim(),pass)})}
 const [show,toggle]=useState(false)
 return <div className="portal"><div className="mast"><strong><HeartPulse/> City Healer</strong><div className="utilities"><button onClick={()=>H(!hi)}><Languages/>{hi?'English':'हिन्दी'}</button><a href="tel:112"><Phone/>{t('Emergency','आपातकाल')} 112</a></div></div>
 <div className="entry"><div className="poster"><div className="intro"><span><MapPin/> {t('DELHI NCR','दिल्ली एनसीआर')}</span><h1>{t('Your city.','आपका शहर।')}<br/>{t('Your care.','आपकी देखभाल।')}</h1><p>{t('Find hospitals, explore symptoms and keep your visits in one place.','अस्पताल खोजें, लक्षण जाँचें और अपनी विज़िट का रिकॉर्ड रखें।')}</p></div><Skyline/></div>
<section className="gate">{user?<><h2>{t('Verify your email','ईमेल सत्यापित करें')}</h2><p>{user.email} · {t('Open the verification link in your inbox, then return here. Check spam too.','ईमेल में लिंक खोलें और यहाँ लौटें। स्पैम भी देखें।')}</p><div className="row"><button className="primary" disabled={busy} onClick={()=>run(async()=>{await user.reload();await user.getIdToken(true);if(user.emailVerified)location.reload();else M('Email verification is still pending.')})}>{t('I verified my email','मैंने सत्यापित किया')}</button><button disabled={busy} onClick={()=>run(async()=>{await sendEmailVerification(user);M('Email sent')})}>{t('Resend','दोबारा भेजें')}</button><button onClick={logout}>{t('Sign out','साइन आउट')}</button></div></>:<form onSubmit={submit}><div className="tabs">{[false,true].map(v=><button key={String(v)} type="button" aria-pressed={create===v} onClick={()=>{C(v);M('');toggle(false)}}>{v?t("Create account","खाता बनाएँ"):t("Sign in","साइन इन")}</button>)}</div><h2>{create?t('Create account','खाता बनाएँ'):t('Welcome back','फिर से स्वागत है')}</h2><p>{create?t('Use your email to get started.','ईमेल से शुरू करें।'):t('Sign in to your City Healer account.','अपने सिटी हीलर अकाउंट में साइन इन करें।')}</p><label>{t('Email','ईमेल')}<input className="search" placeholder="you@example.com" type="email" autoComplete="email" required value={email} onChange={e=>E(e.target.value)}/></label><label>{t('Password','पासवर्ड')}<div className="pass"><input className="search" placeholder="••••••••" type={show?"text":"password"} minLength={create?15:6} required autoComplete={create?'new-password':'current-password'} value={pass} onChange={e=>P(e.target.value)}/><button type="button" aria-label={show?"Hide password":"Show password"} onClick={()=>toggle(!show)}>{show?<EyeOff/>:<Eye/>}</button></div>{create&&<small>{t('At least 15 characters','कम से कम 15 अक्षर')}</small>}</label><div className="row"><button className="primary" disabled={busy}>{create?t('Register','रजिस्टर करें'):t('Sign in','साइन इन')}<ArrowRight/></button><button type="button" disabled={busy} onClick={()=>run(async()=>{if(!email.trim())return M(t("Enter your email first.","पहले ईमेल भरें।"));await sendPasswordResetEmail(auth,email.trim());M('Check your inbox if an account exists.')})}>{t('Forgot password?','पासवर्ड भूल गए?')}</button></div></form>}<p role="status">{msg}</p><Access publicView hi={hi}/></section></div><footer>{t('Academic prototype. Use fictional health details only. In India, call 112 for emergencies.','शैक्षणिक प्रोटोटाइप। केवल काल्पनिक स्वास्थ्य जानकारी दें। आपातकाल में 112 पर कॉल करें।')}</footer></div>
}
function Admin({clinics,act}){
 const rows=useRows('roles'),[email,E]=useState(''),[role,R]=useState('doctor'),[facility,F]=useState('0')
 return <><section><h2>Assign a staff workspace</h2><p>Only grant access to verified staff you trust. They must register with the same email and verify it. Others enter as patients.</p><form onSubmit={e=>{e.preventDefault();let id=email.trim().toLowerCase();if(id.includes('/'))return;act(async()=>{await setDoc(doc(db,'roles',id),{role,facility});E('')})}}><input className="search" type="email" placeholder="Staff email" required value={email} onChange={e=>E(e.target.value)}/><div className="row"><select aria-label="Role" value={role} onChange={e=>R(e.target.value)}><option value="doctor">Doctor</option><option value="hospital">Hospital</option></select><select aria-label="Facility" value={facility} onChange={e=>F(e.target.value)}>{clinics.map(x=><option key={x.i} value={x.i}>{x.name}</option>)}</select><button className="primary">Assign role</button></div></form></section><section><h2>Access register</h2>{rows.map(x=><div key={x.id} className="line"><b>{x.id}</b>{x.role} {clinics[x.facility]?.name}{x.role!=='admin'&&<button onClick={()=>{if(window.confirm('Remove this staff assignment?'))act(()=>deleteDoc(doc(db,'roles',x.id)))}}>Revoke</button>}</div>)}</section></>
}
function Doctor({facility,act}){
 const rows=useRows('bookings','facility',facility)
 return <section><h2>Consultation queue</h2><p>Only visits linked to this facility appear here. Patients check in from Appointments.</p>{!rows.length&&'No bookings yet.'}{rows.sort((a,b)=>a.id.localeCompare(b.id)).map(x=><div key={x.id} className="line">{x.date} · {x.time} IST · {x.status}{x.status==='Checked in'&&<button onClick={()=>act(()=>updateDoc(doc(db,'bookings',x.id),{status:'Completed'}))}>Complete visit</button>}</div>)}</section>
}
function HospitalDesk({facility,act}){
 const rows=useRows('alerts','facility',facility),current=useRows('capacity').find(x=>x.id===facility)
 return <><section><h2>Bed availability</h2><form key={current?.beds+'-'+current?.icu} onSubmit={e=>{e.preventDefault();let data=new FormData(e.target);act(()=>setDoc(doc(db,'capacity',facility),{beds:+data.get('beds'),icu:+data.get('icu')}))}}>{['beds','icu'].map(k=><label key={k}>{k==='icu'?'ICU beds':'Total available beds'}<input type="number" required className="search" min="0" max="5000" name={k} defaultValue={current?.[k]??0}/></label>)}<button className="primary">Update capacity</button></form></section><section><h2>Sample SOS records</h2><p>No dispatch or notification service.</p>{rows.map(x=><div className="line" key={x.id}>{x.city} · {x.created?.toDate().toLocaleString()}</div>)}</section></>
}
export function Root({Patient,clinics}){
 const [u,U]=useState(undefined),[access,R]=useState(null),[msg,M]=useState(''),[ok,A]=useState(null)
 useEffect(()=>onAuthStateChanged(auth,x=>{R(null);M('');A(null);U(x)}),[])
 useEffect(()=>{if(!u?.emailVerified)return;const err=()=>M('Cannot load workspace. Check your connection and reload.');window.addEventListener('read-denied',err)
 const a=onSnapshot(doc(db,'roles',u.email),s=>R(s.data()||{role:'patient'}),err)
 const b=onSnapshot(doc(db,'consents',u.uid),s=>A(s.data()?.active===true),err)
 return ()=>{a();b();window.removeEventListener('read-denied',err)}},[u])
 const act=async fn=>{M('');try{await fn();M('Saved')}catch{M('Request failed. Check your access, values and connection.')}}
 const consent=active=>setDoc(doc(db,'consents',u.uid),{active,changed:serverTimestamp()})
 if(u===undefined)return <main>Loading…</main>
 if(!u?.emailVerified)return <Login key={u?.uid||'login'} user={u}/>
 if(!access||ok===null)return <main>{msg||'Opening your workspace…'}<button onClick={logout}>Sign out</button></main>
 const {role,facility}=access
 if(role==='patient'&&ok)return <Patient key={u.uid} user={u} withdraw={()=>consent(false)}/>
 return <main><div className="between"><b>City Healer · {role.toUpperCase()}</b><button onClick={logout}>Sign out</button></div><p>{u.email} · {clinics[facility]?.name}</p><p role="status">{msg}</p>
 {role==='patient'?<section><h2>Before you continue · सहमति</h2><p>This academic app stores bookings, sample orders and SOS records in Firebase. Assigned staff see relevant visits or SOS events. Symptom review sends text to our Express server for analysis without saving it in Firestore. Use fictional details only. Withdrawing consent blocks your patient workspace and retains existing records.</p><p>केवल काल्पनिक विवरण दें। लक्षण विश्लेषण के लिए सर्वर पर भेजे जाते हैं। बुकिंग, डेमो ऑर्डर और SOS रिकॉर्ड Firebase में सहेजे जाते हैं। सहमति वापस लेने पर रिकॉर्ड सुरक्षित रहते हैं।</p><button className="primary" onClick={()=>act(()=>consent(true))}>Agree and continue · सहमत हूँ</button></section>:role==='admin'?<><Access admin db={db} user={u}/><Admin clinics={clinics} act={act}/></>:role==='doctor'?<Doctor facility={facility} act={act}/>:role==='hospital'?<HospitalDesk facility={facility} act={act}/>:null}
 <footer>Academic use only · No clinical service · Call 112 in India for emergencies.</footer></main>
}