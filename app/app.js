// DealScout front end: renders the checked deals, with search, category,
// store, discount and verdict filters, plus sorting. All data is local
// (deals.js); nothing is fetched from the network at run time.

import { DEALS, CHECKED_ON } from "./deals.js";

const VERDICT_LABEL = {
  "new-low": "New all-time low",
  strong: "Strong deal",
  routine: "Routine sale",
};

const CATEGORIES = ["All", "Apple", "TVs", "Audio", "Gaming", "Home & Kitchen"];

const grid = document.getElementById("grid");
const resultsLine = document.getElementById("results-line");
const emptyNote = document.getElementById("empty");
const searchInput = document.getElementById("search");
const storeSelect = document.getElementById("store");
const minOffSelect = document.getElementById("minoff");
const verdictSelect = document.getElementById("verdict");
const sortSelect = document.getElementById("sort");
const resetBtn = document.getElementById("reset");
const chipsBox = document.getElementById("cat-chips");

const state = { q: "", cat: "All", store: "all", minOff: 0, verdict: "all", sort: "discount" };

// Shareable filtered views: ?q=…&cat=…&store=…&minoff=…&verdict=…&sort=…
function readParams() {
  const p = new URLSearchParams(location.search);
  if (p.get("q")) state.q = p.get("q");
  if (p.get("cat") && CATEGORIES.includes(p.get("cat"))) state.cat = p.get("cat");
  if (p.get("store")) state.store = p.get("store");
  if (p.get("minoff")) state.minOff = Number(p.get("minoff")) || 0;
  if (p.get("verdict")) state.verdict = p.get("verdict");
  if (p.get("sort")) state.sort = p.get("sort");
}

function money(n) {
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
}

function discountPct(d) {
  return Math.round((1 - d.sale / d.usual) * 100);
}

function saving(d) {
  return d.usual - d.sale;
}

function renderStats() {
  const lows = DEALS.filter((d) => d.verdict === "new-low").length;
  const totalSaving = DEALS.reduce((sum, d) => sum + saving(d), 0);
  const best = Math.max(...DEALS.map(discountPct));
  document.getElementById("stat-deals").textContent = DEALS.length;
  document.getElementById("stat-lows").textContent = lows;
  document.getElementById("stat-saving").textContent = money(Math.round(totalSaving));
  document.getElementById("stat-best").textContent = best + "% off";
}

function renderChips() {
  chipsBox.innerHTML = "";
  for (const cat of CATEGORIES) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "chip" + (state.cat === cat ? " active" : "");
    btn.textContent = cat;
    btn.setAttribute("aria-pressed", String(state.cat === cat));
    btn.addEventListener("click", () => {
      state.cat = cat;
      renderChips();
      render();
    });
    chipsBox.appendChild(btn);
  }
}

function filteredDeals() {
  const q = state.q.trim().toLowerCase();
  let list = DEALS.filter((d) => {
    if (state.cat !== "All" && d.cat !== state.cat) return false;
    if (state.store !== "all" && d.store !== state.store) return false;
    if (discountPct(d) < state.minOff) return false;
    if (state.verdict !== "all" && d.verdict !== state.verdict) return false;
    if (q && !(d.name + " " + d.store + " " + d.cat).toLowerCase().includes(q)) return false;
    return true;
  });
  const by = {
    discount: (a, b) => discountPct(b) - discountPct(a) || saving(b) - saving(a),
    saving: (a, b) => saving(b) - saving(a),
    "price-asc": (a, b) => a.sale - b.sale,
    "price-desc": (a, b) => b.sale - a.sale,
    name: (a, b) => a.name.localeCompare(b.name),
  };
  list = list.slice().sort(by[state.sort] || by.discount);
  return list;
}

function cardFor(d) {
  const card = document.createElement("article");
  card.className = "card";

  const top = document.createElement("div");
  top.className = "card-top";
  const cat = document.createElement("span");
  cat.className = "cat";
  cat.textContent = d.cat;
  const store = document.createElement("span");
  store.className = "store-badge";
  store.textContent = d.store;
  top.append(cat, store);

  const title = document.createElement("h2");
  title.textContent = d.name;

  const prices = document.createElement("div");
  prices.className = "price-row";
  const sale = document.createElement("span");
  sale.className = "sale";
  sale.textContent = money(d.sale);
  const usual = document.createElement("span");
  usual.className = "usual";
  usual.textContent = money(d.usual);
  const off = document.createElement("span");
  off.className = "off";
  off.textContent = discountPct(d) + "% off";
  prices.append(sale, usual, off);

  const verdict = document.createElement("span");
  verdict.className = "verdict " + d.verdict;
  verdict.textContent = VERDICT_LABEL[d.verdict];

  const note = document.createElement("p");
  note.className = "note";
  note.textContent = d.note;

  const checked = document.createElement("p");
  checked.className = "checked";
  checked.textContent = "Checked " + CHECKED_ON + " · Source: " + d.source;

  const actions = document.createElement("div");
  actions.className = "card-actions";
  const link = document.createElement("a");
  link.className = "shop-btn";
  link.href = d.url;
  link.target = "_blank";
  link.rel = "noopener";
  link.textContent = "View at " + d.store;
  const save = document.createElement("span");
  save.className = "save-note";
  save.textContent = "Save " + money(Math.round(saving(d)));
  actions.append(link, save);

  card.append(top, title, prices, verdict, note, checked, actions);
  return card;
}

// Keep the address bar in sync with the filters, so a filtered view can
// be shared or bookmarked (the same params readParams() reads on load).
function syncUrl() {
  const p = new URLSearchParams();
  if (state.q) p.set("q", state.q);
  if (state.cat !== "All") p.set("cat", state.cat);
  if (state.store !== "all") p.set("store", state.store);
  if (state.minOff > 0) p.set("minoff", String(state.minOff));
  if (state.verdict !== "all") p.set("verdict", state.verdict);
  if (state.sort !== "discount") p.set("sort", state.sort);
  const qs = p.toString();
  history.replaceState(null, "", qs ? "?" + qs : location.pathname);
}

function render() {
  const list = filteredDeals();
  grid.innerHTML = "";
  for (const d of list) grid.appendChild(cardFor(d));
  emptyNote.hidden = list.length > 0;
  const parts = [list.length + " of " + DEALS.length + " deals"];
  if (state.cat !== "All") parts.push("in " + state.cat);
  if (state.store !== "all") parts.push("at " + state.store);
  if (state.minOff > 0) parts.push(state.minOff + "% off or more");
  if (state.verdict !== "all") parts.push("verdict: " + VERDICT_LABEL[state.verdict]);
  if (state.q.trim()) parts.push('matching "' + state.q.trim() + '"');
  resultsLine.textContent = "Showing " + parts.join(" · ") + ".";
  document.title =
    list.length === DEALS.length
      ? "DealScout — Real Black Friday & Cyber Monday Deals 2026"
      : "DealScout — " + list.length + " deals (" + parts.slice(1).join(", ") + ")";
  syncUrl();
}

function syncControls() {
  searchInput.value = state.q;
  storeSelect.value = state.store;
  minOffSelect.value = String(state.minOff);
  verdictSelect.value = state.verdict;
  sortSelect.value = state.sort;
}

searchInput.addEventListener("input", () => { state.q = searchInput.value; render(); });
storeSelect.addEventListener("change", () => { state.store = storeSelect.value; render(); });
minOffSelect.addEventListener("change", () => { state.minOff = Number(minOffSelect.value); render(); });
verdictSelect.addEventListener("change", () => { state.verdict = verdictSelect.value; render(); });
sortSelect.addEventListener("change", () => { state.sort = sortSelect.value; render(); });
resetBtn.addEventListener("click", () => {
  Object.assign(state, { q: "", cat: "All", store: "all", minOff: 0, verdict: "all", sort: "discount" });
  syncControls();
  renderChips();
  render();
});

readParams();
syncControls();
renderStats();
renderChips();
render();
