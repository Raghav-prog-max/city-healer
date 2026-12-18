import React,{useEffect,useState} from 'react'
import {addDoc,collection,doc,onSnapshot,query,where,updateDoc,serverTimestamp} from 'firebase/firestore'
import {roster} from './facilities'
import {apiOrigin} from './endpoint'
let sdk
function loadCheckout(){
 if(window.Razorpay)return Promise.resolve()
 return sdk ||= new Promise((resolve,reject)=>{
 const script=document.createElement('script')
 script.src='https://checkout.razorpay.com/v1/checkout.js'
 script.onload=resolve
 script.onerror=()=>{sdk=null;reject(Error())}
 document.head.appendChild(script)
 })
}
export function Access({hi,publicView=false,user,db,admin=false}){
 const t=(a,b)=>hi?b:a
 const [service,set]=useState(null),[rows,list]=useState([]),[msg,M]=useState(''),[busy,B]=useState(false),[ready,R]=useState(false)
 useEffect(()=>{
 if(!user)return
 const stop=onSnapshot(doc(db,'services','transport'),s=>set(s.data()),()=>set(null))
 const c=collection(db,'transfers')
 const off=onSnapshot(admin?c:query(c,where('uid','==',user.uid)),s=>list(s.docs.map(d=>({...d.data(),id:d.id}))),()=>list([]))
 fetch(apiOrigin+'/api/transport/status').then(r=>r.json()).then(v=>R(v.checkout===true)).catch(()=>R(false))
 return ()=>{stop();off()}
 },[user,admin,db])
 const active=service?.enabled===true&&service.operator&&ready
 async function run(fn){
 if(busy)return
 B(true);M('')
 try{await fn()}catch{M(t('Could not verify this action. Check the current status before retrying.','स्थिति सत्यापित नहीं हुई। दोबारा प्रयास से पहले जाँचें।'))}finally{B(false)}
 }
 function request(e){
 e.preventDefault()
 const el=e.currentTarget,d=Object.fromEntries(new FormData(el))
 const scheduled=new Date(d.scheduled+':00+05:30')
 if(!(scheduled.getTime()>Date.now()+3600000&&scheduled.getTime()<Date.now()+2592000000))return M('Choose a time between one hour and 30 days from now (IST).')
 run(async()=>{
 await addDoc(collection(db,'transfers'),{...d,scheduled,operator:service.operator,uid:user.uid,status:'Requested',created:serverTimestamp()})
 el.reset();M('Request received. No vehicle assigned until operator confirmation.')
 })
 }
 async function bill(id,proof,issue=false){
 const r=await fetch(apiOrigin+'/api/transport/bill',{method:'POST',headers:{Authorization:'Bearer '+await user.getIdToken(),'Content-Type':'application/json'},body:JSON.stringify({id,issue,payment:proof?.razorpay_payment_id,signature:proof?.razorpay_signature})})
 if(!r.ok)return M('Payment unverified. If debited, do not pay again. Check with the operator.')
 const data=await r.json()
 if(issue){
  M('Order '+data.order+' · '+id)
  return updateDoc(doc(db,'transfers',id),{status:'Completed',order:data.order})
 }
 if(data.paid)return M('Paid · '+id+' · '+data.receipt)
 if(proof)return M('Awaiting verification. Do not pay again.')
 await loadCheckout()
 new window.Razorpay({...data,name:'City Healer',description:'Scheduled transfer '+id,handler:p=>run(()=>bill(id,p))}).open()
 }
 if(publicView)return <details><summary>{t('Delhi NCR hospital directory','दिल्ली एनसीआर अस्पताल सूची')} · {roster.length}</summary>{roster.map(h=><p key={h.i}><a href={h.url} target="_blank" rel="noreferrer">{h.name} · {h.area} ↗</a></p>)}</details>
 return <section className="direct"><h2>{t('Ambulance & payments','एम्बुलेंस और भुगतान')}</h2>
 <a className="red" href="tel:112">{t('Emergency · Call 112','आपातकाल · 112 कॉल करें')}</a>
 <p>{t('Scheduled transport only. No emergency dispatch.','केवल पूर्व निर्धारित यात्रा। आपातकालीन सेवा उपलब्ध नहीं है।')}</p>
 {publicView?<p>{t('Sign in to check transport availability and trip bills.','सेवा और यात्रा बिल देखने के लिए लॉग इन करें।')}</p>:!active?<p role="status">{t('Bookings and payments unavailable. No active transport and payment setup.','अभी बुकिंग और भुगतान उपलब्ध नहीं हैं।')}</p>:!admin&&<form onSubmit={request}>
 <h3>{service.operator}</h3>
 <label>Pickup<input required name="pickup" minLength={5} maxLength={160}/></label>
 <label>Destination<input required name="destination" minLength={5} maxLength={160}/></label>
 <label>Mobile (+91)<input required type="tel" name="phone" pattern="[6-9][0-9]{9}"/></label>
 <label>Pickup time (IST)<input required type="datetime-local" name="scheduled"/></label>
 <label><input required type="checkbox"/> Share these trip details with City Healer dispatch and {service.operator}. Confirm fare by phone before travel.</label>
 <button disabled={busy}>Request scheduled ambulance</button></form>}
 {rows.map(x=>{
 const save=data=>run(()=>updateDoc(doc(db,'transfers',x.id),data))
 return <article key={x.id}><hr/><b>{x.status} · {x.operator}</b><p>{x.pickup} → {x.destination} · {x.scheduled.toDate().toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})} IST</p>
 <small>{x.id} {admin&&x.phone}</small>
 {x.ref&&<p>{x.ref} · ₹{(x.amount/100).toFixed(2)}</p>}
 {admin&&active&&x.status==='Requested'&&<form onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget);save({status:'Confirmed',ref:f.get('ref'),amount:Math.round(Number(f.get('fare'))*100)})}}>
 <input required minLength={4} maxLength={80} name="ref" placeholder="Operator confirmation ID"/><input required type="number" name="fare" min="1" max="100000" step=".01" placeholder="Agreed INR fare"/><button disabled={busy}>Confirm agreed trip</button></form>}
 {admin&&active&&x.status==='Confirmed'&&<><button disabled={busy} onClick={()=>run(()=>bill(x.id,null,true))}>Complete trip and create INR bill</button><details><summary>Recover an existing order</summary><form onSubmit={e=>{e.preventDefault();save({status:'Completed',order:new FormData(e.currentTarget).get('order')})}}><input required name="order" pattern="order_[A-Za-z0-9]+" placeholder="Razorpay order ID"/><button disabled={busy}>Complete trip & issue bill</button></form></details></>}
 {(x.status==='Requested'||admin&&x.status==='Confirmed')&&<button disabled={busy} onClick={()=>save({status:'Cancelled'})}>Cancel request</button>}
 {!admin&&ready&&x.status==='Completed'&&<button disabled={busy} onClick={()=>run(()=>bill(x.id))}>Check payment / Pay bill</button>}
 </article>})}
 <p role="status">{msg}</p>
 </section>
}
