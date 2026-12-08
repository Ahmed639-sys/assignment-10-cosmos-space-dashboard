/* =========================================================
   COSMOS - Space Dashboard
   1) Today in Space  -> NASA APOD API
   2) Launches        -> The Space Devs (Launch Library 2)
   3) Planets         -> Solar System OpenData API
   ========================================================= */

/* ---------------------- Config ---------------------- */
const CONFIG = {
  // Get your own free key from https://api.nasa.gov (DEMO_KEY is rate limited)
  NASA_API_KEY: "DEMO_KEY",
  NASA_APOD_URL: "https://api.nasa.gov/",
  // Tried in order: the production server first, then the dev server
  // (dev has no strict rate limit, but its data can be stale).
  LAUNCHES_URLS: [
    "https://ll.thespacedevs.com/2.3.0/launches/upcoming/?limit=10",
    "https://lldev.thespacedevs.com/2.3.0/launches/upcoming/?limit=10",
  ],
  // The original Solar System OpenData API now requires a key,
  // so the course uses this proxy instead.
  PLANETS_URL: "https://solar-system-opendata-proxy.vercel.app/api/planets",
};

/* ---------------------- Static planet data ----------------------
   Used for the grid, comparison table, descriptions and quick facts.
   Live details (mass, gravity, orbit...) come from the API. */
const PLANETS = [
  {
    id: "mercury", apiId: "mercure", name: "Mercury", color: "#eab308", au: "0.39",
    diameter: "4,879", massEarth: "0.055", period: "88 days", moons: 0, type: "Terrestrial", tag: "tag--orange",
    description: "Mercury is the smallest planet in the Solar System and the closest to the Sun. It has almost no atmosphere, so its surface swings from scorching days to freezing nights.",
    facts: ["Smallest planet in the Solar System", "A year lasts only 88 Earth days", "Surface is heavily cratered like the Moon", "Has no moons and no real atmosphere"],
  },
  {
    id: "venus", apiId: "venus", name: "Venus", color: "#f97316", au: "0.72",
    diameter: "12,104", massEarth: "0.815", period: "225 days", moons: 0, type: "Terrestrial", tag: "tag--orange",
    description: "Venus is similar to Earth in size, but wrapped in a thick carbon dioxide atmosphere that traps heat, making it the hottest planet in the Solar System.",
    facts: ["Hottest planet, even hotter than Mercury", "Rotates backwards compared to most planets", "A day is longer than its year", "Atmospheric pressure is ~92x Earth's"],
  },
  {
    id: "earth", apiId: "terre", name: "Earth", color: "#3b82f6", au: "1.00",
    diameter: "12,742", massEarth: "1.000", period: "365.2 days", moons: 1, type: "Terrestrial", tag: "tag--blue",
    description: "Earth is the third planet from the Sun and the only astronomical object known to harbor life. About 71% of its surface is covered with water.",
    facts: ["Only known planet with liquid water on its surface", "Atmosphere contains 78% nitrogen", "Magnetic field protects from solar wind", "Formed about 4.54 billion years ago"],
  },
  {
    id: "mars", apiId: "mars", name: "Mars", color: "#ef4444", au: "1.52",
    diameter: "6,779", massEarth: "0.107", period: "687 days", moons: 2, type: "Terrestrial", tag: "tag--red",
    description: "Mars is a cold desert world with a thin atmosphere. Iron oxide on its surface gives it the red color, and it hosts the tallest volcano in the Solar System, Olympus Mons.",
    facts: ["Home of Olympus Mons, the tallest volcano known", "Has two small moons: Phobos and Deimos", "A day is about 24.6 hours", "Evidence of ancient river valleys and lakes"],
  },
  {
    id: "jupiter", apiId: "jupiter", name: "Jupiter", color: "#fb923c", au: "5.20",
    diameter: "139,820", massEarth: "317.8", period: "11.9 years", moons: 79, type: "Gas Giant", tag: "tag--purple",
    description: "Jupiter is the largest planet in the Solar System, a gas giant more than twice as massive as all the other planets combined. Its Great Red Spot is a storm larger than Earth.",
    facts: ["Largest planet in the Solar System", "The Great Red Spot has raged for centuries", "Shortest day of all planets (~10 hours)", "Has a faint ring system"],
  },
  {
    id: "saturn", apiId: "saturne", name: "Saturn", color: "#facc15", au: "9.58",
    diameter: "116,460", massEarth: "95.2", period: "29.5 years", moons: 82, type: "Gas Giant", tag: "tag--yellow",
    description: "Saturn is famous for its spectacular ring system made mostly of ice particles. It is a gas giant so light that it would float in water, if a big enough ocean existed.",
    facts: ["Has the most extensive ring system", "Less dense than water", "Winds can reach 1,800 km/h", "Its moon Titan has a thick atmosphere"],
  },
  {
    id: "uranus", apiId: "uranus", name: "Uranus", color: "#06b6d4", au: "19.22",
    diameter: "50,724", massEarth: "14.5", period: "84.0 years", moons: 27, type: "Ice Giant", tag: "tag--cyan",
    description: "Uranus is an ice giant that rotates on its side, with an axial tilt of almost 98 degrees. Methane in its atmosphere gives it a pale blue-green color.",
    facts: ["Rotates on its side", "Coldest planetary atmosphere (~-224°C)", "Discovered in 1781 with a telescope", "Has 13 known faint rings"],
  },
  {
    id: "neptune", apiId: "neptune", name: "Neptune", color: "#2563eb", au: "30.05",
    diameter: "49,244", massEarth: "17.1", period: "164.8 years", moons: 14, type: "Ice Giant", tag: "tag--blue",
    description: "Neptune is the most distant planet from the Sun, a dark, cold and windy ice giant. It was the first planet found by mathematical prediction rather than observation.",
    facts: ["Fastest winds in the Solar System", "Takes 165 Earth years to orbit the Sun", "Only visited once, by Voyager 2 in 1989", "Its moon Triton orbits backwards"],
  },
];

/* ---------------------- Helpers ---------------------- */
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const SUPERSCRIPTS = { "-": "⁻", 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" };
const toSuperscript = (n) => String(n).split("").map((c) => SUPERSCRIPTS[c] ?? c).join("");

const escapeHTML = (str = "") =>
  String(str).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const formatNumber = (n, digits = 0) =>
  Number(n).toLocaleString("en-US", { maximumFractionDigits: digits });

const formatDate = (value, options = { month: "short", day: "numeric", year: "numeric" }) =>
  new Date(value).toLocaleDateString("en-US", options);

/** YYYY-MM-DD in the user's local time */
const toInputDate = (date = new Date()) => {
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date - offset).toISOString().slice(0, 10);
};

const setText = (id, value) => {
  const el = document.getElementById(id);
  if (el) el.textContent = value ?? "N/A";
};

async function fetchJSON(url) {
  const res = await fetch(url);
  if (!res.ok) {
    const error = new Error(`Request failed (${res.status})`);
    error.status = res.status;
    throw error;
  }
  return res.json();
}

/* =========================================================
   Navigation + mobile sidebar
   ========================================================= */
const sidebar = $("#sidebar");
const overlay = $("#sidebar-overlay");
const loadedSections = new Set();

function toggleSidebar(open) {
  sidebar.classList.toggle("open", open);
  overlay.classList.toggle("hidden", !open);
}

function showSection(id) {
  $$(".app-section").forEach((section) => section.classList.toggle("hidden", section.id !== id));
  $$(".nav-link").forEach((link) => link.classList.toggle("active", link.dataset.section === id));

  // Lazy-load the planets the first time the section is opened
  if (id === "planets" && !loadedSections.has("planets")) {
    loadedSections.add("planets");
    initPlanets();
  }

  window.scrollTo({ top: 0 });
  toggleSidebar(false);
}

$$(".nav-link").forEach((link) =>
  link.addEventListener("click", (e) => {
    e.preventDefault();
    showSection(link.dataset.section);
  })
);
$("#sidebar-toggle").addEventListener("click", () => toggleSidebar(!sidebar.classList.contains("open")));
overlay.addEventListener("click", () => toggleSidebar(false));

/* =========================================================
   1) TODAY IN SPACE (NASA APOD)
   ========================================================= */
const apodEls = {
  img: $("#apod-image"),
  container: $("#apod-image-container"),
  loading: $("#apod-loading"),
  overlay: $("#apod-overlay"),
  input: $("#apod-date-input"),
  label: $("#apod-date-label"),
  fullResBtn: $("#apod-fullres-btn"),
};
let currentApod = null;

const setApodLoading = (isLoading) => apodEls.loading.classList.toggle("hidden", !isLoading);

function updateDateLabel(dateStr) {
  apodEls.label.textContent = formatDate(`${dateStr}T00:00:00`);
}

function renderApod(data) {
  currentApod = data;
  $("#apod-video")?.remove();

  if (data.media_type === "video") {
    apodEls.img.classList.add("hidden");
    apodEls.overlay.classList.add("hidden");
    const iframe = document.createElement("iframe");
    iframe.id = "apod-video";
    iframe.src = data.url;
    iframe.title = data.title;
    iframe.allowFullscreen = true;
    apodEls.container.appendChild(iframe);
  } else {
    apodEls.img.classList.remove("hidden");
    apodEls.overlay.classList.remove("hidden");
    apodEls.img.src = data.url;
    apodEls.img.alt = data.title;
  }

  const pretty = formatDate(`${data.date}T00:00:00`, { month: "long", day: "numeric", year: "numeric" });
  setText("apod-date", `Astronomy Picture of the Day - ${pretty}`);
  setText("apod-title", data.title);
  setText("apod-explanation", data.explanation);
  setText("apod-copyright", data.copyright ? `© ${data.copyright.replace(/\n/g, " ").trim()}` : "Public domain / NASA");
  setText("apod-date-info", data.date);
  setText("apod-media-type", data.media_type === "video" ? "Video" : "Image");
  $("#apod-date-detail").innerHTML = `<i class="far fa-calendar"></i>${escapeHTML(data.date)}`;

  apodEls.input.value = data.date;
  updateDateLabel(data.date);
}

async function loadApod(date) {
  setApodLoading(true);
  try {
    const query = new URLSearchParams({ api_key: CONFIG.NASA_API_KEY });
    if (date) query.set("date", date);
    renderApod(await fetchJSON(`${CONFIG.NASA_APOD_URL}?${query}`));
  } catch (err) {
    // "Today" may not be published yet (NASA uses US time) -> fall back to yesterday
    if (date === toInputDate() && (err.status === 400 || err.status === 404)) {
      const y = new Date();
      y.setDate(y.getDate() - 1);
      return loadApod(toInputDate(y));
    }
    setText("apod-title", "Couldn't load the image");
    setText(
      "apod-explanation",
      err.status === 429
        ? "NASA's rate limit was reached. Add your own API key in CONFIG.NASA_API_KEY or try again later."
        : err.status >= 500
        ? "NASA's service is temporarily unavailable. Please try again in a few minutes."
        : "Something went wrong while contacting NASA. Check your connection and try again."
    );
  } finally {
    setApodLoading(false);
  }
}

function initApod() {
  const today = toInputDate();
  apodEls.input.max = today;
  apodEls.input.value = today;
  updateDateLabel(today);

  apodEls.input.addEventListener("change", () => updateDateLabel(apodEls.input.value));
  $("#load-date-btn").addEventListener("click", () => apodEls.input.value && loadApod(apodEls.input.value));
  $("#today-apod-btn").addEventListener("click", () => loadApod(toInputDate()));
  apodEls.fullResBtn.addEventListener("click", () => {
    const link = currentApod?.hdurl || currentApod?.url;
    if (link) window.open(link, "_blank", "noopener");
  });

  loadApod(today);
}

/* =========================================================
   2) LAUNCHES (The Space Devs)
   ========================================================= */
const STATUS_CLASSES = {
  Go: "status-go",
  TBC: "status-tbc",
  TBD: "status-tbd",
  Hold: "status-hold",
  Success: "status-success",
};
const statusClass = (abbrev) => STATUS_CLASSES[abbrev] || "status-default";

function normalizeLaunch(l) {
  const net = l.net ? new Date(l.net) : null;
  const precision = l.net_precision?.name;
  const exactTime = !precision || ["Minute", "Hour", "Second"].includes(precision);
  return {
    id: l.id,
    name: l.name || "Unknown mission",
    status: l.status?.abbrev || "TBD",
    provider: l.launch_service_provider?.name || "Unknown provider",
    rocket: l.rocket?.configuration?.full_name || l.rocket?.configuration?.name || "Unknown rocket",
    location: l.pad?.location?.name || l.pad?.name || "Unknown location",
    // 2.3.0 nests the country object, 2.2.0 had a flat country_code
    country:
      l.pad?.location?.country?.alpha_2_code ||
      l.pad?.location?.country?.name ||
      l.pad?.location?.country_code ||
      "N/A",
    description: l.mission?.description || "No mission description is available yet.",
    // 2.3.0 returns an image object, 2.2.0 returned a plain URL string
    image: typeof l.image === "string" ? l.image : l.image?.image_url || l.image?.thumbnail_url || "",
    net,
    date: net ? formatDate(net) : "TBD",
    time: net && exactTime ? `${net.toISOString().slice(11, 16)} UTC` : "TBD",
  };
}

const daysUntil = (date) => (date ? Math.max(0, Math.ceil((date - new Date()) / 86400000)) : null);

function infoBox(icon, label, value, small = false) {
  return `
    <div class="info-box">
      <p class="info-box__label"><i class="fas ${icon}"></i>${label}</p>
      <p class="info-box__value ${small ? "info-box__value--sm" : ""}">${escapeHTML(value)}</p>
    </div>`;
}

function renderFeaturedLaunch(l) {
  const days = daysUntil(l.net);
  const image = l.image
    ? `<img src="${escapeHTML(l.image)}" alt="${escapeHTML(l.name)}" onerror="this.remove()" />`
    : "";

  $("#featured-launch").innerHTML = `
    <div class="featured">
      <div class="featured__body">
        <div class="featured__content">
          <div>
            <div class="featured__tags">
              <span class="badge badge--lg badge--featured"><i class="fas fa-star"></i> Featured Launch</span>
              <span class="badge badge--lg ${statusClass(l.status)}">${escapeHTML(l.status)}</span>
            </div>
            <h3 class="featured__name">${escapeHTML(l.name)}</h3>
            <div class="featured__meta">
              <span><i class="fas fa-building"></i>${escapeHTML(l.provider)}</span>
              <span><i class="fas fa-rocket"></i>${escapeHTML(l.rocket)}</span>
            </div>
            ${
              days !== null
                ? `<div class="countdown">
                    <i class="fas fa-clock"></i>
                    <div>
                      <p class="countdown__value">${days}</p>
                      <p class="countdown__label">${days === 1 ? "Day" : "Days"} Until Launch</p>
                    </div>
                  </div>`
                : ""
            }
            <div class="info-grid">
              ${infoBox("fa-calendar", "Launch Date", l.date)}
              ${infoBox("fa-clock", "Launch Time", l.time)}
              ${infoBox("fa-map-marker-alt", "Location", l.location, true)}
              ${infoBox("fa-globe", "Country", l.country)}
            </div>
            <p class="featured__desc clamp-4">${escapeHTML(l.description)}</p>
          </div>
          <div class="featured__actions">
            <button class="btn btn--primary btn--lg btn--grow"><i class="fas fa-info-circle"></i>View Full Details</button>
            <div class="featured__icons">
              <button class="btn btn--muted btn--icon" aria-label="Favorite"><i class="far fa-heart"></i></button>
              <button class="btn btn--muted btn--icon" aria-label="Notify me"><i class="fas fa-bell"></i></button>
            </div>
          </div>
        </div>
        <div class="featured__media">
          <div class="placeholder"><i class="fas fa-rocket"></i></div>
          ${image}
        </div>
      </div>
    </div>`;
}

function launchCard(l) {
  const line = (icon, text, clamp = false) => `
    <div class="detail-line">
      <i class="fas ${icon}"></i>
      <span class="${clamp ? "clamp-1" : ""}">${escapeHTML(text)}</span>
    </div>`;

  return `
    <div class="launch-card">
      <div class="launch-card__media">
        <i class="fas fa-rocket"></i>
        ${l.image ? `<img src="${escapeHTML(l.image)}" alt="${escapeHTML(l.name)}" loading="lazy" onerror="this.remove()" />` : ""}
        <div class="launch-card__status">
          <span class="badge ${statusClass(l.status)}">${escapeHTML(l.status)}</span>
        </div>
      </div>
      <div class="launch-card__body">
        <h4 class="launch-card__name clamp-2">${escapeHTML(l.name)}</h4>
        <p class="launch-card__provider"><i class="fas fa-building"></i>${escapeHTML(l.provider)}</p>
        <div class="launch-card__details">
          ${line("fa-calendar", l.date)}
          ${line("fa-clock", l.time)}
          ${line("fa-rocket", l.rocket, true)}
          ${line("fa-map-marker-alt", l.location, true)}
        </div>
        <div class="launch-card__actions">
          <button class="btn btn--muted btn--grow">Details</button>
          <button class="btn btn--muted" aria-label="Favorite"><i class="far fa-heart"></i></button>
        </div>
      </div>
    </div>`;
}

function updateLaunchCount(count) {
  setText("launches-count", `${count} Launches`);
  setText("launches-count-mobile", String(count));
}

async function loadLaunches() {
  const grid = $("#launches-grid");
  $("#featured-launch").innerHTML = "";
  grid.innerHTML = `
    <div class="state-box">
      <i class="fas fa-spinner fa-spin text-blue"></i>
      <p>Loading upcoming launches...</p>
    </div>`;

  try {
    let data = null;
    let lastError = null;
    for (const url of CONFIG.LAUNCHES_URLS) {
      try {
        data = await fetchJSON(url);
        if (data?.results?.length) break;
      } catch (e) {
        lastError = e;
      }
    }
    if (!data?.results?.length) throw lastError || new Error("empty");

    const launches = data.results.map(normalizeLaunch);

    updateLaunchCount(launches.length);
    renderFeaturedLaunch(launches[0]);
    grid.innerHTML = launches.slice(1).map(launchCard).join("");
  } catch (err) {
    grid.innerHTML = `
      <div class="state-box">
        <i class="fas fa-triangle-exclamation text-yellow"></i>
        <p>${
          err.status === 429
            ? "The launches API rate limit was reached. Try again in a few minutes."
            : "Couldn't load the launches."
        }</p>
        <button id="retry-launches" class="btn btn--primary">Try again</button>
      </div>`;
    $("#retry-launches").addEventListener("click", loadLaunches);
  }
}

/* =========================================================
   3) PLANETS (Solar System OpenData)
   ========================================================= */
const planetCache = new Map();
let activePlanetId = null;

function renderPlanetGrid() {
  $("#planets-grid").innerHTML = PLANETS.map(
    (p) => `
    <div class="planet-card" data-planet-id="${p.id}" style="--planet-color: ${p.color}"
         tabindex="0" role="button" aria-label="${p.name}">
      <div class="planet-card__img">
        <img src="./images/${p.id}.png" alt="${p.name}" />
      </div>
      <h4 class="planet-card__name">${p.name}</h4>
      <p class="planet-card__au">${p.au} AU</p>
    </div>`
  ).join("");

  $$(".planet-card").forEach((card) => {
    const select = () => selectPlanet(card.dataset.planetId);
    card.addEventListener("click", select);
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        select();
      }
    });
  });
}

function renderComparisonTable() {
  $("#planet-comparison-tbody").innerHTML = PLANETS.map(
    (p) => `
    <tr class="${p.id === "earth" ? "highlight" : ""}">
      <td class="sticky-col">
        <div class="planet-cell">
          <span class="planet-dot" style="background-color: ${p.color}"></span>
          <strong>${p.name}</strong>
        </div>
      </td>
      <td>${p.au}</td>
      <td>${p.diameter}</td>
      <td>${p.massEarth}</td>
      <td>${p.period}</td>
      <td>${p.moons}</td>
      <td><span class="tag ${p.tag}">${p.type}</span></td>
    </tr>`
  ).join("");
}

const formatPeriod = (days) => (days >= 730 ? `${formatNumber(days / 365.25, 1)} years` : `${formatNumber(days, 2)} days`);

function formatRotation(hours) {
  if (hours == null || hours === 0) return "N/A";
  const abs = Math.abs(hours);
  const text = abs > 48 ? `${formatNumber(abs / 24, 1)} days` : `${formatNumber(abs, 1)} hours`;
  return hours < 0 ? `${text} (retrograde)` : text;
}

const millionKm = (km) => (km ? `${formatNumber(km / 1e6, 1)}M km` : "N/A");

function renderPlanetDetails(meta, d) {
  const mass = d.mass ? `${d.mass.massValue.toFixed(2)} × 10${toSuperscript(d.mass.massExponent)} kg` : "N/A";
  const volume = d.vol ? `${d.vol.volValue.toFixed(2)} × 10${toSuperscript(d.vol.volExponent)} km³` : "N/A";

  $("#planet-detail-image").src = `./images/${meta.id}.png`;
  $("#planet-detail-image").alt = `${meta.name} planet`;
  setText("planet-detail-name", d.englishName || meta.name);
  setText("planet-detail-description", meta.description);

  setText("planet-distance", millionKm(d.semimajorAxis));
  setText("planet-radius", d.meanRadius ? `${formatNumber(d.meanRadius, 1)} km` : "N/A");
  setText("planet-mass", mass);
  setText("planet-density", d.density ? `${d.density} g/cm³` : "N/A");
  setText("planet-orbital-period", d.sideralOrbit ? formatPeriod(d.sideralOrbit) : "N/A");
  setText("planet-rotation", formatRotation(d.sideralRotation));
  setText("planet-moons", String(Array.isArray(d.moons) ? d.moons.length : Number(d.moons) || 0));
  setText("planet-gravity", d.gravity ? `${d.gravity} m/s²` : "N/A");

  setText("planet-discoverer", d.discoveredBy || "Known since antiquity");
  setText("planet-discovery-date", d.discoveryDate || "Ancient");
  setText("planet-body-type", d.bodyType || "Planet");
  setText("planet-volume", volume);

  setText("planet-perihelion", millionKm(d.perihelion));
  setText("planet-aphelion", millionKm(d.aphelion));
  setText("planet-eccentricity", d.eccentricity != null ? String(d.eccentricity) : "N/A");
  setText("planet-inclination", d.inclination != null ? `${d.inclination.toFixed(2)}°` : "N/A");
  setText("planet-axial-tilt", d.axialTilt != null ? `${d.axialTilt}°` : "N/A");
  setText("planet-temp", d.avgTemp ? `${Math.round(d.avgTemp - 273.15)}°C` : "N/A");
  setText("planet-escape", d.escapeSpeed ? `${formatNumber(d.escapeSpeed / 1000, 1)} km/s` : "N/A");

  $("#planet-facts").innerHTML = meta.facts
    .map((f) => `<li><i class="fas fa-check"></i><span>${escapeHTML(f)}</span></li>`)
    .join("");
}

/* The proxy response shape isn't documented here, so accept the common ones:
   an array, a single object, or an object wrapping the list. */
let planetListCache = null;

const toBodyList = (data) => {
  if (Array.isArray(data)) return data;
  if (!data || typeof data !== "object") return [];
  return data.bodies || data.planets || data.data || [data];
};

const looksLikeBody = (b) =>
  b && typeof b === "object" && (b.englishName || b.name) && (b.meanRadius || b.semimajorAxis || b.mass || b.gravity);

const bodyMatches = (body, meta) =>
  [body?.id, body?.englishName, body?.name]
    .filter(Boolean)
    .map((v) => String(v).toLowerCase())
    .some((v) => v === meta.id || v === meta.apiId || v === meta.name.toLowerCase());

async function fetchPlanetData(meta) {
  // 1) One request for the full list (cached), then pick the planet from it
  try {
    if (!planetListCache) planetListCache = toBodyList(await fetchJSON(CONFIG.PLANETS_URL));
    const found = planetListCache.find((b) => bodyMatches(b, meta));
    if (looksLikeBody(found)) return found;
  } catch {
    /* fall through to the single-planet endpoint */
  }
  // 2) Fallback: single-planet endpoint /api/planets/<id>
  for (const key of [meta.id, meta.apiId]) {
    try {
      const body = toBodyList(await fetchJSON(`${CONFIG.PLANETS_URL}/${key}`))[0];
      if (looksLikeBody(body)) return body;
    } catch {
      /* try the next option */
    }
  }
  throw new Error(`No data found for ${meta.name}`);
}

async function selectPlanet(id) {
  const meta = PLANETS.find((p) => p.id === id);
  if (!meta) return;

  activePlanetId = id;
  $$(".planet-card").forEach((c) => c.classList.toggle("active", c.dataset.planetId === id));

  // Instant feedback with local data while the API responds
  setText("planet-detail-name", meta.name);
  setText("planet-detail-description", meta.description);
  $("#planet-detail-image").src = `./images/${meta.id}.png`;

  try {
    if (!planetCache.has(id)) {
      planetCache.set(id, await fetchPlanetData(meta));
    }
    if (activePlanetId === id) renderPlanetDetails(meta, planetCache.get(id));
  } catch {
    setText("planet-detail-description", `${meta.description} (Live data couldn't be loaded right now.)`);
  }
}

function initPlanets() {
  renderPlanetGrid();
  renderComparisonTable();
  selectPlanet("earth");
}

/* =========================================================
   Init
   ========================================================= */
initApod();
loadLaunches(); // loaded up-front so the header counter is accurate