import { CATALOG, categoryLabel, cityLabel } from "./data.js";
import { en } from "./language.js";

const normalize = value => value.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase()
  .replace(/wi-fi/g,"wifi").replace(/[^a-z0-9]+/g," ").trim();
const synonyms = {
  mountain:"gunung pegunungan mountain", sunset:"senja", wfc:"kerja nugas laptop work",
  quiet:"tenang sepi quiet", outdoor:"terbuka", family:"keluarga anak kids family",
  garden:"taman kebun garden", parking:"parkir", specialty:"spesialti speciality specialy",
  pastry:"pastri", filter:"manual brew", social:"nongkrong", "24h":"24 jam hours"
};
const index = CATALOG.map(place => {
  const name = normalize(place.name);
  const terms = normalize([name,name.replaceAll(" ",""), place.city, place.address, place.area,
    ...place.categories.flatMap(tag => [tag, categoryLabel(tag), synonyms[tag]]),
    ...place.menu.map(item => item.name)].join(" "));
  return {place, name, terms, words:[...new Set(terms.split(" "))]};
});

// Single insertion, deletion, substitution or adjacent swap for longer words.
function near(a,b) {
  if(Math.abs(a.length-b.length)>1)return false;
  if(a.length>b.length)return near(b,a);
  let i=0;
  while(i<a.length && a[i]===b[i])i++;
  if(a.length<b.length)return a.slice(i)===b.slice(i+1);
  return a.slice(i+1)===b.slice(i+1) ||
    (a[i]===b[i+1] && a[i+1]===b[i] && a.slice(i+2)===b.slice(i+2));
}

export function searchPlaces(query, accept=()=>true) {
  const q=normalize(query).slice(0,100);
  const words=q.split(" ").filter(Boolean);
  const results=[];
  for(const row of index){
    if(!accept(row.place))continue;
    let score=row.name===q?100:row.name.startsWith(q)?50:0;
    for(const word of words){
      if(row.name.includes(word))score+=10;
      else if(row.words.some(w=>w.startsWith(word)))score+=6;
      else if(row.terms.includes(word))score+=3;
      else if(word.length>=5 && row.words.some(w=>near(word,w)))score++;
      else {score=-1;break}
    }
    if(score>=0)results.push({place:row.place,score});
  }
  return results.sort((a,b)=>b.score-a.score).map(row=>row.place);
}

export function queryCity(query, fallback){
  const words=normalize(query).split(" ");
  const cities=["batu","malang"].filter(city=>words.includes(city));
  return cities.length===1?cities[0]:fallback;
}

export function bindFinder(form, city, escape) {
  if(!form)return;
  const input=form.elements.q, list=form.querySelector('[role=listbox]');
  let active=-1;
  function select(index){
    active=index;
    [...list.children].forEach((option,i)=>option.setAttribute("aria-selected",i===index));
    const option=list.children[index];
    if(option){
      input.setAttribute("aria-activedescendant",option.id);
      option.scrollIntoView({block:"nearest"});
    }else input.removeAttribute("aria-activedescendant");
  }
  function close(){
    select(-1);
    list.hidden=true;
    input.setAttribute("aria-expanded","false");
  }
  function show(){
    close();
    if(!normalize(input.value))return;
    const scope=queryCity(input.value,city);
    const hits=searchPlaces(input.value,p=>scope==="semua"||p.city===scope);
    list.innerHTML=hits.slice(0,4).map((p,i)=>`<a id="hit-${i}" role="option" tabindex="-1" href="#/tempat/${p.id}"><strong>${escape(p.name)}</strong><small>${cityLabel(p.city)}</small></a>`).join("")+
      `<div role="option" id="hit-all">${hits.length?(en?"Show results":"Lihat hasil")+" ("+hits.length+")":(en?"No matches · Try another search":"Belum ada hasil · Coba kata lain")}</div>`;
    list.lastElementChild.onclick=()=>form.requestSubmit();
    list.hidden=false;
    input.setAttribute("aria-expanded","true");
  }
  input.oninput=e=>{if(!e.isComposing)show()};
  input.onfocus=show;
  input.onblur=()=>setTimeout(()=>{if(document.activeElement!==input)close()},150);
  list.onmousedown=e=>e.preventDefault();
  input.onkeydown=e=>{
    if(e.isComposing)return;
    if(e.key==="Escape"&&!list.hidden){e.preventDefault();close();return}
    if(e.key==="ArrowDown"||e.key==="ArrowUp"){
      e.preventDefault();
      if(list.hidden)show();
      if(list.hidden)return;
      const n=list.children.length;
      select(e.key==="ArrowDown"?(active+1)%n:active<=0?n-1:active-1);
    }else if(e.key==="Enter" && active>=0){
      e.preventDefault();
      list.children[active].click();
    }
  };
}
