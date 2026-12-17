import React from 'react'
export default function City(){return <svg viewBox="0 0 400 280" aria-hidden="true" className="city">
<defs><pattern id="windows" width="23" height="23" patternUnits="userSpaceOnUse"><rect width="14" height="13" fill="#206e76" rx="2"/><path d="M0 4H14" stroke="#50a7aa" strokeWidth="2"/></pattern><linearGradient id="wall" x2="0" y2="1"><stop stopColor="#fffdf1"/><stop offset="1" stopColor="#bbe4d9"/></linearGradient></defs>
<circle cx="232" cy="160" r="139" fill="#b4e7d7"/><circle cx="304" cy="64" r="35" fill="#ffcd76"/>
<path d="M10 239V161h35v-28h26v34h25V86h37v120h178V116h29v33h35v-27h25v130z" fill="#85cebf"/>
<path d="M37 82h100q-5-17-28-15Q90 35 68 68 46 65 37 82M301 99h91q-3-15-23-14-15-24-31-1-25-3-37 15" fill="white"/>
<path d="M92 254V143h211v-18h45v129" fill="url(#wall)"/><path fill="url(#windows)" d="M101 157h70v70h-70zM261 157h70v70h-70z"/>
<path fill="#70b3aa" d="M248 74h27v180h-27z"/><rect fill="url(#wall)" x="151" y="74" width="105" height="180"/><path d="M143 74h124" stroke="#186967" strokeWidth="9"/>
<path d="M203 88v34m-17-17h34" stroke="#ef775e" strokeWidth="11"/>
<path fill="url(#windows)" d="M168 132h75v65h-75z"/><path fill="#155356" d="M173 211h61v43h-61z"/><path d="M204 211v43" stroke="#8dd1c1" strokeWidth="3"/><rect x="158" y="202" width="90" height="11" rx="3" fill="#efa36d"/>
{[58,88,312,356].map((x,i)=><g key={x}><ellipse cx={x} cy={202+i%2*12} rx={23-i%2*5} ry={46-i%2*14} fill={i%2?'#459883':'#166858'}/><path d={'M'+x+' 191v68m0-38-10-13'} stroke="#113f3c" strokeWidth="4"/></g>)}
<path d="M12 254h388v26H0z" fill="#62ab91"/><path d="M182 254h41l42 26H132z" fill="#ffefd5"/>
<path d="M119 36q9-3 14 5 4-10 13-10M74 107q8-4 12 4 4-8 12-9" fill="none" stroke="#155356" strokeWidth="3" strokeLinecap="round"/>
</svg>}
