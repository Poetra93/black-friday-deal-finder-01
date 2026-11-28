// FridayLens — search, filter, sort and verdicts for the Black Friday deals.
// All figures are computed from deals-data.js, never typed in.
(function () {
  "use strict";

  var DEALS = window.FRIDAYLENS_DEALS || [];
  var VERDICT_LABELS = {
    "new-low": "New low",
    "strong": "Strong price",
    "routine": "Routine sale",
    "inflated": "Inflated"
  };

  var grid = document.getElementById("deal-grid");
  var countEl = document.getElementById("result-count");
  var emptyEl = document.getElementById("empty");
  var searchEl = document.getElementById("search");
  var storeEl = document.getElementById("store-filter");
  var discountEl = document.getElementById("discount-filter");
  var sortEl = document.getElementById("sort");
  var chipsEl = document.getElementById("category-chips");
  var modal = document.getElementById("modal");

  var state = { query: "", category: "", store: "", minDiscount: 0, sort: "discount" };

  function money(n) {
    return "$" + n.toFixed(2).replace(/\.00$/, "");
  }
  function pct(deal) {
    return Math.round((1 - deal.sale / deal.usual) * 100);
  }
  function saving(deal) {
    return deal.usual - deal.sale;
  }
  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function categories() {
    var seen = [], i, c;
    for (i = 0; i < DEALS.length; i++) {
      c = DEALS[i].category;
      if (seen.indexOf(c) === -1) seen.push(c);
    }
    return seen.sort();
  }
  function stores() {
    var seen = [], i, s;
    for (i = 0; i < DEALS.length; i++) {
      s = DEALS[i].store;
      if (seen.indexOf(s) === -1) seen.push(s);
    }
    return seen.sort();
  }

  function buildControls() {
    var cats = categories();
    var all = document.createElement("button");
    all.type = "button";
    all.className = "chip";
    all.textContent = "All categories";
    all.setAttribute("aria-pressed", "true");
    all.addEventListener("click", function () { setCategory(""); });
    chipsEl.appendChild(all);
    cats.forEach(function (c) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "chip";
      b.textContent = c;
      b.setAttribute("aria-pressed", "false");
      b.dataset.category = c;
      b.addEventListener("click", function () { setCategory(c); });
      chipsEl.appendChild(b);
    });
    stores().forEach(function (s) {
      var o = document.createElement("option");
      o.value = s;
      o.textContent = s;
      storeEl.appendChild(o);
    });
  }

  function setCategory(c) {
    state.category = c;
    var chips = chipsEl.querySelectorAll(".chip");
    chips.forEach(function (chip) {
      var active = (chip.dataset.category || "") === c;
      chip.setAttribute("aria-pressed", active ? "true" : "false");
    });
    render();
  }

  function filtered() {
    var q = state.query.trim().toLowerCase();
    var list = DEALS.filter(function (d) {
      if (state.category && d.category !== state.category) return false;
      if (state.store && d.store !== state.store) return false;
      if (pct(d) < state.minDiscount) return false;
      if (q) {
        var hay = (d.name + " " + d.store + " " + d.category).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
    list.sort(function (a, b) {
      if (state.sort === "discount") return pct(b) - pct(a);
      if (state.sort === "saving") return saving(b) - saving(a);
      if (state.sort === "price-low") return a.sale - b.sale;
      if (state.sort === "price-high") return b.sale - a.sale;
      return 0;
    });
    return list;
  }

  function cardHTML(d) {
    var p = pct(d);
    return (
      '<article class="deal-card">' +
        '<div class="card-top"><span class="store-tag">' + esc(d.store) + '</span>' +
        '<span class="cat-tag">' + esc(d.category) + '</span></div>' +
        '<h3 class="deal-name">' + esc(d.name) + '</h3>' +
        '<div class="price-row"><span class="sale-price">' + money(d.sale) + '</span>' +
        '<span class="usual-price">' + money(d.usual) + '</span>' +
        '<span class="save-badge">-' + p + '% &middot; save ' + money(saving(d)) + '</span></div>' +
        '<p><span class="pill pill-' + d.verdict + '">' + VERDICT_LABELS[d.verdict] + '</span></p>' +
        '<p class="verdict-note">' + esc(d.note) + '</p>' +
        '<p class="card-source">Checked ' + esc(d.checked) + ' &middot; Source: ' + esc(d.source) + '</p>' +
        '<div class="card-actions">' +
          '<a class="btn" href="' + esc(d.url) + '" target="_blank" rel="noopener">View deal at ' + esc(d.store) + ' &nearr;</a>' +
          '<button class="btn-ghost" type="button" data-details="' + esc(d.id) + '">Details</button>' +
        '</div>' +
      '</article>'
    );
  }

  function render() {
    var list = filtered();
    grid.innerHTML = list.map(cardHTML).join("");
    countEl.textContent = list.length === DEALS.length
      ? "Showing all " + DEALS.length + " deals."
      : "Showing " + list.length + " of " + DEALS.length + " deals.";
    emptyEl.hidden = list.length !== 0;
    grid.querySelectorAll("[data-details]").forEach(function (btn) {
      btn.addEventListener("click", function () { openModal(btn.getAttribute("data-details")); });
    });
  }

  function openModal(id) {
    var d = null, i;
    for (i = 0; i < DEALS.length; i++) if (DEALS[i].id === id) d = DEALS[i];
    if (!d) return;
    document.getElementById("modal-store").textContent = d.store + " — " + d.category;
    document.getElementById("modal-title").textContent = d.name;
    document.getElementById("modal-sale").textContent = money(d.sale);
    document.getElementById("modal-usual").textContent = money(d.usual);
    document.getElementById("modal-save").textContent = "Save " + money(saving(d)) + " (" + pct(d) + "% off)";
    var v = document.getElementById("modal-verdict");
    v.textContent = VERDICT_LABELS[d.verdict];
    v.className = "pill pill-" + d.verdict;
    document.getElementById("modal-note").textContent = d.note;
    document.getElementById("modal-source").textContent =
      "Price checked " + d.checked + ". Source: " + d.source + ". Prices can change — check the store page before buying.";
    var link = document.getElementById("modal-link");
    link.href = d.url;
    link.textContent = "View deal at " + d.store + " ↗";
    modal.hidden = false;
    document.getElementById("modal-close").focus();
  }
  function closeModal() { modal.hidden = true; }

  function renderStats() {
    var total = 0, best = 0, lows = 0, i;
    for (i = 0; i < DEALS.length; i++) {
      total += saving(DEALS[i]);
      if (pct(DEALS[i]) > best) best = pct(DEALS[i]);
      if (DEALS[i].verdict === "new-low") lows++;
    }
    document.getElementById("stat-deals").textContent = DEALS.length;
    document.getElementById("stat-saving").textContent = "$" + Math.round(total).toLocaleString("en-US");
    document.getElementById("stat-best").textContent = best + "%";
    document.getElementById("stat-newlow").textContent = lows;
  }

  searchEl.addEventListener("input", function () { state.query = searchEl.value; render(); });
  storeEl.addEventListener("change", function () { state.store = storeEl.value; render(); });
  discountEl.addEventListener("change", function () { state.minDiscount = parseInt(discountEl.value, 10); render(); });
  sortEl.addEventListener("change", function () { state.sort = sortEl.value; render(); });
  document.getElementById("modal-close").addEventListener("click", closeModal);
  document.getElementById("modal-backdrop").addEventListener("click", closeModal);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeModal(); });

  buildControls();
  renderStats();
  render();
})();
