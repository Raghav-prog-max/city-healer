import React,{useEffect,useRef,useState} from 'react'
import {AudioLines,Square} from 'lucide-react'
import {detectEmergency} from '../showcase/shared/emergencySafety'

import {apiOrigin} from './endpoint'
export function Talk({user,hi,locked,setLock,update,review,abort,emergency}){
 const [active,A]=useState(false),[phase,P]=useState(''),[lines,L]=useState([]),[lang,D]=useState(hi?'hi-IN':'en-IN')
 const current=useRef(null),s=window.speechSynthesis,Rec=window.SpeechRecognition||window.webkitSpeechRecognition
 const hindi=lang==='hi-IN',t=(a,b)=>hindi?b:a
 function stop(note='',unmount=false){
  const c=current.current
  if(!c)return
  current.current=null
  clearTimeout(c.timer)
  if(c.rec)c.rec.abort()
  c.turn?.abort();if(c.pending)abort()
  s.cancel()
  setLock(false)
  if(!unmount){A(false);P(note)}
 }
 useEffect(()=>{
  const hide=()=>{if(document.hidden)stop()}
  document.addEventListener('visibilitychange',hide)
  return ()=>{document.removeEventListener('visibilitychange',hide);stop('',true)}
 },[])
 function start(){
  if(current.current||locked)return
  const c={history:[],text:'',misses:0}
  current.current=c
  const live=()=>current.current===c
  const add=(who,line)=>L(old=>[...old,[who,line]].slice(-6))
  const fallback=t('Voice paused. Check microphone access and available voices, or type below.','आवाज़ रुक गई। माइक और आवाज़ की सेटिंग जाँचें या नीचे लिखें।')
  function say(line,next){
   if(!live())return
   clearTimeout(c.timer)
   P(t('Speaking','बोल रहा हूँ'));add('City Healer',line)
   try{
    const u=new SpeechSynthesisUtterance(line)
    u.lang=lang
    const voices=s.getVoices().filter(x=>x.lang.replace('_','-')===lang)
    const v=voices.find(x=>/natural|neural|premium/i.test(x.name))||voices[0]
    if(v)u.voice=v
    c.voice=u
    u.onend=()=>{if(live()&&c.voice===u){c.voice=null;clearTimeout(c.timer);if(next)c.timer=setTimeout(next,350);else stop()}}
    u.onerror=()=>{if(live()&&c.voice===u)stop(fallback)}
    c.timer=setTimeout(()=>{if(live())stop(fallback)},90000)
    s.speak(u)
   }catch{stop(fallback)}
  }
  function listen(){
   if(!live())return
   try{
    const r=new Rec()
    c.rec=r;r.lang=lang;r.continuous=false;r.interimResults=false
    let words='',error=''
    P(t('Listening…','सुन रहा हूँ…'))
    r.onresult=e=>{words=Array.from(e.results).map(x=>x[0].transcript).join(' ').trim()}
    r.onerror=e=>{error=e.error;if(live()&&c.rec===r&&!['no-speech','aborted'].includes(error))stop(fallback)}
    r.onend=()=>{
     if(!live()||c.rec!==r)return
     c.rec=null;clearTimeout(c.timer)
     if(!words){
      if(++c.misses>1)return stop(t('Paused after silence.','आवाज़ न मिलने पर रोक दिया गया।'))
      return say(t('I didn’t catch that. Please repeat.','सुनाई नहीं दिया। फिर से बोलें।'),listen)
     }
     c.misses=0
     reply(words)
    }
    r.start()
    c.timer=setTimeout(()=>{if(live()&&c.rec===r){r.stop();c.timer=setTimeout(()=>{if(live())stop(fallback)},5000)}},18000)
   }catch{stop(fallback)}
  }
  function ask(line){c.question=line;say(line,listen)}
  function urgent(){
   say(t('This could be an emergency. In India, call one one two now. No ambulance has been sent.','यह आपातकाल हो सकता है। भारत में अभी एक एक दो पर कॉल करें। एम्बुलेंस नहीं भेजी गई है।'),()=>{stop();emergency()})
  }
  async function reply(raw){
   const a=raw.toLowerCase().replace(/[.,!?।]/g,'').trim()
   if(/^(stop|cancel|end|stop listening|बस|रुको|बंद करो|बंद|bas|band karo)$/.test(a))return stop()
   if(/^(repeat|again|फिर से|दोहराओ)$/.test(a))return say(c.question,listen)
   add(t('You','आप'),raw)
   if(detectEmergency(raw)||detectEmergency(c.text+' '+raw))return urgent()
   if(c.confirm){
    if(/^(no|cancel|नहीं|ना|नही|nahi|edit)$/.test(a))return stop(t('Summary not submitted for review. Edit below.','सारांश की जाँच नहीं हुई। नीचे सुधारें।'))
    if(!/^(yes|yes please|yes go ahead|go ahead|send|review|हाँ|हां|जी हाँ|जी हां|हाँ भेजो|भेजो|han|haan|ha)$/.test(a)){
     c.history.push(c.text)
     c.confirm=false
    }
   }
   if(c.confirm){
    c.pending=true;P(t('Reviewing…','जाँच जारी है…'))
    const result=await review(c.text,hindi)
    c.pending=false
    if(!live())return
    if(result?.flagUrgentSOS)return urgent()
    if(!result)return say(t('Review unavailable. Please try later.','जाँच उपलब्ध नहीं है। बाद में प्रयास करें।'))
    const first=result.recommendedHospitals[0]
    const place=first?first.name+', '+first.area:''
    return say(t('Practice suggestion: ','अभ्यास के लिए सुझाव: ')+result.specialistType+'. '+(place?t('One listed hospital is ','सूची में एक अस्पताल है ')+place+'. ':'')+t('Confirm with a clinician. Availability is unknown.','डॉक्टर से पुष्टि करें। उपलब्धता अज्ञात है।'))
   }
   if(raw.length>500||c.history.length>=13)return say(t('This session has reached its limit. Please review the text below.','सत्र की सीमा पूरी हुई। नीचे विवरण जाँचें।'))
   c.history.push(raw)
   c.turn=new AbortController()
   P(t('Thinking…','सोच रहा हूँ…'))
   const timer=setTimeout(()=>c.turn.abort(),23000)
   try{
    const token=await user.getIdToken()
    if(!live())return
    const r=await fetch(apiOrigin+'/api/voice/turn',{method:'POST',signal:c.turn.signal,redirect:'error',cache:'no-store',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({consent:true,lang:hindi?'hi':'en',history:c.history})})
    if(r.status===429){if(live())say(t('Voice quota reached. Please try later or type below.','आवाज़ की सीमा पूरी हुई। बाद में प्रयास करें या नीचे लिखें।'));return}
    if(!r.ok)throw Error()
    const d=await r.json()
    if(!live())return
    if(d.action==='urgent')return urgent()
    if(d.action==='review'){
     c.confirm=true;c.text=d.summary;update(c.text)
     return ask(c.text+t('. Is that right? Say yes for review, no to stop, or tell me what to change.','। क्या यह सही है? जाँच के लिए हाँ, रोकने के लिए ना कहें, या बताएं क्या बदलना है।'))
    }
    if(d.action!=='ask'||!d.speech)throw Error()
    c.history.push(d.speech)
    ask(d.speech)
   }catch{if(live())say(t('I cannot connect right now. You can type your sample symptoms below.','अभी कनेक्शन नहीं हो पाया। आप नीचे लक्षण लिख सकते हैं।'))}
   finally{clearTimeout(timer)}
  }
  ask(t('What sample symptoms would you like to check?','आप कौन से काल्पनिक लक्षण जाँचना चाहते हैं?'))
 }
 const supported=Rec&&s&&window.SpeechSynthesisUtterance
 return <div className="conversation"><div className="row"><button className={active?'recording':'talk'} disabled={!active&&(!supported||locked)} onClick={()=>active?stop():start()}>{active?<Square/>:<AudioLines/>}{active?t('End conversation','बातचीत रोकें'):t('Start voice chat','बातचीत शुरू करें')}</button>
 <select aria-label="Voice chat language" disabled={active} value={lang} onChange={e=>D(e.target.value)}><option value="en-IN">English (India)</option><option value="hi-IN">हिन्दी</option></select></div>
 <small>{supported?t('Starting sends transcripts to Google Gemini. The provider may retain them for model improvement. Your browser may process audio online. Use fictional examples only. Say “stop” to end.','शुरू करने पर हर जवाब Google Gemini को जाएगा। मॉडल सुधारने के लिए विवरण रखे जा सकते हैं। ब्राउज़र ऑडियो ऑनलाइन भेज सकता है। केवल काल्पनिक जानकारी दें। रोकने के लिए “बंद करो” कहें।'):t('Voice chat is unavailable in this browser. You can type below.','इस ब्राउज़र में वॉइस चैट उपलब्ध नहीं है। नीचे लिखें।')}</small>
 {lines.map(([who,line],i)=><p key={i}><b>{who}</b> {line}</p>)}<b role="status">{phase}</b></div>
}

