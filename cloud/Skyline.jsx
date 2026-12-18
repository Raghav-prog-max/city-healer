import React from 'react'
export default function Skyline(){
 return <svg className="sky" viewBox="0 0 720 420" aria-hidden="true">
 <defs>
 <linearGradient id="stone" x2="0" y2="1"><stop stopColor="#ffdb98"/><stop offset="1" stopColor="#e48a55"/></linearGradient>
 <pattern id="windows" width="12" height="16" patternUnits="userSpaceOnUse"><rect width="5" height="8" fill="#c5ebe1" opacity=".45"/></pattern>
 <g id="tree"><path d="M-4 0L0 -70 5 0" fill="#174048"/><circle cy="-69" r="29"/><circle cx="-19" cy="-54" r="21"/><circle cx="20" cy="-55" r="19"/></g>
 <g id="coach"><rect width="142" height="34" rx="5" fill="#fff4d9"/><path stroke="#f67650" strokeWidth="5" d="M0 26H142"/>{[7,27,47,67,87,107,127].map(x=><rect key={x} x={x} y="5" width="13" height={x===27||x===107?27:14} rx="2" fill="#205664"/>)}</g>
 </defs>
 <circle cx="369" cy="196" r="160" fill="#fff2ba"/>
 <g fill="none" stroke="#256569" strokeLinecap="round" strokeWidth="2.6">{[[105,124],[150,94],[603,88],[553,116],[628,135]].map(([x,y])=><path key={x} d={`M${x} ${y}q9 -2 15 6q4 -10 14 -11`}/>)}</g>
 {[0,1].map(j=><g key={j} fill={j?'#65aaa6':'#96cdc1'}>{Array.from({length:28},(_,i)=>{
 let x=i*29-10,h=42+(i*71+j*31)%95+j*12
 return <g key={i} transform={`translate(${x},${310-h+45*j})`}><rect width="35" height={h}/><rect x="6" y="-7" width="18" height="9"/><rect width="31" height={h} fill="url(#windows)"/></g>})}</g>)}
 <g transform="translate(255 89)">
 <path fill="#b95d41" d="M10 236V65L26 50V22H54V0H180L208 12V48L224 65V236H154V149Q154 93 116 94Q82 102 82 149V236Z"/>
 <path fill="url(#stone)" fillRule="evenodd" d="M0 236V65L15 50V22H40V0H170V22H195V50L210 65V236H145V150A40 50 0 0 0 65 150V236Z"/>
 <path fill="#ce7446" d="M6 69H204V77H6ZM32 18H178V23H32ZM13 49H197V54H13ZM0 200H61V208H0ZM149 200H210V208H149Z"/>
 <path fill="none" stroke="#ffdf9f" strokeWidth="6" d="M55 225V147A50 57 0 0 1 155 147V225"/>
 <text x="105" y="45" fontFamily="Georgia" fontSize="16" letterSpacing="5" textAnchor="middle" fill="#a54e35">INDIA</text>
 {[12,167].map(x=><g key={x}><rect x={x} y="88" width="31" height="102" fill="#e59055"/><rect x={x+4} y="92" width="23" height="94" fill="#f7b973"/><circle cx={x+15} cy="111" r="8" fill="#db8248"/></g>)}
 </g>
 {Array.from({length:21},(_,i)=><use key={i} href="#tree" fill={i%2?'#327b74':'#368e7d'} transform={`translate(${i*37},355) scale(${.54+(i*13%17)/25})`}/>)}
 <g transform="translate(-32 317) rotate(-3)"><path d="M0 40H800M110 40V170M400 40V170M690 40V170" stroke="#255664" strokeWidth="21"/><path d="M0 32H800" stroke="#123e4a" strokeWidth="6"/>
 {[0,145,290,435].map(x=><use key={x} href="#coach" x={x} y="-5"/>)}<path fill="#fff4d9" d="M580 -5H615Q640 -5 649 20Q653 29 637 29H580Z"/><path fill="#225467" d="M609 0H630L645 15H609Z"/><path stroke="#f67650" strokeWidth="5" d="M580 21H648"/></g>
 {Array.from({length:21},(_,i)=><use key={i} href="#tree" fill={['#0c3c42','#155854','#207268'][i%3]} transform={`translate(${i*37},459) scale(${.82+(i*31%17)/24+(i<3||i>17?.48:0)})`}/>)}
 </svg>
}
