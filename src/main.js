import "./styles.css";
import {
  BUDGETS,
  CATEGORIES,
  CATEGORY_TILES,
  CITIES,
  FEATURED_IDS,
  MAP_BOUNDS,
  MAP_IMAGE,
  MOODS,
  NEED_SHORTCUTS,
  PHOTO_CREDITS,
  PHOTOS,
  PLACES,
  budgetLabel,
  categoryLabel,
  cityLabel,
  placeShot,
} from "./data.js";

const SAVED_KEY = "brewmap-saved";
const SUGGEST_KEY = "brewmap-suggestions";

const defaultFilters = () => ({
  q: "",
  city: "semua",
  category: "semua",
  budget: "semua",
  mood: "semua",
});

const state = {
  route: parseRoute(),
  filters: defaultFilters(),
  selectedPin: null,
  mobilePane: "list",
  suggestNotice: "",
};

function parseRoute() {
  const hash = location.hash.replace(/^#/, "") || "/";
  const parts = hash.split("/").filter(Boolean);
  if (parts[0] === "tempat" && parts[1]) return { name: "place", id: parts[1] };
  if (parts[0] === "tersimpan") return { name: "saved" };
  if (parts[0] === "usul") return { name: "suggest" };
  if (parts[0] === "peta") return { name: "map" };
  if (parts[0] === "jelajah") return { name: "explore" };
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

function readSaved() {
  try {
    const raw = JSON.parse(localStorage.getItem(SAVED_KEY) || "[]");
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

function writeSaved(ids) {
  localStorage.setItem(SAVED_KEY, JSON.stringify(ids));
}

function toggleSaved(id) {
  const saved = new Set(readSaved());
  if (saved.has(id)) saved.delete(id);
  else saved.add(id);
  writeSaved([...saved]);
}

function readSuggestions() {
  try {
    const raw = JSON.parse(localStorage.getItem(SUGGEST_KEY) || "[]");
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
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
  return {
    x: Math.min(94, Math.max(6, x)),
    y: Math.min(92, Math.max(8, y)),
  };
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
          const nx = dx / dist;
          const ny = dy / dist;
          pts[i].x -= nx * push;
          pts[i].y -= ny * push;
          pts[j].x += nx * push;
          pts[j].y += ny * push;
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
  if (filters.budget !== "semua" && place.budget !== filters.budget) return false;
  if (filters.mood !== "semua" && !place.moods.includes(filters.mood)) return false;
  if (!q) return true;
  const hay = [
    place.name,
    place.area,
    cityLabel(place.city),
    place.blurb,
    ...place.categories.map(categoryLabel),
  ]
    .join(" ")
    .toLowerCase();
  return hay.includes(q);
}

function filteredPlaces() {
  return PLACES.filter((place) => matches(place, state.filters));
}

function assetUrl(path) {
  if (!path) return path;
  if (/^(?:[a-z]+:)?\/\//i.test(path) || path.startsWith("data:") || path.startsWith("blob:")) return path;
  return `${import.meta.env.BASE_URL}${String(path).replace(/^\//, "")}`;
}

function shotImg(shot, alt, extra = "") {
  return `<img src="${assetUrl(shot.src)}" alt="${escapeHtml(alt)}" width="${shot.w}" height="${shot.h}" style="object-position:${shot.pos}" ${extra} />`;
}

function saveIcon(saved) {
  return saved
    ? `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M7 3h10a1 1 0 0 1 1 1v17l-6-3.4L6 21V4a1 1 0 0 1 1-1z"/></svg>`
    : `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" vector-effect="non-scaling-stroke" d="M7 3.8h10a.8.8 0 0 1 .8.8v15.2L12 16.6 6.2 19.8V4.6A.8.8 0 0 1 7 3.8z"/></svg>`;
}

function brandMark() {
  return `<img src="${assetUrl("/logo-mark.jpg")}" alt="" width="40" height="40" />`;
}

function navLink(href, label, current) {
  return `<a class="nav-link" href="${href}" ${current ? 'aria-current="page"' : ""}>${label}</a>`;
}

function chrome(content) {
  const route = state.route.name;
  const home = route === "home";
  const explore = route === "explore" || route === "map" || route === "place";
  const overHero = home;
  return `
    <a class="skip" href="#isi">Langsung ke isi</a>
    <div class="app-shell ${overHero ? "is-home" : ""}">
      <header class="topbar ${overHero ? "is-over" : ""}">
        <a class="brand" href="#/" aria-label="BrewMap beranda">
          <span class="brand-mark">${brandMark()}</span>
          <span class="brand-copy">
            <span class="brand-name">BrewMap</span>
            <span class="brand-place">Batu dan Malang</span>
          </span>
        </a>
        <nav class="nav-desktop" aria-label="Utama">
          ${navLink("#/", "Beranda", home)}
          ${navLink("#/jelajah", "Jelajah", explore)}
          ${navLink("#/tersimpan", "Tersimpan", route === "saved")}
          ${navLink("#/usul", "Usulkan", route === "suggest")}
        </nav>
      </header>
      <main class="main" id="isi">${content}</main>
      <footer class="site-foot">
        <p class="photo-credits" data-credits>${escapeHtml(PHOTO_CREDITS)}</p>
        <p class="footer-mini">© 2026 BrewMap Made with Love ❤️ Coffee ☕ and AI 🧠. Powered by Mg-Project Indonesia</p>
      </footer>
      <nav class="nav-mobile" aria-label="Utama seluler">
        ${navLink("#/", "Beranda", home)}
        ${navLink("#/jelajah", "Jelajah", explore)}
        ${navLink("#/tersimpan", "Simpan", route === "saved")}
        ${navLink("#/usul", "Usul", route === "suggest")}
      </nav>
    </div>
  `;
}

function sampleBanner() {
  return `
    <aside class="sample-banner">
      <strong>Katalog contoh, belum diverifikasi.</strong>
      <span>Jam buka, harga, menu, dan alamat di versi ini hanya contoh. Foto di kartu adalah ilustrasi, bukan foto tempat itu.</span>
    </aside>
  `;
}

function placeCard(place, size = "std") {
  const saved = readSaved().includes(place.id);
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
          <div class="tags">
            ${place.categories
              .slice(0, 3)
              .map((id) => `<span class="tag">${escapeHtml(categoryLabel(id))}</span>`)
              .join("")}
          </div>
        </a>
        <button class="save-btn" type="button" data-save="${place.id}" aria-pressed="${saved}" aria-label="${saved ? "Hapus dari tersimpan" : "Simpan tempat"}">${saveIcon(saved)}</button>
      </div>
    </article>
  `;
}

function emptyState(title, text, actionHref, actionLabel) {
  return `
    <div class="empty">
      <h2>${title}</h2>
      <p>${text}</p>
      ${actionHref ? `<p><a class="btn" href="${actionHref}">${actionLabel}</a></p>` : ""}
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
          <strong>Peta Batu dan Malang</strong>
          <p>Peta OpenStreetMap. Titik mengikuti filter yang aktif.</p>
        </div>
        <span class="map-count">${places.length} titik</span>
      </div>
      <p class="map-legend">
        <span><i aria-hidden="true"></i>Malang</span>
        <span class="is-batu"><i aria-hidden="true"></i>Batu</span>
      </p>
      <div class="map-stage">
        <img class="map-base" src="${assetUrl(MAP_IMAGE.src)}" alt="Peta OpenStreetMap Batu dan Malang" width="${MAP_IMAGE.w}" height="${MAP_IMAGE.h}" />
        ${pins}
        <p class="map-attr">© OpenStreetMap contributors</p>
      </div>
    </section>
  `;
}

function filterControls() {
  const f = state.filters;
  return `
    <section class="filters" aria-label="Filter tempat">
      <div class="search-box">
        <input id="q" type="search" placeholder="Cari tempat" value="${escapeHtml(f.q)}" />
        <button type="button" data-reset>Reset</button>
      </div>
      <div class="chip-row" role="group" aria-label="Kota">
        ${CITIES.map(
          (city) =>
            `<button class="chip" type="button" data-city-filter="${city.id}" aria-pressed="${f.city === city.id}">${city.label}</button>`
        ).join("")}
      </div>
      <div class="filter-grid">
        <label>Kategori
          <select data-filter="category">
            <option value="semua">Semua kategori</option>
            ${CATEGORIES.map((c) => `<option value="${c.id}" ${f.category === c.id ? "selected" : ""}>${c.label}</option>`).join("")}
          </select>
        </label>
        <label>Budget
          <select data-filter="budget">
            ${BUDGETS.map((c) => `<option value="${c.id}" ${f.budget === c.id ? "selected" : ""}>${c.label}</option>`).join("")}
          </select>
        </label>
        <label>Suasana
          <select data-filter="mood">
            ${MOODS.map((c) => `<option value="${c.id}" ${f.mood === c.id ? "selected" : ""}>${c.label}</option>`).join("")}
          </select>
        </label>
      </div>
      <p class="form-note">Urutan mengikuti katalog contoh. Tidak ada ranking berbayar.</p>
    </section>
  `;
}

function categoryRail() {
  return `
    <section class="section cats">
      <div class="section-head">
        <h2>Pilih jenis tempat</h2>
        <a href="#/jelajah">Lihat semua</a>
      </div>
      <div class="cat-rail">
        ${CATEGORY_TILES.map((tile) => {
          const cat = CATEGORIES.find((item) => item.id === tile.id);
          return `
            <button class="cat-tile" type="button" data-need='${JSON.stringify({ category: tile.id })}'>
              <img src="${assetUrl(tile.photo)}" alt="" width="${tile.w}" height="${tile.h}" style="object-position:${tile.pos}" loading="lazy" />
              <span>${escapeHtml(cat.label)}</span>
            </button>
          `;
        }).join("")}
      </div>
    </section>
  `;
}

function exploreView(title) {
  const places = filteredPlaces();
  const list = places.length
    ? `<div class="place-grid">${places.map((place) => placeCard(place)).join("")}</div>`
    : `<div class="empty">
        <h2>Tidak ada tempat yang cocok</h2>
        <p>Longgarkan filter, ganti kata pencarian, atau usulkan tempat yang menurutmu layak dicek.</p>
        <p><button class="btn" type="button" data-reset>Reset filter</button> <a class="btn secondary" href="#/usul">Usulkan tempat</a></p>
      </div>`;

  return `
    <div class="page-pad">
      <h1 class="page-title">${title}</h1>
      <p class="lede">Saring kota, kategori, budget, dan suasana.</p>
      ${sampleBanner()}
      ${filterControls()}
      <div class="view-toggle" role="group" aria-label="Tampilan">
        <button class="chip" type="button" data-pane="list" aria-pressed="${state.mobilePane === "list"}">Daftar</button>
        <button class="chip" type="button" data-pane="map" aria-pressed="${state.mobilePane === "map"}">Peta</button>
      </div>
      <div class="layout-explore ${state.mobilePane === "map" ? "show-map" : "show-list"}">
        <div class="list-col">
          <div class="result-meta">
            <p>${places.length} tempat dari katalog contoh</p>
          </div>
          ${list}
        </div>
        ${mapPanel(places)}
      </div>
      ${roadmap()}
    </div>
  `;
}

function homeView() {
  const featured = FEATURED_IDS.map((id) => PLACES.find((place) => place.id === id)).filter(Boolean);
  return `
    <section class="hero">
      <picture>
        <source media="(max-width: 720px)" srcset="${assetUrl(PHOTOS.heroMobile.src)}" />
        <img class="hero-photo" src="${assetUrl(PHOTOS.hero.src)}" alt="${escapeHtml(PHOTOS.hero.alt)}" width="${PHOTOS.hero.w}" height="${PHOTOS.hero.h}" fetchpriority="high" data-hero-desktop-alt="${escapeHtml(PHOTOS.hero.alt)}" data-hero-mobile-alt="${escapeHtml(PHOTOS.heroMobile.alt)}" />
      </picture>
      <div class="hero-copy">
        <h1>Mau ngopi di mana hari ini?</h1>
        <p class="lede">Pilih tempat di Batu dan Malang sesuai kebutuhan, tanpa scroll panjang.</p>
        <form class="search-box hero-search" data-home-search>
          <input name="q" type="search" placeholder="Cari tempat atau area" />
          <button class="btn" type="submit">Cari</button>
        </form>
        <div class="need-row">
          ${NEED_SHORTCUTS.map((item) => `<button class="need" type="button" data-need='${JSON.stringify(item.filters)}'>${item.label}</button>`).join("")}
        </div>
      </div>
    </section>
    <div class="page-pad home-body">
      ${sampleBanner()}
      ${categoryRail()}
      <section class="section">
        <div class="section-head">
          <h2>Rekomendasi kurasi</h2>
          <a href="#/jelajah">Lihat semua</a>
        </div>
        <p class="section-lead">Enam titik contoh untuk mulai memilih. Belum ada skor terverifikasi.</p>
        <div class="layout-home">
          <div class="place-grid is-home">${featured.map((place) => placeCard(place, "feature")).join("")}</div>
          ${mapPanel(PLACES)}
        </div>
      </section>
      <section class="suggest-band">
        <div>
          <h2>Punya tempat yang layak dicek?</h2>
          <p>Kirim usulan. Tim BrewMap meninjau dulu sebelum tampil di peta.</p>
          <a class="btn" href="#/usul">Usulkan tempat</a>
        </div>
        <figure>
          ${shotImg(PHOTOS.suggest, PHOTOS.suggest.alt, 'loading="lazy"')}
        </figure>
      </section>
      ${roadmap()}
    </div>
  `;
}

function placeView(id) {
  const place = PLACES.find((item) => item.id === id);
  if (!place) {
    return emptyState("Tempat tidak ada di katalog", "Kembali ke jelajah untuk melihat daftar contoh.", "#/jelajah", "Ke jelajah");
  }
  const saved = readSaved().includes(place.id);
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
          <div class="tags">
            ${place.categories.map((cat) => `<span class="tag">${escapeHtml(categoryLabel(cat))}</span>`).join("")}
          </div>
          <p class="detail-actions">
            <button class="btn" type="button" data-save="${place.id}" aria-pressed="${saved}">${saved ? "Tersimpan di browser ini" : "Simpan di browser ini"}</button>
          </p>
        </header>
      </div>
      ${sampleBanner()}
      <div class="facts">
        <div class="fact"><small>Jam contoh, belum dicek</small><strong>${escapeHtml(place.hours)}</strong></div>
        <div class="fact"><small>Harga contoh, belum dicek</small><strong>${escapeHtml(place.price)}</strong></div>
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
  const ids = readSaved();
  const places = PLACES.filter((place) => ids.includes(place.id));
  return `
    <div class="page-pad">
      <h1 class="page-title">Tersimpan</h1>
      <p class="lede">Daftar ini hanya ada di browser yang kamu pakai sekarang. Tidak perlu login.</p>
      ${
        places.length
          ? `<div class="place-grid">${places.map((place) => placeCard(place)).join("")}</div>`
          : emptyState(
              "Belum ada yang disimpan",
              "Buka sebuah tempat, lalu simpan. Tidak perlu login.",
              "#/jelajah",
              "Cari tempat"
            )
      }
    </div>
  `;
}

function suggestView() {
  const pending = readSuggestions();
  return `
    <div class="page-pad suggest-page">
      <div class="suggest-layout">
        <div>
          <h1 class="page-title">Usulkan tempat</h1>
          <p class="lede">Kirim nama dan alasan. Tim BrewMap mengecek usulan dulu sebelum tampil. Mengirim formulir tidak berarti tempat langsung masuk peta.</p>
          ${state.suggestNotice ? `<p class="ok-note" data-suggest-status>${escapeHtml(state.suggestNotice)}</p>` : ""}
          <form class="form-card form-grid" data-suggest>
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
            <label>Kenapa tempat ini layak dicek
              <textarea name="why" required maxlength="400"></textarea>
            </label>
            <p class="form-note">Usulan disimpan di browser ini sebagai antrean contoh. Tidak ada tempat yang otomatis dipublikasikan.</p>
            <button class="btn" type="submit">Kirim usulan</button>
          </form>
          ${
            pending.length
              ? `<section class="queue"><h2>Antrean di browser ini</h2><p class="form-note">Masih menunggu dicek. Belum tampil di peta.</p><ul class="menu-list">${pending
                  .map(
                    (item) =>
                      `<li><span>${escapeHtml(item.name)}, ${escapeHtml(cityLabel(item.city))}</span><strong>Menunggu cek</strong></li>`
                  )
                  .join("")}</ul></section>`
              : ""
          }
        </div>
        <figure class="suggest-photo">
          ${shotImg(PHOTOS.pastry, PHOTOS.pastry.alt)}
        </figure>
      </div>
    </div>
  `;
}

function roadmap() {
  return `
    <aside class="roadmap">
      Nanti, kalau versi pertama sudah dipakai: resto, UMKM, wisata, dan acara. Setelah itu baru kota lain, lalu mungkin Singapura dan Malaysia. Sekarang hanya kopi di Batu dan Malang.
    </aside>
  `;
}

function render() {
  const root = document.getElementById("app");
  const route = state.route;
  let view = "";
  if (route.name === "home") view = homeView();
  else if (route.name === "explore") view = exploreView("Jelajah sesuai kebutuhan");
  else if (route.name === "map") view = exploreView("Peta Batu dan Malang");
  else if (route.name === "place") view = placeView(route.id);
  else if (route.name === "saved") view = savedView();
  else view = suggestView();
  root.innerHTML = chrome(view);
  const hero = document.querySelector(".hero-photo");
  if (hero) {
    const mobile = window.matchMedia("(max-width: 720px)").matches;
    hero.alt = mobile ? hero.dataset.heroMobileAlt : hero.dataset.heroDesktopAlt;
  }
  bind();
}

function applyFiltersAndGo(next) {
  state.filters = { ...state.filters, ...next };
  location.hash = "#/jelajah";
}

function highlightPlace(id, on) {
  document.querySelectorAll(`[data-pin="${id}"]`).forEach((pin) => pin.classList.toggle("is-hot", on));
  document.querySelectorAll(`[data-place="${id}"]`).forEach((card) => card.classList.toggle("is-hot", on));
}

function bind() {
  document.querySelector("[data-home-search]")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const q = new FormData(event.currentTarget).get("q")?.toString() ?? "";
    applyFiltersAndGo({ q });
  });

  document.querySelectorAll("[data-need]").forEach((button) => {
    button.addEventListener("click", () => {
      const extra = JSON.parse(button.getAttribute("data-need"));
      state.filters = { ...defaultFilters(), ...extra };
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

  document.querySelectorAll("[data-filter]").forEach((select) => {
    select.addEventListener("change", (event) => {
      state.filters[event.currentTarget.getAttribute("data-filter")] = event.currentTarget.value;
      render();
    });
  });

  document.querySelectorAll("[data-city-filter]").forEach((button) => {
    button.addEventListener("click", () => {
      state.filters.city = button.getAttribute("data-city-filter");
      render();
    });
  });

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
      toggleSaved(button.getAttribute("data-save"));
      render();
    });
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
    const next = readSuggestions();
    next.unshift({
      name: data.name.trim(),
      city: data.city,
      area: (data.area || "").trim(),
      why: data.why.trim(),
      status: "pending",
    });
    localStorage.setItem(SUGGEST_KEY, JSON.stringify(next.slice(0, 20)));
    state.suggestNotice =
      "Usulan masuk. Tim BrewMap mengecek dulu sebelum tampil di peta. Tempat ini belum dipublikasikan.";
    form.reset();
    render();
    window.scrollTo(0, 0);
  });
}

window.addEventListener("hashchange", () => {
  state.route = parseRoute();
  if (state.route.name !== "place") state.selectedPin = null;
  render();
  window.scrollTo(0, 0);
});

render();
