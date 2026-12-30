/* =========================================================
   VIDHIKA Admin Console v2 — Controller
   Kanban + List, Driver Dispatch, Policy Renewal Alerts,
   Printable Bill Generator, Finance Ledger, Promos & Charts
   ========================================================= */

const SECTION_META = {
  dashboard: ["Dashboard", "Live overview for Swift Dzire, Maruti Ertiga & Insurance operations."],
  leads: ["Bookings & Leads", "Track requests, assign Dzire/Ertiga drivers & message on WhatsApp."],
  dispatch: ["My Cars & Drivers", "Manage your Swift Dzire, Maruti Ertiga rates, plates & drivers."],
  policies: ["Policy Expiry Tracker", "Track upcoming renewals and send one-click WhatsApp reminders."],
  billing: ["Bill / Duty Slip Generator", "Create printable branded VIDHIKA taxi bills or insurance quotes."],
  finance: ["Income & Expense Ledger", "Track taxi fares, insurance commissions, CNG & maintenance."],
  contacts: ["Contacts & WhatsApp Manager", "Add, edit, hide/show, set primary, or delete phone numbers & WhatsApp links live."],
  media: ["Photos & Content Editor", "Upload any photo (Logo, Hero, Insurance, Travel) & edit service cards."],
  routes: ["Outstation Routes & Tours", "Edit route fare comparison table and multi-day tour packages."],
  promos: ["Promo Codes", "Create live discount codes usable in the website fare calculator."],
  insurance: ["Insurance Plans & FAQs", "Manage policy cards and helpful customer FAQs."],
  testimonials: ["Customer Reviews", "Publish or remove testimonials on the website."],
  settings: ["Settings & Backup", "Phone, WhatsApp, fare rules, EN/ગુજ copy & JSON backup."],
};

const STATUSES = ["New", "Contacted", "Confirmed", "Completed", "Cancelled"];
let leadViewMode = "list";
let adminPreviewVehicleId = "";

const esc = (v) => window.VidhikaStore.escapeHtml(v);
const safeUrl = (u, fb = "") => window.VidhikaStore.sanitizeUrl(u, fb);
const resolveAdminMedia = (src) => {
  const mapped = (window.__VID_MEDIA && window.__VID_MEDIA[src]) || src;
  const webp = window.VidhikaStore.toWebpAsset ? window.VidhikaStore.toWebpAsset(mapped) : mapped;
  return safeUrl(webp, "assets/dzire.webp?v=2");
};

let toastTimer;
function showToast(msg) {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2200);
}

function downloadFile(name, content, mime) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([content], { type: mime }));
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

function switchSection(sec) {
  document.querySelectorAll("[data-section]").forEach((b) => b.classList.toggle("active", b.getAttribute("data-section") === sec));
  document.querySelectorAll(".panel").forEach((p) => p.classList.toggle("active", p.id === `panel-${sec}`));
  const [t, s] = SECTION_META[sec] || SECTION_META.dashboard;
  document.getElementById("pageTitle").textContent = t;
  document.getElementById("pageSubtitle").textContent = s;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function cleanPhone(p) {
  const d = String(p || "").replace(/\D/g, "");
  if (d.length === 10) return "91" + d;
  return d;
}

function expiryBadge(dateStr) {
  const days = window.VidhikaStore.daysUntil(dateStr);
  if (days < 0) return { cls: "exp-expired", label: `Expired (${Math.abs(days)}d ago)`, days };
  if (days <= 7) return { cls: "exp-expired", label: `Due in ${days}d`, days };
  if (days <= 30) return { cls: "exp-soon", label: `Due in ${days}d`, days };
  return { cls: "exp-ok", label: `${days}d left`, days };
}

function renderAdminRatePreview(data) {
  const tabsEl = document.getElementById("adminRateTabs");
  const tilesEl = document.getElementById("adminRateTiles");
  if (!tabsEl || !tilesEl) return;
  const active = (data.fleet || []).filter((v) => v.active !== false);
  if (!active.length) {
    tabsEl.innerHTML = `<div class="empty-state">No active vehicles yet.</div>`;
    tilesEl.innerHTML = "";
    return;
  }
  let cur = active.find((v) => v.id === adminPreviewVehicleId) || active[0];
  adminPreviewVehicleId = cur.id;
  const s = data.settings || {};

  tabsEl.innerHTML = active
    .map((v) => {
      const r1 = Number(v.rate ?? s.rateOneWay ?? 20);
      const r2 = Number(v.rateRoundTrip ?? s.rateRoundTrip ?? 18);
      const r3 = Number(v.rateAirportDrop ?? s.rateAirportDrop ?? 35);
      const r4 = Number(v.rateAirportPickup ?? s.rateAirportPickup ?? 45);
      const isAct = v.id === cur.id;
      const thumb = resolveAdminMedia(v.image || (v.id === "ertiga" ? "assets/ertiga.webp?v=2" : "assets/dzire.webp?v=2"));
      return `<button type="button" class="adm-rv-tab${isAct ? " is-active" : ""}" data-adm-veh="${esc(v.id)}">
        <div class="adm-rv-left">
          <img class="adm-rv-thumb" src="${esc(thumb)}" alt="${esc(v.name)}" />
          <div>
            <span class="adm-rv-name">${esc(v.shortLabel || v.name)}</span>
            <span class="adm-rv-meta">${esc(v.seats || "AC Cab")} · ₹${r1}/₹${r2}/₹${r3}/₹${r4}</span>
          </div>
        </div>
        <span class="adm-rv-pill">${isAct ? `✓ ₹${r1}/km` : `₹${r1}/km`}</span>
      </button>`;
    })
    .join("");

  tabsEl.querySelectorAll("[data-adm-veh]").forEach((btn) => {
    btn.addEventListener("click", () => {
      adminPreviewVehicleId = btn.getAttribute("data-adm-veh");
      renderAdminRatePreview(window.VidhikaStore.loadData());
    });
  });

  const vName = cur.shortLabel || cur.name;
  const tiles = [
    { lbl: "One Way", price: Number(cur.rate ?? s.rateOneWay ?? 20), cls: "c-amber", svg: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M13 6l6 6-6 6"/></svg>` },
    { lbl: "Round Trip", price: Number(cur.rateRoundTrip ?? s.rateRoundTrip ?? 18), cls: "c-emerald", svg: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 2l4 4-4 4"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>` },
    { lbl: "Airport Drop", price: Number(cur.rateAirportDrop ?? s.rateAirportDrop ?? 35), cls: "c-sky", svg: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 22h20"/><path d="M6.36 17.4L4 17l-2-4 1.1-.55a2 2 0 0 1 1.8 0l.17.1a2 2 0 0 0 1.8 0L8 12 5 6l.9-.45a2 2 0 0 1 2.09.2l4.02 3a2 2 0 0 0 2.1.2l4.19-2.06a2.41 2.41 0 0 1 1.73-.17L21 7a1.4 1.4 0 0 1 .87 1.99l-.38.76c-.23.46-.6.84-1.07 1.08L7.58 17.2a2 2 0 0 1-1.22.18Z"/></svg>` },
    { lbl: "Airport Pickup", price: Number(cur.rateAirportPickup ?? s.rateAirportPickup ?? 45), cls: "c-violet", svg: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 22h20"/><path d="M3.77 10.77L2 9l2-4.5 1.1.55c.55.28.9.84.9 1.45s.35 1.17.9 1.45L8 8.5l3-6 1.05.53a2 2 0 0 1 1.09 1.52l.72 5.4a2 2 0 0 0 1.09 1.52l4.4 2.2c.42.22.78.55 1.01.96l.6 1.03c.49.88-.06 1.98-1.06 2.1l-1.18.15c-.47.06-.95-.02-1.37-.24L4.29 11.15a2 2 0 0 1-.52-.38Z"/></svg>` },
  ];
  tilesEl.innerHTML = tiles
    .map(
      (t) => `<div class="adm-rt-tile">
        <span class="adm-rt-ic ${t.cls}" aria-hidden="true">${t.svg}</span>
        <div class="adm-rt-lbl">${t.lbl}</div>
        <div class="adm-rt-price">₹${t.price}</div>
        <div class="adm-rt-sub">per km · ${esc(vName)}</div>
      </div>`
    )
    .join("");
}

function renderDashboard(data) {
  const newLeads = data.leads.filter((l) => l.status === "New").length;
  const dueSoon = data.policies.filter((p) => window.VidhikaStore.daysUntil(p.expiryDate) <= 30).length;
  const inc = data.finance.filter((f) => f.kind === "income").reduce((s, f) => s + Number(f.amount || 0), 0);
  const exp = data.finance.filter((f) => f.kind === "expense").reduce((s, f) => s + Number(f.amount || 0), 0);

  document.getElementById("navNewCount").textContent = String(newLeads);
  document.getElementById("navExpCount").textContent = String(dueSoon);

  document.getElementById("kpiGrid").innerHTML = `
    <div class="kpi-card"><div class="kpi-label">New Requests</div><div class="kpi-value">${newLeads}</div><div class="kpi-sub">${data.leads.length} total leads</div></div>
    <div class="kpi-card"><div class="kpi-label">Own Active Fleet</div><div class="kpi-value">${data.fleet.filter((v) => v.active !== false).length}</div><div class="kpi-sub">Dzire · Ertiga</div></div>
    <div class="kpi-card"><div class="kpi-label">Renewals Due ≤30d</div><div class="kpi-value" style="color:${dueSoon ? "var(--danger)" : "inherit"};">${dueSoon}</div><div class="kpi-sub">${data.policies.length} tracked policies</div></div>
    <div class="kpi-card"><div class="kpi-label">Net Cashbook Profit</div><div class="kpi-value">₹${(inc - exp).toLocaleString("en-IN")}</div><div class="kpi-sub">Income ₹${inc.toLocaleString("en-IN")}</div></div>
  `;
  renderAdminRatePreview(data);

  document.getElementById("recentLeadsTbody").innerHTML = data.leads.slice(0, 5).map(
    (l) => `<tr><td><strong>${esc(l.name)}</strong><br/><small style="color:var(--muted);">${esc(l.phone)}</small></td><td><span class="badge badge-${esc(l.type)}">${esc(l.type.toUpperCase())}</span></td><td style="white-space:normal;min-width:170px;">${esc(l.summary)}</td><td><span class="badge status-${esc(l.status)}">${esc(l.status)}</span></td></tr>`
  ).join("") || `<tr><td colspan="4" style="text-align:center;color:var(--muted);">No inquiries yet.</td></tr>`;

  // Simple crisp SVG Donut Chart
  const taxi = data.leads.filter((l) => l.type === "taxi").length;
  const ins = data.leads.filter((l) => l.type === "insurance" || l.type === "policy_copy").length;
  const other = data.leads.filter((l) => l.type === "contact").length;
  const total = Math.max(1, taxi + ins + other);
  const c = 2 * Math.PI * 36;
  const s1 = (taxi / total) * c;
  const s2 = (ins / total) * c;
  const s3 = (other / total) * c;

  document.getElementById("serviceDonut").innerHTML = `
    <svg width="104" height="104" viewBox="0 0 100 100" aria-label="Service mix donut chart">
      <circle cx="50" cy="50" r="36" fill="none" stroke="var(--border)" stroke-width="14"/>
      <circle cx="50" cy="50" r="36" fill="none" stroke="#f5b301" stroke-width="14" stroke-dasharray="${s1} ${c}" transform="rotate(-90 50 50)"/>
      <circle cx="50" cy="50" r="36" fill="none" stroke="#2563eb" stroke-width="14" stroke-dasharray="${s2} ${c}" stroke-dashoffset="${-s1}" transform="rotate(-90 50 50)"/>
      <circle cx="50" cy="50" r="36" fill="none" stroke="#64748b" stroke-width="14" stroke-dasharray="${s3} ${c}" stroke-dashoffset="${-(s1 + s2)}" transform="rotate(-90 50 50)"/>
      <text x="50" y="54" text-anchor="middle" font-size="16" font-weight="800" fill="currentColor">${data.leads.length}</text>
    </svg>
    <div class="legend-list">
      <div class="legend-item"><span class="legend-dot" style="background:#f5b301;"></span>Taxi (${taxi})</div>
      <div class="legend-item"><span class="legend-dot" style="background:#2563eb;"></span>Insurance (${ins})</div>
      <div class="legend-item"><span class="legend-dot" style="background:#64748b;"></span>General (${other})</div>
    </div>
  `;

  document.getElementById("statusBars").innerHTML = STATUSES.map((st) => {
    const cnt = data.leads.filter((l) => l.status === st).length;
    return `<div class="bar-row"><span>${st}</span><div class="bar-track"><div class="bar-fill" style="width:${Math.round((cnt / total) * 100)}%"></div></div><strong style="text-align:right;">${cnt}</strong></div>`;
  }).join("");

  const urgent = [...data.policies].filter((p) => window.VidhikaStore.daysUntil(p.expiryDate) <= 30).sort((a, b) => a.expiryDate.localeCompare(b.expiryDate));
  document.getElementById("dashRenewalsTbody").innerHTML = urgent.map((p) => {
    const b = expiryBadge(p.expiryDate);
    const wa = `https://wa.me/${cleanPhone(p.phone)}?text=${encodeURIComponent(`Hello ${p.holder}, gentle reminder from VIDHIKA Insurance: your policy (${p.vehicleOrMember}) is expiring on ${p.expiryDate}. Reply for best renewal quotes!`)}`;
    return `<tr><td><strong>${esc(p.holder)}</strong></td><td>${esc(p.vehicleOrMember)}</td><td>${esc(p.expiryDate)}</td><td><span class="badge ${b.cls}">${b.label}</span></td><td><a href="${wa}" target="_blank" rel="noopener noreferrer" class="btn btn-wa btn-sm">Remind</a></td></tr>`;
  }).join("") || `<tr><td colspan="5" style="text-align:center;color:var(--muted);">No policies expiring in next 30 days.</td></tr>`;
}

function renderLeads(data) {
  const q = (document.getElementById("leadSearch").value || "").trim().toLowerCase();
  const tf = document.getElementById("leadTypeFilter").value;
  const sf = document.getElementById("leadStatusFilter").value;
  const filtered = data.leads.filter((l) => {
    if (tf !== "all" && l.type !== tf) return false;
    if (sf !== "all" && l.status !== sf) return false;
    if (!q) return true;
    return `${l.id} ${l.name} ${l.phone} ${l.summary} ${l.detail} ${l.assignedDriver} ${l.notes}`.toLowerCase().includes(q);
  });

  const listWrap = document.getElementById("leadsListWrap");
  const kanbanWrap = document.getElementById("leadsKanbanWrap");
  listWrap.style.display = leadViewMode === "list" ? "grid" : "none";
  kanbanWrap.style.display = leadViewMode === "kanban" ? "grid" : "none";

  const driverOptions = (selectedId) =>
    `<option value="">-- Assign Driver / Car --</option>` +
    data.drivers
      .map((d) => `<option value="${esc(d.id)}" ${selectedId === d.id ? "selected" : ""}>${esc(d.name)} (${esc(d.carLabel)})</option>`)
      .join("");

  if (leadViewMode === "list") {
    if (!filtered.length) {
      listWrap.innerHTML = `<div class="empty-state">No matching bookings or inquiries.</div>`;
      return;
    }
    listWrap.innerHTML = filtered.map((l) => {
      const custWa = `https://wa.me/${cleanPhone(l.phone)}?text=${encodeURIComponent(`Hello ${l.name}, update from ${data.settings.ownerName || "VIDHIKA"} (${l.id}): ${l.summary}${l.pickupTime ? " · Pickup " + l.pickupTime : ""} is ${l.status}.${l.assignedDriver ? " Driver: " + l.assignedDriver + (l.assignedDriverPhone ? " (" + l.assignedDriverPhone + ")" : "") : ""}`)}`;
      const drvPhoneClean = cleanPhone(l.assignedDriverPhone || "");
      const drvWa = drvPhoneClean.length >= 10
        ? `https://wa.me/${drvPhoneClean}?text=${encodeURIComponent(`*VIDHIKA TRIP DUTY*\nRef: ${l.id}\nClient: ${l.name} (${l.phone})\nRoute: ${l.summary}\n${l.detail}${l.pickupTime ? "\nPickup Time: " + l.pickupTime : ""}${l.notes ? "\nNote: " + l.notes : ""}\nOwner: ${data.settings.ownerName || "Owner"} (${data.settings.ownerPhone || data.settings.phoneDisplay})`)}`
        : "";
      return `
      <article class="lead-card" data-id="${esc(l.id)}">
        <div class="lead-top">
          <div class="lead-meta">
            <span class="lead-id">${esc(l.id)}</span>
            <span class="badge badge-${esc(l.type)}">${esc(l.type.toUpperCase())}</span>
            <span class="badge status-${esc(l.status)}">${esc(l.status)}</span>
            ${l.pickupTime ? `<span class="badge" style="background:var(--card);border:1px solid var(--border);">🕒 ${esc(l.pickupTime)}</span>` : ""}
          </div>
          <strong>${esc(l.name)} · ${esc(l.phone)}</strong>
        </div>
        <div>
          <div class="lead-summary">${esc(l.summary)}</div>
          <div class="lead-detail">${esc(l.detail)}</div>
          ${l.assignedDriver ? `<div style="font-size:0.8rem;font-weight:700;color:var(--gold-deep);margin-top:4px;">🧑‍✈️ ${esc(l.assignedDriver)}${l.assignedDriverPhone ? " · " + esc(l.assignedDriverPhone) : ""}</div>` : ""}
        </div>
        <div class="lead-controls">
          <select class="select lead-status">${STATUSES.map((s) => `<option ${l.status === s ? "selected" : ""}>${s}</option>`).join("")}</select>
          ${l.type === "taxi" ? `<select class="select lead-driver">${driverOptions(l.assignedDriverId || "")}</select>` : ""}
          <input class="input lead-note" placeholder="Driver / quote note..." value="${esc(l.notes || "")}" />
          <button type="button" class="btn btn-dark btn-sm lead-save">Save</button>
          <a href="${custWa}" target="_blank" rel="noopener noreferrer" class="btn btn-wa btn-sm">Client WA</a>
          ${drvWa ? `<a href="${drvWa}" target="_blank" rel="noopener noreferrer" class="btn btn-gold btn-sm">Driver WA</a>` : ""}
          ${l.type === "taxi" && l.estAmount ? `<button type="button" class="btn btn-outline btn-sm lead-log-fare">+ Log ₹${Number(l.estAmount).toLocaleString("en-IN")}</button>` : ""}
          <button type="button" class="btn btn-danger btn-sm lead-del">Delete</button>
        </div>
      </article>`;
    }).join("");

    listWrap.querySelectorAll(".lead-card").forEach((card) => {
      const id = card.getAttribute("data-id");
      const update = (fn, msg) => {
        const store = window.VidhikaStore.loadData();
        const item = store.leads.find((x) => x.id === id);
        if (item) { fn(item, store); window.VidhikaStore.saveData(store); showToast(msg); renderAll(); }
      };
      card.querySelector(".lead-status").addEventListener("change", (e) => update((i) => (i.status = e.target.value), `Moved to ${e.target.value}`));
      card.querySelector(".lead-driver")?.addEventListener("change", (e) =>
        update((i, store) => {
          const drv = store.drivers.find((d) => d.id === e.target.value);
          i.assignedDriverId = drv ? drv.id : "";
          i.assignedDriver = drv ? `${drv.name} · ${drv.carLabel}` : "";
          i.assignedDriverPhone = drv ? drv.phone : "";
        }, "Driver assigned!")
      );
      card.querySelector(".lead-save").addEventListener("click", () => update((i) => (i.notes = card.querySelector(".lead-note").value.trim()), "Note saved"));
      card.querySelector(".lead-log-fare")?.addEventListener("click", () => {
        const store = window.VidhikaStore.loadData();
        const item = store.leads.find((x) => x.id === id);
        if (!item) return;
        store.finance.unshift({
          id: window.VidhikaStore.uid("fn"),
          date: new Date().toISOString().split("T")[0],
          category: item.summary.toLowerCase().includes("ertiga") || (item.detail || "").toLowerCase().includes("ertiga") ? "Ertiga Earnings" : "Dzire Earnings",
          kind: "income",
          note: `${item.id} · ${item.summary}`,
          amount: Number(item.estAmount || 0),
        });
        window.VidhikaStore.saveData(store);
        showToast("Fare logged to Cashbook!");
        renderAll();
      });
      card.querySelector(".lead-del").addEventListener("click", () => {
        const store = window.VidhikaStore.loadData();
        store.leads = store.leads.filter((x) => x.id !== id);
        window.VidhikaStore.saveData(store);
        showToast("Deleted");
        renderAll();
      });
    });
  } else {
    kanbanWrap.innerHTML = ["New", "Contacted", "Confirmed", "Completed"].map((col) => {
      const cards = filtered.filter((l) => l.status === col);
      return `
      <div class="kanban-col">
        <div class="kanban-col-head"><span>${col}</span><span>${cards.length}</span></div>
        ${cards.map((l) => `
          <div class="kanban-card">
            <div style="display:flex;justify-content:space-between;gap:4px;"><span class="badge badge-${esc(l.type)}">${esc(l.type)}</span><span class="lead-id">${esc(l.id)}</span></div>
            <strong>${esc(l.name)}</strong>
            <div style="color:var(--muted);">${esc(l.summary)}</div>
            <select class="select kb-move" data-id="${esc(l.id)}" style="min-height:28px;font-size:0.75rem;">
              ${STATUSES.map((s) => `<option ${l.status === s ? "selected" : ""}>${s}</option>`).join("")}
            </select>
          </div>`).join("") || `<div style="font-size:0.76rem;color:var(--muted);padding:8px;">Empty</div>`}
      </div>`;
    }).join("");

    kanbanWrap.querySelectorAll(".kb-move").forEach((sel) => {
      sel.addEventListener("change", (e) => {
        const id = sel.getAttribute("data-id");
        const store = window.VidhikaStore.loadData();
        const item = store.leads.find((x) => x.id === id);
        if (item) { item.status = e.target.value; window.VidhikaStore.saveData(store); showToast(`Moved to ${item.status}`); renderAll(); }
      });
    });
  }
}

function renderDispatch(data) {
  const s = data.settings;
  const oqN = document.getElementById("oqName");
  const oqP = document.getElementById("oqPhone");
  const oqR = document.getElementById("oqRole");
  const oqSN = document.getElementById("oqSecName");
  const oqSP = document.getElementById("oqSecPhone");
  if (oqN) oqN.value = s.ownerName || "";
  if (oqP) oqP.value = s.ownerPhone || "";
  if (oqR) oqR.value = s.ownerRole || "";
  if (oqSN) oqSN.value = s.secondaryName || "";
  if (oqSP) oqSP.value = s.secondaryPhone || "";

  document.getElementById("adminFleetGrid").innerHTML = data.fleet.map((v) => `
    <form class="item-card fleet-form" data-id="${esc(v.id)}">
      ${v.image ? `<img src="${esc(resolveAdminMedia(v.image))}" alt="${esc(v.name)}" class="fleet-thumb" />` : ""}
      <div class="item-card-head">
        <div><h4>${esc(v.name)}</h4><small>${esc(v.plateNo || "")} · Driver: ${esc(v.driverName || "Not set")}</small></div>
        <span class="badge ${v.active !== false ? "status-Completed" : "status-Cancelled"}">${v.active !== false ? "Active" : "Hidden"}</span>
      </div>
      <div class="form-grid">
        <div class="field"><label>Car Name</label><input class="input" name="name" value="${esc(v.name)}" required /></div>
        <div class="field"><label>Plate No.</label><input class="input" name="plateNo" value="${esc(v.plateNo || "")}" /></div>
        <div class="field"><label>Driver Name</label><input class="input" name="driverName" value="${esc(v.driverName || "")}" placeholder="e.g. PRAGNESH" /></div>
        <div class="field"><label>Driver Phone</label><input class="input" name="driverPhone" value="${esc(v.driverPhone || "")}" placeholder="+91 7990776975" /></div>
        <div class="field"><label>One Way (₹/km)</label><input class="input" type="number" name="rate" value="${Number(v.rate ?? s.rateOneWay ?? 20)}" required /></div>
        <div class="field"><label>Round Trip (₹/km)</label><input class="input" type="number" name="rateRoundTrip" value="${Number(v.rateRoundTrip ?? s.rateRoundTrip ?? 18)}" required /></div>
        <div class="field"><label>Airport Drop (₹/km)</label><input class="input" type="number" name="rateAirportDrop" value="${Number(v.rateAirportDrop ?? s.rateAirportDrop ?? 35)}" /></div>
        <div class="field"><label>Airport Pickup (₹/km)</label><input class="input" type="number" name="rateAirportPickup" value="${Number(v.rateAirportPickup ?? s.rateAirportPickup ?? 45)}" /></div>
        <div class="field"><label>Fuel</label><input class="input" name="fuel" value="${esc(v.fuel || "CNG / Petrol")}" /></div>
        <div class="field"><label>Seats</label><input class="input" name="seats" value="${esc(v.seats)}" /></div>
      </div>
      <div class="item-actions">
        <button type="submit" class="btn btn-gold btn-sm">Save Car &amp; Driver</button>
        <label class="btn btn-outline btn-sm" style="cursor:pointer;">
          📷 Change Photo
          <input type="file" accept="image/*" class="fleet-photo-input" style="display:none;" />
        </label>
        <button type="button" class="btn btn-outline btn-sm fleet-toggle">${v.active !== false ? "Hide" : "Show"}</button>
        <button type="button" class="btn btn-danger btn-sm fleet-del">Delete</button>
      </div>
    </form>`).join("");

  document.querySelectorAll(".fleet-form").forEach((f) => {
    const id = f.getAttribute("data-id");
    f.querySelector(".fleet-photo-input")?.addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const dataUrl = await window.VidhikaStore.compressImageFile(file, 800, 0.78, false);
        const store = window.VidhikaStore.loadData();
        const item = store.fleet.find((x) => x.id === id);
        if (item) {
          item.image = dataUrl;
          if (!window.VidhikaStore.saveData(store)) {
            showToast("Storage full! Use a smaller image.");
          } else {
            showToast("Car photo updated!");
            renderAll();
          }
        }
      } catch {
        showToast("Could not load image");
      }
      e.target.value = "";
    });
    f.addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(f);
      const store = window.VidhikaStore.loadData();
      const item = store.fleet.find((x) => x.id === id);
      if (item) {
        item.name = String(fd.get("name")).trim();
        item.plateNo = String(fd.get("plateNo")).trim();
        item.driverName = String(fd.get("driverName")).trim();
        item.driverPhone = String(fd.get("driverPhone")).trim();
        item.rate = Number(fd.get("rate"));
        item.rateRoundTrip = Number(fd.get("rateRoundTrip"));
        item.rateAirportDrop = Number(fd.get("rateAirportDrop"));
        item.rateAirportPickup = Number(fd.get("rateAirportPickup"));
        item.fuel = String(fd.get("fuel")).trim();
        item.seats = String(fd.get("seats")).trim();
        const linked = store.drivers.find((d) => d.carId === id);
        if (linked) {
          linked.name = item.driverName || linked.name;
          linked.phone = item.driverPhone || linked.phone;
          linked.carLabel = item.plateNo ? `${item.name} (${item.plateNo})` : item.name;
        }
        window.VidhikaStore.saveData(store);
        showToast(`${item.name} & driver saved!`);
        renderAll();
      }
    });
    f.querySelector(".fleet-toggle").addEventListener("click", () => {
      const store = window.VidhikaStore.loadData();
      const item = store.fleet.find((x) => x.id === id);
      if (item) { item.active = item.active === false; window.VidhikaStore.saveData(store); renderAll(); }
    });
    f.querySelector(".fleet-del").addEventListener("click", () => {
      const store = window.VidhikaStore.loadData();
      if (store.fleet.length <= 1) {
        showToast("Keep at least 1 active car in fleet");
        return;
      }
      store.fleet = store.fleet.filter((x) => x.id !== id);
      window.VidhikaStore.saveData(store);
      showToast("Car deleted");
      renderAll();
    });
  });

  document.getElementById("driversTbody").innerHTML = data.drivers.map((d) => `
    <tr>
      <td><strong>${esc(d.name)}</strong></td>
      <td>${esc(d.phone)}</td>
      <td>${esc(d.carLabel)}</td>
      <td>
        <select class="select drv-status" data-id="${esc(d.id)}" style="min-height:30px;">
          ${["Free", "On Trip", "Off Duty"].map((s) => `<option ${d.status === s ? "selected" : ""}>${s}</option>`).join("")}
        </select>
      </td>
      <td><button type="button" class="btn btn-danger btn-sm drv-del" data-id="${esc(d.id)}">Remove</button></td>
    </tr>`).join("");

  document.querySelectorAll(".drv-status").forEach((s) => s.addEventListener("change", (e) => {
    const store = window.VidhikaStore.loadData();
    const d = store.drivers.find((x) => x.id === s.getAttribute("data-id"));
    if (d) { d.status = e.target.value; window.VidhikaStore.saveData(store); showToast(`${d.name}: ${d.status}`); }
  }));
  document.querySelectorAll(".drv-del").forEach((b) => b.addEventListener("click", () => {
    const store = window.VidhikaStore.loadData();
    store.drivers = store.drivers.filter((x) => x.id !== b.getAttribute("data-id"));
    window.VidhikaStore.saveData(store);
    showToast("Driver removed");
    renderAll();
  }));

  // Refresh Bill driver selector (hide unset/placeholder XX plate numbers, allow full manual entry)
  const bSel = document.getElementById("bDriverSelect");
  if (bSel) {
    const prev = bSel.value;
    bSel.innerHTML =
      `<option value="">— Custom / Manual Entry (Type Below) —</option>` +
      data.drivers
        .map((d) => {
          const cleanCar = String(d.carLabel || "").replace(/\s*\([^)]*XX[^)]*\)/gi, "").replace(/\bGJ[\s-]*XX[\s-]*XX[\s-]*XXXX\b/gi, "").trim() || "Swift Dzire / Ertiga";
          return `<option value="${esc(d.id)}">${esc(d.name)}${d.phone ? ` (${esc(d.phone)})` : ""} — ${esc(cleanCar)}</option>`;
        })
        .join("");
    if (prev && data.drivers.some((d) => d.id === prev)) {
      bSel.value = prev;
    } else if (!prev && data.drivers[0] && !document.getElementById("bCarName")?.value && !document.getElementById("bDriverName")?.value) {
      bSel.value = data.drivers[0].id;
      syncBillDriverFields(true);
    }
  }
}

function syncBillDriverFields(onlyIfEmpty) {
  const data = window.VidhikaStore.loadData();
  const s = data.settings || {};
  const bSel = document.getElementById("bDriverSelect");
  const drvId = bSel?.value;
  if (!drvId) return;
  const drv = data.drivers.find((d) => d.id === drvId);
  if (!drv) return;
  const rawCar = String(drv.carLabel || "");
  const plateMatch = rawCar.match(/\(([^)]+)\)/);
  const rawPlate = plateMatch ? plateMatch[1].trim() : "";
  const cleanPlate = /XX/i.test(rawPlate) ? "" : rawPlate;
  const fleetMatch = data.fleet?.find((f) => f.id === drv.carId);
  const fleetPlate = fleetMatch?.plateNo && !/XX/i.test(fleetMatch.plateNo) ? fleetMatch.plateNo.trim() : "";
  const finalPlate = cleanPlate || fleetPlate;
  const carName = rawCar.replace(/\s*\([^)]*\)/g, "").trim() || (fleetMatch?.name || "Maruti Swift Dzire AC");

  const setVal = (id, val) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (onlyIfEmpty && el.value.trim()) return;
    el.value = val;
  };
  setVal("bCarName", carName);
  setVal("bCarPlate", finalPlate);
  setVal("bDriverName", drv.name || s.ownerName || "");
  setVal("bDriverPhone", drv.phone || s.ownerPhone || "");
}

function renderPolicies(data) {
  const sorted = [...data.policies].sort((a, b) => a.expiryDate.localeCompare(b.expiryDate));
  const cStatuses = ["Active", "Renewal Due", "Claim Open", "Renewed"];
  document.getElementById("policiesTbody").innerHTML = sorted.map((p) => {
    const b = expiryBadge(p.expiryDate);
    const wa = `https://wa.me/${cleanPhone(p.phone)}?text=${encodeURIComponent(`Hello ${p.holder}, reminder from ${data.settings.ownerName || "VIDHIKA Insurance"}: your ${p.type} policy (${p.vehicleOrMember}) expires on ${p.expiryDate}. Reply on WhatsApp if you need renewal quotes or your official policy copy PDF.`)}`;
    const hasFile = Boolean(p.fileData);
    return `<tr>
      <td><strong>${esc(p.holder)}</strong><br/><small style="color:var(--muted);">${esc(p.id)} · ${esc(p.phone || "No Phone")}</small></td>
      <td><input type="date" class="input pol-dob" data-id="${esc(p.id)}" value="${esc(p.dob || "")}" style="min-height:30px;font-size:0.76rem;padding:4px 6px;min-width:128px;" /></td>
      <td>${esc(p.vehicleOrMember)}<br/><small style="color:var(--muted);">${esc(p.type || "")}</small></td>
      <td>${esc(p.insurer)}<br/><small style="color:var(--muted);">₹${Number(p.premium || 0).toLocaleString("en-IN")}</small></td>
      <td>${esc(p.expiryDate)}</td>
      <td><span class="badge ${b.cls}">${b.label}</span></td>
      <td>
        <span class="badge ${hasFile ? "status-Completed" : "exp-ok"}" style="margin-bottom:4px;display:inline-flex;">${hasFile ? "📎 File Ready" : "Summary"}</span><br/>
        <label class="btn btn-outline btn-sm" style="cursor:pointer;padding:3px 8px;font-size:0.72rem;">
          ${hasFile ? "Replace" : "Upload PDF"}
          <input type="file" accept="application/pdf,image/*" class="pol-file-input" data-id="${esc(p.id)}" style="display:none;" />
        </label>
        ${hasFile ? `<button type="button" class="btn btn-danger btn-sm pol-file-rm" data-id="${esc(p.id)}" style="padding:3px 7px;font-size:0.72rem;margin-left:3px;" title="Remove attached file">✕</button>` : ""}
      </td>
      <td><select class="select pol-claim" data-id="${esc(p.id)}" style="min-height:30px;font-size:0.78rem;">${cStatuses.map((st) => `<option ${(p.claimStatus || "Active") === st ? "selected" : ""}>${st}</option>`).join("")}</select></td>
      <td style="display:flex;gap:6px;"><a href="${wa}" target="_blank" rel="noopener noreferrer" class="btn btn-wa btn-sm">Remind</a><button type="button" class="btn btn-danger btn-sm pol-del" data-id="${esc(p.id)}">Del</button></td>
    </tr>`;
  }).join("") || `<tr><td colspan="9" style="text-align:center;color:var(--muted);">No policies tracked.</td></tr>`;

  document.querySelectorAll(".pol-dob").forEach((inp) => inp.addEventListener("change", (e) => {
    const store = window.VidhikaStore.loadData();
    const p = store.policies.find((x) => x.id === inp.getAttribute("data-id"));
    if (p) {
      p.dob = e.target.value;
      window.VidhikaStore.saveData(store);
      showToast(p.dob ? `DOB updated for ${p.holder}` : `DOB cleared for ${p.holder}`);
    }
  }));

  document.querySelectorAll(".pol-file-input").forEach((inp) => inp.addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1.6 * 1024 * 1024) {
      showToast("File too large for preview storage (max ~1.5 MB)");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const store = window.VidhikaStore.loadData();
      const p = store.policies.find((x) => x.id === inp.getAttribute("data-id"));
      if (p) {
        p.fileData = String(reader.result || "");
        p.fileName = file.name;
        p.fileType = file.type || "application/octet-stream";
        if (!window.VidhikaStore.saveData(store)) {
          showToast("Storage full — try a smaller PDF/image");
          return;
        }
        showToast(`Policy file attached: ${file.name}`);
        renderAll();
      }
    };
    reader.readAsDataURL(file);
  }));

  document.querySelectorAll(".pol-file-rm").forEach((b) => b.addEventListener("click", () => {
    const store = window.VidhikaStore.loadData();
    const p = store.policies.find((x) => x.id === b.getAttribute("data-id"));
    if (p) {
      p.fileData = ""; p.fileName = ""; p.fileType = "";
      window.VidhikaStore.saveData(store);
      showToast("Attached file removed (summary copy still works)");
      renderAll();
    }
  }));

  document.querySelectorAll(".pol-claim").forEach((sel) => sel.addEventListener("change", (e) => {
    const store = window.VidhikaStore.loadData();
    const p = store.policies.find((x) => x.id === sel.getAttribute("data-id"));
    if (p) { p.claimStatus = e.target.value; window.VidhikaStore.saveData(store); showToast(`Policy set to ${p.claimStatus}`); }
  }));
  document.querySelectorAll(".pol-del").forEach((b) => b.addEventListener("click", () => {
    const store = window.VidhikaStore.loadData();
    store.policies = store.policies.filter((x) => x.id !== b.getAttribute("data-id"));
    window.VidhikaStore.saveData(store);
    showToast("Policy deleted");
    renderAll();
  }));
}

function cleanBillCarLabel(label) {
  return (
    String(label || "")
      .replace(/\s*\([^)]*XX[^)]*\)/gi, "")
      .replace(/\bGJ[\s-]*XX[\s-]*XX[\s-]*XXXX\b/gi, "")
      .trim() || "Swift Dzire / Ertiga AC"
  );
}

function formatBillDate(iso) {
  if (!iso) return "";
  const m = String(iso).match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return iso;
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${m[3]} ${months[Math.max(0, Number(m[2]) - 1)] || m[2]} ${m[1]}`;
}

function formatINR(num) {
  const n = Number(num || 0);
  return `₹${n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function amountInWordsINR(value) {
  const n = Math.round(Math.max(0, Number(value || 0)));
  if (n === 0) return "Rupees Zero Only";
  const ones = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
  const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
  const twoDigits = (x) => (x < 20 ? ones[x] : `${tens[Math.floor(x / 10)]}${x % 10 ? " " + ones[x % 10] : ""}`);
  const threeDigits = (x) => {
    const h = Math.floor(x / 100);
    const r = x % 100;
    return `${h ? ones[h] + " Hundred" + (r ? " " : "") : ""}${r ? twoDigits(r) : ""}`;
  };
  let rem = n;
  const crore = Math.floor(rem / 10000000); rem %= 10000000;
  const lakh = Math.floor(rem / 100000); rem %= 100000;
  const thousand = Math.floor(rem / 1000); rem %= 1000;
  const parts = [];
  if (crore) parts.push(`${twoDigits(crore)} Crore`);
  if (lakh) parts.push(`${twoDigits(lakh)} Lakh`);
  if (thousand) parts.push(`${twoDigits(thousand)} Thousand`);
  if (rem) parts.push(threeDigits(rem));
  return `Rupees ${parts.join(" ")} Only`;
}

function getBillModel() {
  const data = window.VidhikaStore.loadData();
  const s = data.settings || {};
  const val = (id) => (document.getElementById(id)?.value || "").trim();
  const type = document.getElementById("bDocType").value;
  const dateRaw = val("bDate");
  const dateFmt = formatBillDate(dateRaw);
  const invRaw = val("bInvNo");
  const dateCode = (dateRaw || "").replace(/-/g, "") || "20261231";
  const prefix = type === "Driver Duty Slip" ? "DS" : type === "Insurance Quote Summary" ? "INS" : "INV";
  const invNo = invRaw || `VID-${prefix}-${dateCode}`;
  const payMode = document.getElementById("bPayMode")?.value || "UPI / Cash";
  const timeVal = val("bTime");
  const notes = val("bNotes");

  const drvId = document.getElementById("bDriverSelect")?.value;
  const drv = drvId ? data.drivers.find((d) => d.id === drvId) : null;
  const fallbackCarLabel = drv ? cleanBillCarLabel(drv.carLabel) : "Maruti Swift Dzire AC";
  const rawCarName = val("bCarName");
  const rawCarPlate = val("bCarPlate").toUpperCase();
  const carLabel = rawCarName || fallbackCarLabel;
  const carPlate = rawCarPlate && !/XX/i.test(rawCarPlate) ? rawCarPlate : (rawCarPlate || "");

  const ownerName = val("bOwnerName") || s.ownerName || "Pragnesh Sodhaparmar";
  const ownerPhone = val("bOwnerPhone") || s.ownerPhone || s.phoneDisplay || "+91 7990776975";
  const email = val("bEmail") || s.email || "info@vidhikaservices.com";
  const defaultAddr = window.VidhikaStore.cleanAddress ? window.VidhikaStore.cleanAddress(s.address) : (s.address || "Gujarat, India");
  const address = val("bAddress") || defaultAddr;

  const driverName = val("bDriverName") || drv?.name || ownerName;
  const driverPhone = val("bDriverPhone") || drv?.phone || ownerPhone;

  const client = val("bClient") || "Valued Customer";
  const phone = val("bPhone");
  const desc = val("bDesc");
  const km = Math.max(0, Number(document.getElementById("bKm").value || 0));
  const rate = Math.max(0, Number(document.getElementById("bRate").value || 0));
  const extras = Math.max(0, Number(document.getElementById("bExtras").value || 0));
  const allow = Math.max(0, Number(document.getElementById("bAllow").value || 0));
  const adv = Math.max(0, Number(document.getElementById("bAdv").value || 0));

  const dutyStart = val("bDutyStart");
  const dutyEnd = val("bDutyEnd");
  const startKmRaw = val("bStartKm");
  const endKmRaw = val("bEndKm");
  const startKm = startKmRaw !== "" ? Math.max(0, Number(startKmRaw)) : null;
  const endKm = endKmRaw !== "" ? Math.max(0, Number(endKmRaw)) : null;
  const runKm = startKm !== null && endKm !== null && endKm >= startKm ? endKm - startKm : null;
  const fuelRaw = val("bFuel");
  const fuel = fuelRaw !== "" ? Math.max(0, Number(fuelRaw)) : 0;

  const sub = km * rate;
  const gross = sub + extras + allow;
  const balance = gross - adv;

  const rawLogo = data.media?.logo || "assets/logo.webp?v=2";
  const logoSrc = /^data:|^https?:\/\//i.test(rawLogo)
    ? rawLogo
    : new URL(rawLogo, window.location.href).href;

  return {
    type,
    dateRaw,
    dateFmt,
    invNo,
    payMode,
    timeVal,
    notes,
    ownerName,
    ownerPhone,
    email,
    address,
    logoSrc,
    driverName,
    driverPhone,
    carLabel,
    carPlate,
    dutyStart,
    dutyEnd,
    startKm,
    endKm,
    runKm,
    fuel,
    client,
    phone,
    desc,
    km,
    rate,
    extras,
    allow,
    adv,
    sub,
    gross,
    balance,
  };
}

function renderBillSheetHtml(m) {
  const isDuty = m.type === "Driver Duty Slip";
  const isIns = m.type === "Insurance Quote Summary";
  const badge = isDuty ? "DRIVER DUTY SLIP" : isIns ? "INSURANCE QUOTATION" : "TAX / TRIP INVOICE";
  const bizUnit = isIns ? "VIDHIKA Insurance" : "VIDHIKA Tour & Travel";
  const statusCls = m.balance <= 0 && m.gross > 0 ? "bill-status-paid" : m.adv > 0 ? "bill-status-adv" : "bill-status-due";
  const statusText = m.balance <= 0 && m.gross > 0 ? "PAID IN FULL" : m.adv > 0 ? "ADVANCE PAID" : isIns ? "QUOTE VALID" : "PAYMENT DUE";

  const bodyHtml = isDuty
    ? `
      <div class="bill-log-grid">
        <div class="bill-log-box"><div class="bill-log-label">Start Date &amp; Time</div><div class="bill-log-val">${esc(m.dutyStart || `${m.dateFmt}${m.timeVal ? ` · ${m.timeVal}` : ""}`)}</div></div>
        <div class="bill-log-box"><div class="bill-log-label">End Date &amp; Time</div><div class="bill-log-val">${esc(m.dutyEnd)}</div></div>
        <div class="bill-log-box"><div class="bill-log-label">Starting Odometer (KM)</div><div class="bill-log-val">${m.startKm !== null ? `${m.startKm.toLocaleString("en-IN")} km` : ""}</div></div>
        <div class="bill-log-box"><div class="bill-log-label">Closing Odometer (KM)</div><div class="bill-log-val">${m.endKm !== null ? `${m.endKm.toLocaleString("en-IN")} km` : ""}</div></div>
        <div class="bill-log-box"><div class="bill-log-label">Total Run (KM) / Days</div><div class="bill-log-val">${m.runKm !== null ? `${m.runKm.toLocaleString("en-IN")} km` : (m.km ? `${m.km.toLocaleString("en-IN")} km (est.)` : "")}</div></div>
        <div class="bill-log-box"><div class="bill-log-label">Toll / Parking Paid (₹)</div><div class="bill-log-val">${m.extras ? esc(formatINR(m.extras)) : ""}</div></div>
        <div class="bill-log-box"><div class="bill-log-label">Fuel / CNG Filled (₹)</div><div class="bill-log-val">${m.fuel ? esc(formatINR(m.fuel)) : ""}</div></div>
        <div class="bill-log-box"><div class="bill-log-label">Night Halt / Allowance (₹)</div><div class="bill-log-val">${m.allow ? esc(formatINR(m.allow)) : ""}</div></div>
      </div>
      <div class="bill-info-card" style="margin-bottom:14px;">
        <div class="bill-info-kicker">Route &amp; Special Instructions</div>
        <div class="bill-info-main" style="font-size:0.84rem;">${esc(m.desc || "As confirmed with client")}</div>
        ${m.notes ? `<div class="bill-info-line">${esc(m.notes)}</div>` : ""}
      </div>
      <div class="bill-totals" style="max-width:340px;margin-left:auto;">
        <div class="bill-tot-row"><span>Advance Cash Given</span><span>${esc(formatINR(m.adv))}</span></div>
        <div class="bill-tot-row bill-tot-bal"><span>Est. Trip Balance</span><span>${esc(formatINR(Math.max(0, m.balance)))}</span></div>
      </div>
      <div class="bill-sign-3">
        <div><div class="bill-sign-line">Guest / Client Signature</div><div class="bill-sign-sub">${esc(m.client)}</div></div>
        <div><div class="bill-sign-line">Driver Signature</div><div class="bill-sign-sub">${esc(m.driverName)}</div></div>
        <div><div class="bill-sign-line">Authorized Signatory</div><div class="bill-sign-sub">${esc(bizUnit)}</div></div>
      </div>`
    : `
      <div class="bill-table-wrap">
        <table class="bill-table">
          <thead>
            <tr>
              <th class="ctr" style="width:36px;">#</th>
              <th>Particulars / Description</th>
              <th class="num" style="width:82px;">${isIns ? "Qty" : "KM / Qty"}</th>
              <th class="num" style="width:96px;">Rate (₹)</th>
              <th class="num" style="width:108px;">Amount (₹)</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td class="ctr">1</td>
              <td>
                <div class="bill-item-title">${isIns ? "Motor Insurance Base Premium" : "Vehicle Hire / Base Trip Charge"}</div>
                <div class="bill-item-sub">${esc(m.desc || m.carLabel)}${m.carPlate ? ` · ${esc(m.carPlate)}` : ""}${m.timeVal ? ` · ${isIns ? "Validity" : "Pickup"}: ${esc(m.timeVal)}` : ""}</div>
              </td>
              <td class="num">${m.km.toLocaleString("en-IN")}${isIns ? "" : " km"}</td>
              <td class="num">${m.rate.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
              <td class="num"><strong>${esc(formatINR(m.sub))}</strong></td>
            </tr>
            ${m.extras > 0 ? `
            <tr>
              <td class="ctr">2</td>
              <td>
                <div class="bill-item-title">${isIns ? "Add-on Covers (Zero-Dep / RTI / Engine)" : "Toll, State Tax &amp; Parking Charges"}</div>
                <div class="bill-item-sub">${isIns ? "Selected optional protection covers" : "Actual route toll &amp; parking receipts"}</div>
              </td>
              <td class="num">1</td>
              <td class="num">${m.extras.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
              <td class="num"><strong>${esc(formatINR(m.extras))}</strong></td>
            </tr>` : ""}
            ${m.allow > 0 ? `
            <tr>
              <td class="ctr">${m.extras > 0 ? 3 : 2}</td>
              <td>
                <div class="bill-item-title">${isIns ? "GST / Statutory Taxes" : "Driver Allowance / Night Charge"}</div>
                <div class="bill-item-sub">${isIns ? "Applicable policy taxes" : "Outstation / night duty allowance"}</div>
              </td>
              <td class="num">1</td>
              <td class="num">${m.allow.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
              <td class="num"><strong>${esc(formatINR(m.allow))}</strong></td>
            </tr>` : ""}
          </tbody>
        </table>
      </div>

      <div class="bill-summary-grid">
        <div>
          <div class="bill-words-box">
            <strong>Amount in Words</strong>
            ${esc(amountInWordsINR(m.balance > 0 ? m.balance : m.gross))}
          </div>
          <ul class="bill-terms">
            ${isIns
              ? `<li>Quote subject to final insurer inspection &amp; NCB verification.</li><li>Policy copy is shared directly on WhatsApp after issuance.</li>`
              : `<li>Thank you for travelling with VIDHIKA AC Taxi Service.</li><li>Toll, parking &amp; waiting charges are billed as applicable.</li>`}
            ${m.notes ? `<li>${esc(m.notes)}</li>` : `<li>For booking or claim help: ${esc(m.ownerPhone)}</li>`}
          </ul>
        </div>
        <div class="bill-totals">
          <div class="bill-tot-row"><span>Subtotal</span><span>${esc(formatINR(m.sub))}</span></div>
          ${m.extras > 0 ? `<div class="bill-tot-row"><span>${isIns ? "Add-on Covers" : "Toll / Parking"}</span><span>${esc(formatINR(m.extras))}</span></div>` : ""}
          ${m.allow > 0 ? `<div class="bill-tot-row"><span>${isIns ? "GST / Taxes" : "Allowance / Tax"}</span><span>${esc(formatINR(m.allow))}</span></div>` : ""}
          <div class="bill-tot-row bill-tot-grand"><span>Total Amount</span><span>${esc(formatINR(m.gross))}</span></div>
          <div class="bill-tot-row"><span>Advance Received</span><span>- ${esc(formatINR(m.adv))}</span></div>
          <div class="bill-tot-row ${m.balance <= 0 ? "bill-tot-paid" : "bill-tot-bal"}">
            <span>${m.balance <= 0 ? "Balance (Paid)" : "Balance Due"}</span>
            <span>${esc(formatINR(Math.max(0, m.balance)))}</span>
          </div>
        </div>
      </div>

      <div class="bill-sign-row">
        <div>
          <div style="font-size:0.74rem;font-weight:700;color:#111318;">Payment Mode: ${esc(m.payMode)}</div>
          <div style="font-size:0.7rem;color:#5f6572;margin-top:3px;">Computer-generated ${isIns ? "quotation" : "trip invoice"} · Please retain for your records.</div>
        </div>
        <div style="text-align:center;">
          <div class="bill-sign-line">For ${esc(bizUnit)}</div>
          <div class="bill-sign-sub">${esc(m.ownerName)} · Authorized Signatory</div>
        </div>
      </div>`;

  return `
    <div class="bill-sheet">
      <div class="bill-top-stripe"></div>
      <div class="bill-inner">
        <div class="bill-head">
          <div class="bill-brand">
            <img src="${esc(m.logoSrc)}" alt="VIDHIKA Logo" class="bill-logo" />
            <div>
              <div class="bill-brand-name">VIDHIKA</div>
              <div class="bill-brand-sub">Insurance · Tour &amp; Travel</div>
              <div class="bill-brand-meta">
                ${esc(m.address)}<br />
                Tel / WhatsApp: <strong>${esc(m.ownerPhone)}</strong><br />
                ${esc(m.email)} · @vidhika_tour
              </div>
            </div>
          </div>
          <div class="bill-doc-meta">
            <div class="bill-doc-badge">${badge}</div>
            <div class="bill-meta-lines">
              <div>${isDuty ? "Slip No." : isIns ? "Quote No." : "Invoice No."}: <strong>${esc(m.invNo)}</strong></div>
              <div>Date: <strong>${esc(m.dateFmt)}</strong></div>
            </div>
            ${isDuty ? "" : `<span class="bill-status-pill ${statusCls}">${statusText}</span>`}
          </div>
        </div>

        <div class="bill-info-grid">
          <div class="bill-info-card">
            <div class="bill-info-kicker">${isDuty ? "Passenger / Client" : isIns ? "Proposer / Policy Holder" : "Billed To"}</div>
            <div class="bill-info-main">${esc(m.client)}</div>
            ${m.phone ? `<div class="bill-info-line">Phone: ${esc(m.phone)}</div>` : ""}
            <div class="bill-info-line">${esc(m.desc || (isIns ? "Motor Insurance Advisory" : "Taxi Trip Service"))}</div>
            ${isIns && m.carPlate ? `<div class="bill-plate-badge">${esc(m.carPlate)}</div>` : ""}
            ${m.timeVal ? `<div class="bill-info-line">${isIns ? "Quote Validity" : "Pickup Time"}: ${esc(m.timeVal)}</div>` : ""}
          </div>
          <div class="bill-info-card">
            <div class="bill-info-kicker">${isIns ? "Advisor Details" : "Service &amp; Vehicle"}</div>
            ${isIns
              ? `<div class="bill-info-main">${esc(m.ownerName)}</div>
                 <div class="bill-info-line">Motor &amp; Taxi Insurance Advisory</div>
                 <div class="bill-info-line">Contact: ${esc(m.ownerPhone)}</div>`
              : `<div class="bill-info-main">${esc(m.carLabel)}</div>
                 ${m.carPlate ? `<div class="bill-plate-badge">${esc(m.carPlate)}</div>` : ""}
                 <div class="bill-info-line">Driver: ${esc(m.driverName)}${m.driverPhone ? ` (${esc(m.driverPhone)})` : ""}</div>
                 <div class="bill-info-line">Owner: ${esc(m.ownerName)}</div>`}
            ${!isDuty ? `<div class="bill-info-line">Payment: ${esc(m.payMode)}</div>` : ""}
          </div>
        </div>

        ${bodyHtml}
      </div>
      <div class="bill-foot-strip">
        <span><strong>VIDHIKA</strong> — Two Services, One Trusted Name</span>
        <span>vidhikatour.pages.dev · ${esc(m.ownerPhone)}</span>
      </div>
    </div>`;
}

function buildBillWhatsAppText(m) {
  if (m.type === "Driver Duty Slip") {
    return (
      `VIDHIKA — DRIVER DUTY SLIP\n` +
      `Slip No: ${m.invNo} | Date: ${m.dateFmt}\n` +
      `Owner: ${m.ownerName} (${m.ownerPhone})\n` +
      `Driver: ${m.driverName} (${m.driverPhone})\n` +
      `Car: ${m.carLabel}${m.carPlate ? ` (${m.carPlate})` : ""}\n` +
      `Client: ${m.client}${m.phone ? ` (${m.phone})` : ""}\n` +
      `Route: ${m.desc}${m.timeVal ? ` | Pickup: ${m.timeVal}` : ""}\n` +
      `────────────────\n` +
      `Start: ${m.dutyStart || "________"}  End: ${m.dutyEnd || "________"}\n` +
      `Start KM: ${m.startKm !== null ? m.startKm : "________"}  End KM: ${m.endKm !== null ? m.endKm : "________"}\n` +
      `Total KM: ${m.runKm !== null ? m.runKm : (m.km || "________")}  Fuel/CNG: ${m.fuel ? formatINR(m.fuel) : "________"}\n` +
      `Toll/Parking: ${m.extras ? formatINR(m.extras) : "________"}\n` +
      `Advance Given: ${formatINR(m.adv)}\n` +
      `Est. Balance: ${formatINR(Math.max(0, m.balance))}`
    );
  }
  return (
    `VIDHIKA — ${m.type.toUpperCase()}\n` +
    `${m.type === "Insurance Quote Summary" ? "Quote" : "Invoice"} No: ${m.invNo} | Date: ${m.dateFmt}\n` +
    `Owner: ${m.ownerName} (${m.ownerPhone})\n` +
    (m.type === "Insurance Quote Summary"
      ? `Advisor: ${m.ownerName} · VIDHIKA Insurance\n` + (m.carPlate ? `Vehicle No: ${m.carPlate}\n` : "")
      : `Vehicle: ${m.carLabel}${m.carPlate ? ` (${m.carPlate})` : ""}\nDriver: ${m.driverName}${m.driverPhone ? ` (${m.driverPhone})` : ""}\n`) +
    `Client: ${m.client}${m.phone ? ` (${m.phone})` : ""}\n` +
    `Details: ${m.desc}\n` +
    `────────────────\n` +
    `Base (${m.km} × ₹${m.rate}): ${formatINR(m.sub)}\n` +
    (m.extras > 0 ? `Toll / Add-on: ${formatINR(m.extras)}\n` : "") +
    (m.allow > 0 ? `Allowance / Tax: ${formatINR(m.allow)}\n` : "") +
    `Total Amount: ${formatINR(m.gross)}\n` +
    `Advance Received: -${formatINR(m.adv)}\n` +
    `Balance Due: ${formatINR(Math.max(0, m.balance))}\n` +
    `Payment Mode: ${m.payMode}\n\n` +
    `Thank you for choosing VIDHIKA!\nhttps://vidhikatour.pages.dev`
  );
}

let latestBillText = "";

function updateBillPreview() {
  const m = getBillModel();
  const sheet = document.getElementById("billPreviewSheet");
  if (sheet) sheet.innerHTML = renderBillSheetHtml(m);
  latestBillText = buildBillWhatsAppText(m);
  const waBill = document.getElementById("waBillBtn");
  if (waBill) waBill.href = `https://wa.me/${cleanPhone(m.phone)}?text=${encodeURIComponent(latestBillText)}`;
  const drvBtn = document.getElementById("waDriverSlipBtn");
  if (drvBtn) drvBtn.href = `https://wa.me/${cleanPhone(m.driverPhone)}?text=${encodeURIComponent(latestBillText)}`;
}

function renderFinance(data) {
  const inc = data.finance.filter((f) => f.kind === "income").reduce((s, f) => s + Number(f.amount || 0), 0);
  const exp = data.finance.filter((f) => f.kind === "expense").reduce((s, f) => s + Number(f.amount || 0), 0);
  document.getElementById("financeKpis").innerHTML = `
    <div class="kpi-card"><div class="kpi-label">Total Income</div><div class="kpi-value" style="color:var(--success);">₹${inc.toLocaleString("en-IN")}</div></div>
    <div class="kpi-card"><div class="kpi-label">Total Expenses</div><div class="kpi-value" style="color:var(--danger);">₹${exp.toLocaleString("en-IN")}</div></div>
    <div class="kpi-card"><div class="kpi-label">Net Profit</div><div class="kpi-value">₹${(inc - exp).toLocaleString("en-IN")}</div></div>
    <div class="kpi-card"><div class="kpi-label">Entries</div><div class="kpi-value">${data.finance.length}</div></div>
  `;
  document.getElementById("financeTbody").innerHTML = data.finance.map((f) => `
    <tr>
      <td>${esc(f.date)}</td>
      <td><strong>${esc(f.category)}</strong></td>
      <td>${esc(f.note)}</td>
      <td><span class="badge ${f.kind === "income" ? "exp-ok" : "exp-expired"}">${f.kind === "income" ? "INCOME" : "EXPENSE"}</span></td>
      <td><strong>${f.kind === "income" ? "+" : "-"}₹${Number(f.amount).toLocaleString("en-IN")}</strong></td>
      <td><button type="button" class="btn btn-danger btn-sm fn-del" data-id="${esc(f.id)}">Del</button></td>
    </tr>`).join("");
  document.querySelectorAll(".fn-del").forEach((b) => b.addEventListener("click", () => {
    const store = window.VidhikaStore.loadData();
    store.finance = store.finance.filter((x) => x.id !== b.getAttribute("data-id"));
    window.VidhikaStore.saveData(store);
    renderAll();
  }));
}

function renderRoutesAndTours(data) {
  document.getElementById("adminRoutesTbody").innerHTML = data.routes.map((r) => `
    <tr><td><strong>${esc(r.label)}</strong></td><td>${esc(r.from)}</td><td>${esc(r.to)}</td><td>${Number(r.km)} km</td><td><button type="button" class="btn btn-danger btn-sm rt-del" data-id="${esc(r.id)}">Remove</button></td></tr>
  `).join("");
  document.querySelectorAll(".rt-del").forEach((b) => b.addEventListener("click", () => {
    const store = window.VidhikaStore.loadData();
    store.routes = store.routes.filter((x) => x.id !== b.getAttribute("data-id"));
    window.VidhikaStore.saveData(store);
    renderAll();
  }));

  document.getElementById("adminPackagesGrid").innerHTML = data.tourPackages.map((p) => {
    const rawImg = p.image || "assets/dwarka.webp?v=2";
    const thumbSrc = safeUrl((window.__VID_MEDIA && window.__VID_MEDIA[rawImg]) || rawImg, "assets/dwarka.webp?v=2");
    return `
    <form class="item-card pkg-edit-form" data-id="${esc(p.id)}">
      <img src="${esc(thumbSrc)}" alt="${esc(p.title)}" class="fleet-thumb" />
      <div class="item-card-head">
        <div><h4>${esc(p.title)}</h4><small>${esc(p.duration)} · ₹${Number(p.startPrice).toLocaleString("en-IN")}</small></div>
        <span class="badge ${p.active !== false ? "status-Completed" : "status-Cancelled"}">${p.active !== false ? "Active" : "Hidden"}</span>
      </div>
      <div class="form-grid-2">
        <div class="field"><label>Title</label><input name="title" class="input" value="${esc(p.title)}" required /></div>
        <div class="field"><label>Duration</label><input name="duration" class="input" value="${esc(p.duration)}" required /></div>
        <div class="field"><label>Start Price (₹)</label><input name="startPrice" type="number" class="input" value="${Number(p.startPrice)}" required /></div>
        <div class="field"><label>Vehicle</label><input name="vehicle" class="input" value="${esc(p.vehicle || "Swift Dzire AC")}" /></div>
      </div>
      <div class="field"><label>Route</label><input name="route" class="input" value="${esc(p.route)}" required /></div>
      <div class="field"><label>Highlights</label><textarea name="highlights" class="textarea" style="min-height:60px;">${esc(p.highlights)}</textarea></div>
      <div class="item-actions">
        <button type="submit" class="btn btn-gold btn-sm">Save Package</button>
        <label class="btn btn-outline btn-sm" style="cursor:pointer;">
          📷 Change Photo
          <input type="file" accept="image/*" class="pkg-photo-input" style="display:none;" />
        </label>
        <button type="button" class="btn btn-outline btn-sm pk-tog" data-id="${esc(p.id)}">${p.active !== false ? "Hide" : "Show"}</button>
        <button type="button" class="btn btn-danger btn-sm pk-del" data-id="${esc(p.id)}">Delete</button>
      </div>
    </form>`;
  }).join("");

  document.querySelectorAll(".pkg-edit-form").forEach((f) => {
    const id = f.getAttribute("data-id");
    f.addEventListener("submit", (e) => {
      e.preventDefault();
      const store = window.VidhikaStore.loadData();
      const item = store.tourPackages.find((x) => x.id === id);
      if (!item) return;
      item.title = f.title.value.trim();
      item.duration = f.duration.value.trim();
      item.startPrice = Number(f.startPrice.value) || 0;
      item.vehicle = f.vehicle.value.trim() || "Swift Dzire AC";
      item.route = f.route.value.trim();
      item.highlights = f.highlights.value.trim();
      window.VidhikaStore.saveData(store);
      showToast("Tour package updated!");
      renderAll();
    });

    f.querySelector(".pkg-photo-input")?.addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const dataUrl = await window.VidhikaStore.compressImageFile(file, 820, 0.78, false);
        const store = window.VidhikaStore.loadData();
        const item = store.tourPackages.find((x) => x.id === id);
        if (item) {
          item.image = dataUrl;
          if (!window.VidhikaStore.saveData(store)) {
            showToast("Storage full — try a smaller photo");
            return;
          }
          showToast("Tour photo updated!");
          renderAll();
        }
      } catch {
        showToast("Could not read image file");
      }
    });
  });

  document.querySelectorAll(".pk-tog").forEach((b) => b.addEventListener("click", () => {
    const store = window.VidhikaStore.loadData();
    const item = store.tourPackages.find((x) => x.id === b.getAttribute("data-id"));
    if (item) {
      item.active = item.active === false;
      window.VidhikaStore.saveData(store);
      showToast(item.active ? "Tour visible on website" : "Tour hidden from website");
      renderAll();
    }
  }));

  document.querySelectorAll(".pk-del").forEach((b) => b.addEventListener("click", () => {
    const store = window.VidhikaStore.loadData();
    store.tourPackages = store.tourPackages.filter((x) => x.id !== b.getAttribute("data-id"));
    window.VidhikaStore.saveData(store);
    showToast("Tour package deleted");
    renderAll();
  }));
}

function renderPromos(data) {
  document.getElementById("promosTbody").innerHTML = data.promoCodes.map((p) => `
    <tr>
      <td><strong>${esc(p.code)}</strong></td>
      <td>${p.type === "percent" ? `${p.value}% off` : `₹${p.value} flat off`}</td>
      <td><span class="badge ${p.active !== false ? "exp-ok" : "exp-expired"}">${p.active !== false ? "Active" : "Paused"}</span></td>
      <td style="display:flex;gap:6px;"><button type="button" class="btn btn-outline btn-sm pc-tog" data-id="${esc(p.id)}">${p.active !== false ? "Pause" : "Activate"}</button><button type="button" class="btn btn-danger btn-sm pc-del" data-id="${esc(p.id)}">Del</button></td>
    </tr>`).join("");
  document.querySelectorAll(".pc-tog").forEach((b) => b.addEventListener("click", () => {
    const store = window.VidhikaStore.loadData();
    const item = store.promoCodes.find((x) => x.id === b.getAttribute("data-id"));
    if (item) { item.active = item.active === false; window.VidhikaStore.saveData(store); renderAll(); }
  }));
  document.querySelectorAll(".pc-del").forEach((b) => b.addEventListener("click", () => {
    const store = window.VidhikaStore.loadData();
    store.promoCodes = store.promoCodes.filter((x) => x.id !== b.getAttribute("data-id"));
    window.VidhikaStore.saveData(store);
    renderAll();
  }));
}

function renderPlansAndFaqs(data) {
  document.getElementById("adminPlansGrid").innerHTML = data.insurancePlans.map((p) => `
    <div class="item-card">
      <div class="item-card-head"><div><h4>${esc(p.title)}</h4><small>${esc(p.category)}</small></div><span class="badge ${p.active !== false ? "status-Completed" : "status-Cancelled"}">${p.active !== false ? "Active" : "Hidden"}</span></div>
      <div style="font-size:0.84rem;color:var(--muted);">${esc(p.description)}</div>
      <div class="item-actions">
        <button type="button" class="btn btn-outline btn-sm pl-tog" data-id="${esc(p.id)}">${p.active !== false ? "Hide" : "Show"}</button>
        <button type="button" class="btn btn-danger btn-sm pl-del" data-id="${esc(p.id)}">Delete</button>
      </div>
    </div>`).join("");
  document.querySelectorAll(".pl-tog").forEach((b) => b.addEventListener("click", () => {
    const store = window.VidhikaStore.loadData();
    const item = store.insurancePlans.find((x) => x.id === b.getAttribute("data-id"));
    if (item) { item.active = item.active === false; window.VidhikaStore.saveData(store); renderAll(); }
  }));
  document.querySelectorAll(".pl-del").forEach((b) => b.addEventListener("click", () => {
    const store = window.VidhikaStore.loadData();
    store.insurancePlans = store.insurancePlans.filter((x) => x.id !== b.getAttribute("data-id"));
    window.VidhikaStore.saveData(store);
    renderAll();
  }));

  document.getElementById("adminFaqList").innerHTML = data.faqs.map((f) => `
    <div style="padding:12px;border:1px solid var(--border);border-radius:10px;display:flex;justify-content:space-between;gap:12px;align-items:flex-start;">
      <div><strong>${esc(f.q)}</strong><div style="font-size:0.82rem;color:var(--muted);">${esc(f.a)}</div></div>
      <button type="button" class="btn btn-danger btn-sm fq-del" data-id="${esc(f.id)}">Del</button>
    </div>`).join("");
  document.querySelectorAll(".fq-del").forEach((b) => b.addEventListener("click", () => {
    const store = window.VidhikaStore.loadData();
    store.faqs = store.faqs.filter((x) => x.id !== b.getAttribute("data-id"));
    window.VidhikaStore.saveData(store);
    renderAll();
  }));
}

function renderReviews(data) {
  document.getElementById("adminReviewsGrid").innerHTML = data.testimonials.map((t) => `
    <div class="item-card">
      <div class="item-card-head"><div><h4>${esc(t.name)}</h4><small>${esc(t.role)}</small></div><span style="color:var(--gold-deep);font-weight:800;">${"★".repeat(Number(t.rating || 5))}</span></div>
      <div style="font-size:0.85rem;color:var(--muted);">“${esc(t.quote)}”</div>
      <div class="item-actions"><button type="button" class="btn btn-danger btn-sm rv-del" data-id="${esc(t.id)}">Remove</button></div>
    </div>`).join("");
  document.querySelectorAll(".rv-del").forEach((b) => b.addEventListener("click", () => {
    const store = window.VidhikaStore.loadData();
    store.testimonials = store.testimonials.filter((x) => x.id !== b.getAttribute("data-id"));
    window.VidhikaStore.saveData(store);
    renderAll();
  }));
}

function renderSettings(data) {
  const s = data.settings;
  const map = {
    stNotice: s.noticeBar,
    stOwnerName: s.ownerName,
    stOwnerPhone: s.ownerPhone,
    stOwnerRole: s.ownerRole,
    stPhone: s.phoneDisplay,
    stWhatsapp: s.whatsappNumber,
    stEmail: s.email,
    stHours: s.hours,
    stAddress: s.address,
    stInstagram: s.instagramUrl || "",
    stMapUrl: s.mapUrl || "",
    stAllow: s.driverAllowancePerDay ?? 300,
    stMinKm: s.minKmPerDay ?? 300,
    stRateOne: s.rateOneWay ?? 20,
    stRateRound: s.rateRoundTrip ?? 18,
    stRateDrop: s.rateAirportDrop ?? 35,
    stRatePick: s.rateAirportPickup ?? 45,
    stRateNight: s.nightExtraPerKm ?? 2,
    stSecName: s.secondaryName || "",
    stSecPhone: s.secondaryPhone || "",
    stMotto: s.mottoGu || "",
    stTitleEn: s.heroTitleEn,
    stTitleGu: s.heroTitleGu,
    stDescEn: s.heroDescEn,
    stDescGu: s.heroDescGu,
    stFooter: s.footerNote,
  };
  Object.entries(map).forEach(([id, v]) => {
    const el = document.getElementById(id);
    if (el) el.value = v ?? "";
  });
}

function renderMediaAndPillars(data) {
  const m = data.media || window.VidhikaStore.DEFAULT_DATA.media;
  const pinLogo = document.getElementById("pinLogoImg");
  const sideLogo = document.getElementById("sidebarLogoImg");
  if (pinLogo && m.logo) pinLogo.src = m.logo;
  if (sideLogo && m.logo) sideLogo.src = m.logo;

  const grid = document.getElementById("mediaEditorGrid");
  if (grid) {
    const slots = [
      { key: "logo", label: "Brand Logo", hint: "Header, Footer & Admin sidebar (PNG/JPG)", maxW: 520, keepPng: true },
      { key: "hero", label: "Hero Background Photo", hint: "Top banner behind booking card (16:9)", maxW: 1000, keepPng: false },
      { key: "insurance", label: "Insurance Section Photo", hint: "Left service pillar card (4:3)", maxW: 800, keepPng: false },
      { key: "travel", label: "Tour & Travel Section Photo", hint: "Right service pillar card (4:3)", maxW: 800, keepPng: false },
    ];
    grid.innerHTML = slots
      .map(
        (sl) => `
      <div class="item-card" data-media-key="${sl.key}">
        <img src="${esc(safeUrl(m[sl.key], ""))}" alt="${esc(sl.label)}" class="fleet-thumb" style="${sl.key === "logo" ? "object-fit:contain;background:#fff;padding:10px;" : ""}" />
        <div class="item-card-head">
          <div><h4>${esc(sl.label)}</h4><small>${esc(sl.hint)}</small></div>
        </div>
        <div class="field">
          <label>Or paste image URL</label>
          <input class="input media-url-input" placeholder="https://... or leave uploaded" value="${esc((m[sl.key] || "").startsWith("data:") ? "" : (m[sl.key] || ""))}" />
        </div>
        <div class="item-actions">
          <label class="btn btn-gold btn-sm" style="cursor:pointer;">
            📤 Upload Photo
            <input type="file" accept="image/*" class="media-file-input" data-maxw="${sl.maxW}" data-png="${sl.keepPng}" style="display:none;" />
          </label>
          <button type="button" class="btn btn-dark btn-sm media-save-url">Apply URL</button>
          <button type="button" class="btn btn-outline btn-sm media-reset-one">Reset</button>
        </div>
      </div>`
      )
      .join("");

    grid.querySelectorAll(".item-card").forEach((card) => {
      const key = card.getAttribute("data-media-key");
      card.querySelector(".media-file-input").addEventListener("change", async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const maxW = Number(e.target.getAttribute("data-maxw") || 800);
        const keepPng = e.target.getAttribute("data-png") === "true";
        try {
          const dataUrl = await window.VidhikaStore.compressImageFile(file, maxW, 0.78, keepPng);
          const store = window.VidhikaStore.loadData();
          store.media = store.media || {};
          store.media[key] = dataUrl;
          if (!window.VidhikaStore.saveData(store)) {
            showToast("Browser storage full! Try a smaller image.");
          } else {
            showToast(`${key.toUpperCase()} photo updated!`);
            renderAll();
          }
        } catch {
          showToast("Invalid image file");
        }
        e.target.value = "";
      });
      card.querySelector(".media-save-url").addEventListener("click", () => {
        const url = card.querySelector(".media-url-input").value.trim();
        if (!url) {
          showToast("Paste an image URL first");
          return;
        }
        const store = window.VidhikaStore.loadData();
        store.media = store.media || {};
        store.media[key] = url;
        window.VidhikaStore.saveData(store);
        showToast(`${key.toUpperCase()} URL saved!`);
        renderAll();
      });
      card.querySelector(".media-reset-one").addEventListener("click", () => {
        const store = window.VidhikaStore.loadData();
        store.media = store.media || {};
        store.media[key] = window.VidhikaStore.DEFAULT_DATA.media[key];
        window.VidhikaStore.saveData(store);
        showToast("Photo reset to default");
        renderAll();
      });
    });
  }

  // Populate pillar text editor
  const p = data.pillars || window.VidhikaStore.DEFAULT_DATA.pillars;
  const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v ?? ""; };
  setVal("plInsBadge", p.insBadge);
  setVal("plInsTitle", p.insTitle);
  setVal("plInsDesc", p.insDesc);
  setVal("plInsBullets", (p.insBullets || []).join("\n"));
  setVal("plTrvBadge", p.trvBadge);
  setVal("plTrvTitle", p.trvTitle);
  setVal("plTrvDesc", p.trvDesc);
  setVal("plTrvBullets", (p.trvBullets || []).join("\n"));
}

function normalizeWaLink(rawUrl, phone) {
  const trimmed = String(rawUrl || "").trim();
  if (/^https:\/\/(wa\.me|api\.whatsapp\.com)\//i.test(trimmed)) return trimmed;
  const digits = String(phone || "").replace(/\D/g, "");
  if (!digits) return "";
  return `https://wa.me/${digits.length === 10 ? "91" + digits : digits}`;
}

function syncPrimaryContactFromSettings(store) {
  const s = store.settings || {};
  const name = (s.ownerName || "Pragnesh Sodhaparmar").trim();
  const phone = (s.ownerPhone || "").trim();
  const role = (s.ownerRole || "Founder · Booking & Insurance Advisory").trim();
  if (!phone) return;
  const waUrl = normalizeWaLink(s.whatsappNumber ? `https://wa.me/${String(s.whatsappNumber).replace(/\D/g, "")}` : "", phone);
  s.whatsappNumber = waUrl.replace(/\D/g, "");
  s.phoneDisplay = s.secondaryPhone
    ? `${phone} (${name}) | ${s.secondaryPhone} (${s.secondaryName || ""})`
    : `${phone} (${name})`;
  store.contacts = Array.isArray(store.contacts) ? store.contacts : [];
  let primary = store.contacts.find((c) => c && c.isPrimary) || store.contacts[0];
  if (primary) {
    primary.name = name;
    primary.phone = phone;
    primary.role = role;
    primary.whatsappUrl = waUrl;
    primary.isPrimary = true;
    primary.active = true;
  } else {
    store.contacts.push({
      id: window.VidhikaStore.uid("ct"),
      name,
      role,
      phone,
      whatsappUrl: waUrl,
      isPrimary: true,
      active: true,
    });
  }
}

function renderContacts(data) {
  const grid = document.getElementById("adminContactsGrid");
  if (!grid) return;
  const list = Array.isArray(data.contacts) ? data.contacts : [];
  if (!list.length) {
    grid.innerHTML = `<div style="color:var(--muted);font-size:0.88rem;">No contacts configured yet. Add your first contact above!</div>`;
    return;
  }
  grid.innerHTML = list
    .map(
      (c) => `
    <form class="item-card contact-edit-form" data-id="${esc(c.id)}">
      <div class="item-card-head">
        <div>
          <h4>${esc(c.name)} ${c.isPrimary ? `<span class="badge" style="background:#fef3c7;color:#92400e;margin-left:4px;">★ Primary</span>` : ""}</h4>
          <small>${esc(c.phone)} · ${esc(c.role || "Booking & Enquiry")}</small>
        </div>
        <span class="badge ${c.active !== false ? "status-Completed" : "status-Cancelled"}">${c.active !== false ? "Visible" : "Hidden"}</span>
      </div>
      <div class="form-grid-2">
        <div class="field"><label>Name</label><input name="name" class="input" value="${esc(c.name)}" required /></div>
        <div class="field"><label>Role / Label</label><input name="role" class="input" value="${esc(c.role || "")}" placeholder="Booking & Insurance" /></div>
        <div class="field"><label>Phone Number</label><input name="phone" type="tel" class="input" value="${esc(c.phone)}" required /></div>
        <div class="field"><label>WhatsApp Link</label><input name="whatsappUrl" class="input" value="${esc(c.whatsappUrl || normalizeWaLink("", c.phone))}" placeholder="https://wa.me/91..." /></div>
      </div>
      <div class="item-actions">
        <button type="submit" class="btn btn-gold btn-sm">Save Contact</button>
        ${!c.isPrimary ? `<button type="button" class="btn btn-outline btn-sm ct-primary" data-id="${esc(c.id)}">★ Set Primary</button>` : ""}
        <button type="button" class="btn btn-outline btn-sm ct-tog" data-id="${esc(c.id)}">${c.active !== false ? "Hide" : "Show"}</button>
        <button type="button" class="btn btn-danger btn-sm ct-del" data-id="${esc(c.id)}">Delete</button>
        <a href="${esc(normalizeWaLink(c.whatsappUrl, c.phone))}" target="_blank" rel="noopener noreferrer" class="btn btn-wa btn-sm">Test WA ↗</a>
      </div>
    </form>`
    )
    .join("");

  grid.querySelectorAll(".contact-edit-form").forEach((f) => {
    const id = f.getAttribute("data-id");
    f.addEventListener("submit", (e) => {
      e.preventDefault();
      const store = window.VidhikaStore.loadData();
      const item = store.contacts.find((x) => x.id === id);
      if (!item) return;
      item.name = f.name.value.trim();
      item.role = f.role.value.trim();
      item.phone = f.phone.value.trim();
      item.whatsappUrl = normalizeWaLink(f.whatsappUrl.value, item.phone);
      if (item.isPrimary) {
        store.settings.ownerName = item.name;
        store.settings.ownerPhone = item.phone;
        store.settings.ownerRole = item.role || store.settings.ownerRole;
        store.settings.whatsappNumber = item.whatsappUrl.replace(/\D/g, "");
        store.settings.phoneDisplay = `${item.phone} (${item.name})`;
      }
      window.VidhikaStore.saveData(store);
      showToast("Contact updated live!");
      renderAll();
    });
  });

  grid.querySelectorAll(".ct-primary").forEach((b) =>
    b.addEventListener("click", () => {
      const id = b.getAttribute("data-id");
      const store = window.VidhikaStore.loadData();
      store.contacts.forEach((c) => {
        c.isPrimary = c.id === id;
        if (c.isPrimary) {
          c.active = true;
          store.settings.ownerName = c.name;
          store.settings.ownerPhone = c.phone;
          store.settings.whatsappNumber = normalizeWaLink(c.whatsappUrl, c.phone).replace(/\D/g, "");
          store.settings.phoneDisplay = `${c.phone} (${c.name})`;
        }
      });
      window.VidhikaStore.saveData(store);
      showToast("Primary contact updated!");
      renderAll();
    })
  );

  grid.querySelectorAll(".ct-tog").forEach((b) =>
    b.addEventListener("click", () => {
      const id = b.getAttribute("data-id");
      const store = window.VidhikaStore.loadData();
      const item = store.contacts.find((x) => x.id === id);
      if (!item) return;
      item.active = item.active === false;
      window.VidhikaStore.saveData(store);
      showToast(item.active ? "Contact visible on website" : "Contact hidden from website");
      renderAll();
    })
  );

  grid.querySelectorAll(".ct-del").forEach((b) =>
    b.addEventListener("click", () => {
      const id = b.getAttribute("data-id");
      const store = window.VidhikaStore.loadData();
      store.contacts = store.contacts.filter((x) => x.id !== id);
      if (store.contacts.length && !store.contacts.some((c) => c.isPrimary)) {
        store.contacts[0].isPrimary = true;
      }
      window.VidhikaStore.saveData(store);
      showToast("Contact deleted");
      renderAll();
    })
  );
}

function renderAll() {
  const data = window.VidhikaStore.loadData();
  renderDashboard(data);
  renderLeads(data);
  renderDispatch(data);
  renderPolicies(data);
  renderFinance(data);
  renderContacts(data);
  renderMediaAndPillars(data);
  renderRoutesAndTours(data);
  renderPromos(data);
  renderPlansAndFaqs(data);
  renderReviews(data);
  renderSettings(data);
}

document.addEventListener("DOMContentLoaded", () => {
  // Theme restore
  if (localStorage.getItem("vidhika_admin_theme") === "dark") {
    document.body.classList.add("theme-dark");
    document.getElementById("themeToggleBtn").textContent = "☀️ Light Mode";
  }
  document.getElementById("themeToggleBtn").addEventListener("click", () => {
    const dark = document.body.classList.toggle("theme-dark");
    localStorage.setItem("vidhika_admin_theme", dark ? "dark" : "light");
    document.getElementById("themeToggleBtn").textContent = dark ? "☀️ Light Mode" : "🌙 Dark Mode";
  });

  // Auth gate is managed securely by firebase-sync.js (Firebase Email/Password Auth + users/{uid}.role == 'admin')
  window.addEventListener("vidhika:cloud-sync", () => {
    renderAll();
    updateBillPreview();
  });

  // Default dates in India time (Asia/Kolkata)
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
  document.getElementById("bDate").value = today;
  document.getElementById("fnDate").value = today;
  document.getElementById("polExp").value = today;

  renderAll();
  updateBillPreview();

  // Navigation
  document.querySelector(".sidebar-brand")?.addEventListener("click", () => {
    switchSection("dashboard");
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
  document.querySelectorAll("[data-section], [data-goto]").forEach((b) =>
    b.addEventListener("click", () => switchSection(b.getAttribute("data-section") || b.getAttribute("data-goto")))
  );

  // Leads view toggle & filters
  document.querySelectorAll("[data-lead-view]").forEach((b) =>
    b.addEventListener("click", () => {
      leadViewMode = b.getAttribute("data-lead-view");
      document.querySelectorAll("[data-lead-view]").forEach((x) => x.classList.toggle("active", x === b));
      renderLeads(window.VidhikaStore.loadData());
    })
  );
  ["leadSearch", "leadTypeFilter", "leadStatusFilter"].forEach((id) => {
    document.getElementById(id)?.addEventListener("input", () => renderLeads(window.VidhikaStore.loadData()));
    document.getElementById(id)?.addEventListener("change", () => renderLeads(window.VidhikaStore.loadData()));
  });

  // Manual lead
  const mBox = document.getElementById("manualLeadBox");
  document.getElementById("addManualLeadBtn").addEventListener("click", () => (mBox.style.display = mBox.style.display === "none" ? "block" : "none"));
  document.getElementById("cancelManualLeadBtn").addEventListener("click", () => (mBox.style.display = "none"));
  document.getElementById("manualLeadForm").addEventListener("submit", (e) => {
    e.preventDefault();
    window.VidhikaStore.addLead({
      type: document.getElementById("mlType").value,
      name: document.getElementById("mlName").value.trim(),
      phone: document.getElementById("mlPhone").value.trim(),
      summary: document.getElementById("mlSummary").value.trim(),
      detail: document.getElementById("mlDetail").value.trim(),
    });
    e.target.reset();
    mBox.style.display = "none";
    showToast("Booking added");
    renderAll();
  });

  // Export CSVs (Leads, Policies, Cashbook)
  document.getElementById("exportCsvTopBtn").addEventListener("click", () => {
    downloadFile("vidhika-leads.csv", window.VidhikaStore.exportCsv(window.VidhikaStore.loadData().leads), "text/csv;charset=utf-8;");
    showToast("Leads CSV exported");
  });
  document.getElementById("exportPoliciesCsvBtn")?.addEventListener("click", () => {
    downloadFile("vidhika-policies.csv", window.VidhikaStore.exportPoliciesCsv(window.VidhikaStore.loadData().policies), "text/csv;charset=utf-8;");
    showToast("Policies CSV exported");
  });
  document.getElementById("exportFinanceCsvBtn")?.addEventListener("click", () => {
    downloadFile("vidhika-cashbook.csv", window.VidhikaStore.exportFinanceCsv(window.VidhikaStore.loadData().finance), "text/csv;charset=utf-8;");
    showToast("Cashbook CSV exported");
  });

  // Owner quick save inside Cars & Drivers
  document.getElementById("ownerQuickForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const s = window.VidhikaStore.loadData();
    s.settings.ownerName = document.getElementById("oqName").value.trim();
    s.settings.ownerPhone = document.getElementById("oqPhone").value.trim();
    s.settings.ownerRole = document.getElementById("oqRole").value.trim();
    s.settings.secondaryName = document.getElementById("oqSecName")?.value.trim() || "";
    s.settings.secondaryPhone = document.getElementById("oqSecPhone")?.value.trim() || "";
    syncPrimaryContactFromSettings(s);
    window.VidhikaStore.saveData(s);
    showToast("Booking contacts saved!");
    renderAll();
    updateBillPreview();
  });

  // Add New Car to Fleet (supports preset OR direct photo upload!)
  document.getElementById("addCarForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const s = window.VidhikaStore.loadData();
    const id = window.VidhikaStore.uid("car");
    const name = document.getElementById("ncName").value.trim();
    const shortLabel = document.getElementById("ncShort").value.trim();
    const plateNo = document.getElementById("ncPlate").value.trim();
    const driverName = document.getElementById("ncDriver").value.trim() || s.settings.ownerName || "PRAGNESH";
    const driverPhone = document.getElementById("ncDriverPhone").value.trim() || s.settings.ownerPhone || "+91 7990776975";
    const oneWay = Number(document.getElementById("ncOneWay").value || s.settings.rateOneWay || 20);
    const round = Number(document.getElementById("ncRound").value || s.settings.rateRoundTrip || 18);
    const drop = Number(document.getElementById("ncDrop").value || s.settings.rateAirportDrop || 35);
    let image = document.getElementById("ncPhoto").value || "assets/dzire.webp?v=2";
    const file = document.getElementById("ncPhotoFile")?.files?.[0];
    if (file) {
      try {
        image = await window.VidhikaStore.compressImageFile(file, 800, 0.78, false);
      } catch {
        showToast("Could not read uploaded photo, using preset");
      }
    }
    s.fleet.push({
      id,
      type: document.getElementById("ncType").value.trim() || "AC Cab",
      name,
      shortLabel,
      models: `${document.getElementById("ncFuel").value.trim()} · ${document.getElementById("ncSeats").value.trim()}`,
      image,
      rate: oneWay,
      rateRoundTrip: round,
      rateAirportDrop: drop,
      rateAirportPickup: Number(s.settings.rateAirportPickup || 45),
      localBase: 2500,
      seats: document.getElementById("ncSeats").value.trim() || "6 Passengers",
      luggage: "3–4 Bags",
      ac: "Chilled AC",
      bestFor: "Family & Outstation",
      plateNo,
      fuel: document.getElementById("ncFuel").value.trim() || "CNG / Petrol",
      driverName,
      driverPhone,
      active: true,
    });
    s.drivers.push({
      id: window.VidhikaStore.uid("drv"),
      name: driverName,
      phone: driverPhone,
      carId: id,
      carLabel: plateNo ? `${name} (${plateNo})` : name,
      status: "Free",
    });
    if (!window.VidhikaStore.saveData(s)) {
      showToast("Storage full! Try a smaller car photo.");
      return;
    }
    e.target.reset();
    showToast(`${name} added to live website!`);
    renderAll();
  });

  // Reset all media photos to defaults
  document.getElementById("resetMediaBtn")?.addEventListener("click", () => {
    const s = window.VidhikaStore.loadData();
    s.media = JSON.parse(JSON.stringify(window.VidhikaStore.DEFAULT_DATA.media));
    window.VidhikaStore.saveData(s);
    showToast("All photos reset to default");
    renderAll();
  });

  // Save Service Pillar text & bullets
  document.getElementById("pillarsForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const lines = (id) =>
      document
        .getElementById(id)
        .value.split("\n")
        .map((x) => x.trim())
        .filter(Boolean);
    const s = window.VidhikaStore.loadData();
    s.pillars = {
      insBadge: document.getElementById("plInsBadge").value.trim(),
      insTitle: document.getElementById("plInsTitle").value.trim(),
      insDesc: document.getElementById("plInsDesc").value.trim(),
      insBullets: lines("plInsBullets"),
      trvBadge: document.getElementById("plTrvBadge").value.trim(),
      trvTitle: document.getElementById("plTrvTitle").value.trim(),
      trvDesc: document.getElementById("plTrvDesc").value.trim(),
      trvBullets: lines("plTrvBullets"),
    };
    window.VidhikaStore.saveData(s);
    showToast("Service cards updated!");
    renderAll();
  });

  // Add driver
  document.getElementById("addDriverForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const s = window.VidhikaStore.loadData();
    s.drivers.push({ id: window.VidhikaStore.uid("drv"), name: document.getElementById("ndName").value.trim(), phone: document.getElementById("ndPhone").value.trim(), carLabel: document.getElementById("ndCar").value.trim(), status: "Free" });
    window.VidhikaStore.saveData(s);
    e.target.reset();
    showToast("Driver added");
    renderAll();
  });

  // Add policy
  document.getElementById("addPolicyForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    let fileData = "";
    let fileName = "";
    let fileType = "";
    const file = document.getElementById("polFile")?.files?.[0];
    if (file) {
      if (file.size > 1.6 * 1024 * 1024) {
        showToast("Policy file too large for preview storage (max ~1.5 MB)");
        return;
      }
      try {
        fileData = await new Promise((resolve, reject) => {
          const r = new FileReader();
          r.onload = () => resolve(String(r.result || ""));
          r.onerror = () => reject(new Error("read_error"));
          r.readAsDataURL(file);
        });
        fileName = file.name;
        fileType = file.type || "application/octet-stream";
      } catch {
        showToast("Could not read policy file");
        return;
      }
    }
    const created = window.VidhikaStore.addPolicyAlert({
      holder: document.getElementById("polHolder").value.trim(),
      phone: document.getElementById("polPhone").value.trim(),
      dob: document.getElementById("polDob")?.value || "",
      vehicleOrMember: document.getElementById("polVeh").value.trim(),
      insurer: document.getElementById("polInsurer").value.trim() || "—",
      type: document.getElementById("polType").value.trim() || "Motor Policy",
      premium: Number(document.getElementById("polPrem").value || 0),
      expiryDate: document.getElementById("polExp").value,
      claimStatus: document.getElementById("polClaim")?.value || "Active",
      fileData,
      fileName,
      fileType,
    });
    e.target.reset();
    showToast(`Policy ${created.id} saved (${fileName ? "file attached" : "summary ready"})`);
    renderAll();
  });

  // Bill generator live preview + Copy + A4 Print / Save PDF
  document.getElementById("bDriverSelect")?.addEventListener("change", () => {
    syncBillDriverFields(false);
    updateBillPreview();
  });
  [
    "bDocType", "bDate", "bInvNo", "bPayMode",
    "bCarName", "bCarPlate", "bDriverName", "bDriverPhone",
    "bClient", "bPhone", "bDesc", "bTime",
    "bKm", "bRate", "bExtras", "bAllow", "bAdv", "bNotes",
    "bDutyStart", "bDutyEnd", "bStartKm", "bEndKm", "bFuel",
    "bOwnerName", "bOwnerPhone", "bEmail", "bAddress",
  ].forEach((id) => {
    document.getElementById(id)?.addEventListener("input", updateBillPreview);
    document.getElementById(id)?.addEventListener("change", updateBillPreview);
  });
  document.getElementById("copyBillTextBtn")?.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(latestBillText);
      showToast("Bill text copied for WhatsApp!");
    } catch {
      showToast("Copy failed — select text manually");
    }
  });
  document.getElementById("printBillBtn").addEventListener("click", () => {
    const m = getBillModel();
    const safeFile = `VIDHIKA-${m.invNo}-${m.client}`.replace(/[^a-zA-Z0-9-]+/g, "-").replace(/-+/g, "-").slice(0, 64);
    const sheetHtml = renderBillSheetHtml(m);
    const printCss = `
      @page { size: A4 portrait; margin: 10mm; }
      * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
      html, body { margin: 0; padding: 0; background: #fff; color: #16181f; font-family: "Inter", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; line-height: 1.45; }
      body { padding: 4px; }
      .bill-sheet { max-width: 790px; margin: 0 auto; border: 1px solid #dfd7c7; border-radius: 10px; overflow: hidden; background: #fff; }
      .bill-top-stripe { height: 8px; background: linear-gradient(90deg, #111318 0 60%, #e0a300 60% 100%); }
      .bill-inner { padding: 28px 30px 22px; }
      .bill-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 18px; padding-bottom: 18px; border-bottom: 1.5px solid #ebe4d6; }
      .bill-brand { display: flex; align-items: flex-start; gap: 14px; }
      .bill-logo { height: 58px; width: auto; max-width: 148px; object-fit: contain; display: block; flex-shrink: 0; }
      .bill-brand-name { font-size: 1.3rem; font-weight: 900; letter-spacing: 0.03em; color: #111318; line-height: 1.1; }
      .bill-brand-sub { font-size: 0.72rem; font-weight: 700; letter-spacing: 0.09em; text-transform: uppercase; color: #a17400; margin-top: 2px; }
      .bill-brand-meta { font-size: 0.78rem; color: #4d5360; margin-top: 6px; line-height: 1.45; }
      .bill-doc-meta { text-align: right; flex-shrink: 0; }
      .bill-doc-badge { display: inline-block; background: #111318; color: #f5b301; font-size: 0.72rem; font-weight: 800; letter-spacing: 0.1em; text-transform: uppercase; padding: 6px 13px; border-radius: 6px; border: 1px solid #f5b301; }
      .bill-meta-lines { margin-top: 10px; font-size: 0.8rem; color: #4d5360; display: grid; gap: 3px; }
      .bill-meta-lines strong { color: #111318; font-weight: 700; }
      .bill-status-pill { display: inline-block; margin-top: 7px; font-size: 0.68rem; font-weight: 800; letter-spacing: 0.07em; text-transform: uppercase; padding: 3px 10px; border-radius: 999px; }
      .bill-status-paid { background: #e8f7ef; color: #146c43; border: 1px solid #b6e3c8; }
      .bill-status-adv { background: #fff4d6; color: #8c6200; border: 1px solid #efd382; }
      .bill-status-due { background: #fdecec; color: #9c2222; border: 1px solid #f1c0c0; }
      .bill-info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin: 18px 0; }
      .bill-info-card { background: #faf7f0; border: 1px solid #e7dfd0; border-radius: 10px; padding: 13px 15px; }
      .bill-info-kicker { font-size: 0.67rem; font-weight: 800; letter-spacing: 0.09em; text-transform: uppercase; color: #9a6e00; margin-bottom: 5px; }
      .bill-info-main { font-size: 0.96rem; font-weight: 800; color: #111318; }
      .bill-info-line { font-size: 0.8rem; color: #454b56; margin-top: 3px; word-break: break-word; }
      .bill-table-wrap { border: 1px solid #e4dccd; border-radius: 10px; overflow: hidden; margin-bottom: 18px; }
      .bill-table { width: 100%; border-collapse: collapse; font-size: 0.83rem; }
      .bill-table th { background: #111318; color: #fff; font-size: 0.68rem; letter-spacing: 0.07em; text-transform: uppercase; padding: 10px 12px; font-weight: 700; text-align: left; }
      .bill-table td { padding: 11px 12px; border-bottom: 1px solid #eee7d8; color: #1e222b; vertical-align: top; }
      .bill-table tr:last-child td { border-bottom: 0; }
      .bill-table .num { text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; }
      .bill-table .ctr { text-align: center; }
      .bill-item-title { font-weight: 700; color: #111318; }
      .bill-item-sub { font-size: 0.74rem; color: #5f6572; margin-top: 2px; }
      .bill-summary-grid { display: grid; grid-template-columns: 1.08fr 0.92fr; gap: 16px; align-items: start; margin-top: 8px; }
      .bill-words-box { background: #faf7f0; border: 1px dashed #d8ceb8; border-radius: 9px; padding: 10px 13px; font-size: 0.78rem; color: #363c46; }
      .bill-words-box strong { display: block; font-size: 0.65rem; letter-spacing: 0.08em; text-transform: uppercase; color: #9a6e00; margin-bottom: 3px; }
      .bill-terms { margin-top: 12px; font-size: 0.73rem; color: #5b616e; padding-left: 16px; display: grid; gap: 3px; }
      .bill-totals { border: 1px solid #e4dccd; border-radius: 10px; overflow: hidden; }
      .bill-tot-row { display: flex; justify-content: space-between; gap: 10px; padding: 8px 12px; font-size: 0.82rem; border-bottom: 1px solid #eee7d8; font-variant-numeric: tabular-nums; }
      .bill-tot-row:last-child { border-bottom: 0; }
      .bill-tot-grand { background: #111318; color: #fff; font-weight: 800; font-size: 0.92rem; }
      .bill-tot-grand span:last-child { color: #f5b301; }
      .bill-tot-bal { background: #fff4d6; color: #111318; font-weight: 900; font-size: 0.92rem; }
      .bill-tot-paid { background: #e8f7ef; color: #146c43; font-weight: 900; font-size: 0.9rem; }
      .bill-log-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; margin-bottom: 16px; }
      .bill-log-box { border: 1px solid #d9d0be; border-radius: 8px; padding: 10px 12px; background: #fff; min-height: 56px; }
      .bill-log-label { font-size: 0.66rem; font-weight: 800; letter-spacing: 0.07em; text-transform: uppercase; color: #7a5c00; }
      .bill-log-val { font-size: 0.88rem; font-weight: 700; color: #111318; margin-top: 8px; min-height: 20px; border-bottom: 1px dotted #c5bba5; }
      .bill-sign-row { display: grid; grid-template-columns: 1.2fr 0.8fr; gap: 18px; align-items: end; margin-top: 26px; padding-top: 16px; border-top: 1.5px solid #ebe4d6; }
      .bill-sign-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-top: 30px; padding-top: 16px; border-top: 1.5px solid #ebe4d6; text-align: center; }
      .bill-sign-line { border-top: 1px solid #2b2f38; padding-top: 6px; margin-top: 34px; font-size: 0.76rem; font-weight: 700; color: #111318; }
      .bill-sign-sub { font-size: 0.7rem; color: #636976; }
      .bill-foot-strip { background: #111318; color: #d8dce4; padding: 10px 30px; font-size: 0.72rem; display: flex; justify-content: space-between; gap: 10px; }
      .bill-foot-strip strong { color: #f5b301; }
      .bill-plate-badge { display: inline-block; margin-top: 4px; padding: 2px 9px; border-radius: 5px; background: #fff4d6; border: 1.2px solid #d49d00; color: #111318; font-size: 0.74rem; font-weight: 800; letter-spacing: 0.06em; font-variant-numeric: tabular-nums; }
      .print-toolbar { max-width: 790px; margin: 12px auto 0; text-align: right; font-size: 0.76rem; color: #666; }
      @media print { .print-toolbar { display: none; } body { padding: 0; } .bill-sheet { border: 0; border-radius: 0; max-width: 100%; } }
    `;
    const w = window.open("", "_blank", "width=880,height=920");
    if (!w) { showToast("Allow popups to print / save PDF"); return; }
    w.document.open();
    w.document.write(
      `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8" /><title>${esc(safeFile)}</title><style>${printCss}</style></head>` +
      `<body>${sheetHtml}<div class="print-toolbar">Tip: In print dialog choose <strong>Save as PDF</strong> &amp; enable <strong>Background graphics</strong>.</div></body></html>`
    );
    w.document.close();
    const triggerPrint = () => {
      if (w.__vidPrinted) return;
      w.__vidPrinted = true;
      try { w.focus(); w.print(); } catch {}
    };
    const img = w.document.querySelector(".bill-logo");
    if (img && !img.complete) {
      img.addEventListener("load", () => setTimeout(triggerPrint, 80));
      img.addEventListener("error", triggerPrint);
      setTimeout(triggerPrint, 600);
    } else {
      setTimeout(triggerPrint, 180);
    }
  });

  // Finance entry
  document.getElementById("addFinanceForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const s = window.VidhikaStore.loadData();
    s.finance.unshift({
      id: window.VidhikaStore.uid("fn"),
      kind: document.getElementById("fnKind").value,
      category: document.getElementById("fnCat").value.trim(),
      amount: Number(document.getElementById("fnAmt").value),
      date: document.getElementById("fnDate").value,
      note: document.getElementById("fnNote").value.trim(),
    });
    window.VidhikaStore.saveData(s);
    e.target.reset();
    document.getElementById("fnDate").value = today;
    showToast("Entry recorded");
    renderAll();
  });

  // Routes, Tours, Promos, Plans, FAQs, Reviews
  document.getElementById("addRouteForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const from = document.getElementById("nrFrom").value.trim();
    const to = document.getElementById("nrTo").value.trim();
    const km = Number(document.getElementById("nrKm").value);
    const s = window.VidhikaStore.loadData();
    s.routes.push({ id: window.VidhikaStore.uid("rt"), from, to, km, label: `${from} ↔ ${to}` });
    window.VidhikaStore.saveData(s);
    e.target.reset();
    showToast("Route added");
    renderAll();
  });

  document.getElementById("addPkgForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const s = window.VidhikaStore.loadData();
    const presetVal = document.getElementById("tkPhoto")?.value || "assets/dwarka.webp?v=2";
    const urlVal = (document.getElementById("tkPhotoUrl")?.value || "").trim();
    let image = urlVal || presetVal;
    const file = document.getElementById("tkPhotoFile")?.files?.[0];
    if (file) {
      try {
        image = await window.VidhikaStore.compressImageFile(file, 820, 0.78, false);
      } catch {
        showToast("Could not read uploaded photo, using preset");
        image = urlVal || presetVal;
      }
    }
    s.tourPackages.push({
      id: window.VidhikaStore.uid("tp"),
      title: document.getElementById("tkTitle").value.trim(),
      duration: document.getElementById("tkDur").value.trim(),
      startPrice: Number(document.getElementById("tkPrice").value) || 0,
      route: document.getElementById("tkRoute").value.trim(),
      highlights: document.getElementById("tkHigh").value.trim(),
      vehicle: (document.getElementById("tkVehicle")?.value || "").trim() || "Swift Dzire AC",
      image,
      active: true,
    });
    if (!window.VidhikaStore.saveData(s)) {
      showToast("Storage full — try a smaller photo");
      return;
    }
    e.target.reset();
    showToast("Tour package added!");
    renderAll();
  });

  document.getElementById("addPromoForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const s = window.VidhikaStore.loadData();
    s.promoCodes.push({
      id: window.VidhikaStore.uid("pr"),
      code: document.getElementById("pcCode").value.trim().toUpperCase(),
      type: document.getElementById("pcType").value,
      value: Number(document.getElementById("pcVal").value),
      active: true,
    });
    window.VidhikaStore.saveData(s);
    e.target.reset();
    showToast("Promo code created");
    renderAll();
  });

  document.getElementById("addPlanForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const title = document.getElementById("npTitle").value.trim();
    const s = window.VidhikaStore.loadData();
    s.insurancePlans.push({ id: window.VidhikaStore.uid("pl"), title, category: document.getElementById("npCategory").value, icon: "shield", description: document.getElementById("npDesc").value.trim(), ctaLabel: "Get Quote →", quoteValue: title, active: true });
    window.VidhikaStore.saveData(s);
    e.target.reset();
    showToast("Plan added");
    renderAll();
  });

  document.getElementById("addFaqForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const s = window.VidhikaStore.loadData();
    s.faqs.push({ id: window.VidhikaStore.uid("fq"), q: document.getElementById("fqQ").value.trim(), a: document.getElementById("fqA").value.trim() });
    window.VidhikaStore.saveData(s);
    e.target.reset();
    showToast("FAQ added");
    renderAll();
  });

  document.getElementById("addReviewForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const s = window.VidhikaStore.loadData();
    s.testimonials.unshift({ id: window.VidhikaStore.uid("rv"), name: document.getElementById("ntName").value.trim(), role: document.getElementById("ntRole").value.trim(), rating: Number(document.getElementById("ntRating").value), quote: document.getElementById("ntQuote").value.trim() });
    window.VidhikaStore.saveData(s);
    e.target.reset();
    showToast("Review added");
    renderAll();
  });

  // Add Contact
  document.getElementById("addContactForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const s = window.VidhikaStore.loadData();
    s.contacts = Array.isArray(s.contacts) ? s.contacts : [];
    const name = document.getElementById("ctName").value.trim();
    const role = document.getElementById("ctRole").value.trim() || "Booking & Enquiry";
    const phone = document.getElementById("ctPhone").value.trim();
    const whatsappUrl = normalizeWaLink(document.getElementById("ctWaUrl").value, phone);
    const makePrimary = Boolean(document.getElementById("ctPrimary")?.checked) || s.contacts.length === 0;
    if (makePrimary) {
      s.contacts.forEach((c) => { c.isPrimary = false; });
      s.settings.ownerName = name;
      s.settings.ownerPhone = phone;
      s.settings.ownerRole = role;
      s.settings.whatsappNumber = whatsappUrl.replace(/\D/g, "");
      s.settings.phoneDisplay = `${phone} (${name})`;
    }
    s.contacts.push({
      id: window.VidhikaStore.uid("ct"),
      name,
      role,
      phone,
      whatsappUrl,
      isPrimary: makePrimary,
      active: true,
    });
    window.VidhikaStore.saveData(s);
    e.target.reset();
    showToast("Contact added live!");
    renderAll();
  });

  // Save Settings
  document.getElementById("settingsForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const s = window.VidhikaStore.loadData();
    s.settings = {
      ...s.settings,
      noticeBar: document.getElementById("stNotice").value.trim(),
      ownerName: document.getElementById("stOwnerName").value.trim(),
      ownerPhone: document.getElementById("stOwnerPhone").value.trim(),
      ownerRole: document.getElementById("stOwnerRole").value.trim(),
      phoneDisplay: document.getElementById("stPhone").value.trim(),
      whatsappNumber: document.getElementById("stWhatsapp").value.replace(/\D/g, ""),
      email: document.getElementById("stEmail").value.trim(),
      hours: document.getElementById("stHours").value.trim(),
      address: document.getElementById("stAddress").value.trim(),
      instagramUrl: safeUrl(document.getElementById("stInstagram")?.value, s.settings.instagramUrl || "https://www.instagram.com/vidhika_tour?jplx=MWhzd3l4cmtmZDFmZg=="),
      mapUrl: safeUrl(document.getElementById("stMapUrl")?.value, s.settings.mapUrl || "https://maps.app.goo.gl/gbgRyTEWZZVWjrAJ6"),
      driverAllowancePerDay: Number(document.getElementById("stAllow").value || 300),
      minKmPerDay: Number(document.getElementById("stMinKm").value || 300),
      rateOneWay: Number(document.getElementById("stRateOne")?.value || 20),
      rateRoundTrip: Number(document.getElementById("stRateRound")?.value || 18),
      rateAirportDrop: Number(document.getElementById("stRateDrop")?.value || 35),
      rateAirportPickup: Number(document.getElementById("stRatePick")?.value || 45),
      nightExtraPerKm: Number(document.getElementById("stRateNight")?.value || 2),
      mottoGu: document.getElementById("stMotto")?.value.trim() || "સુરક્ષિત • આરામદાયક • વિશ્વાસપાત્ર",
      heroTitleEn: document.getElementById("stTitleEn").value.trim(),
      heroTitleGu: document.getElementById("stTitleGu").value.trim(),
      heroDescEn: document.getElementById("stDescEn").value.trim(),
      heroDescGu: document.getElementById("stDescGu").value.trim(),
      footerNote: document.getElementById("stFooter").value.trim(),
    };
    syncPrimaryContactFromSettings(s);
    window.VidhikaStore.saveData(s);
    showToast("Settings saved!");
    renderAll();
  });

  // Backup / Restore / Reset
  document.getElementById("exportJsonBtn").addEventListener("click", () => {
    downloadFile("vidhika-backup-v2.json", JSON.stringify(window.VidhikaStore.loadData(), null, 2), "application/json");
    showToast("Backup downloaded");
  });
  document.getElementById("importJsonInput").addEventListener("change", (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > 5 * 1024 * 1024) {
      showToast("Backup file too large (max 5 MB)");
      e.target.value = "";
      return;
    }
    const r = new FileReader();
    r.onload = () => {
      try {
        const parsed = JSON.parse(String(r.result));
        const clean = window.VidhikaStore.validateBackup(parsed);
        if (clean) {
          window.VidhikaStore.saveData(clean);
          showToast("Validated backup restored!");
          renderAll();
        } else showToast("Invalid backup schema — import blocked");
      } catch {
        showToast("Failed to parse JSON");
      }
    };
    r.readAsText(f);
    e.target.value = "";
  });
  document.getElementById("resetDataBtn").addEventListener("click", () => {
    if (confirm("Reset website catalog defaults (rates, routes, tours, plans, FAQs, reviews, photos)? Your live leads, policies, finance & drivers will be preserved.")) {
      const cur = window.VidhikaStore.loadData();
      const fresh = JSON.parse(JSON.stringify(window.VidhikaStore.DEFAULT_DATA));
      ["leads", "policies", "finance", "drivers"].forEach((k) => {
        if (Array.isArray(cur[k])) fresh[k] = cur[k];
      });
      window.VidhikaStore.saveData(fresh);
      showToast("Website defaults restored (customer records kept)");
      renderAll();
    }
  });

  window.addEventListener("storage", (e) => {
    if (e.key === window.VidhikaStore.STORAGE_KEY) {
      renderAll();
      showToast("Live update received!");
    }
  });
});
