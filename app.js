const stateData = [
  { state: "Arizona", lat: 34.2744, lng: -111.6602, recent: 26, y2025: 6, cumulativeNote: "High historic burden in the Four Corners region." },
  { state: "California", lat: 36.7783, lng: -119.4179, recent: 12, y2025: 6, cumulativeNote: "CDC lists California among states with more U.S. cases." },
  { state: "Colorado", lat: 39.5501, lng: -105.7821, recent: 13, y2025: 4, cumulativeNote: "Four Corners state with longstanding HPS surveillance." },
  { state: "Idaho", lat: 44.0682, lng: -114.742, recent: 4, y2025: 2, cumulativeNote: "Recent cases reported in NNDSS-derived counts." },
  { state: "Illinois", lat: 40.6331, lng: -89.3985, recent: 1, y2025: 1, cumulativeNote: "Rare recent case outside the western concentration." },
  { state: "Kentucky", lat: 37.8393, lng: -84.27, recent: 1, y2025: 1, cumulativeNote: "Rare recent case outside the western concentration." },
  { state: "Louisiana", lat: 30.9843, lng: -91.9623, recent: 1, y2025: 0, cumulativeNote: "Recent case reported during 2020-2025." },
  { state: "Maine", lat: 45.2538, lng: -69.4455, recent: 1, y2025: 1, cumulativeNote: "Rare recent case outside the western concentration." },
  { state: "Montana", lat: 46.8797, lng: -110.3626, recent: 3, y2025: 0, cumulativeNote: "Western state with recent cases." },
  { state: "Nevada", lat: 38.8026, lng: -116.4194, recent: 12, y2025: 5, cumulativeNote: "Recent cases reported in western surveillance counts." },
  { state: "New Mexico", lat: 34.5199, lng: -105.8701, recent: 25, y2025: 7, cumulativeNote: "CDC map has historically shown New Mexico among the highest-burden states." },
  { state: "North Dakota", lat: 47.5515, lng: -101.002, recent: 3, y2025: 0, cumulativeNote: "Recent cases reported during 2020-2025." },
  { state: "Oklahoma", lat: 35.0078, lng: -97.0929, recent: 1, y2025: 0, cumulativeNote: "Recent case reported during 2020-2025." },
  { state: "Oregon", lat: 43.8041, lng: -120.5542, recent: 6, y2025: 3, cumulativeNote: "Recent cases reported in western surveillance counts." },
  { state: "South Dakota", lat: 43.9695, lng: -99.9018, recent: 2, y2025: 0, cumulativeNote: "Recent cases reported during 2020-2025." },
  { state: "Texas", lat: 31.9686, lng: -99.9018, recent: 1, y2025: 0, cumulativeNote: "State health reporting has documented historic cases, but recent counts are low." },
  { state: "Utah", lat: 39.321, lng: -111.0937, recent: 3, y2025: 0, cumulativeNote: "Four Corners state with historic HPS relevance." },
  { state: "Washington", lat: 47.7511, lng: -120.7401, recent: 4, y2025: 1, cumulativeNote: "CDC lists Washington among states with more U.S. cases." },
  { state: "West Virginia", lat: 38.5976, lng: -80.4549, recent: 1, y2025: 1, cumulativeNote: "Rare recent case outside the western concentration." },
  { state: "Wyoming", lat: 43.076, lng: -107.2903, recent: 2, y2025: 0, cumulativeNote: "Recent cases reported during 2020-2025." }
];

const outbreakData = [
  {
    name: "MV Hondius outbreak area",
    lat: 16.5,
    lng: -25.1,
    status: "CDC response active",
    note: "Deadly Andes-virus outbreak reported May 2, 2026, on a cruise ship in the Atlantic. CDC says no U.S. cases have been reported from this outbreak.",
    source: "CDC current situation, May 8, 2026"
  },
  {
    name: "United States",
    lat: 39.5,
    lng: -98.35,
    status: "No outbreak-linked U.S. cases",
    note: "CDC says the overall risk to travelers and the American public remains extremely low.",
    source: "CDC current situation, May 8, 2026"
  }
];

const sources = {
  cdcCases: "https://www.cdc.gov/hantavirus/data-research/cases/index.html",
  cdcSituation: "https://www.cdc.gov/hantavirus/situation-summary/index.html",
  cdcReporting: "https://www.cdc.gov/hantavirus/php/surveillance/index.html"
};

const themeTiles = {
  light: {
    url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
  },
  dark: {
    url: "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
  }
};

const savedTheme = localStorage.getItem("hantavirusTheme") || "light";
document.documentElement.dataset.theme = savedTheme;

const map = L.map("map", {
  scrollWheelZoom: false,
  minZoom: 2
}).setView([38, -96], 4);

let baseLayer = L.tileLayer(themeTiles[savedTheme].url, {
  maxZoom: 8,
  attribution: themeTiles[savedTheme].attribution
}).addTo(map);

const stateLayer = L.layerGroup().addTo(map);
const outbreakLayer = L.layerGroup();
const markersByState = new Map();

function colorForCases(cases) {
  if (cases >= 16) return "#b53a31";
  if (cases >= 6) return "#bc7a22";
  return "#0f7775";
}

function radiusForCases(cases) {
  return Math.max(8, Math.min(28, 7 + cases * 0.8));
}

function popupForState(item) {
  return `
    <strong class="popup-title">${item.state}</strong>
    <p class="popup-meta"><b>2020-2025 cases:</b> ${item.recent}</p>
    <p class="popup-meta"><b>2025 cases:</b> ${item.y2025}</p>
    <p class="popup-meta">${item.cumulativeNote}</p>
    <p class="popup-meta"><a href="${sources.cdcCases}" target="_blank" rel="noreferrer">CDC cumulative context</a></p>
  `;
}

function popupForOutbreak(item) {
  return `
    <strong class="popup-title">${item.name}</strong>
    <p class="popup-meta"><b>${item.status}</b></p>
    <p class="popup-meta">${item.note}</p>
    <p class="popup-meta"><a href="${sources.cdcSituation}" target="_blank" rel="noreferrer">${item.source}</a></p>
  `;
}

stateData.forEach((item) => {
  const marker = L.circleMarker([item.lat, item.lng], {
    radius: radiusForCases(item.recent),
    color: "#ffffff",
    weight: 2,
    fillColor: colorForCases(item.recent),
    fillOpacity: 0.86
  }).bindPopup(popupForState(item));

  marker.addTo(stateLayer);
  markersByState.set(item.state.toLowerCase(), marker);
});

outbreakData.forEach((item) => {
  L.circleMarker([item.lat, item.lng], {
    radius: item.name === "United States" ? 13 : 18,
    color: "#ffffff",
    weight: 2,
    fillColor: "#b53a31",
    fillOpacity: 0.9
  })
    .bindPopup(popupForOutbreak(item))
    .addTo(outbreakLayer);
});

const rows = document.querySelector("#stateRows");
stateData
  .slice()
  .sort((a, b) => b.recent - a.recent || a.state.localeCompare(b.state))
  .forEach((item) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `<td>${item.state}</td><td>${item.recent}</td><td>${item.y2025}</td>`;
    rows.appendChild(tr);
  });

document.querySelectorAll("[data-layer]").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll("[data-layer]").forEach((b) => b.classList.remove("active"));
    button.classList.add("active");

    const layer = button.dataset.layer;
    map.removeLayer(stateLayer);
    map.removeLayer(outbreakLayer);

    if (layer === "states" || layer === "both") stateLayer.addTo(map);
    if (layer === "outbreak" || layer === "both") outbreakLayer.addTo(map);

    if (layer === "outbreak") map.setView([28, -48], 3);
    if (layer === "states") map.setView([38, -96], 4);
    if (layer === "both") map.setView([33, -73], 3);
  });
});

document.querySelector("#stateSearch").addEventListener("input", (event) => {
  const query = event.target.value.trim().toLowerCase();
  if (!query) return;

  const match = [...markersByState.entries()].find(([name]) => name.includes(query));
  if (!match) return;

  const marker = match[1];
  if (!map.hasLayer(stateLayer)) {
    stateLayer.addTo(map);
    document.querySelectorAll("[data-layer]").forEach((b) => b.classList.remove("active"));
    document.querySelector('[data-layer="states"]').classList.add("active");
  }
  map.setView(marker.getLatLng(), 6);
  marker.openPopup();
});

document.querySelectorAll("[data-view]").forEach((button) => {
  button.addEventListener("click", () => {
    const selectedView = button.dataset.view;
    document.querySelectorAll("[data-view]").forEach((tab) => tab.classList.remove("active"));
    document.querySelectorAll("[data-view-panel]").forEach((panel) => {
      const active = panel.dataset.viewPanel === selectedView;
      panel.hidden = !active;
      panel.classList.toggle("active", active);
    });
    button.classList.add("active");

    if (selectedView === "tracker") {
      requestAnimationFrame(() => map.invalidateSize());
    }
  });
});

function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  localStorage.setItem("hantavirusTheme", theme);
  document.querySelectorAll('input[name="theme"]').forEach((input) => {
    input.checked = input.value === theme;
  });

  map.removeLayer(baseLayer);
  baseLayer = L.tileLayer(themeTiles[theme].url, {
    maxZoom: 8,
    attribution: themeTiles[theme].attribution
  }).addTo(map);
  baseLayer.bringToBack();
}

document.querySelectorAll('input[name="theme"]').forEach((input) => {
  input.addEventListener("change", () => setTheme(input.value));
});

setTheme(savedTheme);
