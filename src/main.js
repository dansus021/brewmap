import "./styles.css";
import {
  BUDGET_BANDS,
  CATALOG,
  CITIES,
  COLLECTIONS,
  MAP_BOUNDS,
  MAP_IMAGE,
  PHOTO_CREDITS,
  FACILITIES, days,
  categoryLabel,
  cityLabel,

} from "./data.js";
import { en, tr, translate } from "./language.js";
import { groups, cover, masthead, bindAtlas, initialCity } from "./atlas.js";

import { searchPlaces, bindFinder, queryCity } from "./search.js";
import { cardImage, gallery, summary, discussion, bindVenue } from "./venue.js";
import "./venue.css";

const SAVED_KEY = "brewmap-saved";
const VISITED_KEY = "brewmap-visited";
const SUGGEST_KEY = "brewmap-suggestions";
const COMPARE_KEY = "brewmap-compare";
const THEME_KEY = "brewmap-theme";

const defaultFilters = () => ({
  q: "",
  city: initialCity(),
  type: "semua",
  menu: "semua",
  budget: "semua",
  mood: "semua",
  view: "semua",
  facility:"semua",
});

const state = {
  route: parseRoute(),
  filters: {...defaultFilters(),...JSON.parse(sessionStorage.getItem("lang-filters")||"{}")},
  selectedPin: null,
  mobilePane: parseRoute().name==="map"?"map":"list",
  suggestNotice: "",
  diorama: null,
};

sessionStorage.removeItem("lang-filters");

function parseRoute() {
  const hash = location.hash.replace(/^#/, "") || "/";
  const parts = hash.split("/").filter(Boolean);
  if (parts[0] === "tempat" && parts[1]) return { name: "place", id: parts[1] };
  if (parts[0] === "tersimpan") return { name: "saved" };
  if (parts[0] === "usul" || parts[0] === "kontribusi") return { name: "suggest" };
  if (parts[0] === "peta") return { name: "map" };
  if (parts[0] === "jelajah") return { name: "explore" };
  if (parts[0] === "koleksi" && parts[1]) return { name: "collection", id: parts[1] };
  if (parts[0] === "koleksi") return { name: "collections" };
  if (parts[0] === "bandingkan") return { name: "compare" };
  return { name: "home" };
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function assetUrl(path) {
  if (!path) return path;
  if (/^(?:[a-z]+:)?\/\//i.test(path) || path.startsWith("data:") || path.startsWith("blob:")) return path;
  return `${import.meta.env.BASE_URL}${String(path).replace(/^\//, "")}`;
}

function readList(key) {
  try {
    const raw = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

function writeList(key, ids) {
  localStorage.setItem(key, JSON.stringify(ids));
}

function toggleIn(key, id, limit = 40) {
  const next = new Set(readList(key));
  if (next.has(id)) next.delete(id);
  else next.add(id);
  writeList(key, [...next].slice(0, limit));
}

function currentTheme() {
  return document.documentElement.dataset.mode === "dark" ? "dark" : "light";
}

function applyTheme(mode) {
  const next = mode === "dark" ? "dark" : "light";
  document.documentElement.dataset.mode = next;
  localStorage.setItem(THEME_KEY, next);
}

function lonToX(lon) {
  return (lon + 180) / 360;
}

function latToY(lat) {
  const rad = (lat * Math.PI) / 180;
  return (1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2;
}

function project(lat, lng) {
  const x0 = lonToX(MAP_BOUNDS.west);
  const x1 = lonToX(MAP_BOUNDS.east);
  const y0 = latToY(MAP_BOUNDS.north);
  const y1 = latToY(MAP_BOUNDS.south);
  const x = ((lonToX(lng) - x0) / (x1 - x0)) * 100;
  const y = ((latToY(lat) - y0) / (y1 - y0)) * 100;
  return { x: Math.min(94, Math.max(6, x)), y: Math.min(92, Math.max(8, y)) };
}

function layoutPins(places) {
  const pts = places.map((place) => ({ id: place.id, ...project(place.lat, place.lng) }));
  for (let step = 0; step < 50; step += 1) {
    for (let i = 0; i < pts.length; i += 1) {
      for (let j = i + 1; j < pts.length; j += 1) {
        const dx = pts[j].x - pts[i].x;
        const dy = pts[j].y - pts[i].y;
        const dist = Math.hypot(dx, dy) || 0.01;
        const min = 7.2;
        if (dist < min) {
          const push = (min - dist) / 2;
          pts[i].x -= (dx / dist) * push;
          pts[i].y -= (dy / dist) * push;
          pts[j].x += (dx / dist) * push;
          pts[j].y += (dy / dist) * push;
        }
      }
    }
    pts.forEach((pt) => {
      pt.x = Math.min(94, Math.max(6, pt.x));
      pt.y = Math.min(92, Math.max(8, pt.y));
    });
  }
  return pts;
}

function matches(place, filters) {

  if (filters.city !== "semua" && place.city !== filters.city) return false;
  for(const key of ["type","menu","mood","view","facility"]){
    if(filters[key]!=="semua" && !place.categories.includes(filters[key]))return false;
  }
  if(filters.budget!=="semua" && !place.bands.includes(filters.budget))return false;
  return true;
}

function filteredPlaces() {
  return searchPlaces(state.filters.q, place => matches(place, state.filters));
}

function shotImg(shot, alt, extra = "") {
  return `<img src="${assetUrl(shot.src)}" alt="${escapeHtml(alt)}" width="${shot.w}" height="${shot.h}" style="object-position:${shot.pos}" ${extra} />`;
}

function icon(name) {
  const icons = {
    pin: `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>`,
    visit: `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="m8 12 2.5 2.5L16 9"/></svg>`,
    compare: `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="7" height="14" rx="1.5"/><rect x="14" y="5" width="7" height="14" rx="1.5"/><path d="M5.5 9h2m9 0h2M5.5 13h2m9 0h2"/></svg>`,
    save: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.75" d="M7 4h10v16l-5-3-5 3z"/></svg>`,
    saved: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M7 4h10v16l-5-3-5 3z"/></svg>`,
    sun: `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.75"/><path fill="none" stroke="currentColor" stroke-width="1.75" d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4"/></svg>`,
    moon: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.75" d="M16 4.5A8 8 0 1 0 19.5 16 6.5 6.5 0 0 1 16 4.5z"/></svg>`,
    home: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.75" d="M4 11.5 12 5l8 6.5V20H4z"/></svg>`,
    map: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.75" d="M9 5 4 7v12l5-2 6 2 5-2V5l-5 2z"/></svg>`,
    plus: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.75" d="M12 5v14M5 12h14"/></svg>`,
  };
  return icons[name] || "";
}

function navLink(href, label, current) {
  return `<a class="nav-link" href="${href}" ${current ? 'aria-current="page"' : ""}>${label}</a>`;
}

function chrome(content) {
  const route = state.route.name;
  const home = route === "home";
  const theme = currentTheme();
  return `
    <a class="skip" href="#isi">Langsung ke isi</a>
    <div class="app-shell">
      <header class="topbar">
        ${masthead(state.filters.city)}
        <nav class="nav-desktop" aria-label="Utama">
          ${navLink("#/", "Beranda", home)}
          ${navLink("#/jelajah", "Jelajah", route==="explore" || route==="place")}
          ${navLink("#/peta", "Peta", route==="map")}
          ${navLink("#/tersimpan", icon("save")+" Tersimpan", route==="saved")}
        </nav>
        <button class="language" aria-label="${en?"Bahasa Indonesia":"English"}">${en?"ID":"EN"}</button>
        <button class="theme-toggle" type="button" data-theme-toggle aria-label="${theme === "dark" ? "Pakai mode terang" : "Pakai mode gelap"}">${theme === "dark" ? icon("sun") : icon("moon")}</button>
      </header>
      <main class="main" id="isi" tabindex="-1">${content}</main>
      <footer class="site-foot">
        <div class="foot-grid">
          <p class="foot-brand">BrewMap membantu memilih tempat ngopi di Batu dan Malang. Kota lain belum dicakup.</p>
          <nav class="foot-nav" aria-label="Tautan kaki">
            <a href="#/jelajah">Jelajah</a>
            <a href="#/koleksi">Koleksi</a>
            <a href="#/tersimpan">Tersimpan</a>
            <a href="#/kontribusi">Kontribusi</a>
            <a href="#/bandingkan">Bandingkan</a>
          </nav>
        </div>
        <p class="photo-credits" data-credits>${escapeHtml(PHOTO_CREDITS)}</p>
        <p class="footer-mini">© 2026 BrewMap Made with Love ❤️ Coffee ☕ and AI 🧠. Powered by Mg-Project Indonesia</p>
      </footer>
      <nav class="nav-mobile" aria-label="Utama seluler">
        <a class="nav-link" href="#/" ${home ? 'aria-current="page"' : ""}>${icon("home")}<span>Beranda</span></a>
        <a class="nav-link" href="#/peta" ${route === "map" || route === "explore" ? 'aria-current="page"' : ""}>${icon("map")}<span>Peta</span></a>
        <a class="nav-link" href="#/kontribusi" ${route === "suggest" ? 'aria-current="page"' : ""}>${icon("plus")}<span>Kontribusi</span></a>
        <a class="nav-link" href="#/tersimpan" ${route === "saved" ? 'aria-current="page"' : ""}>${icon("save")}<span>Tersimpan</span></a>
      </nav>
    </div>
  `;
}

function visitNote(){return `<p class="form-note">${en?"Check hours and prices before visiting.":"Cek kembali jam dan harga sebelum berangkat."}</p>`}

function placeCard(place, size = "std") {
  const saved = readList(SAVED_KEY).includes(place.id);
  const visited = readList(VISITED_KEY).includes(place.id);
  return `
    <article class="place-card ${size === "feature" ? "is-feature" : ""}" data-city="${place.city}" data-place="${place.id}">
      <a class="card-photo" href="#/tempat/${place.id}">
        ${cardImage(place, escapeHtml)}
      </a>
      <div class="card-body">
        <a class="card-copy" href="#/tempat/${place.id}">
          <h2>${escapeHtml(place.name)}</h2>
          <p class="meta">${place.area===cityLabel(place.city)?tr("Kota Batu"):escapeHtml(place.area)+", "+cityLabel(place.city)}</p>
          <p class="price-line">${escapeHtml(place.price)}</p>
          <p class="meta">${escapeHtml(place.hours)}</p>
          ${visited ? `<p class="meta">Pernah dikunjungi di browser ini</p>` : ""}
          <div class="tags">
            ${place.categories.slice(0, 3).map((id) => `<span class="tag">${escapeHtml(categoryLabel(id))}</span>`).join("")}
          </div>
        </a>
        <div class="card-actions"><a href="${place.googleMaps}" target="_blank" rel="noopener noreferrer">Google Maps ↗</a>
          <button class="save-btn" type="button" data-save="${place.id}" aria-pressed="${saved}" aria-label="${saved ? "Hapus dari tersimpan" : "Simpan tempat"}">${saved ? icon("saved") : icon("save")}</button>

          <button class="text-btn" type="button" data-compare="${place.id}">Bandingkan</button>
        </div>
      </div>
    </article>
  `;
}

function emptyState(title, text, actionHref, actionLabel) {
  return `
    <div class="empty">
      <h2>${title}</h2>
      <p>${text}</p>
      ${actionHref ? `<p><a class="btn" href="${actionHref}">${actionLabel}</a></p>` : `<p><button class="btn" type="button" data-reset>Reset filter</button></p>`}
    </div>
  `;
}

function mapPanel(places) {
  const outside=places.filter(p=>p.lat>MAP_BOUNDS.north||p.lat<MAP_BOUNDS.south||p.lng<MAP_BOUNDS.west||p.lng>MAP_BOUNDS.east);
  places=places.filter(p=>!outside.includes(p));
  const laid = layoutPins(places);
  const pins = places
    .map((place) => {
      const { x, y } = laid.find((pt) => pt.id === place.id);
      const active = state.selectedPin === place.id ? "is-active" : "";
      return `
        <button class="pin ${active}" style="left:${x}%;top:${y}%" data-pin="${place.id}" data-city="${place.city}" type="button" aria-label="${escapeHtml(place.name)}, ${cityLabel(place.city)}">
          <span class="pin-label">${escapeHtml(place.name)}</span>
          <span class="pin-dot" aria-hidden="true"></span>
        </button>
      `;
    })
    .join("");

  return `
    <section class="map-panel" aria-label="Peta Batu dan Malang">
      <div class="map-head">
        <div>
          <strong>Batu & Malang</strong>
          <p>Posisi pin disesuaikan agar tidak bertumpuk. Buka Google Maps untuk lokasi tujuan.</p>
        </div>
        <span class="map-count">${places.length} ${en&&places.length===1?"pin":tr("titik")}</span>
      </div>
      <p class="map-legend">
        <span><i aria-hidden="true"></i>Malang</span>
        <span class="is-batu"><i aria-hidden="true"></i>Batu</span>
      </p>
      <div class="map-stage">
        <img class="map-base" src="${assetUrl(MAP_IMAGE.src)}" alt="Peta OpenStreetMap Batu dan Malang" width="${MAP_IMAGE.w}" height="${MAP_IMAGE.h}" />
        ${pins || `<p class="map-empty">Tidak ada titik untuk filter ini.</p>`}
        <p class="map-attr"><a href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a></p>
      </div>
      ${outside.length?`<p>${tr("Di luar bingkai peta")}</p>${outside.map(p=>`<a class="offmap" href="#/tempat/${p.id}">${escapeHtml(p.name)} ↗</a>`).join("")}`:""}
    </section>
  `;
}

function filterControls(){
 const f=state.filters;
 const summary=groups.concat([["city","Kota",CITIES]]).map(([key,,items])=>items.find(o=>o.id===f[key] && o.id!=="semua")?.label).filter(Boolean)
 return `<section class="filters live-filter">
   <div class="search-box"><input id="q" type="search" aria-label="Cari tempat" placeholder="Cari tempat atau menu" value="${escapeHtml(f.q)}"><button data-reset>Reset</button></div>
   <div class="options"><button data-open="all">${tr("Semua filter")} · ${summary.length}</button>${groups.map(([key,label,items])=>`<button data-open="${key}" aria-pressed="${f[key]!=="semua"}">${f[key]==="semua"?tr(label):items.find(o=>o.id===f[key])?.label} ⌄</button>`).join("")}</div>
 </section>`
}

function exploreResults() {
  const places = filteredPlaces();
  const list = places.length
    ? `<div class="place-grid">${places.map((place) => placeCard(place)).join("")}</div>`
    : emptyState(
        "Tidak ada tempat yang cocok",
        "Longgarkan filter atau ganti kata pencarian.",
        "",
        ""
      );
  return `
      <div class="view-toggle" role="group" aria-label="Tampilan">
        <button class="chip" type="button" data-pane="list" aria-pressed="${state.mobilePane === "list"}">Daftar</button>
        <button class="chip" type="button" data-pane="map" aria-pressed="${state.mobilePane === "map"}">Peta</button>
      </div>
      <div class="layout-explore ${state.mobilePane === "map" ? "show-map" : "show-list"}">
        <div class="list-col">
          <div class="result-meta" aria-live="polite"><p>${places.length} ${en&&places.length===1?"place found":tr("tempat ditemukan")}</p></div>
          ${places.length ? list : `${list}<p><a class="btn secondary" href="#/kontribusi">Usulkan tempat</a></p>`}
        </div>
        ${mapPanel(places)}
      </div>`;

}

function exploreView(title) {
  return `
    <div class="page-pad">
      <h1 class="page-title">${title}</h1>
      ${visitNote()}

      ${filterControls()}
      <div id="results">${exploreResults()}</div>
    </div>
  `;
}

function homeView(){
  const city=state.filters.city;
  const local=CATALOG.filter(p=>city==="semua"||p.city===city);
  return `${cover(state.filters,escapeHtml)}
    <div class="wrap atlas-bottom">
      <section class="local-map">
        <div><h2>Jelajah lewat peta</h2><p>Pilih pin untuk melihat menu, jam buka dan tautan Google Maps.</p>
          <a href="#/peta" class="btn">Buka peta ↗</a>
          <h3>Bujet per orang</h3><p>Estimasi sekali mampir, di luar ketentuan minimum pemesanan.</p>
          <div class="options">${BUDGET_BANDS.slice(1).map(b=>`<button data-pick="budget" value="${b.id}">${b.label}</button>`).join("")}</div>
        </div>${mapPanel(local)}
      </section>
      <div class="edition"><h2>Baru ditemukan</h2><a href="#/jelajah">Jelajah ↗</a></div>

      <div class="place-grid">${local.slice(-3).reverse().map(p=>placeCard(p)).join("")}</div>
      <div class="edition"><h2>Hidden gems</h2></div>
      <div class="place-grid">${local.filter(p=>p.categories.includes("hidden")).map(p=>placeCard(p)).join("")}</div>
      <section class="contribute"><h2>Punya tempat favorit?</h2><a href="#/kontribusi" class="btn">Usulkan tempat ↗</a></section>
    </div>`;
}

function placeView(id) {
  const place = CATALOG.find((item) => item.id === id);
  if (!place) return emptyState("Tempat tidak ada di katalog", "Kembali ke jelajah.", "#/jelajah", "Ke jelajah");
  const saved = readList(SAVED_KEY).includes(place.id);
  const visited = readList(VISITED_KEY).includes(place.id);
  return `
    <article class="detail page-pad">
      <a class="back" href="#/jelajah">Kembali ke jelajah</a>
      <div class="detail-hero">
        ${gallery(place, escapeHtml)}
        <header>
          <p class="place-kicker">${place.area===cityLabel(place.city)?tr("Kota Batu"):escapeHtml(place.area)+", "+cityLabel(place.city)}</p>
          <h1>${escapeHtml(place.name)}</h1>
          ${summary(place, escapeHtml)}
          <div class="tags">${place.categories.map((cat) => `<span class="tag">${escapeHtml(categoryLabel(cat))}</span>`).join("")}</div>
          <p class="detail-actions"><a class="btn" href="${place.googleMaps}" target="_blank" rel="noopener noreferrer">${icon("pin")}<span>Google Maps ↗</span></a>
            <button class="btn" type="button" data-save="${place.id}" aria-pressed="${saved}">${icon(saved ? "saved" : "save")}<span>${saved ? "Tersimpan di browser ini" : "Simpan di browser ini"}</span></button>
            <button class="btn secondary" type="button" data-visit="${place.id}" aria-pressed="${visited}">${icon("visit")}<span>${visited ? "Sudah ditandai dikunjungi" : "Tandai sudah dikunjungi"}</span></button>

            <button class="btn secondary" type="button" data-compare="${place.id}">${icon("compare")}<span>Tambah ke bandingkan</span></button>
          </p>
        </header>
      </div>
      ${details(place)}
      ${mapPanel([place])}
      ${discussion(place)}
    </article>
  `;
}

function savedView() {
  const saved = CATALOG.filter((place) => readList(SAVED_KEY).includes(place.id));
  const visited = CATALOG.filter((place) => readList(VISITED_KEY).includes(place.id));
  return `
    <div class="page-pad">
      <h1 class="page-title">Tersimpan</h1>
      <p class="lede">Daftar ini hanya ada di browser yang kamu pakai sekarang. Tidak perlu login.</p>
      ${saved.length ? `<div class="place-grid">${saved.map((place) => placeCard(place)).join("")}</div>` : emptyState("Belum ada yang disimpan", "Buka sebuah tempat, lalu simpan. Tidak perlu login.", "#/jelajah", "Cari tempat")}
      <section class="section">
        <h2>Sudah dikunjungi</h2>
        ${visited.length ? `<div class="place-grid">${visited.map((place) => placeCard(place)).join("")}</div>` : `<p class="lede">Belum ada tempat yang ditandai dikunjungi.</p>`}
      </section>
    </div>
  `;
}

function collectionsView() {
  return `
    <div class="page-pad">
      <h1 class="page-title">Koleksi</h1>
      <p class="lede">Temukan kedai sesuai selera.</p>
      ${visitNote()}
      <div class="collection-row">
        ${COLLECTIONS.map(
          (item) => `
          <a class="collection-card" href="#/koleksi/${item.id}">
            <img src="${assetUrl(item.photo)}" alt="" width="${item.w}" height="${item.h}" style="object-position:${item.pos}" />
            <h3>${escapeHtml(item.title)}</h3>
            <p>${escapeHtml(item.lead)}</p>
          </a>`
        ).join("")}
      </div>
    </div>
  `;
}

function collectionView(id) {
  const collection = COLLECTIONS.find((item) => item.id === id);
  if (!collection) return emptyState("Koleksi tidak ada", "Kembali ke daftar koleksi.", "#/koleksi", "Ke koleksi");
  const places = CATALOG.filter(collection.match).filter(p=>state.filters.city==="semua" || p.city===state.filters.city);
  return `
    <div class="page-pad">
      <a class="back" href="#/koleksi">Kembali ke koleksi</a>
      <h1 class="page-title">${escapeHtml(collection.title)}</h1>
      <p class="lede">${escapeHtml(collection.lead)}</p>
      ${visitNote()}
      ${places.length ? `<div class="place-grid">${places.map((place) => placeCard(place)).join("")}</div>` : emptyState("Koleksi ini kosong", "Coba jelajah dengan filter lain.", "#/jelajah", "Ke jelajah")}
    </div>
  `;
}

function compareView() {
  const places = readList(COMPARE_KEY)
    .map((id) => CATALOG.find((place) => place.id === id))
    .filter(Boolean);
  if (!places.length) {
    return `<div class="page-pad">${emptyState("Belum ada yang dibandingkan", "Tambah sampai tiga tempat dari kartu atau halaman tempat.", "#/jelajah", "Cari tempat")}</div>`;
  }
  return `
    <div class="page-pad">
      <h1 class="page-title">Bandingkan</h1>
      <p class="lede">Estimasi belanja per orang.</p>
      ${visitNote()}
      <div class="compare-table" role="table">
        <div class="compare-row compare-head" role="row">
          <span>Tempat</span>${places.map((place) => `<strong>${escapeHtml(place.name)}</strong>`).join("")}
        </div>
        <div class="compare-row" role="row"><span>Area</span>${places.map((place) => `<span>${place.area===cityLabel(place.city)?tr("Kota Batu"):escapeHtml(place.area)+", "+cityLabel(place.city)}</span>`).join("")}</div>
        <div class="compare-row" role="row"><span>Per orang</span>${places.map((place) => `<span>${escapeHtml(place.price)}</span>`).join("")}</div>
        <div class="compare-row" role="row"><span>Pesanan minimum</span>${places.map(() => `<span>Belum tercatat</span>`).join("")}</div>
        <div class="compare-row" role="row"><span>Jam</span>${places.map((place) => `<span>${escapeHtml(place.hours)}</span>`).join("")}</div>
      </div>
      <p><button class="btn secondary" type="button" data-clear-compare>Kosongkan perbandingan</button></p>
    </div>
  `;
}

function suggestView() {
  const pending = readList(SUGGEST_KEY);
  return `
    <div class="page-pad suggest-page">
      <div class="suggest-layout">
        <div>
          <h1 class="page-title">Kontribusi</h1>
          <p class="lede">Usulkan tempat yang belum ada, atau kirim koreksi jika kamu pemilik. Mengirim formulir tidak berarti tempat langsung masuk peta.</p>
          ${state.suggestNotice ? `<p class="ok-note" data-suggest-status>${escapeHtml(state.suggestNotice)}</p>` : ""}
          <form class="form-card form-grid" data-suggest>
            <label>Jenis kiriman
              <select name="kind" required>
                <option value="usul">Usul tempat baru</option>
                <option value="koreksi">Koreksi atau info pemilik</option>
              </select>
            </label>
            <label>Nama tempat
              <input name="name" required maxlength="80" />
            </label>
            <label>Kota
              <select name="city" required>
                <option value="">Pilih kota</option>
                <option value="batu">Batu</option>
                <option value="malang">Malang</option>
              </select>
            </label>
            <label>Area atau patokan
              <input name="area" maxlength="80" placeholder="Kayutangan atau Alun-alun Batu" />
            </label>
            <label>Kenapa ini layak dicek, atau apa yang perlu dikoreksi
              <textarea name="why" required maxlength="400"></textarea>
            </label>
            <p class="form-note">Usulan disimpan di browser ini sebagai antrean contoh. Tidak ada tempat yang otomatis dipublikasikan.</p>
            <button class="btn" type="submit">Simpan usulan demo</button>
          </form>
          ${
            pending.length
              ? `<section class="queue"><h2>Antrean di browser ini</h2><p class="form-note">Masih menunggu dicek. Belum tampil di peta.</p><ul class="menu-list">${pending
                  .map((item) => `<li><span>${escapeHtml(item.name)}, ${escapeHtml(cityLabel(item.city))}</span><strong>Menunggu cek</strong></li>`)
                  .join("")}</ul></section>`
              : ""
          }
        </div>
        <figure class="suggest-photo">
          ${shotImg({ src: "/photos/croissant-latte.jpg", w: 1920, h: 1446, pos: "50% 55%" }, "Croissant mentega dan latte di meja kayu")}
        </figure>
      </div>
    </div>
  `;
}

function render() {
  const root = document.getElementById("app");
  if (state.diorama) {
    state.diorama.destroy();
    state.diorama = null;
  }
  const route = state.route;

  let view = "";
  if (route.name === "home") view = homeView();
  else if (route.name === "explore") view = exploreView("Jelajah sesuai kebutuhan");
  else if (route.name === "map") view = exploreView("Peta Batu dan Malang");
  else if (route.name === "place") view = placeView(route.id);
  else if (route.name === "saved") view = savedView();
  else if (route.name === "collections") view = collectionsView();
  else if (route.name === "collection") view = collectionView(route.id);
  else if (route.name === "compare") view = compareView();
  else view = suggestView();
  root.innerHTML = chrome(view);
  translate(root);
  document.querySelector(".language").onclick=()=>{sessionStorage.setItem("lang-filters",JSON.stringify({...state.filters,q:document.querySelector(".finder input")?.value??state.filters.q}));localStorage.setItem("brewmap-lang",en?"id":"en");location.reload()};
  bind();
  state.diorama=bindAtlas(state, render, next=>applyFiltersAndGo({ ...defaultFilters(), ...next }));
}

function applyFiltersAndGo(next) {
  state.filters = { ...state.filters, ...next };
  if(next.city) localStorage.setItem("brewmap-city",next.city);
  if(["map","explore"].includes(state.route.name)) render();
  else location.hash = "#/jelajah";
}

function highlightPlace(id, on) {
  document.querySelectorAll(`[data-pin="${id}"]`).forEach((pin) => pin.classList.toggle("is-hot", on));
  document.querySelectorAll(`[data-place="${id}"]`).forEach((card) => card.classList.toggle("is-hot", on));
}

function bind() {
  bindFinder(document.querySelector("[data-home-search]"),state.filters.city,escapeHtml);
  if(state.route.name==="place")bindVenue(CATALOG.find(p=>p.id===state.route.id));
  document.querySelector(".skip").onclick=e=>{e.preventDefault();document.querySelector("main").focus()};
  document.querySelector("[data-theme-toggle]")?.addEventListener("click", () => {
    const input=document.querySelector(".finder input");
    if(input) state.filters.q=input.value;
    applyTheme(currentTheme() === "dark" ? "light" : "dark");
    render();
  });

  document.querySelector("[data-home-search]")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const q = new FormData(event.currentTarget).get("q")?.toString() ?? "";
    applyFiltersAndGo({...defaultFilters(),q,city:queryCity(q,state.filters.city)});
  });

  const search = document.getElementById("q");
  let frame;
  search?.addEventListener("input", event => {
    if(event.isComposing)return;
    state.filters.q = search.value;
    cancelAnimationFrame(frame);
    frame=requestAnimationFrame(()=>{
      if(!search.isConnected)return;
      const results=document.getElementById("results");
      results.innerHTML=exploreResults();
      translate(results);
      bindResults(results);
    });
  });
  bindResults(document);

  document.querySelectorAll("[data-reset]").forEach((button) => {
    button.addEventListener("click", () => {
      state.filters = {...defaultFilters(),city:"semua"};
      localStorage.setItem("brewmap-city","semua");
      state.selectedPin = null;
      render();
    });
  });

  function bindResults(scope){
    scope.querySelectorAll("[data-pane]").forEach((button) => {
      button.addEventListener("click", () => {
        state.mobilePane = button.getAttribute("data-pane");
        render();
      });
    });

    scope.querySelectorAll("[data-save]").forEach((button) => {
      button.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        toggleIn(SAVED_KEY, button.getAttribute("data-save"));
        render();
      });
    });

    scope.querySelectorAll("[data-visit]").forEach((button) => {
      button.addEventListener("click", () => {
        toggleIn(VISITED_KEY, button.getAttribute("data-visit"));
        render();
      });
    });

    scope.querySelectorAll("[data-compare]").forEach((button) => {
      button.addEventListener("click", (event) => {
        event.preventDefault();
        const id = button.getAttribute("data-compare");
        const current = readList(COMPARE_KEY).filter((item) => item !== id);
        if (!readList(COMPARE_KEY).includes(id)) current.unshift(id);
        writeList(COMPARE_KEY, current.slice(0, 3));
        location.hash = "#/bandingkan";
      });
    });

    scope.querySelector("[data-clear-compare]")?.addEventListener("click", () => {
      writeList(COMPARE_KEY, []);
      render();
    });

    scope.querySelectorAll("[data-pin]").forEach((button) => {
      const id = button.getAttribute("data-pin");
      button.addEventListener("click", () => {
        state.selectedPin = id;
        location.hash = `#/tempat/${id}`;
      });
      button.addEventListener("pointerenter", () => highlightPlace(id, true));
      button.addEventListener("pointerleave", () => highlightPlace(id, false));
      button.addEventListener("focus", () => highlightPlace(id, true));
      button.addEventListener("blur", () => highlightPlace(id, false));
    });

    scope.querySelectorAll("[data-place]").forEach((card) => {
      const id = card.getAttribute("data-place");
      card.addEventListener("pointerenter", () => highlightPlace(id, true));
      card.addEventListener("pointerleave", () => highlightPlace(id, false));
    });
  }

  document.querySelector("[data-suggest]")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    if (!data.name?.trim() || !data.city || !data.why?.trim()) {
      state.suggestNotice = "Lengkapi nama, kota, dan alasan.";
      render();
      return;
    }
    const next = readList(SUGGEST_KEY);
    next.unshift({
      kind: data.kind || "usul",
      name: data.name.trim(),
      city: data.city,
      area: (data.area || "").trim(),
      why: data.why.trim(),
      status: "pending",
    });
    localStorage.setItem(SUGGEST_KEY, JSON.stringify(next.slice(0, 20)));
    state.suggestNotice = "Usulan tersimpan di browser ini. Tempat ini belum masuk peta dan belum dipublikasikan.";
    form.reset();
    render();
    window.scrollTo(0, 0);
  });
}

window.addEventListener("hashchange", () => {
  state.route = parseRoute();
  if (state.route.name !== "place") state.selectedPin = null;
  if (state.route.name === "map") state.mobilePane = "map";
  if (state.route.name === "explore") state.mobilePane = "list";
  if(state.route.name==="home") state.filters={...defaultFilters(),city:state.filters.city};
  render();
  window.scrollTo(0, 0);
});

render();
function priceList(p){
 const ref=p.priceReference; if(!ref)return "";
 const label=ref.kind==="delivery"?(en?"Delivery price reference":"Referensi harga pesan antar"):(en?"Receipt from ":"Struk tanggal ")+ref.date;
 return `<h3>${label}</h3><ul class="menu-list">${Object.entries(ref.items).map(([item,price])=>`<li><span>${escapeHtml(item)}</span><strong>Rp${price.toLocaleString("id-ID")}</strong></li>`).join("")}</ul>`
}
function details(p){
 const link=(href,name)=>`<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(name)} ↗</a>`
 const row=(label,value)=>`<div class="fact"><small>${tr(label)}</small><strong>${value||tr("Belum tercatat")}</strong></div>`
 return `<div class="facts">
 ${row("Alamat",escapeHtml(p.address))}
 ${row("Estimasi per orang",p.price)}
 ${row("Fasilitas",FACILITIES.filter(o=>p.tags.includes(o.id)).map(o=>o.label).join(" · "))}
 ${row("Telepon",p.phone&&link("tel:"+p.phone,p.phone))}
 ${row("Instagram",p.instagram&&link(p.instagram,"@"+p.instagram.split("/")[3]))}
 ${p.tiktok?row("Social",link(p.tiktok,"TikTok")+" · "+link(p.facebook,"Facebook")):""}
 ${row("Akses kursi roda",null)}
 </div>
 <div class="coffee-info"><section><h2>Jam buka · WIB</h2>
 <ul class="menu-list">${days.map((day,i)=>`<li><span>${day}</span><strong>${p.schedule?.[i]||tr("Tidak tercantum")}</strong></li>`).join("")}</ul></section>
 <section><h2>Pilihan menu</h2><p>${p.menu.map(m=>escapeHtml(en?m.name.replace("promo pagi, cek ketersediaan","morning offer, check availability").replace("musiman","seasonal"):m.name)).join(" · ")||tr("Belum tercatat")}</p>
 ${priceList(p)}<p class="form-note">Harga satuan dan minimum pembelian belum terkonfirmasi.</p>
 <h2 id="sources" tabindex="-1">Sumber</h2>
 <p>${p.sourceUrls.map(url=>link(url,new URL(url).hostname.replace("www.","")+(/amstirdam/.test(url)?new URL(url).pathname:""))).join(" · ")}</p>
 <p class="form-note">Dikurasi 25 Desember 2026. Data publik belum dikonfirmasi pemilik. Pastikan kembali sebelum berkunjung.</p></section></div>`
}
