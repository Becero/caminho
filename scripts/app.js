const STORAGE_COMMENTS_KEY = "caminho_fe_comentarios_v2";

const MAP_TYPE = {
  hospedagem: { label: "Hospedagem", color: "#0f5d52" },
  restaurante: { label: "Restaurante", color: "#cb6a2f" },
  apoio: { label: "Apoio", color: "#2f6dc0" },
  espiritual: { label: "Espiritual", color: "#7d3f2a" },
};

function makePin(color) {
  return L.divIcon({
    className: "map-pin",
    html: `<span style="display:block;width:14px;height:14px;border-radius:999px;background:${color};border:2px solid #fff;box-shadow:0 1px 6px rgba(0,0,0,.28);"></span>`,
    iconSize: [16, 16],
    iconAnchor: [8, 8],
  });
}

function escapeHtml(input) {
  return String(input ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function formatCurrency(value) {
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 0,
  });
}

async function fetchJson(path) {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`Falha ao carregar ${path}`);
  return response.json();
}

function markCurrentNav() {
  const current = window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll("[data-page-link]").forEach((link) => {
    if (link.getAttribute("href") === current) link.classList.add("active");
  });
}

function showRuntimeWarning(message) {
  if (document.querySelector("#runtime-warning")) return;
  const warning = document.createElement("div");
  warning.id = "runtime-warning";
  warning.className = "runtime-warning";
  warning.textContent = message;
  document.body.prepend(warning);
}

function makePopup(point) {
  const typeInfo = MAP_TYPE[point.type] || { label: "Ponto", color: "#333" };
  const whatsappLink = point.whatsapp
    ? `<a href="https://wa.me/${escapeHtml(
        point.whatsapp
      )}" target="_blank" rel="noopener noreferrer">WhatsApp</a> | `
    : "";

  return `
    <div style="max-width:230px">
      <img src="${escapeHtml(point.photo)}" alt="${escapeHtml(
    point.name
  )}" style="width:100%;border-radius:10px;border:1px solid #e7d7c7;margin-bottom:6px" />
      <strong>${escapeHtml(point.name)}</strong><br/>
      <small>${escapeHtml(typeInfo.label)} | Nota ${escapeHtml(point.rating)}</small><br/>
      <small>Contato: ${escapeHtml(point.contact)}</small><br/>
      ${whatsappLink}
      <a href="${escapeHtml(point.mapLink)}" target="_blank" rel="noopener noreferrer">Mapa</a>
    </div>
  `;
}

function mountMap({ mapId, controlsId, points, allowedTypes, center, zoom }) {
  const mapNode = document.querySelector(`#${mapId}`);
  if (!mapNode || !window.L) return;

  const map = L.map(mapId).setView(center, zoom);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: '&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a>',
  }).addTo(map);

  const layer = L.layerGroup().addTo(map);
  const controls = document.querySelector(`#${controlsId}`);
  const filteredPoints = points.filter((point) =>
    allowedTypes.includes(point.type)
  );
  const types = ["todos", ...new Set(filteredPoints.map((point) => point.type))];

  function draw(activeType) {
    layer.clearLayers();
    const visible =
      activeType === "todos"
        ? filteredPoints
        : filteredPoints.filter((point) => point.type === activeType);

    visible.forEach((point) => {
      const color = (MAP_TYPE[point.type] || { color: "#333" }).color;
      L.marker([point.lat, point.lng], { icon: makePin(color) })
        .bindPopup(makePopup(point))
        .addTo(layer);
    });
  }

  if (controls) {
    controls.innerHTML = "";
    types.forEach((type, index) => {
      const chip = document.createElement("button");
      chip.className = "chip";
      if (index === 0) chip.classList.add("active");
      chip.textContent = type === "todos" ? "Todos" : MAP_TYPE[type].label;
      chip.addEventListener("click", () => {
        controls
          .querySelectorAll(".chip")
          .forEach((btn) => btn.classList.remove("active"));
        chip.classList.add("active");
        draw(type);
      });
      controls.appendChild(chip);
    });
  }

  draw("todos");
}

async function initHomeMap() {
  if (!document.querySelector("#map-home")) return;
  const points = await fetchJson("./data/pontos_mapa.json");
  mountMap({
    mapId: "map-home",
    controlsId: "map-filters",
    points,
    allowedTypes: ["hospedagem", "restaurante", "apoio", "espiritual"],
    center: [-22.736, -45.589],
    zoom: 13,
  });
}

async function initLodgingMap() {
  if (!document.querySelector("#lodging-map")) return;
  const points = await fetchJson("./data/pontos_mapa.json");
  mountMap({
    mapId: "lodging-map",
    controlsId: "lodging-map-filters",
    points,
    allowedTypes: ["hospedagem", "espiritual"],
    center: [-22.728, -45.588],
    zoom: 12,
  });
}

async function initRestaurantMap() {
  if (!document.querySelector("#restaurant-map")) return;
  const points = await fetchJson("./data/pontos_mapa.json");
  mountMap({
    mapId: "restaurant-map",
    controlsId: "restaurant-map-filters",
    points,
    allowedTypes: ["restaurante", "apoio"],
    center: [-22.736, -45.589],
    zoom: 13,
  });
}

async function initSupportMap() {
  if (!document.querySelector("#support-map")) return;
  const points = await fetchJson("./data/pontos_mapa.json");
  mountMap({
    mapId: "support-map",
    controlsId: "support-map-filters",
    points,
    allowedTypes: ["apoio", "espiritual"],
    center: [-22.734, -45.589],
    zoom: 13,
  });
}

function normalizeKey(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function buildPhotoIndex(points) {
  const entries = points
    .map((point) => {
      const key = normalizeKey(point.name);
      return key && point.photo ? [key, point.photo] : null;
    })
    .filter(Boolean);
  return new Map(entries);
}

function resolvePartnerPhoto(partner, photoIndex) {
  if (partner.photo) return partner.photo;
  const cleanedName = partner.name.replace(/\(.*?\)/g, "").trim();
  const key = normalizeKey(cleanedName);
  if (!key) {
    return "https://placehold.co/640x400/ece4d8/3f3a33?text=Parceiro";
  }
  if (photoIndex.has(key)) return photoIndex.get(key);
  for (const [indexKey, photo] of photoIndex.entries()) {
    if (key.includes(indexKey) || indexKey.includes(key)) return photo;
  }
  return `https://placehold.co/640x400/ece4d8/3f3a33?text=${encodeURIComponent(
    cleanedName
  )}`;
}

let partnersWithPhotoCache = null;

async function getPartnersWithPhotos() {
  if (partnersWithPhotoCache) return partnersWithPhotoCache;
  partnersWithPhotoCache = (async () => {
    const [partners, points] = await Promise.all([
      fetchJson("./data/parceiros.json"),
      fetchJson("./data/pontos_mapa.json").catch(() => []),
    ]);
    const photoIndex = buildPhotoIndex(points);
    return partners.map((partner) => ({
      ...partner,
      photo: resolvePartnerPhoto(partner, photoIndex),
    }));
  })();
  return partnersWithPhotoCache;
}

function partnerCardTemplate(partner) {
  const whatsappButton = partner.whatsapp
    ? `<a class="link-btn whatsapp" href="https://wa.me/${escapeHtml(
        partner.whatsapp
      )}" target="_blank" rel="noopener noreferrer">WhatsApp</a>`
    : '<span class="link-btn link-btn--muted">Sem WhatsApp</span>';

  const source = partner.sourceUrl
    ? `<p class="card-text partner-meta partner-source">Fonte: <a href="${escapeHtml(
        partner.sourceUrl
      )}" target="_blank" rel="noopener noreferrer">${escapeHtml(
        partner.sourceLabel || "Referência"
      )}</a></p>`
    : '<p class="card-text partner-meta partner-source">Fonte: não informada</p>';

  const reviewButton = partner.reviewUrl
    ? `<a class="link-btn" href="${escapeHtml(
        partner.reviewUrl
      )}" target="_blank" rel="noopener noreferrer">Avaliações</a>`
    : '<span class="link-btn link-btn--muted">Sem avaliações</span>';

  return `
    <article class="card partner-card">
      <img
        class="card-img-top partner-photo"
        src="${escapeHtml(partner.photo)}"
        alt="Foto de ${escapeHtml(partner.name)}"
        loading="lazy"
      />
      <div class="card-body partner-card-body">
        <span class="tag">${escapeHtml(partner.category)}</span>
        <h3 class="card-title">${escapeHtml(partner.name)}</h3>
        <p class="card-text partner-meta partner-address">${escapeHtml(
          partner.address
        )}</p>
        <p class="card-text partner-description">${escapeHtml(
          partner.description
        )}</p>
        <p class="card-text partner-price"><strong>${escapeHtml(
          partner.priceRange
        )}</strong></p>
        <p class="card-text partner-meta partner-rating">Avaliação: Nota ${escapeHtml(
          partner.rating
        )}</p>
        ${source}
        <div class="link-row">
          ${whatsappButton}
          ${reviewButton}
          <a class="link-btn" href="${escapeHtml(
            partner.mapLink
          )}" target="_blank" rel="noopener noreferrer">Abrir no mapa</a>
        </div>
      </div>
    </article>
  `;
}

function renderPartnerCarousel(host, partners) {
  if (!host) return;
  if (host._carouselResizeHandler) {
    window.removeEventListener("resize", host._carouselResizeHandler);
    host._carouselResizeHandler = null;
  }
  if (!partners.length) {
    host.innerHTML =
      '<article class="card"><p>Nenhum parceiro disponível nesta categoria.</p></article>';
    return;
  }

  const cards = partners
    .map(
      (partner) =>
        `<div class="carousel-item">${partnerCardTemplate(partner)}</div>`
    )
    .join("");

  host.innerHTML = `
    <div class="cards-carousel" data-carousel>
      <button
        class="carousel-arrow prev"
        type="button"
        aria-label="Ver cards anteriores"
      >
        &lt;
      </button>
      <div class="carousel-viewport">
        <div class="carousel-track">
          ${cards}
        </div>
      </div>
      <button
        class="carousel-arrow next"
        type="button"
        aria-label="Ver próximos cards"
      >
        &gt;
      </button>
    </div>
  `;

  const carousel = host.querySelector("[data-carousel]");
  const viewport = carousel.querySelector(".carousel-viewport");
  const prevButton = carousel.querySelector(".carousel-arrow.prev");
  const nextButton = carousel.querySelector(".carousel-arrow.next");

  function updateButtons() {
    const maxScroll = Math.max(0, viewport.scrollWidth - viewport.clientWidth);
    const hasOverflow = maxScroll > 4;
    carousel.classList.toggle("is-static", !hasOverflow);
    prevButton.hidden = !hasOverflow;
    nextButton.hidden = !hasOverflow;
  }

  prevButton.addEventListener("click", () => {
    const maxScroll = Math.max(0, viewport.scrollWidth - viewport.clientWidth);
    if (maxScroll <= 4) return;
    if (viewport.scrollLeft <= 2) {
      viewport.scrollTo({ left: maxScroll, behavior: "smooth" });
      return;
    }
    viewport.scrollBy({ left: -viewport.clientWidth, behavior: "smooth" });
  });

  nextButton.addEventListener("click", () => {
    const maxScroll = Math.max(0, viewport.scrollWidth - viewport.clientWidth);
    if (maxScroll <= 4) return;
    if (viewport.scrollLeft >= maxScroll - 2) {
      viewport.scrollTo({ left: 0, behavior: "smooth" });
      return;
    }
    viewport.scrollBy({ left: viewport.clientWidth, behavior: "smooth" });
  });

  viewport.addEventListener("scroll", updateButtons, { passive: true });
  const onResize = () => {
    updateButtons();
  };
  host._carouselResizeHandler = onResize;
  window.addEventListener("resize", onResize, { passive: true });

  requestAnimationFrame(() => {
    viewport.scrollTo({ left: 0, behavior: "auto" });
    updateButtons();
  });
}

async function renderHomePartners() {
  const host = document.querySelector("#partner-highlights");
  if (!host) return;
  const partners = await getPartnersWithPhotos();
  const highlights = partners
    .filter((partner) => partner.segment === "hospedagem")
    .slice(0, 8);
  renderPartnerCarousel(host, highlights);
}

async function renderListingPage() {
  const host = document.querySelector("#listing-root");
  if (!host) return;

  const segment = host.dataset.segment;
  const partners = await getPartnersWithPhotos();
  const items = partners.filter((partner) => partner.segment === segment);
  const filterRow = document.querySelector("#listing-filters");
  const categories = ["todos", ...new Set(items.map((item) => item.category))];

  function draw(category) {
    const filtered =
      category === "todos"
        ? items
        : items.filter((item) => item.category === category);
    renderPartnerCarousel(host, filtered);
  }

  if (filterRow) {
    filterRow.innerHTML = "";
    categories.forEach((category, index) => {
      const chip = document.createElement("button");
      chip.className = "chip";
      if (index === 0) chip.classList.add("active");
      chip.textContent =
        category === "todos" ? "Todas as categorias" : category;
      chip.addEventListener("click", () => {
        filterRow
          .querySelectorAll(".chip")
          .forEach((btn) => btn.classList.remove("active"));
        chip.classList.add("active");
        draw(category);
      });
      filterRow.appendChild(chip);
    });
  }

  draw("todos");
}

async function renderRoutes() {
  const host = document.querySelector("#route-root");
  if (!host) return;
  const routes = await fetchJson("./data/roteiros.json");
  host.innerHTML = routes
    .map(
      (route) => `
      <article class="card">
        <h3>${escapeHtml(route.title)}</h3>
        <p class="route-metric"><strong>Distância:</strong> ${escapeHtml(
          route.distanceKm
        )} km</p>
        <p class="route-metric"><strong>Dificuldade:</strong> ${escapeHtml(
          route.difficulty
        )}</p>
        <p class="route-metric"><strong>Tempo médio:</strong> ${escapeHtml(
          route.averageTime
        )}</p>
        <p class="route-metric"><strong>Altimetria:</strong> ${escapeHtml(
          route.elevationGain
        )}</p>
        <p class="route-metric"><strong>Pontos de apoio:</strong> ${escapeHtml(
          route.supportPoints
        )}</p>
        <p>${escapeHtml(route.notes)}</p>
      </article>
    `
    )
    .join("");
}

async function renderValues() {
  const avgHost = document.querySelector("#daily-average");
  const profileHost = document.querySelector("#value-profiles");
  if (!avgHost || !profileHost) return;

  const values = await fetchJson("./data/valores.json");
  const avg = values.dailyAverage;
  const perDayTotal = avg.hospedagem + avg.alimentacao + avg.extras;

  avgHost.innerHTML = `
    <article class="card">
      <h3>Média diária estimada</h3>
      <p><strong>Hospedagem:</strong> ${formatCurrency(avg.hospedagem)}</p>
      <p><strong>Alimentação:</strong> ${formatCurrency(avg.alimentacao)}</p>
      <p><strong>Extras:</strong> ${formatCurrency(avg.extras)}</p>
      <p><strong>Total base/dia:</strong> ${formatCurrency(perDayTotal)}</p>
    </article>
  `;

  profileHost.innerHTML = values.examples
    .map(
      (item) => `
      <article class="card">
        <h3>${escapeHtml(item.profile)}</h3>
        <p>${escapeHtml(item.description)}</p>
        <p><strong>${formatCurrency(item.totalPerDay)} por dia</strong></p>
      </article>
    `
    )
    .join("");

  const daysInput = document.querySelector("#trip-days");
  const reserveInput = document.querySelector("#trip-reserve");
  const output = document.querySelector("#trip-total");
  if (!daysInput || !reserveInput || !output) return;

  function recalculate() {
    const days = Number(daysInput.value) || 0;
    const reserve = Number(reserveInput.value) || 0;
    output.textContent = formatCurrency(days * perDayTotal + reserve);
  }

  daysInput.addEventListener("input", recalculate);
  reserveInput.addEventListener("input", recalculate);
  recalculate();
}

function getComments() {
  try {
    const raw = localStorage.getItem(STORAGE_COMMENTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveComments(comments) {
  localStorage.setItem(STORAGE_COMMENTS_KEY, JSON.stringify(comments));
}

function renderComments() {
  const host = document.querySelector("#comment-list");
  if (!host) return;
  const comments = getComments();
  if (!comments.length) {
    host.innerHTML =
      '<article class="card"><p>Ainda não há comentários. Seja o primeiro.</p></article>';
    return;
  }
  host.innerHTML = comments
    .slice()
    .reverse()
    .map((comment) => {
      const date = new Date(comment.createdAt).toLocaleDateString("pt-BR");
      return `
        <article class="card">
          <h4>${escapeHtml(comment.name)}</h4>
          <p>${escapeHtml(comment.message)}</p>
          <p class="partner-meta">${escapeHtml(comment.city || "Sem cidade")} | ${date}</p>
        </article>
      `;
    })
    .join("");
}

function initComments() {
  const form = document.querySelector("#comment-form");
  if (!form) return;
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = form.elements.name.value.trim();
    const city = form.elements.city.value.trim();
    const message = form.elements.message.value.trim();
    if (!name || !message) return;
    const comments = getComments();
    comments.push({ name, city, message, createdAt: new Date().toISOString() });
    saveComments(comments);
    form.reset();
    renderComments();
  });
  renderComments();
}

async function boot() {
  markCurrentNav();
  if (window.location.protocol === "file:") {
    showRuntimeWarning(
      "Você abriu o site como arquivo local. Para carregar mapa e dados, use o iniciar-site.bat ou python -m http.server 5501 e acesse http://127.0.0.1:5501"
    );
  }

  await initHomeMap().catch(console.error);
  await initLodgingMap().catch(console.error);
  await initRestaurantMap().catch(console.error);
  await initSupportMap().catch(console.error);
  await renderHomePartners().catch(console.error);
  await renderListingPage().catch(console.error);
  await renderRoutes().catch(console.error);
  await renderValues().catch(console.error);
  initComments();
}

boot();
