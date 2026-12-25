import "./styles.css";
import {
  ACTIVITY,
  BUDGET_BANDS,
  CATALOG,
  CATEGORIES,
  CITIES,
  COLLECTIONS,
  FEATURED_IDS,
  MAP_BOUNDS,
  MAP_IMAGE,
  BUDGET_BANDS_SHORT,
  MENUS,
  MOOD_TILES,
  PHOTO_CREDITS,
  POSTCARDS,
  TYPES,
  VIEWS,
  budgetLabel,
  categoryLabel,
  cityLabel,
  directionsUrl,
  placeShot,
  typeLabel,
} from "./data.js";
import { mountDiorama, prefersStillScene } from "./diorama.js";

const SAVED_KEY = "brewmap-saved";
const VISITED_KEY = "brewmap-visited";
const SUGGEST_KEY = "brewmap-suggestions";
const COMPARE_KEY = "brewmap-compare";
const THEME_KEY = "brewmap-theme";

const defaultFilters = () => ({
  q: "",
  city: "semua",
  category: "semua",
  type: "semua",
  menu: "semua",
  budget: "semua",
  mood: "semua",
  view: "semua",
  pet: "semua",
});

const state = {
  route: parseRoute(),
  filters: defaultFilters(),
  selectedPin: null,
  mobilePane: "list",
  suggestNotice: "",
  diorama: null,
};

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
  const q = filters.q.trim().toLowerCase();
  if (filters.city !== "semua" && place.city !== filters.city) return false;
  if (filters.category !== "semua" && !place.categories.includes(filters.category)) return false;
  if (filters.type !== "semua" && place.type !== filters.type) return false;
  if (filters.menu !== "semua" && !place.menus.includes(filters.menu)) return false;
  if (filters.budget !== "semua" && place.band !== filters.budget && place.budget !== filters.budget) return false;
  if (filters.mood !== "semua" && !place.activities.includes(filters.mood) && !place.moods.includes(filters.mood)) return false;
  if (filters.view !== "semua" && !place.views.includes(filters.view)) return false;
  if (filters.pet === "ya") return false;
  if (!q) return true;
  const hay = [
    place.name,
    place.area,
    cityLabel(place.city),
    place.blurb,
    typeLabel(place.type),
    ...place.categories.map(categoryLabel),
    ...place.menu.map((item) => item.name),
    ...place.menus,
    place.menus.includes("v60") ? "v60 pour over manual brew" : "",
  ]
    .join(" ")
    .toLowerCase();
  return hay.includes(q);
}

function filteredPlaces() {
  return CATALOG.filter((place) => matches(place, state.filters));
}

function shotImg(shot, alt, extra = "") {
  return `<img src="${assetUrl(shot.src)}" alt="${escapeHtml(alt)}" width="${shot.w}" height="${shot.h}" style="object-position:${shot.pos}" ${extra} />`;
}

function icon(name) {
  const icons = {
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
  const explore = route === "explore" || route === "map" || route === "place" || route === "compare";
  const collections = route === "collections" || route === "collection";
  const theme = currentTheme();
  return `
    <a class="skip" href="#isi">Langsung ke isi</a>
    <div class="app-shell">
      <header class="topbar">
        <a class="brand" href="#/" aria-label="BrewMap beranda">
          <span class="brand-mark"><img src="${assetUrl("/logo-mark.jpg")}" alt="" width="40" height="40" /></span>
          <span class="brand-copy">
            <span class="brand-name">BrewMap</span>
            <span class="brand-place">Batu dan Malang</span>
          </span>
        </a>
        <nav class="nav-desktop" aria-label="Utama">
          ${navLink("#/", "Beranda", home)}
          ${navLink("#/jelajah", "Jelajah", explore)}
          ${navLink("#/koleksi", "Koleksi", collections)}
          ${navLink("#/kontribusi", "Kontribusi", route === "suggest")}
        </nav>
        <button class="theme-toggle" type="button" data-theme-toggle aria-label="${theme === "dark" ? "Pakai mode terang" : "Pakai mode gelap"}">${theme === "dark" ? icon("sun") : icon("moon")}</button>
      </header>
      <main class="main" id="isi">${content}</main>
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

function sampleBanner() {
  return `
    <aside class="sample-banner">
      <strong>Katalog contoh, belum diverifikasi.</strong>
      <span>Jam buka, harga, menu, dan alamat di versi ini hanya contoh. Foto kartu adalah ilustrasi, bukan foto tempat itu. Titik peta memakai perkiraan katalog, bukan koordinat venue yang dicek.</span>
    </aside>
  `;
}

function placeCard(place, size = "std") {
  const saved = readList(SAVED_KEY).includes(place.id);
  const visited = readList(VISITED_KEY).includes(place.id);
  const shot = placeShot(place);
  return `
    <article class="place-card ${size === "feature" ? "is-feature" : ""}" data-city="${place.city}" data-place="${place.id}">
      <a class="card-photo" href="#/tempat/${place.id}">
        ${shotImg(shot, `Foto ilustrasi untuk ${place.name}`)}
        <span class="sample-chip">Data contoh</span>
      </a>
      <div class="card-body">
        <a class="card-copy" href="#/tempat/${place.id}">
          <h2>${escapeHtml(place.name)}</h2>
          <p class="meta">${cityLabel(place.city)}, ${escapeHtml(place.area)}</p>
          <p class="price-line">${escapeHtml(place.price)}</p>
          <p class="meta">${escapeHtml(place.hours)}</p>
          ${visited ? `<p class="meta">Pernah dikunjungi di browser ini</p>` : ""}
          <div class="tags">
            ${place.categories.slice(0, 3).map((id) => `<span class="tag">${escapeHtml(categoryLabel(id))}</span>`).join("")}
          </div>
        </a>
        <div class="card-actions">
          <button class="save-btn" type="button" data-save="${place.id}" aria-pressed="${saved}" aria-label="${saved ? "Hapus dari tersimpan" : "Simpan tempat"}">${saved ? icon("saved") : icon("save")}</button>
          <a class="text-link" href="${directionsUrl(place)}" target="_blank" rel="noopener noreferrer">Arah</a>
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
          <strong>Peta fungsi Batu dan Malang</strong>
          <p>OpenStreetMap. Titik mengikuti filter. Posisi adalah perkiraan katalog contoh.</p>
        </div>
        <span class="map-count">${places.length} titik</span>
      </div>
      <p class="map-legend">
        <span><i aria-hidden="true"></i>Malang</span>
        <span class="is-batu"><i aria-hidden="true"></i>Batu</span>
      </p>
      <div class="map-stage">
        <img class="map-base" src="${assetUrl(MAP_IMAGE.src)}" alt="Peta OpenStreetMap Batu dan Malang" width="${MAP_IMAGE.w}" height="${MAP_IMAGE.h}" />
        ${pins || `<p class="map-empty">Tidak ada titik untuk filter ini.</p>`}
        <p class="map-attr">© OpenStreetMap contributors</p>
      </div>
    </section>
  `;
}

function chipRow(label, attr, items, current) {
  return `
    <div class="chip-row" role="group" aria-label="${label}">
      ${items
        .map((item) => `<button class="chip" type="button" data-${attr}="${item.id}" aria-pressed="${current === item.id}">${item.label}</button>`)
        .join("")}
    </div>
  `;
}

function filterControls(detailed) {
  const f = state.filters;
  return `
    <section class="filters" aria-label="Filter tempat">
      <div class="search-box">
        <input id="q" type="search" placeholder="Cari coffee shop, menu, atau suasana..." value="${escapeHtml(f.q)}" />
        <button type="button" data-reset>Reset</button>
      </div>
      ${chipRow("Kota", "city-filter", CITIES, f.city)}
      <div class="chip-scroll">${chipRow("Jenis", "type-filter", TYPES, f.type)}</div>
      <div class="chip-scroll">${chipRow("Menu contoh", "menu-filter", MENUS, f.menu)}</div>
      ${chipRow("Budget contoh", "budget-filter", BUDGET_BANDS, f.budget)}
      ${
        detailed
          ? `${chipRow("Suasana", "mood-filter", ACTIVITY, f.mood)}${chipRow("View", "view-filter", VIEWS, f.view)}`
          : `<div class="chip-scroll">${chipRow("Suasana", "mood-filter", ACTIVITY, f.mood)}</div>`
      }
      <p class="form-note">Urutan mengikuti katalog contoh. Tidak ada ranking berbayar. Filter menu memakai daftar menu contoh.</p>
    </section>
  `;
}

function exploreView(title, mapFirst = false) {
  const places = filteredPlaces();
  const list = places.length
    ? `<div class="place-grid">${places.map((place) => placeCard(place)).join("")}</div>`
    : emptyState(
        state.filters.pet === "ya" ? "Belum ada data ramah hewan" : "Tidak ada tempat yang cocok",
        state.filters.pet === "ya"
          ? "Katalog contoh belum mencatat tempat yang ramah hewan. Jangan anggap kosong berarti tidak ada di kota."
          : "Longgarkan filter, ganti kata pencarian, atau usulkan tempat yang menurutmu layak dicek.",
        "",
        ""
      );
  const results = `
      <div class="view-toggle" role="group" aria-label="Tampilan">
        <button class="chip" type="button" data-pane="list" aria-pressed="${state.mobilePane === "list"}">Daftar</button>
        <button class="chip" type="button" data-pane="map" aria-pressed="${state.mobilePane === "map"}">Peta</button>
      </div>
      <div class="layout-explore ${state.mobilePane === "map" ? "show-map" : "show-list"}">
        <div class="list-col">
          <div class="result-meta"><p>${places.length} tempat dari katalog contoh</p></div>
          ${places.length ? list : `${list}<p><a class="btn secondary" href="#/kontribusi">Usulkan tempat</a></p>`}
        </div>
        ${mapPanel(places)}
      </div>`;

  return `
    <div class="page-pad">
      <h1 class="page-title">${title}</h1>
      <p class="lede">Saring kota, jenis, menu, budget, suasana, dan view.</p>
      ${sampleBanner()}
      ${mapFirst ? results : ""}
      ${filterControls(true)}
      ${mapFirst ? "" : results}
    </div>
  `;
}

function heroFilters() {
  const f = state.filters;
  return `
    <form class="hero-search" data-home-search>
      <input name="q" type="search" placeholder="Cari coffee shop, menu, atau suasana..." value="${escapeHtml(f.q)}" />
      <button class="btn" type="submit">Cari</button>
    </form>
    <div class="quick-filters">
      ${chipRow("Kota", "hero-city", CITIES.filter((c) => c.id !== "semua").concat([{ id: "semua", label: "Semua" }]), f.city)}
      <div class="chip-scroll">${chipRow("Jenis", "hero-type", TYPES, f.type)}</div>
      <div class="chip-scroll">${chipRow("Menu", "hero-menu", MENUS, f.menu)}</div>
      <div class="chip-scroll">${chipRow("Budget", "hero-budget", BUDGET_BANDS_SHORT, f.budget)}</div>
      <div class="chip-scroll">${chipRow("Suasana", "hero-mood", ACTIVITY, f.mood)}</div>
      <div class="chip-scroll">${chipRow("View", "hero-view", VIEWS, f.view)}</div>
    </div>
  `;
}

function homeView() {
  const featured = FEATURED_IDS.map((id) => CATALOG.find((place) => place.id === id)).filter(Boolean);
  return `
    <section class="hero">
      <div class="hero-copy">
        <h1>Mau ngopi ke mana hari ini?</h1>
        <p class="lede">Pilih tempat di Batu dan Malang sesuai budget, menu, dan suasana.</p>
        ${heroFilters()}
      </div>
      <div class="hero-stage">
        <div class="diorama-fallback" data-diorama-fallback>
          <img src="${assetUrl("/diorama-fallback.svg")}" alt="Ilustrasi dataran Batu dan Malang, bukan peta akurat" width="640" height="480" />
        </div>
        <div class="diorama-canvas" data-diorama hidden></div>
        <p class="diorama-note">Ilustrasi hero, bukan peta akurat dan bukan rute venue.</p>
        <div class="postcards">
          ${POSTCARDS.map(
            (card, index) => `
            <figure class="postcard postcard-${index + 1}">
              ${shotImg(card, card.alt)}
            </figure>`
          ).join("")}
        </div>
      </div>
    </section>
    <div class="page-pad home-body">
      ${sampleBanner()}
      <section class="section">
        <div class="section-head">
          <h2>Pilih menurut suasana</h2>
          <a href="#/jelajah">Lihat semua</a>
        </div>
        <div class="mood-grid">
          ${MOOD_TILES.map(
            (tile) => `
            <button class="mood-tile" type="button" data-need='${JSON.stringify(tile.filters)}'>
              <img src="${assetUrl(tile.photo)}" alt="" width="${tile.w}" height="${tile.h}" style="object-position:${tile.pos}" loading="lazy" />
              <span>${escapeHtml(tile.label)}</span>
            </button>`
          ).join("")}
        </div>
      </section>
      <section class="section">
        <div class="section-head">
          <h2>Tempat untuk mulai memilih</h2>
          <a href="#/jelajah">Lihat semua</a>
        </div>
        <p class="section-lead">Enam titik contoh. Harga dan jam di kartu masih contoh, bukan data terverifikasi.</p>
        <div class="editorial-grid">
          ${featured
            .map((place, index) => `<div class="editorial-item item-${index + 1}">${placeCard(place, index === 0 ? "feature" : "std")}</div>`)
            .join("")}
        </div>
      </section>
      <section class="section map-home">
        <div class="section-head">
          <h2>Jelajah lewat peta</h2>
          <a href="#/peta">Buka peta</a>
        </div>
        <div class="layout-home">
          <div class="place-grid">${featured.slice(0, 4).map((place) => placeCard(place)).join("")}</div>
          ${mapPanel(CATALOG)}
        </div>
      </section>
      <section class="section">
        <div class="section-head">
          <h2>Cari menurut budget</h2>
        </div>
        <p class="section-lead">Pita ini memakai kisaran per orang di katalog contoh. Item termurah, belanja biasa, dan pesanan minimum tidak dianggap sama.</p>
        <div class="budget-row">
          ${BUDGET_BANDS.filter((band) => band.id !== "semua")
            .map((band) => {
              const count = CATALOG.filter((place) => place.band === band.id).length;
              return `<button class="budget-tile" type="button" data-need='${JSON.stringify({ budget: band.id })}'><strong>${band.label}</strong><span>${count} titik contoh</span></button>`;
            })
            .join("")}
        </div>
      </section>
      <section class="section">
        <div class="section-head">
          <h2>Koleksi untuk dipilih pelan</h2>
          <a href="#/koleksi">Semua koleksi</a>
        </div>
        <div class="collection-row">
          ${COLLECTIONS.map(
            (item) => `
            <a class="collection-card" href="#/koleksi/${item.id}">
              <img src="${assetUrl(item.photo)}" alt="" width="${item.w}" height="${item.h}" style="object-position:${item.pos}" loading="lazy" />
              <h3>${escapeHtml(item.title)}</h3>
              <p>${escapeHtml(item.lead)}</p>
            </a>`
          ).join("")}
        </div>
      </section>
      <section class="suggest-band">
        <div>
          <h2>Punya tempat yang layak dicek?</h2>
          <p>Kirim usulan tempat baru, atau koreksi untuk pemilik. Tidak ada angka komunitas yang dibuat-buat.</p>
          <a class="btn" href="#/kontribusi">Buka kontribusi</a>
        </div>
        <figure>
          ${shotImg({ src: "/photos/almond-croissant.jpg", w: 1920, h: 1446, pos: "50% 50%" }, "Almond croissant di piring", 'loading="lazy"')}
        </figure>
      </section>
    </div>
  `;
}

function placeView(id) {
  const place = CATALOG.find((item) => item.id === id);
  if (!place) return emptyState("Tempat tidak ada di katalog", "Kembali ke jelajah untuk melihat daftar contoh.", "#/jelajah", "Ke jelajah");
  const saved = readList(SAVED_KEY).includes(place.id);
  const visited = readList(VISITED_KEY).includes(place.id);
  const shot = placeShot(place);
  return `
    <article class="detail page-pad">
      <a class="back" href="#/jelajah">Kembali ke jelajah</a>
      <div class="detail-hero">
        <figure class="detail-photo">
          ${shotImg(shot, `Foto ilustrasi untuk ${place.name}`)}
          <figcaption>Foto ilustrasi, bukan foto ${escapeHtml(place.name)}.</figcaption>
        </figure>
        <header>
          <p class="place-kicker">${cityLabel(place.city)}, ${escapeHtml(place.area)}</p>
          <h1>${escapeHtml(place.name)}</h1>
          <p class="lede">${escapeHtml(place.blurb)}</p>
          <div class="tags">${place.categories.map((cat) => `<span class="tag">${escapeHtml(categoryLabel(cat))}</span>`).join("")}</div>
          <p class="detail-actions">
            <button class="btn" type="button" data-save="${place.id}" aria-pressed="${saved}">${saved ? "Tersimpan di browser ini" : "Simpan di browser ini"}</button>
            <button class="btn secondary" type="button" data-visit="${place.id}" aria-pressed="${visited}">${visited ? "Sudah ditandai dikunjungi" : "Tandai sudah dikunjungi"}</button>
            <a class="btn secondary" href="${directionsUrl(place)}" target="_blank" rel="noopener noreferrer">Cari arah di peta luar</a>
            <button class="btn secondary" type="button" data-compare="${place.id}">Tambah ke bandingkan</button>
          </p>
        </header>
      </div>
      ${sampleBanner()}
      <div class="facts">
        <div class="fact"><small>Jam contoh, belum dicek</small><strong>${escapeHtml(place.hours)}</strong></div>
        <div class="fact"><small>Belanja per orang, contoh</small><strong>${escapeHtml(place.price)}</strong></div>
        <div class="fact"><small>Item termurah di menu contoh</small><strong>${place.cheapest ? `${escapeHtml(place.cheapest.name)}, ${escapeHtml(place.cheapest.price)}` : "Belum tercatat"}</strong></div>
        <div class="fact"><small>Pesanan minimum</small><strong>Belum tercatat di katalog contoh</strong></div>
        <div class="fact"><small>Alamat contoh, belum dicek</small><strong>${escapeHtml(place.address)}</strong></div>
      </div>
      <section class="menu-block">
        <h2>Menu contoh</h2>
        <p class="form-note">Daftar ini belum dicek ke tempatnya. Pakai hanya sebagai gambaran kasar.</p>
        <ul class="menu-list">
          ${place.menu.map((item) => `<li><span>${escapeHtml(item.name)}</span><strong>${escapeHtml(item.price)}</strong></li>`).join("")}
        </ul>
      </section>
      ${mapPanel([place])}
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
      <p class="lede">Tiga tema dari katalog contoh. Bukan ranking resmi.</p>
      ${sampleBanner()}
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
  const places = CATALOG.filter(collection.match);
  return `
    <div class="page-pad">
      <a class="back" href="#/koleksi">Kembali ke koleksi</a>
      <h1 class="page-title">${escapeHtml(collection.title)}</h1>
      <p class="lede">${escapeHtml(collection.lead)}</p>
      ${sampleBanner()}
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
      <p class="lede">Semua angka di tabel ini data contoh.</p>
      ${sampleBanner()}
      <div class="compare-table" role="table">
        <div class="compare-row compare-head" role="row">
          <span>Tempat</span>${places.map((place) => `<strong>${escapeHtml(place.name)}</strong>`).join("")}
        </div>
        <div class="compare-row" role="row"><span>Area</span>${places.map((place) => `<span>${cityLabel(place.city)}, ${escapeHtml(place.area)}</span>`).join("")}</div>
        <div class="compare-row" role="row"><span>Per orang</span>${places.map((place) => `<span>${escapeHtml(place.price)}</span>`).join("")}</div>
        <div class="compare-row" role="row"><span>Item termurah</span>${places.map((place) => `<span>${place.cheapest ? escapeHtml(place.cheapest.price) : "Belum tercatat"}</span>`).join("")}</div>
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
            <button class="btn" type="submit">Kirim usulan</button>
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
  if (route.name === "map") state.mobilePane = "map";
  let view = "";
  if (route.name === "home") view = homeView();
  else if (route.name === "explore") view = exploreView("Jelajah sesuai kebutuhan");
  else if (route.name === "map") view = exploreView("Peta Batu dan Malang", true);
  else if (route.name === "place") view = placeView(route.id);
  else if (route.name === "saved") view = savedView();
  else if (route.name === "collections") view = collectionsView();
  else if (route.name === "collection") view = collectionView(route.id);
  else if (route.name === "compare") view = compareView();
  else view = suggestView();
  root.innerHTML = chrome(view);
  bind();
  if (route.name === "home") startDiorama();
}

async function startDiorama() {
  const host = document.querySelector("[data-diorama]");
  const fallback = document.querySelector("[data-diorama-fallback]");
  if (!host) return;
  if (prefersStillScene()) {
    host.hidden = true;
    if (fallback) fallback.hidden = false;
    return;
  }
  try {
    host.hidden = false;
    const scene = await mountDiorama(host, { city: state.filters.city });
    if (!scene) {
      host.hidden = true;
      return;
    }
    state.diorama = scene;
    if (fallback) fallback.hidden = true;
  } catch {
    host.hidden = true;
    if (fallback) fallback.hidden = false;
  }
}

function applyFiltersAndGo(next) {
  state.filters = { ...state.filters, ...next };
  if (state.diorama) state.diorama.setCity(state.filters.city);
  location.hash = "#/jelajah";
}

function highlightPlace(id, on) {
  document.querySelectorAll(`[data-pin="${id}"]`).forEach((pin) => pin.classList.toggle("is-hot", on));
  document.querySelectorAll(`[data-place="${id}"]`).forEach((card) => card.classList.toggle("is-hot", on));
}

function setFilter(key, value, goExplore = false) {
  state.filters[key] = value;
  if (key === "city" && state.diorama) state.diorama.setCity(value);
  if (goExplore) location.hash = "#/jelajah";
  else render();
}

function bind() {
  document.querySelector("[data-theme-toggle]")?.addEventListener("click", () => {
    applyTheme(currentTheme() === "dark" ? "light" : "dark");
    render();
  });

  document.querySelector("[data-home-search]")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const q = new FormData(event.currentTarget).get("q")?.toString() ?? "";
    applyFiltersAndGo({ q });
  });

  document.querySelectorAll("[data-need]").forEach((button) => {
    button.addEventListener("click", () => {
      state.filters = { ...defaultFilters(), ...JSON.parse(button.getAttribute("data-need")) };
      location.hash = "#/jelajah";
    });
  });

  const search = document.getElementById("q");
  search?.addEventListener("input", (event) => {
    state.filters.q = event.currentTarget.value;
    render();
    const again = document.getElementById("q");
    if (again) {
      again.focus();
      const len = again.value.length;
      again.setSelectionRange(len, len);
    }
  });

  const bindFilter = (attr, key, go) => {
    document.querySelectorAll(`[data-${attr}]`).forEach((button) => {
      button.addEventListener("click", () => setFilter(key, button.getAttribute(`data-${attr}`), go));
    });
  };
  bindFilter("city-filter", "city", false);
  bindFilter("type-filter", "type", false);
  bindFilter("menu-filter", "menu", false);
  bindFilter("budget-filter", "budget", false);
  bindFilter("mood-filter", "mood", false);
  bindFilter("view-filter", "view", false);
  bindFilter("hero-city", "city", false);
  bindFilter("hero-type", "type", true);
  bindFilter("hero-menu", "menu", true);
  bindFilter("hero-budget", "budget", true);
  bindFilter("hero-mood", "mood", true);
  bindFilter("hero-view", "view", true);

  document.querySelectorAll("[data-reset]").forEach((button) => {
    button.addEventListener("click", () => {
      state.filters = defaultFilters();
      state.selectedPin = null;
      render();
    });
  });

  document.querySelectorAll("[data-pane]").forEach((button) => {
    button.addEventListener("click", () => {
      state.mobilePane = button.getAttribute("data-pane");
      render();
    });
  });

  document.querySelectorAll("[data-save]").forEach((button) => {
    button.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      toggleIn(SAVED_KEY, button.getAttribute("data-save"));
      render();
    });
  });

  document.querySelectorAll("[data-visit]").forEach((button) => {
    button.addEventListener("click", () => {
      toggleIn(VISITED_KEY, button.getAttribute("data-visit"));
      render();
    });
  });

  document.querySelectorAll("[data-compare]").forEach((button) => {
    button.addEventListener("click", (event) => {
      event.preventDefault();
      const id = button.getAttribute("data-compare");
      const current = readList(COMPARE_KEY).filter((item) => item !== id);
      if (!readList(COMPARE_KEY).includes(id)) current.unshift(id);
      writeList(COMPARE_KEY, current.slice(0, 3));
      location.hash = "#/bandingkan";
    });
  });

  document.querySelector("[data-clear-compare]")?.addEventListener("click", () => {
    writeList(COMPARE_KEY, []);
    render();
  });

  document.querySelectorAll("[data-pin]").forEach((button) => {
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

  document.querySelectorAll("[data-place]").forEach((card) => {
    const id = card.getAttribute("data-place");
    card.addEventListener("pointerenter", () => highlightPlace(id, true));
    card.addEventListener("pointerleave", () => highlightPlace(id, false));
  });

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
  render();
  window.scrollTo(0, 0);
});

render();
