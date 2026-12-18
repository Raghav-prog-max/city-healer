import React from 'react'
import {roster} from './facilities'
export function Access({hi,publicView=false}){
 const t=(a,b)=>hi?b:a
 return <section className="direct"><h2>{t('Ambulance & hospital bills','एम्बुलेंस और अस्पताल बिल')}</h2>
 <div className="row"><a className="red" href="tel:112">{t('Emergency · Call 112','आपातकाल · 112 कॉल करें')}</a>
 <a href="tel:+918882978888">{t('Call Medulance','मेडुलेंस कॉल करें')} · 88829 78888</a>
 <a href="https://medulance.com/ambulance-service-in-delhi" target="_blank" rel="noreferrer">{t('Book on Medulance','मेडुलेंस पर बुक करें')} ↗</a></div>
 <p>{t('Confirm pickup, coverage and fare directly with the provider. Opening a link does not dispatch an ambulance.','पिकअप, सेवा क्षेत्र और किराया प्रदाता से तय करें। लिंक खोलने से एम्बुलेंस नहीं आती।')}</p>
 <a href={roster.find(h=>h.bill).bill} target="_blank" rel="noreferrer">{t('RGCIRC BillPay · Delhi','आरजीसीआईआरसी बिल भुगतान · दिल्ली')} ↗</a>
 <small>{t('Only for Rajiv Gandhi Cancer Institute bills. Verify patient ID and amount on the hospital site. City Healer receives no payment or confirmation.','केवल राजीव गांधी कैंसर संस्थान के बिल। अस्पताल की साइट पर मरीज आईडी और राशि जाँचें। सिटी हीलर को भुगतान या पुष्टि नहीं मिलती।')}</small>
 {publicView&&<details><summary>{t('Delhi NCR hospital directory','दिल्ली एनसीआर अस्पताल सूची')} · {roster.length}</summary>{roster.map(h=><p key={h.i}><a href={h.url} target="_blank" rel="noreferrer">{h.name} · {h.area} ↗</a></p>)}</details>}
 </section>
}
