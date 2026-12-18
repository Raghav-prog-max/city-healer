const {transport}=require('./transport.ts'),express=require('express'),assert=require('node:assert/strict')
const app=express(),post=global.fetch
process.env.RAZORPAY_KEY_ID='rzp_live_fixture'
process.env.RAZORPAY_KEY_SECRET='fixture'
const id='A'.repeat(20),order='order_abc',payment='pay_123'
let paid=false,issue=true
global.fetch=async url=>Response.json(url.includes('roles/')?{fields:{role:{stringValue:'admin'}}}:url.includes('transfers/')?{fields:{uid:{stringValue:'patient'},order:{stringValue:order},amount:{integerValue:'12300'},status:{stringValue:issue?'Confirmed':'Completed'}}}:url.endsWith('/payments')?{items:paid?[{id:payment,status:'captured',captured:true,amount_refunded:0,amount:12300,currency:'INR',order_id:order}]:[]}:{id:order,amount:12300,receipt:id,currency:'INR',status:paid?'paid':'created',amount_due:paid?0:12300})
transport(app,async()=>({localId:issue?'admin':'patient',email:'test@example.invalid'}),'https://fixture/',{hit:()=>({allowed:true})})
const s=app.listen(0,'127.0.0.1',async()=>{
try{
const call=data=>post('http://127.0.0.1:'+s.address().port+'/api/transport/bill',{method:'POST',headers:{authorization:'Bearer '+'a'.repeat(40),'content-type':'application/json'},body:JSON.stringify({id,...data})})
assert.equal((await (await call({issue:true})).json()).order,order)
issue=false
assert.equal((await (await call({amount:1})).json()).amount,12300)
assert.equal((await call({payment,signature:'0'.repeat(64)})).status,403)
paid=true
const signature=require('crypto').createHmac('sha256','fixture').update(order+'|'+payment).digest('hex')
assert.equal((await (await call({payment,signature})).json()).paid,true)
console.log('Mock order, immutable amount, signature rejection and captured payment passed')
}finally{s.close()}
})
