class CapturePCM extends AudioWorkletProcessor {
 constructor(){super();this.frame=new Int16Array(640);this.i=0;this.pos=0;this.sum=0;this.count=0}
 process(inputs){
  const input=inputs[0]?.[0]
  if(input)for(const v of input){
   this.sum+=v;this.count++;this.pos+=16000
   if(this.pos>=sampleRate){
    this.pos-=sampleRate
    this.frame[this.i++]=Math.round(Math.max(-1,Math.min(1,this.sum/this.count))*32767)
    this.sum=0;this.count=0
    if(this.i===640){this.port.postMessage(this.frame.buffer,[this.frame.buffer]);this.frame=new Int16Array(640);this.i=0}
   }
  }
  return true
 }
}
registerProcessor('city-capture',CapturePCM)
