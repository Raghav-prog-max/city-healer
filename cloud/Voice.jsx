import React,{useEffect,useRef,useState} from 'react'
import {Mic,Square,Volume2} from 'lucide-react'

export function Dictate({hi,text,append,busy,active,setActive}){
 const t=(a,b)=>hi?b:a
 const [lang,L]=useState(hi?'hi-IN':'en-IN'),[note,N]=useState('')
 const ref=useRef(null)
 const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition
 useEffect(()=>()=>{
  const r=ref.current
  ref.current=null
  if(r){r.abort();setActive(false)}
 },[])
 function start(){
  if(ref.current){ref.current.stop();return}
  const fallback=t('Voice input unavailable. Type your symptoms instead.','आवाज़ उपलब्ध नहीं है। लक्षण टाइप करें।')
  try{
   window.speechSynthesis?.cancel()
   const r=new Recognition()
   ref.current=r
   r.lang=lang
   r.continuous=false
   r.interimResults=false
   let done=false
   const finish=message=>{
    if(ref.current!==r)return
    ref.current=null
    setActive(false)
    N(message)
   }
   const retry=t('No speech detected. Try again or type.','आवाज़ नहीं मिली। फिर बोलें या टाइप करें।')
   r.onresult=e=>{
    if(ref.current!==r)return
    const words=Array.from(e.results).map(item=>item[0].transcript).join(' ').trim()
    if(!words)return
    const value=[text.trimEnd(),words].filter(Boolean).join(' ')
    done=true
    if(value.length>500){finish(t('Over 500 characters. Original text kept. Try a shorter phrase.','500 अक्षर से अधिक हैं। पहले का टेक्स्ट रखा है। कम शब्दों में बोलें।'));return}
    append(value)
    finish(t('Check the transcript before submitting.','भेजने से पहले शब्द जाँचें।'))
   }
   r.onerror=e=>finish(['not-allowed','service-not-allowed'].includes(e.error)?t('Microphone blocked. Allow it in site settings or type.','माइक बंद है। सेटिंग में अनुमति दें या टाइप करें।'):e.error==='no-speech'?retry:fallback)
   r.onend=()=>{if(!done)finish(retry)}
   r.start()
   setActive(true)
   N('')
  }catch{ref.current=null;setActive(false);N(fallback)}
 }
 return <div className="voice"><div className="row">
 <button type="button" className={active?'recording':'talk'} aria-pressed={active} disabled={!Recognition||busy||(!active&&text.length>=500)} onClick={start}>{active?<Square/>:<Mic/>}{active?t('Stop listening','सुनना बंद करें'):t('Speak symptoms','लक्षण बोलें')}</button>
 <select aria-label={t('Spoken language','बोलने की भाषा')} disabled={active||busy} value={lang} onChange={e=>L(e.target.value)}><option value="en-IN">English (India)</option><option value="hi-IN">हिन्दी</option></select></div>
 <small role="status">{!Recognition?t('Voice input is unavailable in this browser. You can type below.','इस ब्राउज़र में आवाज़ से इनपुट उपलब्ध नहीं है। नीचे टाइप करें।'):active?t('Listening…','सुन रहे हैं…'):note||t('Your browser may send audio to its speech service. Use fictional details.','ब्राउज़र ऑडियो अपनी वॉइस सेवा को भेज सकता है। काल्पनिक जानकारी दें।')}</small></div>
}
export function ReadResult({hi,result}){
 const [playing,P]=useState(false),[error,E]=useState(false)
 const ref=useRef(null),s=window.speechSynthesis
 const t=(a,b)=>hi?b:a
 function stop(){if(ref.current){ref.current=null;s.cancel()}}
 useEffect(()=>stop,[])
 function speak(){
  if(playing){stop();P(false);return}
  const names=result.recommendedHospitals.map(h=>h.name+', '+h.area).join('. ')
  const msg=t('Suggested specialty: ','सुझाया गया विभाग: ')+result.specialistType+'. '+t('This is a practice suggestion. Confirm with a clinician. Hospital availability is unknown. ','यह अभ्यास के लिए सुझाव है। डॉक्टर से पुष्टि करें। अस्पताल की उपलब्धता अज्ञात है। ')+names
  try{
   const u=new SpeechSynthesisUtterance(msg)
   u.lang=hi?'hi-IN':'en-IN'
   const v=s.getVoices().find(v=>v.lang===u.lang)
   if(v)u.voice=v
   ref.current=u
   u.onend=u.onerror=e=>{if(ref.current===u){ref.current=null;P(false);E(e.type==='error')}}
   E(false);P(true);s.speak(u)
  }catch{ref.current=null;P(false);E(true)}
 }
 return !s||error?<small>{t('Read aloud unavailable on this device.','इस डिवाइस पर आवाज़ उपलब्ध नहीं है।')}</small>:<button className="talk" type="button" onClick={speak}>{playing?<Square/>:<Volume2/>}{playing?t('Stop reading','रोकें'):t('Listen to result','परिणाम सुनें')}</button>
}
