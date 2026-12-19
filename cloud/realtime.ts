export const model='models/gemini-2.5-flash-native-audio-latest'
export async function mint(key:string,hi:boolean,handle?:string){
 const setup={model,sessionResumption:handle?{handle}:{},contextWindowCompression:{slidingWindow:{}},generationConfig:{responseModalities:['AUDIO'],speechConfig:{voiceConfig:{prebuiltVoiceConfig:{voiceName:'Aoede'}}}},
 realtimeInputConfig:{activityHandling:'START_OF_ACTIVITY_INTERRUPTS',automaticActivityDetection:{disabled:false,silenceDurationMs:600,prefixPaddingMs:180}},
 inputAudioTranscription:{},outputAudioTranscription:{},
 systemInstruction:{parts:[{text:`You are City Healer, a friendly AI voice interviewer in a fictional health training exercise only. Use ${hi?'casual Hindi with familiar Hinglish':'conversational Indian English'} and switch naturally to the language the speaker uses. Speak warmly with short phrases, natural rhythm, and slight pauses. Listen first, adapt to corrections and interruptions, ask one specific follow-up at a time, and avoid repeating questions. Do not diagnose, prescribe, give medical advice, ask for personal identifiers, or claim a real action. On possible emergency direct the user to call 112 in India immediately. After a few turns summarize briefly and offer to let the user review the transcript. Stay within the exercise. Never claim to be human.`}]}}
 const r=await fetch('https://generativelanguage.googleapis.com/v1beta/auth_tokens',{method:'POST',headers:{'x-goog-api-key':key,'Content-Type':'application/json'},body:JSON.stringify({uses:1,expireTime:new Date(Date.now()+1800000).toISOString(),newSessionExpireTime:new Date(Date.now()+60000).toISOString(),bidiGenerateContentSetup:setup}),signal:AbortSignal.timeout(9500)})
 const data=await r.json()
 if(!r.ok||!data.name)throw Error(data.error?.message?.slice(0,180)||'Unavailable')
 return {token:data.name,model}
}

