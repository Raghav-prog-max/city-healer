export const coords=[[28.57,77.32],[28.47,77.51],[28.61,77.21],[28.67,77.44]]
// Approximate locality centres for browsing only. Never use for dispatch.
const max="https://www.maxhealthcare.in/hospital-network/max-super-speciality-hospital-"
export const roster=[
 {name:"Fortis Hospital",area:"Sector 62, Noida",lat:28.62,lng:77.37,url:"https://www.fortishealthcare.com/location/fortis-hospital-noida"},
 {name:"Yatharth Super Speciality Hospital",area:"Greater Noida",lat:28.46,lng:77.5,url:"https://www.yatharthhospitals.com/hospital/greater-noida/"},
 {name:"Indraprastha Apollo Hospitals",area:"New Delhi",lat:28.54,lng:77.28,url:"https://www.apollohospitals.com/region/delhi/about-us/indraprastha-apollo-hospital/"},
 {name:"Max Super Speciality Hospital",area:"Vaishali, Ghaziabad",lat:28.63,lng:77.34,url:max+"vaishali",specialties:["Cardiology","Orthopedics","Urology","Gastroenterology","Oncology"]},
 {name:"Max Super Speciality Hospital",area:"Sector 128, Noida",lat:28.52,lng:77.36,url:max+"noida"},
 {name:"Max Super Speciality Hospital",area:"Patparganj, New Delhi",lat:28.63,lng:77.31,url:max+"patparganj",specialties:["Cardiology","Orthopedics","Oncology"]},
 {name:"Rajiv Gandhi Cancer Institute & Research Centre",area:"Rohini, Delhi",lat:28.72,lng:77.11,url:"https://www.rgcirc.org/",specialties:["Oncology"],bill:"https://www.rgcirc.org/billpay/"}
].map((h,i)=>({...h,i,specialties:h.specialties||[],generalCare:false}))
// Existing training appointments must never imply an affiliation with a hospital.
export const training=Array.from({length:6},(_,i)=>({i,name:"Training workspace "+(i+1),doctor:"Training team "+(i+1),specialties:["Practice only"]}))
