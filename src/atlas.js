import {tr,en,translate} from "./language.js";
import {motion,runMotion} from "./motion.js";
import { FACILITIES, ACTIVITY, BUDGET_BANDS, MENUS, TYPES, VIEWS, CITIES, cityLabel } from "./data.js";
import "./atlas.css";

const base = import.meta.env.BASE_URL + "atlas/";
const times = ["Pagi", "Siang", "Sore", "Malam"].map(tr);
const question = i => en ? ["this morning?", "this afternoon?", "this evening?", "tonight?"][i] : times[i].toLowerCase()+" ini?";
const scenes = {
  batu: ["Kebun apel", "Taman bunga", "Bukit paralayang", "Alun-Alun Batu"],
  malang: ["Stasiun Malang", "Kampung Warna-Warni", "Kayutangan", "Tugu Malang"],
};
const photos = ["Cappuccino", "Cold brew jeruk", "Croissant", "Cokelat hangat",
  "V60", "Es matcha latte", "Cheesecake stroberi", "Espresso"];
export const groups = [
  ["type", "Jenis tempat", TYPES], ["menu", "Menu", MENUS],
  ["budget", "Bujet", BUDGET_BANDS], ["mood", "Suasana", ACTIVITY],
  ["view", "Pemandangan", VIEWS], ["facility", "Fasilitas", FACILITIES],
];
const art = [
  ["Ngopi lihat gunung", "peaks", "view", "mountain"],
  ["Cocok buat WFC", "studio", "mood", "wfc"],
  ["Ngopi hemat", "iced", "budget", "low"],
];
const paths = {
 pin:"M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0",
 down:"M6 9l6 6 6-6", arrow:"M5 19 19 5M6 5h13v13",
 search:"M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0m-2 5 6 6",
 sliders:"M3 6h3m4 0h11M3 12h11m4 0h3M3 18h4m4 0h10M10 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0M18 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0M11 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0",
};
const svg = key => `<svg class="line line-${key}" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[key]}"/></svg>`;
let override = [0,1,2,3].find(n=>sessionStorage.getItem("atlas-period")===String(n))??null;
export function localPeriod(now = new Date()) {
  const h = (now.getUTCHours() + 7) % 24;
  return h < 5 || h >= 18 ? 3 : h < 11 ? 0 : h < 15 ? 1 : 2;
}
export function initialCity(){
  const saved = localStorage.getItem("brewmap-city");
  return CITIES.some(c=>c.id===saved) ? saved : "batu";
}
function scene(city) {
  const key = city === "malang" ? "malang" : "batu";
  const index = override ?? localPeriod();
  const photo = index + (key === "batu" ? 0 : 4);
  return {index, key, photo, name:scenes[key][index]};
}
export function masthead(city){
  return `<a class="wordmark" href="#/" aria-label="BrewMap beranda"><img src="${base}logo.png" width="48" height="45" alt="">BREWMAP</a>
    <button class="choose-city" data-open="city">${svg("pin")}${city==="semua"?"Semua kota":"Kota "+cityLabel(city)} ${svg("down")}</button>
    <dialog class="sheet" aria-labelledby="sheet-title"></dialog>`;
}
function artwork({key,index,name,photo}){
  return `<div class="animated-island"><img class="island" fetchpriority="high" width="625" height="585" src="${base}${key}-${index}.webp" alt="${en?"Illustrative diorama":"Diorama ilustratif"} • ${en?["Apple orchard","Flower garden","Paragliding hill","Batu town square","Malang station","Jodipan","Kayutangan","Malang monument"][photo]:name}">${motion(key,index)}</div>
    <span class="print"><img src="${base}photo-${photo}.webp" width="300" height="300" alt="${en?"Illustration · "+["Cappuccino","Orange cold brew","Croissant","Hot chocolate","V60","Iced matcha latte","Strawberry cheesecake","Espresso"][photo]:"Ilustrasi "+photos[photo]}"></span>`;
}
export function cover(filters, escape){
  const s = scene(filters.city);
  return `<section class="cover" data-time="${s.index}"><div class="spread wrap">
    <button class="clock" data-open="time" title="Ganti suasana waktu" aria-label="Ganti suasana waktu">${en?cityLabel(s.key)+" City":"Kota "+cityLabel(s.key)} &nbsp;/&nbsp; <span>${times[s.index]}</span> <b>✦</b> ${svg("down")}</button>
    <h1>${en?"Coffee break<br>":"Mau ngopi<br>di mana "}<em>${question(s.index)}</em></h1>
    <p>Temukan tempat ngopi sesuai selera,<br> suasana, dan bujetmu.</p>
    <div class="model">${artwork(s)}</div>
    <form class="finder" data-home-search>${svg("search")}<input name="q" role="combobox" aria-controls="suggestions" aria-expanded="false" aria-autocomplete="list" autocomplete="off" maxlength="100" type="search" aria-label="Cari tempat, menu, atau suasana" placeholder="Cari tempat, menu, atau suasana" value="${escape(filters.q)}"><button aria-label="Jelajah"><span>Jelajah</span> ${svg("arrow")}</button><div id="suggestions" role="listbox" aria-label="${en?"Suggestions":"Saran tempat"}" hidden></div></form>
  </div></section>
  <div class="wrap">
   <section class="rail" aria-label="Filter cepat"><div class="strip">${groups.map(([key,label],i)=>`<button data-open="${key}"><img alt="" src="${base}filter-${i}.webp"><span>${label}${svg("down")}</span></button>`).join("")}</div>
   <button class="all" data-open="all">${svg("sliders")}Semua filter</button></section>
   <div class="shortcuts">${[["type","specialty","Specialty coffee"],["menu","pastry","Pastry"],["type","slow-bar","Slow bar"],["menu","filter","Manual brew"],["type","roastery","Roastery"],["menu","matcha","Matcha"],["facility","wifi","Wi-Fi"],["type","warkop","Warkop"]].map(([field,value,label])=>`<button data-pick="${field}" value="${value}">${label}</button>`).join("")}</div>
   <div class="edition"><h2>Pilihan BrewMap</h2><a href="#/koleksi">Lihat semua ${svg("arrow")}</a></div>
   <small class="caption">Foto ilustrasi</small>
   <div class="covers">${art.map(([label,file,field,value])=>`<button data-pick="${field}" value="${value}"><img src="${base}${file}.webp" alt=""><span>${label}</span></button>`).join("")}</div>
  </div>`;
}

function cityPicker(dialog, choose) {
  dialog.insertAdjacentHTML("beforeend", `<p>Pilih kota atau izinkan lokasi untuk menyarankan kota terdekat. Koordinat hanya dipakai di perangkat ini dan tidak disimpan.</p>
    <div class="options">${CITIES.map(c=>`<button value="${c.id}">${c.id==="semua"?c.label:"Kota "+c.label}</button>`).join("")}</div>
    <button class="go" data-geo>Gunakan lokasi saya</button><p role="status"></p>`);
  dialog.querySelectorAll(".options button").forEach(b=>b.onclick=()=>choose(b.value));
  const geo = dialog.querySelector("[data-geo]");
  const status = dialog.querySelector("[role=status]");
  geo.onclick=()=>{
    const fail=()=>{ status.textContent=tr("Lokasi tidak tersedia. Pilih kota secara manual."); geo.disabled=false; };
    if(!navigator.geolocation)return fail();
    geo.disabled=true;
    status.textContent=tr("Mencari kota terdekat…");
    navigator.geolocation.getCurrentPosition(({coords})=>{
      // Approximate city centres, never used for venue pins.
      const distance=(lat,lng)=>111*Math.hypot(coords.latitude-lat,(coords.longitude-lng)*0.99);
      const batu=distance(-7.87,112.524), malang=distance(-7.98,112.63);
      if(Math.min(batu,malang)>30 || coords.accuracy>15000){
        status.textContent=tr("Lokasi di luar jangkauan atau kurang akurat. Silakan pilih kota.");
        return;
      }
      const id=batu<malang?"batu":"malang";
      status.textContent=tr("Saran berdasarkan jarak ke pusat kota");
      geo.textContent=(en?"Select ":"Pilih Kota ")+cityLabel(id);
      geo.disabled=false;
      geo.onclick=()=>choose(id);
    },fail,{timeout:8000});
  };
}
function filterSheet(dialog, group, state, go) {
  const fields=group==="all"?[["city","Kota",CITIES],...groups]:groups.filter(([key])=>key===group);
  const draft={...state.filters};
  dialog.insertAdjacentHTML("beforeend",fields.map(([key,label,items])=>`<fieldset><legend>${key==="budget"?"Estimasi per orang":label}</legend>
    <div class="options">${items.map(o=>`<button data-field="${key}" value="${o.id}" aria-pressed="${draft[key]===o.id}">${o.label}</button>`).join("") || ""}</div></fieldset>`).join("")+
    `<button class="go">Lihat hasil</button>`);
  dialog.querySelectorAll("[data-field]").forEach(b=>b.onclick=()=>{
    draft[b.dataset.field]=b.value;
    b.parentNode.querySelectorAll("button").forEach(el=>el.setAttribute("aria-pressed",el===b));
  });
  dialog.querySelector(".go").onclick=()=>go(draft);
}
export function bindAtlas(state, render, go){
  const dialog=document.querySelector(".sheet");
  const model=document.querySelector(".model");
  let stop=model && runMotion(model);
  function setTitle(){
    document.title="BrewMap · "+(model
      ? document.querySelector(".spread h1").innerText.replace(/\s+/g," ")
      : en?"Coffee in Batu and Malang":"Kopi di Batu dan Malang");
  }
  setTitle();
  const query=()=>document.querySelector(".finder input")?.value ?? state.filters.q;
  function refresh(){
    if(!model)return;
    const next=scene(state.filters.city);
    document.querySelector(".cover").dataset.time=next.index;
    document.querySelector(".clock span").textContent=times[next.index];
    document.querySelector(".spread h1 em").textContent=question(next.index);
    setTitle();
    stop(); model.innerHTML=artwork(next);stop=runMotion(model);
  }
  dialog.onclick=e=>{if(e.target===dialog) {
    const r=dialog.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
  }};
  document.querySelectorAll("[data-open]").forEach(button=>button.onclick=()=>{
    const key=button.dataset.open;
    const title=key==="time"?"Suasana waktu":key==="city"?"Lagi di mana?":"Filter tempat";
    dialog.innerHTML=`<div class="sheet-head"><h2 id="sheet-title">${title}</h2><button aria-label="Tutup">×</button></div>`;
    dialog.querySelector("button").onclick=()=>dialog.close();
    if(key==="city")cityPicker(dialog,city=>{
      state.filters.city=city;
      state.filters.q=query();
      localStorage.setItem("brewmap-city",city);
      dialog.close();
      render();
    });
    else if(key==="time"){
      dialog.insertAdjacentHTML("beforeend",`<p>Otomatis mengikuti waktu setempat (WIB). Pilih suasana lain untuk melihat diorama.</p>
      <div class="options">${["Otomatis",...times].map((t,i)=>`<button aria-pressed="${(override??-1)===i-1}">${t}</button>`).join("")}</div>`);
      dialog.querySelectorAll(".options button").forEach((b,i)=>b.onclick=()=>{
        override=i===0?null:i-1;
        sessionStorage.setItem("atlas-period",String(override));
        dialog.close();
        refresh();
      });
    }else filterSheet(dialog,key,state,draft=>{dialog.close();go({...draft,q:query()});});
    translate(dialog);dialog.showModal();
  });
  document.querySelectorAll("[data-pick]").forEach(b=>b.onclick=()=>go({city:state.filters.city,q:query(),[b.dataset.pick]:b.value}));
  if(!model)return;
  if (!localStorage.getItem("brewmap-city") && !sessionStorage.getItem("brewmap-welcome")) {
    sessionStorage.setItem("brewmap-welcome","1");
    document.querySelector("[data-open=city]").click();
  }
  if(!matchMedia("(prefers-reduced-motion: reduce), (pointer: coarse)").matches){
    model.onpointermove=e=>{
      const box=model.getBoundingClientRect();
      model.style.setProperty("--x",((e.clientX-box.left)/box.width-.5)*12+"px");
      model.style.setProperty("--y",((e.clientY-box.top)/box.height-.5)*9+"px");
    };
    model.onpointerleave=()=>model.style.cssText="";
  }
  const timer=setInterval(()=>{
    if(override===null && +document.querySelector(".cover").dataset.time!==localPeriod())refresh();
  },30000);
  return {destroy:()=>{stop();clearInterval(timer)}};
}
