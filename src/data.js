import db from "../data/coffee.json"
import {tr,en} from "./language.js"
export const cityLabel=id=>id==="batu"?"Batu":id==="malang"?"Malang":tr("Semua kota")
const options=(first,dict)=>Object.entries({semua:first,...dict}).map(([id,label])=>({id,label:tr(label)}))
export const CITIES=options("Semua kota",{batu:"Batu",malang:"Malang"})
export const TYPES=options("Semua jenis",{specialty:"Specialty coffee",bakery:"Bakery & café",roastery:"Roastery","slow-bar":"Slow bar",warkop:"Warkop",kopitiam:"Kopitiam","coffee-shop":"Coffee shop",cafe:"Café"})
export const MENUS=options("Semua menu",{pastry:"Pastry",bagel:"Bagel",croissant:"Croissant",filter:"Manual brew",v60:"V60",espresso:"Espresso",latte:"Latte",milk:"Kopi susu",matcha:"Matcha",chocolate:"Cokelat",donut:"Donat",gelato:"Gelato",food:"Makanan berat",tea:"Teh",cold:"Cold brew"})
export const BUDGET_BANDS=options("Semua bujet",{low:"≤ Rp25.000",mid:"Rp25–50k",high:"Rp50–75k",premium:"> Rp75k"})
export const ACTIVITY=options("Semua suasana",{wfc:"WFC",social:"Nongkrong",family:"Keluarga",quiet:"Tenang",heritage:"Heritage",groups:"Rombongan",hidden:"Hidden gems"})
export const VIEWS=options("Semua pemandangan",{mountain:"Gunung",garden:"Taman",city:"Perkotaan",outdoor:"Outdoor",sunset:"Sunset"})
export const FACILITIES=options("Semua fasilitas",{wifi:"Wi-Fi",parking:"Parkir",music:"Live music","24h":"24 jam",family:"Ramah anak",outdoor:"Outdoor"})
const labels=[...TYPES,...MENUS,...VIEWS,...ACTIVITY,...FACILITIES]
export const categoryLabel=id=>labels.find(o=>o.id===id)?.label||id

export const days=(en?"Monday Tuesday Wednesday Thursday Friday Saturday Sunday":"Senin Selasa Rabu Kamis Jumat Sabtu Minggu").split(" ")
const today=()=>new Date(Date.now()+7*3600000).getUTCDay()===0?6:new Date(Date.now()+7*3600000).getUTCDay()-1
const menuTerms={bagel:/bagel/,croissant:/croissant/,v60:/v60/,espresso:/espresso/,latte:/latte/,milk:/kopi susu|kopi gula aren/,matcha:/matcha/,chocolate:/cok[el]*lat|chocolate/,donut:/donat/,gelato:/gelato/,food:/nasi|rice |rice bowl|mie |kwetiau|chicken|ayam|pizza/,tea:/\bteh\b|\btea\b/,cold:/cold brew/}
export const CATALOG=db.venues.map(p=>{
 const words=p.menu.join(' ').toLowerCase()
 const tags=[...p.tags,...Object.keys(menuTerms).filter(k=>menuTerms[k].test(words))]
 const types=tags.filter(k=>TYPES.some(o=>o.id===k))
 if(!types.includes("warkop")&&!types.includes("kopitiam"))types.push(/coffee|kopi|espresso|le.om/i.test(p.name)?"coffee-shop":"cafe")
 const band={"≤ Rp25rb":"low","Rp25rb–Rp50rb":"mid","Rp50rb–Rp75rb":"high","Rp75rb–Rp150rb":"premium"}[p.spend]
 const choices=labels.filter(o=>tags.includes(o.id)).map(o=>o.id)
 const categories=[...new Set([...choices,...types])]
 const bands=band?[band]:({"Rp50rb–Rp150rb":["high","premium"],"Rp35rb–Rp95rb":["mid","high","premium"],"< Rp50rb":["low","mid"],"≤ Rp50rb":["low","mid"]}[p.spend]||[])
 const price=p.spend.replaceAll("rb",en?"k":".000")+(en?" / person":" / orang")
 const hours=()=>tr("Hari ini")+" · "+(p.hours?.[today()]||tr("Tidak tercantum"))
 return {...p,types,categories,band,bands,price,schedule:p.hours,get hours(){return hours()},blurb:p.menu.slice(0,4).join(" · "),menu:p.menu.map(name=>({name}))}
})
export const COLLECTIONS=[
 ["gunung","Ngopi lihat gunung","Gunung","mountain","/atlas/peaks.webp"],
 ["nugas","Cocok buat WFC","WFC","wfc","/atlas/studio.webp"],
 ["hemat","Ngopi hemat","≤ Rp25.000","low","/atlas/iced.webp"],
 ["specialty","Specialty coffee","Specialty coffee","specialty","/photos/pourover-manual.jpg"],
 ["pastry","Pastry","Pastry","pastry","/photos/croissant-latte.jpg"]
].map(([id,title,label,tag,photo])=>({id,title:tr(title),lead:tr("Foto ilustrasi")+" · "+tr(label),photo,w:640,h:480,pos:"50% 50%",match:p=>p.categories.includes(tag)||p.bands.includes(tag)}))

export const MAP_BOUNDS = {
  west: 112.47,
  east: 112.68,
  north: -7.83,
  south: -8.03,
};

export const MAP_IMAGE = {
  src: "/photos/map-batu-malang.jpg",
  w: 1222,
  h: 1176,
};

export const PHOTO_CREDITS =
  "Foto ilustrasi dari Wikimedia Commons (CC0, CC BY, CC BY-SA): Muhamad Fahrizal Leo Pratama, Bennylin, D.W. Fisher-Freberg, Bahnfrend, Christophe95, Adam Jones, Indonesiagood, Esther Rossini, Rennytan, Gunarta, nugroho adhi, BlueberryCheeseCream, Monika Wahi, RasyaAbhirama13, Ardy Suckier, Firzafp, Prayitno, Cun Cun, Ibnurustamaji, Losarindocell, Nenad Stojkovic, Pinerineks, Hersy ardianty a, Zahwa Afrianti, CSIRO. Bukan foto tempat di katalog. Peta © OpenStreetMap contributors.";
