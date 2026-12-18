import React,{useState} from 'react'
import {Menu,X,HeartPulse,LayoutDashboard,Users,ShieldCheck,CalendarDays,Activity,Hospital,Ambulance,LogOut,Stethoscope,BedDouble,Bell,ClipboardList,CheckCircle2,Clock3,ArrowUpRight,Search,UserPlus,LockKeyhole,CalendarCheck,MapPin,Inbox} from 'lucide-react'
const options={
 doctor:[['Visit queue',ClipboardList],['Checked in',Stethoscope],['Completed',CheckCircle2]],
 hospital:[['Capacity',BedDouble],['SOS archive',Bell]],
 admin:[['Staff directory',Users],['Assign access',UserPlus],['Transport',Ambulance]]
}
const titles={admin:'Administration',hospital:'Hospital operations',doctor:'Consultation desk'}
export function MenuBar({children,hi=false}){
 const [open,O]=useState(false)
 return <><button type="button" className="menubtn" aria-expanded={open} onClick={()=>O(!open)}>{open?<X/>:<Menu/>}{hi?'मेनू':'Menu'}</button><nav className={open?'expanded':''} onClick={()=>O(false)}>{children}</nav></>
}
export function Badge({email}){return <div className="avatar">{email.slice(0,2).toUpperCase()}</div>}
export function Empty({title,children,icon:I=Inbox}){return <div className="quiet"><span><I/></span><h3>{title}</h3>{children}</div>}
export function Metrics({data}){return <div className="metrics">{data.map(([I,label,value])=><div key={label}><span className="tile"><I/></span><div><small>{label}</small><b>{value}</b></div></div>)}</div>}
export function Staff({role,facility,user,logout,msg,children}){
 const [page,set]=useState(0)
 const links=[['Overview',LayoutDashboard],...options[role]]
 const Symbol=[Stethoscope,Hospital,ShieldCheck][['doctor','hospital','admin'].indexOf(role)]
 const today=new Date().toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'short',timeZone:'Asia/Kolkata'})
 return <div className={'shell staff '+role}><aside><strong><HeartPulse/>City Healer</strong><small className="navtitle">{role} workspace</small><MenuBar>{links.map(([label,I],i)=><button className={i===page?'active':''} key={label} onClick={()=>{set(i);window.scrollTo(0,0)}}><I/>{label}</button>)}</MenuBar><div className="foot"><Badge email={user.email}/><div>{user.email}<small>{role}</small></div></div></aside>
 <div className="body"><header><span className="crumb"><LayoutDashboard/>{links[page][0]}</span><button onClick={logout}><LogOut/>Sign out</button></header>
 <main><div className="staffhero"><div><small><CalendarDays/>{today} · IST</small><h1>{titles[role]}</h1><p>{facility||'City Healer'} · {role==='doctor'?'Practice consultations':role==='hospital'?'Training data only':'Roles and permissions'}</p></div><div className="orbit"><Symbol/></div></div>
 {msg&&<p className="notice" role="status">{msg}</p>}
 {children(page,set)}
 <footer>Academic workspace · No emergency dispatch</footer></main></div></div>
}
export function Directory({rows,clinics,remove,page,set}){
 const [term,change]=useState('')
 const filtered=rows.filter(x=>[x.id,x.role,clinics[x.facility]?.name].join(' ').toLowerCase().includes(term.trim().toLowerCase()))
 return <><Metrics data={[[Users,'Accounts with roles',rows.length],[Stethoscope,'Doctors',rows.filter(x=>x.role==='doctor').length],[Hospital,'Hospital staff',rows.filter(x=>x.role==='hospital').length]]}/>
 <section className="register"><div className="between"><h2>{page===0?"Access overview":"Staff directory"}</h2><button className="primary" onClick={()=>set(2)}><UserPlus/>Assign access</button></div>
 {page===0?<p>Showing up to five accounts. Open the directory to search all assignments.</p>:<div className="find"><Search/><input placeholder="Search email, role or workspace" aria-label="Search staff" value={term} onChange={e=>change(e.target.value)}/></div>}
 {(page===0?rows.slice(0,5):filtered).map(x=><div className="line" key={x.id}><Badge email={x.id}/><div className="grow"><b>{x.id}</b><small>{clinics[x.facility]?.name||'Platform access'}</small></div><span className="tag">{x.role}</span>{x.role==='admin'?<LockKeyhole/>:<button onClick={()=>remove(x.id)}>Revoke</button>}</div>)}
 {page===0&&<button className="all" onClick={()=>set(1)}>Open directory <ArrowUpRight/></button>}{page===1&&!filtered.length&&<Empty title="No matching accounts"/>}</section></>
}
export function Queue({rows,page,set,complete}){
 const [day,D]=useState(''),[filter,F]=useState('')
 const status=page===0?'':page===2?'Checked in':page===3?'Completed':filter
 const visible=rows.filter(x=>(page!==0||x.status!=="Completed")&&(page===0||!day||x.date===day)&&(!status||x.status===status)).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time))
 const count=s=>rows.filter(x=>x.status===s).length
 return <><Metrics data={[[Clock3,'Booked',count('Booked')],[Stethoscope,'Checked in',count('Checked in')],[CalendarCheck,'Completed',count('Completed')]]}/>
 <section><div className="between"><h2>{page===0?'Active visits':page===2?'Waiting for consultation':page===3?'Completed visits':'Consultation queue'}</h2>{page===0?<button className="all" onClick={()=>set(1)}>Full queue <ArrowUpRight/></button>:<div className="row">{page<2&&<select aria-label="Visit status" value={filter} onChange={e=>F(e.target.value)}><option value="">All statuses</option>{['Booked','Checked in','Completed'].map(x=><option key={x}>{x}</option>)}</select>}<input type="date" aria-label="Visit date" value={day} onChange={e=>D(e.target.value)}/></div>}</div>
 {visible.map(x=><div className="line" key={x.id}><span className="tile"><CalendarDays/></span><div className="grow"><b>{x.time} IST</b><small>{x.date}</small></div><span className="tag">{x.status}</span>{x.status==='Checked in'&&<button className="primary" onClick={()=>complete(x.id)}>Complete visit</button>}</div>)}
 {!visible.length&&<Empty title={rows.length&&page!==0?'No matching visits':'Your queue is clear'} icon={CalendarDays}><p>Appointments for this workspace appear here.</p>{(day||status)&&<button onClick={()=>{D('');F('');set(1)}}>Show all visits</button>}</Empty>}</section></>
}
export function Capacity({current,rows,page,children}){
 return <><Metrics data={[[BedDouble,'Available beds',current?.beds??'—'],[Activity,'ICU beds',current?.icu??'—'],[Bell,'Archived alerts',rows.length]]}/><div className={page===0?'workgrid':''}>
 {page!==2&&children}
 {page!==1&&<section><h2>SOS archive</h2><p>Training records only. No dispatch or notifications.</p>
 {!rows.length&&<Empty icon={Bell} title="No archived alerts"/>}
 {[...rows].sort((a,b)=>b.created?.seconds-a.created?.seconds).map(x=><div className="line" key={x.id}><MapPin/><div><b>{x.city}</b><small>{x.created?.toDate().toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})} IST</small></div></div>)}</section>}</div></>
}
