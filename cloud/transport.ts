import express from 'express'
import {createHmac,timingSafeEqual} from 'node:crypto'
export function transport(api,identity,db,limits){
 const key=process.env.RAZORPAY_KEY_ID, secret=process.env.RAZORPAY_KEY_SECRET
 const ready=()=>Boolean(key?.startsWith('rzp_live_')&&secret)
 api.get('/api/transport/status',(_,res)=>res.json({checkout:ready()}))
 api.post('/api/transport/bill',express.json({limit:'3kb'}),async(req,res)=>{
  try{
   const token=req.get('authorization')?.match(/^Bearer ([\w.-]{30,5000})$/)?.[1]
   const user=token&&await identity(token)
   if(!user)return res.sendStatus(401)
   if(!limits.hit(user.localId).allowed)return res.sendStatus(429)
   const {id,payment,signature,issue}=req.body||{}
   if(!/^[a-zA-Z0-9]{20}$/.test(id))return res.sendStatus(400)
   if(!ready())return res.sendStatus(503)
   const r=await fetch(db+'transfers/'+id,{headers:{Authorization:'Bearer '+token},signal:AbortSignal.timeout(6000)})
   if(!r.ok)return res.sendStatus(403)
   const f=(await r.json()).fields
   const order=f.order?.stringValue,amount=Number(f.amount?.integerValue)
   if(issue===true){
    const role=await fetch(db+'roles/'+encodeURIComponent(user.email),{headers:{Authorization:'Bearer '+token},signal:AbortSignal.timeout(6000)})
    if(!role.ok||(await role.json()).fields.role.stringValue!=='admin'||f.status.stringValue!=='Confirmed'||!Number.isSafeInteger(amount)||amount<100||amount>10000000)return res.sendStatus(403)
    const result=await fetch('https://api.razorpay.com/v1/orders',{method:'POST',headers:{Authorization:'Basic '+Buffer.from(key+':'+secret).toString('base64'),'Content-Type':'application/json'},body:JSON.stringify({receipt:id,currency:'INR',amount,partial_payment:false}),signal:AbortSignal.timeout(8000)})
    if(!result.ok)return res.sendStatus(409)
    const o=await result.json()
    if(o.receipt!==id||o.amount!==amount||o.currency!=='INR'||!/^order_[a-zA-Z0-9]+$/.test(o.id))return res.sendStatus(502)
    return res.json({order:o.id})
   }
   if(f.uid.stringValue!==user.localId||f.status.stringValue!=='Completed'||!/^order_[a-zA-Z0-9]+$/.test(order)||!Number.isSafeInteger(amount)||amount<100)return res.sendStatus(403)
   const get=async path=>{
    const response=await fetch('https://api.razorpay.com/v1/'+path,{headers:{Authorization:'Basic '+Buffer.from(key+':'+secret).toString('base64')},signal:AbortSignal.timeout(7000)})
    if(!response.ok)throw Error()
    return response.json()
   }
   const o=await get('orders/'+order)
   if(o.id!==order||o.receipt!==id||o.currency!=='INR'||o.amount!==amount||o.partial_payment)return res.sendStatus(409)
   if(payment!=null||signature!=null){
    if(!/^pay_[a-zA-Z0-9]+$/.test(payment)||!/^[a-f0-9]{64}$/.test(signature)||!timingSafeEqual(createHmac('sha256',secret).update(order+'|'+payment).digest(),Buffer.from(signature,'hex')))return res.sendStatus(403)
   }
   const list=await get('orders/'+order+'/payments')
   const paid=list.items.find(p=>p.order_id===order&&p.currency==='INR'&&p.amount===amount&&p.status==='captured'&&p.captured&&p.amount_refunded===0)
   if(paid&&o.status==='paid'&&(!payment||paid.id===payment))return res.json({paid:true,receipt:paid.id})
   if(payment||o.amount_due!==amount||!['created','attempted'].includes(o.status)||list.items.some(p=>p.status!=='failed'))return res.sendStatus(409)
   return res.json({key,order_id:order,amount,currency:'INR'})
  }catch{return res.sendStatus(502)}
 })
}
