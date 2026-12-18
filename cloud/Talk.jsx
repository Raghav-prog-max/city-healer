import React,{useEffect,useRef,useState} from 'react'
import {AudioLines,Square} from 'lucide-react'
import {detectEmergency} from '../showcase/shared/emergencySafety'

export function followup(text,asked,hi){
 const t=(a,b)=>hi?b:a
 const duration=/\b(today|yesterday|since|days?|weeks?|months?|hours?|minutes?|din|kal|aaj|hafte|ghante)\b|दिन|कल|आज|हफ्त|घंट|महीन|मिनट/i
 const severity=/\b(mild|moderate|severe|slight|halka|tez|zyada)\b|हल्क|तेज|तेज़|मध्यम|बहुत/i
 const prompts=[
 ['duration',!duration.test(text),t('When did it start?','ये कब से हो रहा है?')],
 ['pain',/pain|ache|dard|दर्द/i.test(text)&&!/head|stomach|back|knee|पेट|सिर|पीठ|घुटन|कमर/i.test(text),t('Where do you feel the pain?','दर्द कहाँ हो रहा है?')],
 ['fever',/fever|bukhar|बुखार/i.test(text)&&!/degrees|temperature|तापमान|डिग्री/i.test(text),t('What temperature did you measure? Say skip if unknown.','तापमान कितना था? पता नहीं तो कहें, छोड़ो।')],
 ['cough',/cough|khansi|खांसी|खाँसी/i.test(text)&&!/dry|phlegm|बलगम|सूखी/i.test(text),t('Is the cough dry or with phlegm?','खाँसी सूखी है या बलगम वाली?')],
 ['severity',!severity.test(text),t('How intense are the symptoms?','लक्षण कितने तेज़ हैं?')],
 ['more',true,t('Any other symptoms? Say no if that is all.','कोई और लक्षण? नहीं हैं तो ना कहें।')]
 ]
 return asked.size>=3?null:prompts.find(([id,needed])=>needed&&!asked.has(id))
}
export function Talk({hi,locked,setLock,update,review,abort,emergency}){
 const [active,A]=useState(false),[phase,P]=useState(''),[lines,L]=useState([]),[lang,D]=useState(hi?'hi-IN':'en-IN')
 const current=useRef(null),s=window.speechSynthesis,Rec=window.SpeechRecognition||window.webkitSpeechRecognition
 const hindi=lang==='hi-IN',t=(a,b)=>hindi?b:a
 function stop(note='',unmount=false){
  const c=current.current
  if(!c)return
  current.current=null
  clearTimeout(c.timer)
  if(c.rec)c.rec.abort()
  if(c.pending)abort()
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
  const c={asked:new Set(),text:'',misses:0}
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
    const v=s.getVoices().find(x=>x.lang.replace('_','-')===lang)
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
    if(/^(no|cancel|नहीं|ना|नही|nahi|edit)$/.test(a))return stop(t('Not sent. Edit the text below.','भेजा नहीं। नीचे सुधारें।'))
    if(!/^(yes|yes please|send|review|हाँ|हां|जी हाँ|हाँ भेजो|भेजो|han|haan|ha)$/.test(a))return ask(t('Say yes to send, or no to edit.','भेजने के लिए हाँ या बदलने के लिए ना कहें।'))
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
   const skip=/^(skip|छोड़ो|छोडो|पता नहीं|pata nahi|no|none|नहीं|ना|नही|nahi)$/.test(a)
   if(!skip){
    const combined=(c.text+' '+raw).trim()
    if(combined.length>500)return stop(t('Text limit reached. Review the text below.','शब्द सीमा पूरी हुई। नीचे विवरण जाँचें।'))
    c.text=combined;update(combined)
   }
   if(!c.text)return ask(t('Please describe a sample symptom.','कोई काल्पनिक लक्षण बताएं।'))
   const q=followup(c.text,c.asked,hindi)
   if(q){c.asked.add(q[0]);return ask(q[2])}
   c.confirm=true
   ask(t('I heard: ','मैंने सुना: ')+c.text+t('. Send this text for review? Say yes or no.','। जाँच के लिए ये विवरण भेजूँ? हाँ या ना कहें।'))
  }
  s.cancel();update("");L([]);A(true);setLock(true)
  ask(t('What sample symptoms would you like to check?','आप कौन से काल्पनिक लक्षण जाँचना चाहते हैं?'))
 }
 const supported=Rec&&s&&window.SpeechSynthesisUtterance
 return <div className="conversation"><div className="row"><button className={active?'recording':'talk'} disabled={!active&&(!supported||locked)} onClick={()=>active?stop():start()}>{active?<Square/>:<AudioLines/>}{active?t('End conversation','बातचीत रोकें'):t('Start voice chat','बातचीत शुरू करें')}</button>
 <select aria-label="Voice chat language" disabled={active} value={lang} onChange={e=>D(e.target.value)}><option value="en-IN">English (India)</option><option value="hi-IN">हिन्दी</option></select></div>
 <small>{supported?t('Starts a new symptom history. Your browser may process audio online. Say “stop” or “skip”.','नई बातचीत शुरू होगी। ब्राउज़र ऑडियो ऑनलाइन भेज सकता है। “बंद करो” या “छोड़ो” कहें।'):t('Voice chat is unavailable in this browser. You can type below.','इस ब्राउज़र में वॉइस चैट उपलब्ध नहीं है। नीचे लिखें।')}</small>
 {lines.map(([who,line],i)=><p key={i}><b>{who}</b> {line}</p>)}<b role="status">{phase}</b></div>
}
