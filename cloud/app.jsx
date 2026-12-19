import {LiveVoice} from './LiveVoice'
import {Talk} from './Talk'
import {Dictate,ReadResult} from './Voice'
import {Badge,Empty,MenuBar} from './Workspace'
import {Access} from './Access'

import {Root,useRows,db,logout} from './Account'
import {writeBatch,doc,deleteDoc,updateDoc,addDoc,collection,serverTimestamp} from 'firebase/firestore'
import React,{useState as state} from 'react'
import {createRoot} from 'react-dom/client'
import {HeartPulse,House,Stethoscope,CalendarDays,Hospital,ClipboardList,ShieldCheck,Siren,ArrowRight,ArrowUpRight,MapPin,Languages,Activity,Clock,RotateCcw,CheckCircle2,FileText,Pill,Search,ChevronRight} from 'lucide-react'
import City from './Skyline'
import {detectEmergency} from '../showcase/shared/emergencySafety'
import {coords,roster,training} from './facilities'
import {apiOrigin} from './endpoint'
import {scoreHospital} from '../showcase/shared/hospitalRanking'
import {estimateOpdWait} from '../showcase/shared/waitTime'
const places=['Noida','Greater Noida','New Delhi','Ghaziabad']


const times=['09:30','10:45','12:00','14:15','16:30']
function App({user,withdraw}){
const [turns,setChat]=state(false),[live,setLive]=state(false)
const chat=turns||live
const [listening,setListening]=state(false)
const uid=user.uid, [warning,W]=state(''),[busy,Z]=state(false)

const clinics=training
const key=n=>new Date(Date.now()+86400000*n).toLocaleDateString('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'})
const visits=useRows('bookings','uid',uid).map(v=>({...clinics[+v.facility],...v})).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time))
const alerts=useRows('alerts','uid',uid),logs=useRows('activity','uid',uid)
const orders=logs.map(x=>{try{return JSON.parse(x.summary)}catch{return {}}})
const sos=alerts.find(x=>x.city===places[city]&&x.created?.toMillis()>Date.now()-60000)
async function run(fn){if(busy)return;Z(true);W('');try{await fn()}catch(e){W('Could not save. The slot may be occupied or your permissions changed. Refresh and try another slot.')}finally{Z(false)}}

const [cart,change]=state({}),[review,confirm]=state(false)
const stock=[12,30,40,50,18,7];const products=['Thermometer','Sterile gauze','Adhesive bandages','Face mask','Hand sanitiser','Digital pulse oximeter']
const items=Object.entries(cart).filter(([,qty])=>qty>0)
const [hi,H]=state(false),[page,P]=state(0),[city,C]=state(0),[text,T]=state(''),[result,R]=state(null),[filter,F]=state(''),[chosen,B]=state(null),[day,D]=state(1),[time,S]=state(''),[cancel,K]=state(null),[edit,M]=state(null)
const t=(a,b)=>hi?b:a
const labels=hi?['होम','लक्षण जाँच','अस्पताल','अपॉइंटमेंट','स्वास्थ्य रिकॉर्ड','दवाइयाँ','गोपनीयता','आपातकाल','समय चुनें','डॉक्टर खोजें']:['Overview','Symptom check','Find hospitals','Appointments','Health records','Pharmacy','Privacy','Emergency','Book a visit','Find doctors']
const icons=[House,Stethoscope,Hospital,CalendarDays,ClipboardList,Pill,ShieldCheck,Siren]
const inFlight=React.useRef(null)
React.useEffect(()=>()=>inFlight.current?.abort(),[])
const go=n=>{inFlight.current?.abort();confirm(false);W("");P(n);K(null);F('');window.scrollTo(0,0)}
const date=n=>new Date(Date.now()+86400000*n).toLocaleDateString(hi?'hi-IN':'en-IN',{weekday:'short',day:'numeric',month:'short',timeZone:'Asia/Kolkata'})
const ranked=roster.map(x=>({...x,...scoreHospital(x,result?.specialistType||'General Physician',result?.urgencyLevel||'LOW',{lat:coords[city][0],lng:coords[city][1]})}))
const best=(result?.recommendedHospitals||[]).filter(x=>roster.some(h=>h.url===x.url))
function book(x,v=null){B(x);D(1);S('');M(v);go(8)}
async function check(input=text,hindi=hi,voice=false){
 if(listening||busy||!input.trim())return
 W('');R(null)
 if(detectEmergency(input)){if(voice)return {flagUrgentSOS:true};go(7);return}
 const request=new AbortController()
 inFlight.current=request
 const timer=setTimeout(()=>request.abort('timeout'),24000)
 Z(true)
 try {
  const idToken=await user.getIdToken()
  const response=await fetch(apiOrigin+'/api/symptoms/check',{
   method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+idToken},
   body:JSON.stringify({symptoms:input.trim(),lang:hindi?'hi':'en',city}),
   signal:request.signal,cache:'no-store',redirect:'error'
  })
  if(!response.ok)throw Error(String(response.status))
  const r=await response.json()
  if(request.signal.aborted)return
  if(r.flagUrgentSOS||r.urgencyLevel==='CRITICAL'){if(voice)return {flagUrgentSOS:true};go(7);return}
  if(r.inference!=='server'||!Array.isArray(r.recommendedHospitals))throw Error('unavailable')
  R(r);return r
 }catch(e){
  if(!request.signal.aborted||request.signal.reason==='timeout'){
   W(['401','403'].includes(e.message)?t('Sign in again and check consent.','फिर साइन इन करें और सहमति जाँचें।'):t('Symptom review unavailable. Please retry. In an emergency in India, call 112.','जाँच उपलब्ध नहीं है। फिर प्रयास करें। आपातकाल में 112 पर कॉल करें।'))
  }
 }finally{clearTimeout(timer);inFlight.current=null;Z(false)}
}
const taken=x=>visits.some(v=>v.time===x&&v.date===key(day))
function save(){if(!time||taken(time))return;run(async()=>{
 const facility=String(chosen.i),date=key(day),batch=writeBatch(db)
 if(edit)batch.delete(doc(db,'bookings',edit.id))
 batch.set(doc(db,'bookings',[facility,date,time].join('_')),{uid,facility,time,date,status:'Booked'})
 await batch.commit();go(3)
})}
const list=xs=><div className="places">{xs.map(x=><div className="line" key={x.i}><span className="tile">{page===9?<Stethoscope/>:<Hospital/>}</span><div className="grow"><b>{x.name}</b><small>{x.area} · ≈ {Math.round(x.distanceKM)} km</small><a href={x.url} target="_blank" rel="noreferrer">{page===9?t('Find doctors on hospital site','अस्पताल की साइट पर डॉक्टर देखें'):t('Official hospital site','अस्पताल की वेबसाइट')} ↗</a> · <a target="_blank" rel="noreferrer" href={"https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(x.name+" "+x.area)}>{t("Map","नक्शा")} ↗</a></div></div>)}</div>
const appt=v=><section className="visit" key={v.id}><div className="between"><span className="tile"><CalendarDays/></span><span className="tag">{v.status}</span></div><small className="eyebrow"> {t('ACADEMIC VISIT','शैक्षणिक विज़िट')}</small><h2>{new Date(v.date+'T00:00:00+05:30').toLocaleDateString(hi?'hi-IN':'en-IN',{weekday:'short',day:'numeric',month:'short',year:'numeric',timeZone:'Asia/Kolkata'})}</h2><p className="when"><Clock/>{v.time} IST</p><b>{v.doctor}</b><p>{v.name}</p>{v.status==='Booked'&&<div className="row"><button onClick={()=>book(v,v)}>{t('Reschedule','समय बदलें')}</button><button onClick={()=>run(()=>updateDoc(doc(db,'bookings',v.id),{status:'Checked in'}))}>{t('Check in','चेक इन')}</button><button onClick={()=>cancel===v.id?run(()=>deleteDoc(doc(db,'bookings',v.id))):K(v.id)}>{cancel===v.id?t('Confirm cancellation','पुष्टि करें'):t('Cancel','रद्द करें')}</button></div>}</section>
const demo=t('Hospital directory · Approximate distances from city centres. Confirm services directly. In-app records and visits are practice only.','अस्पताल सूची · दूरी शहर के केंद्र से अनुमानित है। सेवाएँ अस्पताल से जाँचें। ऐप के रिकॉर्ड और विज़िट अभ्यास के लिए हैं।')

const nav=[0,1,2,9,3,4,5,6,7].map(i=>{const Icon=i===9?Stethoscope:icons[i];return <button key={i} className={page===i?'active':''} onClick={()=>go(i)}><Icon/>{labels[i]}</button>})
const PageIcon=page===9?Stethoscope:icons[page]||CalendarDays
const empty=<Empty title={t('No upcoming visits','कोई आगामी विज़िट नहीं')} icon={CalendarDays}><p>{t('For appointments, contact the hospital via its official website.','अपॉइंटमेंट के लिए अस्पताल की वेबसाइट देखें।')}</p><button onClick={()=>go(2)}>{labels[2]}<ArrowRight/></button></Empty>
const matches=ranked.filter(x=>[x.name,x.area,...x.specialties].join(' ').toLowerCase().includes(filter.toLowerCase())).sort((a,b)=>a.distanceKM-b.distanceKM)
return <div className={'shell patient view'+page}><aside><strong><HeartPulse/> City Healer</strong><small className="navtitle">{t("Patient workspace","मरीज़")}</small><MenuBar hi={hi}>{nav}</MenuBar>{<div className="foot"><Badge email={user.email}/><div>{user.email}<small>{t('Patient','मरीज़')}</small></div></div>}</aside>
<div className="body"><header><div className="row"><MapPin/><select aria-label="Location" value={city} onChange={e=>{inFlight.current?.abort();R(null);C(+e.target.value)}}>{places.map((x,i)=><option value={i} key={i}>{x}</option>)}</select></div><div className="row"><button onClick={()=>{inFlight.current?.abort();R(null);H(!hi);document.documentElement.lang=hi?'en':'hi'}}><Languages/>{hi?'English':'हिन्दी'}</button><button className="red" onClick={()=>go(7)}><Siren/> SOS</button></div></header>
<main><div className="between pagetitle"><span className="tile"><PageIcon/></span><div className="grow"><small className="eyebrow">{t('PATIENT','मरीज़')} / {places[city]}</small><h1>{labels[page]}</h1></div><button onClick={logout}>{t('Sign out','साइन आउट')}</button></div><small className="context">{[2,9].includes(page)?demo:t('Practice workspace · Use fictional health details only','अभ्यास के लिए केवल काल्पनिक विवरण दें')}</small>{warning&&<p className="red" role="alert">{warning}</p>}{busy&&<p>{t('Processing…','प्रक्रिया जारी है…')}</p>}

{page===0&&<><div className="hero"><City/><div><small className="eyebrow"><Activity/> {t('CARE NAVIGATOR','देखभाल सहायक')}</small><h2>{t('Find the right care','कहाँ से शुरू करूँ?')}</h2><p>{t('Describe a sample symptom in English, Hindi or Hinglish to explore care options nearby.','आसपास की सेवाएँ खोजने के लिए हिंदी, अंग्रेज़ी या हिंग्लिश में उदाहरण लिखें।')}</p><button className="primary" onClick={()=>go(1)}>{t('Check symptoms','लक्षण जाँचें')}<ArrowRight/></button></div></div>
<div className="quick">{[2,9,3,7].map((n,i)=>{let I=n===9?Stethoscope:icons[n];return <button key={n} onClick={()=>go(n)}><span className={'tile color'+i}><I/></span>{labels[n]}<ArrowUpRight/></button>})}</div>
<div className="split"><section><div className="between"><h2>{t('Nearby care','आसपास के केंद्र')}</h2><button onClick={()=>go(2)}>{t('View all','सभी देखें')}</button></div>{list([...ranked].sort((a,b)=>a.distanceKM-b.distanceKM).slice(0,3))}</section>{visits.some(x=>x.status!=='Completed')?appt(visits.find(x=>x.status!=='Completed')):<section><h2>{labels[3]}</h2>{empty}</section>}</div></>}
{page===1&&<><section><h2>{t('What is the sample patient experiencing?','काल्पनिक मरीज़ के लक्षण क्या हैं?')}</h2><p>{t('Use fictional symptoms only. Review sends this text to the City Healer server for analysis. It is not saved in your records. In an emergency call 112 in India.','केवल काल्पनिक लक्षण लिखें। जाँच के लिए विवरण सर्वर पर भेजा जाता है और रिकॉर्ड में नहीं रखा जाता। भारत में आपातकाल में 112 पर कॉल करें।')}</p>
<LiveVoice user={user} key={'live'+hi+city} hi={hi} locked={busy||listening||turns} setLock={setLive} update={v=>{T(v);R(null)}} emergency={()=>go(7)}/>
{!live&&<details onToggle={e=>{if(turns)e.currentTarget.open=true}}><summary>{t('Standard voice chat with guided review','सामान्य वॉइस चैट और समीक्षा')}</summary><Talk user={user} key={String(hi)+city} hi={hi} locked={busy||listening} setLock={setChat} update={v=>{T(v);R(null)}} review={(v,h)=>check(v,h,true)} abort={()=>inFlight.current?.abort()} emergency={()=>go(7)}/></details>}
{!chat&&<details><summary>{t('One-time dictation','एक बार बोलकर लिखें')}</summary><Dictate key={String(hi)} hi={hi} text={text} busy={busy} active={listening} setActive={setListening} append={v=>{T(v);R(null)}}/></details>}
<textarea disabled={chat||busy||listening} maxLength={500} aria-label="Symptoms" placeholder={t('Describe symptoms and when they started…','लक्षण और उनकी अवधि लिखें…')} value={text} onChange={e=>{T(e.target.value);R(null)}}/>
<small className="counter">{text.length} / 500</small><div className="row prompts">{(hi?['दो दिन से बुखार','पेट में दर्द','सांस नहीं आ रही है']:['Fever for two days','Burning sensation when I pass urine and I need to go to the toilet very often. My lower abdomen hurts.','Chest pain and cannot breathe']).map((s,i)=><button disabled={chat||listening} key={i} onClick={()=>{inFlight.current?.abort();T(s);R(null)}}>{hi?s:['Fever','Urinary symptoms','Emergency example'][i]}</button>)}</div>
<button className="primary" disabled={chat||listening||busy||!text.trim()} onClick={()=>check()}>{t('Review symptoms','लक्षण जाँचें')}<ArrowRight/></button></section>
{result&&<section role="status"><small className="eyebrow">SERVER · {result.source}</small><h2>{result.specialistType}</h2><p>{t('Example routing only. The top three centres are ranked by limited department listings and approximate distance, without live availability. A clinician must verify the result.','यह एक उदाहरण है। सूची कुछ विभागों और अनुमानित दूरी पर आधारित है। परिणाम की पुष्टि डॉक्टर से कराएँ।')}</p>{!chat&&<ReadResult hi={hi} result={result}/>}{list(best)}</section>}</>}
{(page===2||page===9)&&<section><h2>{page===9?t("Hospital doctor directories","अस्पताल की डॉक्टर सूची"):t("Hospitals by distance","दूरी के अनुसार अस्पताल")}</h2><p>{t('Availability unknown · Straight-line distance from','उपलब्धता अज्ञात · सीधी दूरी')} {places[city]}</p><input className="search" placeholder={t('Search by hospital, area, city or specialty','अस्पताल, क्षेत्र, शहर या विभाग खोजें')} value={filter} onChange={e=>F(e.target.value)}/>{list(matches)}{!matches.length&&<p>{t('No matches. Try another name.','कोई परिणाम नहीं मिला।')}</p>}</section>}
{page===8&&chosen&&<section><button onClick={()=>go(2)}>← {labels[2]}</button><h2>{chosen.doctor}</h2><p>{chosen.name} · {chosen.specialties.join(' / ')}</p><div className="row"><Clock/>{t('Sample queue estimate','अनुमानित प्रतीक्षा')} {estimateOpdWait({patientsAhead:chosen.i+1,recentConsultMinutes:[10,12,8,14]}).minutes} min</div><h3>{t('Choose a date','दिन चुनें')}</h3><div className="row">{[1,2,3,4,5].map(n=><button key={n} className={day===n?'primary':''} onClick={()=>{D(n);S('')}}>{date(n)}</button>)}</div><h3>{t('Available slots','उपलब्ध समय')} · IST</h3><div className="row">{times.map(s=><button key={s} disabled={taken(s)} className={s===time?'primary':''} onClick={()=>S(s)}>{s}</button>)}</div><hr/><button disabled={!time||busy||taken(time)} className="primary" onClick={save}>{t('Save appointment','डेमो बुकिंग की पुष्टि करें')}<CheckCircle2/></button></section>}
 {page===3&&(visits.length?<>{visits.map(appt)}<button onClick={()=>go(4)}>{labels[4]} <ArrowRight/></button></>:<section><h2>{labels[3]}</h2>{empty}</section>)}{page===3&&<section className="booking"><button className="all" onClick={()=>go(7)}><Siren/>{t('Ambulance & payments','एम्बुलेंस और भुगतान')}<ArrowUpRight/></button><details><summary>{t('Practice appointments only · No hospital booking','केवल अभ्यास · वास्तविक बुकिंग नहीं')}</summary>{training.map(h=><button key={h.i} onClick={()=>book(h)}>{h.name}</button>)}</details></section>}
{page===4&&<section><h2>{t('Activity history','गतिविधि')}</h2>{!logs.length&&!visits.length&&!alerts.length&&<Empty title={t('No records yet','अभी कोई रिकॉर्ड नहीं')} icon={ClipboardList}/>}{logs.map((x,i)=><p key={x.id}>{t('Sample order','डेमो ऑर्डर')} · {Object.entries(orders[i]||{}).filter(([,n])=>Number(n)>0).map(([k,n])=>k+' × '+n).join(', ')}</p>)}{visits.map(v=><p key={v.id}>{v.date} · {v.time} · {v.name} · {v.status}</p>)}{alerts.map(a=><p key={a.id}>SOS · {a.city} · {a.created?.toDate().toLocaleString()}</p>)}</section>}
{page===5&&<section><h2>{t('Sample pharmacy inventory','डेमो फ़ार्मेसी स्टॉक')}</h2><p>{t('Fictional stock for a catalogue demonstration. Simulate an order without payment or delivery.','डेमो ऑर्डर आज़माएँ। भुगतान या डिलीवरी नहीं होती।')}</p><input className="search" placeholder={t('Search catalogue','सूची खोजें')} value={filter} onChange={e=>F(e.target.value)}/>{products.filter(x=>x.toLowerCase().includes(filter.toLowerCase())).map(x=><div className="line" key={x}><span className="tile"><Pill/></span><b className="grow">{x}</b><small>{stock[products.indexOf(x)]-orders.reduce((n,o)=>n+(o[x]||0),0)} {t('in stock','उपलब्ध')}</small><div className="row"><button aria-label={'Remove '+x} disabled={!cart[x]} onClick={()=>{confirm(false);change({...cart,[x]:cart[x]-1})}}>−</button>{cart[x]||0}<button aria-label={'Add '+x} disabled={(cart[x]||0)>=stock[products.indexOf(x)]-orders.reduce((n,o)=>n+(o[x]||0),0)} onClick={()=>{confirm(false);change({...cart,[x]:(cart[x]||0)+1})}}>+</button></div></div>)} {!products.some(x=>x.toLowerCase().includes(filter.toLowerCase()))&&<p>{t('No matches','कोई परिणाम नहीं')}</p>}{filter&&<button onClick={()=>F('')}>{t('Clear search','खोज हटाएँ')}</button>}{items.length>0&&<><hr/><h3>{t('Order summary','ऑर्डर सारांश')}</h3>{items.map(([name,n])=><p key={name}>{name} × {n}</p>)}<button className="primary" onClick={()=>{if(!review){confirm(true);return}run(async()=>{await addDoc(collection(db,'activity'),{uid,kind:'Sample order',summary:JSON.stringify(cart),created:serverTimestamp()});change({});go(4)})}}>{review?t('Confirm sample order','डेमो ऑर्डर की पुष्टि करें'):t('Review order','ऑर्डर जाँचें')}</button></>}</section>}
{page===7&&<Access hi={hi} user={user} db={db}/>}
{page===6&&<section><ShieldCheck/><h2>{t("Data & consent","डेटा और सहमति")}</h2><p>{user.email}</p><p>{t('Firebase stores your visit, sample order and SOS history. Symptom review sends text to our server for analysis. Withdrawing blocks your patient dashboard until you consent again. Existing records are retained.','Firebase में विज़िट, डेमो ऑर्डर और SOS विवरण सुरक्षित हैं। लक्षण सर्वर पर भेजे जाते हैं। सहमति वापस लेने से खाते में रिकॉर्ड बने रहेंगे।')}</p><button onClick={()=>run(withdraw)}>{t('Withdraw consent','सहमति वापस लें')}</button></section>}
<footer>{t('Emergency in India? Call 112.','भारत में आपातकाल? 112 पर कॉल करें।')}</footer></main></div></div>}
createRoot(document.getElementById('root')).render(<Root Patient={App} clinics={training}/>)
