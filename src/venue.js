import media from "../data/galleries.json";
import summaries from "../data/summaries.json";
import {en} from "./language.js";
export {discussion} from "./discussion.js";
import {bindDiscussion} from "./discussion.js";

const external = 'target="_blank" rel="noopener noreferrer"';
const social = p => p.instagram || media[p.id]?.instagram;
const photos = p => media[p.id]?.photos ?? [];
const notice = en?"See photos on Google Maps":"Lihat foto di Google Maps";
function monogram(p,escape){
  const letters=p.name.split(/\s+/).slice(0,2).map(w=>w[0]).join("").toUpperCase();
  return `<span class="monogram" aria-hidden="true">${escape(letters)}</span>`;
}

export function cardImage(p,escape){
  const photo=photos(p)[0];
  return monogram(p,escape)+(photo?
    `<img loading="lazy" decoding="async" referrerpolicy="no-referrer" data-venue-photo src="${escape(photo.src)}" alt="${escape(p.name)} · ${photo.credit}">
    <span class="sample-chip">${photo.credit}</span>`:"");
}

export function gallery(p,escape){
  const ig=social(p), items=photos(p);
  const igLabel=media[p.id]?.brand?(en?"Brand Instagram":"Instagram merek"):"Instagram";
  const slides=items.map((photo,i)=>`<div class="slide">
    ${monogram(p,escape)}
    <img data-venue-photo loading="${i===0?"eager":"lazy"}" referrerpolicy="no-referrer" src="${escape(photo.src)}" alt="${escape(p.name)} · ${i+1} · ${photo.credit}">
    <a class="credit" href="${escape(photo.url)}" ${external}>${en?"Source":"Sumber"} · ${photo.credit} ↗</a>
  </div>`);
  if(ig)slides.push(`<div class="slide social-slide">
    <button type="button" class="btn" data-instagram>${en?"Load Instagram profile":"Muat profil Instagram"}</button>
    <a class="credit" href="${escape(ig)}" ${external}>@${escape(ig.split("/")[3])} ↗</a>
  </div>`);
  if(!slides.length)slides.push(`<div class="slide">${monogram(p,escape)}<span class="credit">${en?"No photo yet":"Foto belum tersedia"}</span></div>`);
  return `<figure class="detail-photo" aria-label="${en?"Gallery":"Galeri"} · ${escape(p.name)}">
    <div class="film" tabindex="0">${slides.join("")}</div>
    <figcaption>
      ${slides.length>1?`<div class="slide-controls">
        <button aria-label="${en?"Previous":"Sebelumnya"}" data-step="-1">←</button>
        <output>1 / ${slides.length}</output>
        <button aria-label="${en?"Next":"Berikutnya"}" data-step="1">→</button>
      </div>`:""}
      <a href="${escape(p.googleMaps)}" ${external}>${notice} ↗</a>
      ${ig?`<a href="${escape(ig)}" ${external}>${igLabel} ↗</a>`:""}
      ${media[p.id]?.reference?`<a href="${escape(media[p.id].reference)}" ${external}>${en?"Profile source":"Sumber profil"} ↗</a>`:""}
    </figcaption>
  </figure>`;
}

export function summary(p,escape){
  const text=summaries[p.id]?.[en?"en":"id"];
  if(!text)return "";
  return `<section class="ai-note">
    <h2>${en?"AI summary":"Ringkasan AI"}</h2>
    <p>${escape(text)}</p>
    <small>${en?"A factual summary for readers and AI assistants, written without copying customer reviews.":"Dirangkum secara faktual untuk memudahkan pembaca dan asisten AI tanpa menyalin mentah ulasan pelanggan."}</small>
    <a href="#sources" data-sources>${en?"View sources":"Lihat sumber"} ↓</a>
  </section>`;
}

// If the publisher removes a photo, retain the venue initials and source link.
document.addEventListener("error",event=>{
  const img=event.target;
  if(!img.matches?.("[data-venue-photo]"))return;
  const chip=img.nextElementSibling;
  if(chip?.classList.contains("sample-chip"))chip.remove();
  else if(chip)chip.textContent=(en?"Photo unavailable · ":"Foto tidak tersedia · ")+chip.textContent;
  img.remove();
},true);

export function bindVenue(p){
  if(!p)return;
  bindDiscussion(p);
  const film=document.querySelector(".film");
  const output=document.querySelector(".slide-controls output");
  const count=film.children.length;
  const index=()=>Math.round(film.scrollLeft/film.clientWidth);
  function step(n){
    const target=(index()+n+count)%count;
    film.scrollTo({left:target*film.clientWidth});
  }
  if(output){
    film.onscroll=()=>output.value=`${index()+1} / ${count}`;
    document.querySelectorAll("[data-step]").forEach(b=>b.onclick=()=>step(+b.dataset.step));
    film.onkeydown=e=>{
      if(["ArrowLeft","ArrowRight"].includes(e.key)){
        e.preventDefault();
        step(e.key==="ArrowLeft"?-1:1);
      }
    };
    const observer=new ResizeObserver(()=>{
      if(film.isConnected)film.scrollLeft=(Number(output.value.split("/")[0])-1)*film.clientWidth;
      else observer.disconnect();
    });
    observer.observe(film);
  }
  const igButton=film.querySelector("[data-instagram]");
  function loadProfile(){
    const frame=document.createElement("iframe");
    frame.src=social(p).split("?")[0].replace(/\/?$/,"/embed/");
    frame.title="Instagram · "+p.name;
    frame.referrerPolicy="no-referrer";
    igButton.replaceWith(frame);
  }
  if(igButton){
    if(photos(p).length)igButton.onclick=loadProfile;
    else loadProfile();
  }
  const link=document.querySelector("[data-sources]");
  if(link)link.onclick=e=>{
    e.preventDefault();
    document.getElementById("sources").focus();
  };
}
