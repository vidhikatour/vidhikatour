/* =========================================================
   VIDHIKA v4 — Website Interactive Controller
   Official Rate Card: One Way ₹20 · Round Trip ₹18 ·
   Airport Drop ₹35 · Airport Pickup ₹45 · Night +₹2/km
   ========================================================= */

let currentLang = (function () {
  try { return localStorage.getItem("vidhika_lang") === "gu" ? "gu" : "en"; } catch { return "en"; }
})();
let activeInsuranceFilter = "all";
let appliedPromo = null;
let selectedRateVehicleId = "";

const ICON_MAP = {
  car: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 17h14M6 12l2-5h8l2 5M5 12h14v5H5z"/><circle cx="8" cy="17" r="1.5"/><circle cx="16" cy="17" r="1.5"/></svg>`,
  taxi: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="7" width="18" height="10" rx="2"/><path d="M8 7V5h8v2M7 17v2M17 17v2"/></svg>`,
  heart: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 21s-7-4.5-9-9a5.5 5.5 0 0 1 9-6 5.5 5.5 0 0 1 9 6c-2 4.5-9 9-9 9z"/></svg>`,
  shield: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3l7 3v6c0 4.5-3 7.8-7 9-4-1.2-7-4.5-7-9V6l7-3z"/><path d="M9 12l2 2 4-4"/></svg>`,
  plane: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4 20-7z"/></svg>`,
  home: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 10l9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>`,
  clock: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>`,
  doc: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M9 15l2 2 4-4"/></svg>`,
};

const STATIC_I18N = {
  en: {
    navServices: "Services",
    navFleet: "Rates",
    navTours: "Tours",
    navInsurance: "Insurance",
    navTrack: "Track",
    navFaq: "FAQ",
    navContact: "Contact",
    navCta: "Book / Quote",
    heroCtaTaxi: "Book Taxi Now",
    heroCtaIns: "Get Insurance Quote",
    metricOneWay: "One Way",
    metricRound: "Round Trip",
    metricCab: "Direct Booking",
    tabTaxi: "Book a Taxi",
    tabIns: "Insurance Quote",
    fleetTitle: "Transparent Per-KM Taxi Rates",
  },
  gu: {
    navServices: "સેવા",
    navFleet: "ભાવ",
    navTours: "ટૂર",
    navInsurance: "વીમો",
    navTrack: "ટ્રેક",
    navFaq: "પ્રશ્નો",
    navContact: "સંપર્ક",
    navCta: "બુકિંગ / કોટ",
    heroCtaTaxi: "ટેક્સી બુક કરો",
    heroCtaIns: "વીમા કોટ મેળવો",
    metricOneWay: "વન વે",
    metricRound: "રાઉન્ડ ટ્રીપ",
    metricCab: "સીધો સંપર્ક",
    tabTaxi: "ટેક્સી બુકિંગ",
    tabIns: "વીમા કોટ",
    fleetTitle: "સ્પષ્ટ અને પારદર્શક પ્રતિ-KM ટેક્સી ભાવ",
  },
};

const esc = (v) => window.VidhikaStore.escapeHtml(v);
const getData = () => window.VidhikaStore.loadData();

function applySettings() {
  const { settings, media, pillars } = getData();
  const isGu = currentLang === "gu";
  const notice = document.getElementById("siteNotice");
  if (notice) {
    const t = (settings.noticeBar || "").trim();
    notice.textContent = t;
    notice.hidden = !t;
  }
  const setText = (sel, val) => {
    const el = document.querySelector(sel);
    if (el && val !== undefined) el.textContent = val;
  };
  const setImg = (id, src) => {
    const el = document.getElementById(id);
    if (el && src) el.src = resolveMedia(src);
  };

  // Sync ALL editable photos (swap to crisp white/gold logo in Night Mode & always in dark footer)
  if (media) {
    const mLogo = String(media.logo || "").split("?")[0];
    const isDefaultLogo = !mLogo || mLogo === "assets/logo.png" || mLogo === "assets/logo.webp" || mLogo === "assets/logo-footer.webp";
    const isDarkNow = Boolean(window.VidhikaTheme?.isDark?.() || document.body.classList.contains("theme-dark"));
    if (isDefaultLogo) {
      setImg("headerLogoImg", isDarkNow ? "assets/logo-footer.webp?v=2" : "assets/logo.webp?v=2");
    } else {
      setImg("headerLogoImg", media.logo);
    }
    const footLogo = document.getElementById("footerLogoImg");
    if (footLogo) {
      footLogo.src = isDefaultLogo ? "assets/logo-footer.webp?v=2" : resolveMedia(media.logo);
    }
    setImg("heroBgImg", media.hero);
    setImg("insPillarImg", media.insurance);
    setImg("trvPillarImg", media.travel);
  }

  // Sync editable Pillar cards
  if (pillars) {
    const checkSvg = `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M20 6L9 17l-5-5"/></svg>`;
    setText("#insPillarBadge", `🛡️ ${pillars.insBadge || "VIDHIKA Insurance"}`);
    setText("#insPillarTitle", pillars.insTitle);
    setText("#insPillarDesc", pillars.insDesc);
    const insUl = document.getElementById("insPillarList");
    if (insUl) {
      insUl.innerHTML = (pillars.insBullets || []).filter(Boolean).map((b) => `<li>${checkSvg} ${esc(b)}</li>`).join("");
    }
    setText("#trvPillarBadge", `🚕 ${pillars.trvBadge || "VIDHIKA Tour & Travel"}`);
    setText("#trvPillarTitle", pillars.trvTitle);
    setText("#trvPillarDesc", pillars.trvDesc);
    const trvUl = document.getElementById("trvPillarList");
    if (trvUl) {
      trvUl.innerHTML = (pillars.trvBullets || []).filter(Boolean).map((b) => `<li>${checkSvg} ${esc(b)}</li>`).join("");
    }
  }

  setText('[data-i18n="heroTagline"]', isGu ? settings.taglineGu : settings.taglineEn);
  setText('[data-i18n="heroTitle"]', isGu ? settings.heroTitleGu : settings.heroTitleEn);
  setText('[data-i18n="heroDesc"]', isGu ? settings.heroDescGu : settings.heroDescEn);
  setText('[data-i18n="fleetTitle"]', STATIC_I18N[currentLang].fleetTitle);
  setText("#contactEmailText", settings.email);
  const emailLink = document.getElementById("contactEmailMailto");
  if (emailLink && settings.email) emailLink.href = `mailto:${settings.email}`;
  const cleanAddr = window.VidhikaStore.cleanAddress ? window.VidhikaStore.cleanAddress(settings.address) : settings.address;
  setText("#contactAddressText", cleanAddr);
  setText("#contactHoursText", settings.hours ? ` (${settings.hours})` : "");
  setText("#footerNoteText", settings.footerNote);
  const safeMapUrl = window.VidhikaStore.sanitizeUrl(settings.mapUrl, "https://maps.app.goo.gl/gbgRyTEWZZVWjrAJ6");
  const safeIgUrl = window.VidhikaStore.sanitizeUrl(settings.instagramUrl, "https://www.instagram.com/vidhika_tour?jplx=MWhzd3l4cmtmZDFmZg==");
  ["contactMapLink", "footerMapLink"].forEach((id) => {
    const el = document.getElementById(id);
    if (el && safeMapUrl) el.href = safeMapUrl;
  });
  ["contactInstagramLink", "footerInstagramLink"].forEach((id) => {
    const el = document.getElementById(id);
    if (el && safeIgUrl) el.href = safeIgUrl;
  });
  const activeVeh = getSelectedVehicle();
  const activeRates = getVehicleRates(activeVeh, settings);
  setText("#heroOneWayMetric", `₹${activeRates.one}/km`);
  setText("#heroRoundMetric", `₹${activeRates.round}/km`);

  const activeContacts = getActiveContacts();
  const primary = activeContacts.find((c) => c.isPrimary) || activeContacts[0] || {
    name: settings.ownerName || "Pragnesh Sodhaparmar",
    role: settings.ownerRole || "Founder · Booking & Insurance Advisory",
    phone: settings.ownerPhone || "+91 7990776975",
    whatsappUrl: `https://wa.me/${(settings.whatsappNumber || "917990776975").replace(/\D/g, "")}`,
  };
  const primaryWaBase = resolveWaBase(primary);
  const primaryTel = telHref(primary.phone);

  // Contact section heading
  const headingEl = document.getElementById("contactHeadingText");
  if (headingEl) {
    headingEl.textContent =
      activeContacts.length === 1
        ? `Talk Directly to ${primary.name}`
        : activeContacts.length > 1
          ? `Talk Directly to Our Team`
          : `Contact VIDHIKA`;
  }

  // Contact cards list with clickable Call + WhatsApp icon right next to the number
  const cardsEl = document.getElementById("contactCardsList");
  if (cardsEl) {
    const waSvg = `<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5.1-1.3A10 10 0 1 0 12 2zm5.6 14.2c-.2.6-1.4 1.2-1.9 1.3-.5.1-1.1.1-1.8-.1-.4-.1-1-.3-1.7-.6-3-1.3-4.9-4.3-5-4.5-.2-.2-1.2-1.6-1.2-3 0-1.4.7-2.1 1-2.4.2-.2.5-.3.8-.3h.5c.2 0 .4 0 .6.5.2.5.8 1.9.9 2 .1.1.1.3 0 .5-.1.2-.2.3-.3.5-.1.1-.3.3-.4.4-.2.2-.3.3-.1.6.2.3.8 1.4 1.8 2.2 1.2 1.1 2.2 1.4 2.6 1.6.3.1.5.1.7-.1.2-.2.8-.9 1-1.2.2-.3.4-.2.7-.1.3.1 1.8.8 2.1 1 .3.1.5.2.6.4.1.2.1.9-.1 1.5z"/></svg>`;
    const phSvg = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`;
    cardsEl.innerHTML = activeContacts
      .map((c) => {
        const waHref = resolveWaBase(c);
        return `
      <div class="contact-person-card">
        <div class="contact-person-meta">
          <strong>${esc(c.name)}</strong>
          <small>${esc(c.role || "Booking & Enquiry")}</small>
        </div>
        <div class="contact-person-actions">
          <a href="${esc(telHref(c.phone))}" class="contact-phone-pill" aria-label="Call ${esc(c.name)} at ${esc(c.phone)}">
            ${phSvg}<span>${esc(c.phone)}</span>
          </a>
          <a href="${esc(waHref)}" target="_blank" rel="noopener noreferrer" class="contact-wa-icon-btn" title="WhatsApp ${esc(c.name)} (${esc(c.phone)})" aria-label="Chat with ${esc(c.name)} on WhatsApp">
            ${waSvg}
          </a>
        </div>
      </div>`;
      })
      .join("");
  }

  // Dock motto & Policy hint
  const dockMotto = document.getElementById("dockMottoContacts");
  if (dockMotto) {
    const phMini = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" style="vertical-align:-2px;margin-right:4px;color:var(--gold-deep);"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`;
    dockMotto.innerHTML = phMini + activeContacts.map((c) => `${esc(c.phone)} · ${esc(c.name)}`).join(" &nbsp;|&nbsp; ");
  }
  const polHint = document.getElementById("policyContactHint");
  if (polHint) {
    polHint.innerHTML = activeContacts
      .map((c) => `WhatsApp &amp; Call: <code>${esc(c.phone)}</code> · ${esc(c.name)}`)
      .join("<br/>");
  }

  // Footer contact list (clean phone links only — WhatsApp stays in header & Contact card)
  const footList = document.getElementById("footerContactsList");
  if (footList) {
    footList.innerHTML = activeContacts
      .map((c) => `<li><a href="${esc(telHref(c.phone))}">${esc(c.name)}: <span class="nowrap">${esc(c.phone)}</span></a></li>`)
      .join("");
  }
  const waFallback = document.getElementById("openWaBtn");
  if (waFallback && (!waFallback.getAttribute("href") || waFallback.getAttribute("href") === "#")) {
    waFallback.href = primaryWaBase;
  }

  // Header WhatsApp icon & Hero/Mobile Call links
  const headerWa = document.getElementById("headerWaBtn");
  if (headerWa) {
    headerWa.href = primaryWaBase;
    headerWa.target = "_blank";
    headerWa.rel = "noopener noreferrer";
    headerWa.setAttribute("title", `WhatsApp: ${primary.phone}`);
  }
  const heroCall = document.getElementById("heroCallBtn");
  if (heroCall) heroCall.href = primaryTel;
  const callBtn = document.getElementById("mobCallBtn");
  if (callBtn) callBtn.href = primaryTel;
}

function getActiveContacts() {
  const data = getData();
  const list = Array.isArray(data.contacts) ? data.contacts.filter((c) => c && c.active !== false && c.phone) : [];
  if (list.length) return list;
  return [
    {
      id: "fallback",
      name: data.settings.ownerName || "Pragnesh Sodhaparmar",
      role: data.settings.ownerRole || "Founder · Booking & Insurance Advisory",
      phone: data.settings.ownerPhone || "+91 7990776975",
      whatsappUrl: `https://wa.me/${(data.settings.whatsappNumber || "917990776975").replace(/\D/g, "")}`,
      isPrimary: true,
      active: true,
    },
  ];
}

function extractWaDigits(urlOrPhone) {
  const d = String(urlOrPhone || "").replace(/\D/g, "");
  if (!d) return "917990776975";
  return d.length === 10 ? `91${d}` : d;
}

function resolveWaBase(contact) {
  const raw = String(contact?.whatsappUrl || "").trim();
  if (/^https:\/\/(wa\.me|api\.whatsapp\.com)\//i.test(raw)) return raw;
  return `https://wa.me/${extractWaDigits(contact?.phone)}`;
}

function telHref(phone) {
  const d = String(phone || "").replace(/\D/g, "");
  if (!d) return "tel:+917990776975";
  return `tel:+${d.length === 10 ? "91" + d : d}`;
}

function getActiveFleet() {
  const { fleet } = getData();
  return (fleet || []).filter((v) => v.active !== false);
}

function getVehicleRates(v, settings) {
  const s = settings || getData().settings || {};
  return {
    one: Number(v?.rate ?? s.rateOneWay ?? 20),
    round: Number(v?.rateRoundTrip ?? s.rateRoundTrip ?? 18),
    drop: Number(v?.rateAirportDrop ?? s.rateAirportDrop ?? 35),
    pick: Number(v?.rateAirportPickup ?? s.rateAirportPickup ?? 45),
    local: Number(v?.localBase ?? 2200),
    night: Number(s.nightExtraPerKm ?? 2),
  };
}

function getSelectedVehicle() {
  const active = getActiveFleet();
  if (!active.length) return null;
  let found = active.find((v) => v.id === selectedRateVehicleId);
  if (!found) {
    found = active[0];
    selectedRateVehicleId = found.id;
  }
  return found;
}

function setSelectedVehicle(vehicleId, opts = {}) {
  const active = getActiveFleet();
  const target = active.find((v) => v.id === vehicleId) || active[0];
  if (!target) return;
  const changed = selectedRateVehicleId !== target.id;
  selectedRateVehicleId = target.id;

  const cabSel = document.getElementById("cabType");
  if (cabSel && Array.from(cabSel.options).some((o) => o.value === target.id)) {
    cabSel.value = target.id;
  }
  renderOfficialRateCard({ animate: Boolean(opts.animate || changed) });
  renderRoutesTable({ animate: Boolean(opts.animate || changed) });
  renderPackages({ animate: Boolean(opts.animate || changed) });
  updateFare();
  window.VidhikaI18n?.apply(currentLang);

  if (opts.toast) {
    const r = getVehicleRates(target, getData().settings);
    showUiToast(`✓ ${target.shortLabel || target.name}: ₹${r.one} / ₹${r.round} / ₹${r.drop} / ₹${r.pick} per km`);
  }
}

function resolveMedia(src) {
  const s = String(src || "").trim();
  if (!s) return "";
  const mapped = (window.__VID_MEDIA && window.__VID_MEDIA[s]) || s;
  const webp = window.VidhikaStore.toWebpAsset ? window.VidhikaStore.toWebpAsset(mapped) : mapped;
  return window.VidhikaStore.sanitizeUrl ? window.VidhikaStore.sanitizeUrl(webp, "") : webp;
}

function getVehiclePhoto(v, slot) {
  const { media } = getData();
  if (!v) return resolveMedia(slot === "travel" ? media?.travel || "assets/travel.webp?v=2" : media?.hero || "assets/hero.webp?v=2");
  const isBaseDzire = v.id === "dzire";
  if (slot === "hero" && isBaseDzire && media?.hero) return resolveMedia(media.hero);
  if (slot === "travel" && isBaseDzire && media?.travel) return resolveMedia(media.travel);
  return resolveMedia(v.image || (v.id === "ertiga" ? "assets/ertiga.webp?v=2" : "assets/dzire.webp?v=2"));
}

function syncCarVisuals(vehicle, opts = {}) {
  const { settings } = getData();
  const v = vehicle || getSelectedVehicle();
  if (!v) return;
  const r = getVehicleRates(v, settings);
  const vName = v.shortLabel || v.name || "Swift Dzire";
  const heroImg = document.getElementById("heroBgImg");
  if (heroImg) {
    const nextHero = getVehiclePhoto(v, "hero");
    if (nextHero && heroImg.src !== nextHero) {
      heroImg.src = nextHero;
      heroImg.alt = `${v.name} — ${v.models || v.type || "AC Taxi"}`;
      if (opts.animate) {
        heroImg.classList.remove("car-swap");
        void heroImg.offsetWidth;
        heroImg.classList.add("car-swap");
      }
    }
  }
  const heroTitle = document.getElementById("heroCarTitle");
  if (heroTitle) heroTitle.textContent = `${vName} · ${v.seats || v.type || "AC Taxi"}`;
  const heroSub = document.getElementById("heroCarSubtitle");
  if (heroSub) heroSub.textContent = `₹${r.one}/km One Way · ₹${r.round}/km Round Trip`;

  const trvImg = document.getElementById("trvPillarImg");
  if (trvImg) {
    const nextTrv = getVehiclePhoto(v, "travel");
    if (nextTrv && trvImg.src !== nextTrv) {
      trvImg.src = nextTrv;
      trvImg.alt = `${v.name} AC Taxi for outstation and holiday tours`;
      if (opts.animate) {
        trvImg.classList.remove("car-swap");
        void trvImg.offsetWidth;
        trvImg.classList.add("car-swap");
      }
    }
  }

  // Highlight the matching card inside the Fleet section
  document.querySelectorAll("#fleetGrid .fleet-photo-card").forEach((card) => {
    const on = card.getAttribute("data-vehicle-id") === v.id;
    card.classList.toggle("is-selected", on);
    let badge = card.querySelector(".fleet-selected-badge");
    if (on && !badge) {
      badge = document.createElement("span");
      badge.className = "fleet-selected-badge";
      badge.textContent = "✓ Selected";
      card.querySelector(".fleet-photo-wrap")?.appendChild(badge);
    } else if (!on && badge) {
      badge.remove();
    }
  });
}

function renderVehicleSwitchers() {
  const { settings } = getData();
  const active = getActiveFleet();
  const current = getSelectedVehicle();
  const baseCar = active[0];
  const baseOne = baseCar ? Number(baseCar.rate ?? settings.rateOneWay ?? 20) : Number(settings.rateOneWay ?? 20);

  const heroTabs = document.getElementById("heroVehicleTabs");
  if (heroTabs) {
    heroTabs.innerHTML = active
      .map((v) => {
        const r = getVehicleRates(v, settings);
        const isAct = current && v.id === current.id;
        const thumb = resolveMedia(v.image || (v.id === "ertiga" ? "assets/ertiga.webp?v=2" : "assets/dzire.webp?v=2"));
        return `<button type="button" role="tab" aria-selected="${isAct}" class="hv-tab${isAct ? " is-active" : ""}" data-select-vehicle="${esc(v.id)}">
          <img class="hv-thumb" src="${esc(thumb)}" width="24" height="18" alt="" aria-hidden="true" decoding="async" />
          <span>${esc(v.shortLabel || v.name)}</span>
          <span class="hv-rate">₹${r.one}/km</span>
        </button>`;
      })
      .join("");
    heroTabs.querySelectorAll("[data-select-vehicle]").forEach((btn) => {
      btn.addEventListener("click", () => {
        setSelectedVehicle(btn.getAttribute("data-select-vehicle"), { animate: true, toast: true });
      });
    });
  }

  const renderBar = (el, mode) => {
    if (!el) return;
    el.innerHTML = active
      .map((v) => {
        const r = getVehicleRates(v, settings);
        const isAct = current && v.id === current.id;
        const isMpv = /ertiga|mpv|suv|innova|6\+1|7-seat/i.test(`${v.id} ${v.type} ${v.name} ${v.seats}`);
        const diff = r.one - baseOne;
        const badgeText = isAct ? `✓ ₹${mode === "tours" ? r.round : r.one}/km` : diff > 0 ? `+₹${diff}/km` : `₹${mode === "tours" ? r.round : r.one}/km`;
        const thumb = resolveMedia(v.image || (v.id === "ertiga" ? "assets/ertiga.webp?v=2" : "assets/dzire.webp?v=2"));
        const metaText =
          mode === "routes"
            ? `${v.seats || "AC Cab"} · One Way ₹${r.one} · Round ₹${r.round}`
            : mode === "tours"
              ? `${v.seats || "AC Cab"} · Round Trip ₹${r.round}/km`
              : `${v.seats || "AC Cab"} · ₹${r.one} / ₹${r.round} / ₹${r.drop} / ₹${r.pick}`;
        return `<button type="button" role="tab" aria-selected="${isAct}" class="rv-tab${isMpv ? " is-mpv" : ""}${isAct ? " is-active" : ""}" data-select-vehicle="${esc(v.id)}">
          <div class="rv-left">
            <img class="rv-thumb" src="${esc(thumb)}" width="54" height="40" alt="${esc(v.name)}" loading="lazy" decoding="async" />
            <div>
              <span class="rv-name">${esc(v.shortLabel || v.name)}</span>
              <span class="rv-meta">${esc(metaText)}</span>
            </div>
          </div>
          <span class="rv-pill">${esc(badgeText)}</span>
        </button>`;
      })
      .join("");
    el.querySelectorAll("[data-select-vehicle]").forEach((btn) => {
      btn.addEventListener("click", () => {
        setSelectedVehicle(btn.getAttribute("data-select-vehicle"), { animate: true, toast: true });
      });
    });
  };

  renderBar(document.getElementById("rateVehicleTabs"), "rates");
  renderBar(document.getElementById("routesVehicleTabs"), "routes");
  renderBar(document.getElementById("toursVehicleTabs"), "tours");
}

function renderOfficialRateCard(opts = {}) {
  const { settings } = getData();
  const activeVehicle = getSelectedVehicle();
  const rates = getVehicleRates(activeVehicle, settings);
  const vName = activeVehicle ? activeVehicle.shortLabel || activeVehicle.name : "Swift Dzire";
  const rOne = rates.one;
  const rRound = rates.round;
  const rDrop = rates.drop;
  const rPick = rates.pick;
  const rNight = rates.night;

  // Keep Hero quick metrics + car photos synced with the selected vehicle
  syncCarVisuals(activeVehicle, opts);
  const heroOne = document.getElementById("heroOneWayMetric");
  const heroRound = document.getElementById("heroRoundMetric");
  if (heroOne) {
    heroOne.textContent = `₹${rOne}/km`;
    if (opts.animate) {
      heroOne.classList.remove("rate-pop");
      void heroOne.offsetWidth;
      heroOne.classList.add("rate-pop");
    }
  }
  if (heroRound) {
    heroRound.textContent = `₹${rRound}/km`;
    if (opts.animate) {
      heroRound.classList.remove("rate-pop");
      void heroRound.offsetWidth;
      heroRound.classList.add("rate-pop");
    }
  }

  renderVehicleSwitchers();

  const grid = document.getElementById("officialRateGrid");
  if (grid) {
    const tiles = [
      {
        mode: "oneway",
        label: "One Way",
        price: rOne,
        color: "ic-amber",
        svg: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M13 6l6 6-6 6"/></svg>`,
      },
      {
        mode: "round",
        label: "Round Trip",
        price: rRound,
        color: "ic-emerald",
        svg: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 2l4 4-4 4"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>`,
      },
      {
        mode: "airport_drop",
        label: "Airport Drop",
        price: rDrop,
        color: "ic-sky",
        svg: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 22h20"/><path d="M6.36 17.4L4 17l-2-4 1.1-.55a2 2 0 0 1 1.8 0l.17.1a2 2 0 0 0 1.8 0L8 12 5 6l.9-.45a2 2 0 0 1 2.09.2l4.02 3a2 2 0 0 0 2.1.2l4.19-2.06a2.41 2.41 0 0 1 1.73-.17L21 7a1.4 1.4 0 0 1 .87 1.99l-.38.76c-.23.46-.6.84-1.07 1.08L7.58 17.2a2 2 0 0 1-1.22.18Z"/></svg>`,
      },
      {
        mode: "airport_pickup",
        label: "Airport Pickup",
        price: rPick,
        color: "ic-violet",
        svg: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 22h20"/><path d="M3.77 10.77L2 9l2-4.5 1.1.55c.55.28.9.84.9 1.45s.35 1.17.9 1.45L8 8.5l3-6 1.05.53a2 2 0 0 1 1.09 1.52l.72 5.4a2 2 0 0 0 1.09 1.52l4.4 2.2c.42.22.78.55 1.01.96l.6 1.03c.49.88-.06 1.98-1.06 2.1l-1.18.15c-.47.06-.95-.02-1.37-.24L4.29 11.15a2 2 0 0 1-.52-.38Z"/></svg>`,
      },
    ];
    const currentMode = document.getElementById("tripType")?.value || "oneway";
    grid.innerHTML = tiles
      .map(
        (t) => `
      <button type="button" class="rate-tile${t.mode === currentMode ? " is-selected" : ""}" data-rate-mode="${t.mode}" aria-label="Select ${esc(vName)} ${t.label} rate ₹${t.price} per km">
        <span class="rt-icon-badge ${t.color}" aria-hidden="true">${t.svg}</span>
        <div class="rt-label">${t.label}</div>
        <div class="rt-price${opts.animate ? " rate-pop" : ""}">₹${t.price}</div>
        <div class="rt-unit">per km · ${esc(vName)}</div>
        <div class="rt-tap-hint">${t.mode === currentMode ? "✓ Selected" : "Tap to select →"}</div>
      </button>`
      )
      .join("");

    grid.querySelectorAll(".rate-tile").forEach((tile) => {
      tile.addEventListener("click", () => {
        const mode = tile.getAttribute("data-rate-mode");
        const tripSel = document.getElementById("tripType");
        if (tripSel) tripSel.value = mode;
        const cabSel = document.getElementById("cabType");
        if (cabSel && activeVehicle) cabSel.value = activeVehicle.id;
        grid.querySelectorAll(".rate-tile").forEach((b) => {
          const on = b === tile;
          b.classList.toggle("is-selected", on);
          const hint = b.querySelector(".rt-tap-hint");
          if (hint) hint.textContent = on ? "✓ Selected" : "Tap to select →";
        });
        toggleTripModeFields();
        updateFare();
        switchWidgetTab("taxi");
        const dock = document.querySelector(".booking-dock");
        if (dock) {
          dock.classList.remove("pulse-focus");
          void dock.offsetWidth;
          dock.classList.add("pulse-focus");
        }
        document.getElementById("quick-booking")?.scrollIntoView({ behavior: "smooth", block: "center" });
        const label = tile.querySelector(".rt-label")?.textContent || mode;
        const price = tile.querySelector(".rt-price")?.textContent || "";
        showUiToast(`✓ ${vName} — ${label} selected (${price}/km)`);
      });
    });
  }
  const nightPill = document.getElementById("rcNightPill");
  if (nightPill) nightPill.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" style="vertical-align:-2px;margin-right:4px;color:var(--gold-deep);"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg><strong>Night Charge:</strong> Applicable rate + ₹${rNight}/km extra`;
  const motto = document.getElementById("rateMotto");
  if (motto) motto.textContent = settings.mottoGu || "સુરક્ષિત • આરામદાયક • વિશ્વાસપાત્ર";
  const finalNote = document.getElementById("rcFinalNote");
  if (finalNote && settings.finalFareNote) finalNote.textContent = `📌 ${settings.finalFareNote}`;

  const contactsEl = document.getElementById("rateContacts");
  if (contactsEl) {
    const activeContacts = getActiveContacts();
    contactsEl.innerHTML = activeContacts
      .map(
        (c, i) =>
          `<a href="${esc(telHref(c.phone))}" class="btn ${i === 0 ? "btn-gold" : "btn-outline-light"} btn-sm">📞 ${esc(c.phone)} ${esc(c.name)}</a>`
      )
      .join("");
  }

  // Update trip dropdown option labels dynamically for the selected vehicle
  const tripSel = document.getElementById("tripType");
  if (tripSel) {
    const val = tripSel.value;
    tripSel.innerHTML = `
      <option value="oneway">One Way (₹${rOne}/km)</option>
      <option value="round">Round Trip (₹${rRound}/km)</option>
      <option value="multiday">Multi-Day Tour (₹${rRound}/km)</option>
      <option value="airport_drop">Airport Drop (₹${rDrop}/km)</option>
      <option value="airport_pickup">Airport Pickup (₹${rPick}/km)</option>
    `;
    if (Array.from(tripSel.options).some((o) => o.value === val)) tripSel.value = val;
  }
}

function renderFleet() {
  const { fleet, settings } = getData();
  const active = fleet.filter((v) => v.active !== false);

  const select = document.getElementById("cabType");
  if (select) {
    const prev = select.value;
    select.innerHTML = active
      .map(
        (v) =>
          `<option value="${esc(v.id)}" data-oneway="${Number(v.rate ?? settings.rateOneWay ?? 20)}" data-round="${Number(v.rateRoundTrip ?? settings.rateRoundTrip ?? 18)}" data-drop="${Number(v.rateAirportDrop ?? settings.rateAirportDrop ?? 35)}" data-pickup="${Number(v.rateAirportPickup ?? settings.rateAirportPickup ?? 45)}" data-local="${Number(v.localBase || 2200)}">${esc(v.shortLabel || v.name)}</option>`
      )
      .join("");
    if (active.some((v) => v.id === prev)) select.value = prev;
  }

  const grid = document.getElementById("fleetGrid");
  if (grid) {
    grid.className = "fleet-showcase-grid" + (active.length === 1 ? " single" : active.length > 2 ? " many" : "");
    grid.innerHTML = active
      .map((v) => {
        const imgSrc = resolveMedia(v.image || (v.id === "ertiga" ? "assets/ertiga.webp?v=2" : "assets/dzire.webp?v=2"));
        const isSel = getSelectedVehicle()?.id === v.id;
        const r1 = Number(v.rate ?? settings.rateOneWay ?? 20);
        const r2 = Number(v.rateRoundTrip ?? settings.rateRoundTrip ?? 18);
        const rDrop = Number(v.rateAirportDrop ?? settings.rateAirportDrop ?? 35);
        const rPick = Number(v.rateAirportPickup ?? settings.rateAirportPickup ?? 45);
        const plateClean = window.VidhikaStore.cleanPlateNo ? window.VidhikaStore.cleanPlateNo(v.plateNo) : "";
        return `
      <article class="fleet-photo-card${isSel ? " is-selected" : ""}" data-vehicle-id="${esc(v.id)}">
        <div class="fleet-photo-wrap">
          <img src="${esc(imgSrc)}" width="960" height="540" alt="${esc(v.name)}" loading="lazy" decoding="async" />
          ${plateClean ? `<span class="fleet-plate-badge">${esc(plateClean)}</span>` : ""}
          ${isSel ? `<span class="fleet-selected-badge">✓ Selected</span>` : ""}
        </div>
        <div class="fleet-body">
          <div class="fleet-head">
            <div>
              <div class="fleet-type">${esc(v.type)}</div>
              <h3>${esc(v.name)}</h3>
              <div class="fleet-models">${esc(v.models)}</div>
            </div>
            <div class="fleet-price">
              <strong>₹${r1}</strong>
              <span>One Way / km</span>
            </div>
          </div>
          <div class="fleet-spec-pills">
            <div><span>Round Trip</span><strong>₹${r2}/km</strong></div>
            <div><span>Airport Drop / Pick</span><strong>₹${rDrop} / ₹${rPick}</strong></div>
            <div><span>Seating</span><strong>${esc(v.seats)}</strong></div>
            <div><span>Luggage &amp; Fuel</span><strong>${esc(v.luggage)} · ${esc(v.fuel || "CNG/Petrol")}</strong></div>
          </div>
          ${v.driverName ? `<div class="driver-chip"><span class="driver-label">🧑‍✈️ Driver: <strong>${esc(v.driverName)}</strong></span>${v.driverPhone ? `<span class="driver-sep" aria-hidden="true">·</span><a href="${esc(telHref(v.driverPhone))}" class="driver-phone-link">${esc(v.driverPhone)}</a>` : ""}</div>` : ""}
          <button type="button" class="btn btn-gold btn-block" data-book-vehicle="${esc(v.id)}">Book ${esc(v.shortLabel || v.name)}</button>
        </div>
      </article>`;
      })
      .join("");

    grid.querySelectorAll("[data-book-vehicle]").forEach((btn) => {
      btn.addEventListener("click", () => {
        setSelectedVehicle(btn.getAttribute("data-book-vehicle"), { animate: true, toast: true });
        switchWidgetTab("taxi");
        document.getElementById("quick-booking")?.scrollIntoView({ behavior: "smooth" });
      });
    });
  }
  updateFare();
}

function renderRoutesTable(opts = {}) {
  const { routes, settings } = getData();
  const activeVeh = getSelectedVehicle();
  const rates = getVehicleRates(activeVeh, settings);
  const vName = activeVeh ? activeVeh.shortLabel || activeVeh.name : "Swift Dzire";
  const rOne = rates.one;
  const rRound = rates.round;
  const sub = document.getElementById("routesSubtitle");
  if (sub) {
    sub.textContent = `Showing ${vName} estimates (One Way ₹${rOne}/km · Round Trip ₹${rRound}/km, exact 2× KM). Tap Book to pre-fill the calculator.`;
  }
  const tbody = document.getElementById("routesTableBody");
  if (!tbody) return;
  const popCls = opts.animate ? ' class="rate-pop"' : "";

  tbody.innerHTML = routes
    .map((r) => {
      const km = Number(r.km);
      const roundBilledKm = km * 2;
      return `
      <tr>
        <td><strong>${esc(r.label || `${r.from} ↔ ${r.to}`)}</strong></td>
        <td>${km} km</td>
        <td${popCls}>₹${(km * rOne).toLocaleString("en-IN")}</td>
        <td${popCls}>₹${(roundBilledKm * rRound).toLocaleString("en-IN")} <small style="display:block;font-size:0.72rem;color:var(--muted);">${roundBilledKm} km (2×${km})</small></td>
        <td><button type="button" class="btn btn-gold btn-sm route-book-btn" data-from="${esc(r.from)}" data-to="${esc(r.to)}" data-km="${km}">Book →</button></td>
      </tr>`;
    })
    .join("");

  tbody.querySelectorAll(".route-book-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const trCity = (val) => (currentLang === "gu" && window.VidhikaI18n ? window.VidhikaI18n.tr(val, "gu") : val);
      document.getElementById("pickupCity").value = trCity(btn.getAttribute("data-from") || "");
      document.getElementById("dropCity").value = trCity(btn.getAttribute("data-to") || "");
      document.getElementById("estKm").value = btn.getAttribute("data-km");
      document.getElementById("tripType").value = "oneway";
      toggleTripModeFields();
      updateFare();
      switchWidgetTab("taxi");
      document.getElementById("quick-booking")?.scrollIntoView({ behavior: "smooth" });
    });
  });
}

function renderPackages(opts = {}) {
  const { tourPackages, settings } = getData();
  const grid = document.getElementById("packagesGrid");
  if (!grid) return;

  const active = getActiveFleet();
  const activeVeh = getSelectedVehicle();
  const baseCar = active[0];
  const baseRound = baseCar ? Number(baseCar.rateRoundTrip ?? settings.rateRoundTrip ?? 18) : Number(settings.rateRoundTrip ?? 18);
  const vehRates = getVehicleRates(activeVeh, settings);
  const roundDiff = vehRates.round - baseRound;
  const minKmPerDay = Number(settings.minKmPerDay ?? 300);
  const vLabel = activeVeh ? `${activeVeh.shortLabel || activeVeh.name} AC` : "Swift Dzire AC";

  const sub = document.getElementById("toursSubtitle");
  if (sub) {
    sub.textContent =
      roundDiff > 0
        ? `Showing ${vLabel} estimates (Round Trip ₹${vehRates.round}/km · +₹${roundDiff}/km over base). Customize stops anytime.`
        : `Showing ${vLabel} estimates (Round Trip ₹${vehRates.round}/km). Switch to Ertiga MPV below for 6–7 seater estimates.`;
  }

  const popCls = opts.animate ? ' class="rate-pop"' : "";

  grid.innerHTML = tourPackages
    .filter((p) => p.active !== false)
    .map((p) => {
      const rawImg = p.image || "assets/dwarka.webp?v=2";
      const imgSrc = resolveMedia(rawImg);
      const dayMatch = String(p.duration || "").match(/(\d+)\s*day/i);
      const days = Math.max(1, dayMatch ? Number(dayMatch[1]) : 1);
      // Match the official Multi-Day calculator formula exactly (days × minKmPerDay × roundRate)
      const billedKm = days * minKmPerDay;
      const formulaPrice = billedKm * vehRates.round;
      const vehDisplay = activeVeh && activeVeh.id !== (baseCar?.id || "dzire") ? vLabel : p.vehicle || vLabel;
      return `
    <article class="package-card">
      <div class="pkg-media">
        <img src="${esc(imgSrc)}" width="900" height="506" alt="${esc(p.title)}" loading="lazy" decoding="async" />
        <span class="pkg-badge">${esc(p.duration)}</span>
      </div>
      <div class="pkg-body">
        <div class="pkg-duration">${esc(vehDisplay)}</div>
        <h3>${esc(p.title)}</h3>
        <div class="pkg-route">${esc(p.route)}</div>
        <p>${esc(p.highlights)}</p>
        <div class="pkg-footer">
          <div class="pkg-price">
            <span>Starts from</span>
            <strong${popCls}>₹${formulaPrice.toLocaleString("en-IN")}</strong>
            <small class="pkg-car-diff">${days}d × ${minKmPerDay} km/d (${billedKm} km) · ₹${vehRates.round}/km</small>
          </div>
          <button type="button" class="btn btn-dark btn-sm pkg-book-btn" data-pkg="${esc(p.title)}" data-days="${days}">Inquire →</button>
        </div>
      </div>
    </article>`;
    })
    .join("");

  grid.querySelectorAll(".pkg-book-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const trCity = (val) => (currentLang === "gu" && window.VidhikaI18n ? window.VidhikaI18n.tr(val, "gu") : val);
      const pickupEl = document.getElementById("pickupCity");
      if (pickupEl && !pickupEl.value.trim()) pickupEl.value = trCity("Ahmedabad");
      document.getElementById("dropCity").value = trCity(btn.getAttribute("data-pkg") || "");
      document.getElementById("tripType").value = "multiday";
      const daysInput = document.getElementById("tourDays");
      if (daysInput) daysInput.value = btn.getAttribute("data-days") || "2";
      toggleTripModeFields();
      updateFare();
      window.VidhikaI18n?.apply(currentLang);
      switchWidgetTab("taxi");
      document.getElementById("quick-booking")?.scrollIntoView({ behavior: "smooth" });
    });
  });
}

function renderInsurance() {
  const { insurancePlans } = getData();
  const grid = document.getElementById("insuranceGrid");
  if (!grid) return;
  const list = insurancePlans.filter(
    (p) => p.active !== false && (activeInsuranceFilter === "all" || p.category === activeInsuranceFilter)
  );
  const colorMap = { car: "ic-amber", taxi: "ic-dark", clock: "ic-sky", doc: "ic-emerald", shield: "ic-emerald", heart: "ic-violet", home: "ic-amber", plane: "ic-sky" };
  grid.innerHTML = list
    .map(
      (p) => `
    <article class="service-card">
      <div class="icon-box ${colorMap[p.icon] || "ic-amber"}">${ICON_MAP[p.icon] || ICON_MAP.shield}</div>
      <h3>${esc(p.title)}</h3>
      <p>${esc(p.description)}</p>
      <button type="button" class="card-link" data-quote="${esc(p.quoteValue)}">${esc(p.ctaLabel || "Get Quote →")}</button>
    </article>`
    )
    .join("");
  grid.querySelectorAll("[data-quote]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const val = btn.getAttribute("data-quote");
      const policy = document.getElementById("policyType");
      if (policy && Array.from(policy.options).some((o) => o.value === val)) policy.value = val;
      switchWidgetTab("insurance");
      document.getElementById("quick-booking")?.scrollIntoView({ behavior: "smooth" });
    });
  });
}

function renderTestimonials() {
  const { testimonials } = getData();
  const grid = document.getElementById("testimonialsGrid");
  if (!grid) return;
  grid.innerHTML = testimonials
    .map((t) => {
      const s = Math.min(5, Math.max(1, Number(t.rating || 5)));
      return `
      <article class="quote-card">
        <div class="stars">${"★".repeat(s)}${"☆".repeat(5 - s)}</div>
        <blockquote>“${esc(t.quote)}”</blockquote>
        <div class="quote-author">${esc(t.name)}</div>
        <div class="quote-role">${esc(t.role)}</div>
      </article>`;
    })
    .join("");
}

function renderFaqs() {
  const { faqs } = getData();
  const list = document.getElementById("faqList");
  if (!list) return;
  list.innerHTML = faqs
    .map(
      (f, i) => `
    <div class="faq-item ${i === 0 ? "open" : ""}">
      <button type="button" class="faq-q" id="faq-btn-${i}" aria-expanded="${i === 0 ? "true" : "false"}" aria-controls="faq-ans-${i}"><span>${esc(f.q)}</span><span aria-hidden="true">+</span></button>
      <div class="faq-a" id="faq-ans-${i}" role="region" aria-labelledby="faq-btn-${i}">${esc(f.a)}</div>
    </div>`
    )
    .join("");
  list.querySelectorAll(".faq-q").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.closest(".faq-item");
      const isOpen = item.classList.toggle("open");
      btn.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });
  });
}

function toggleTripModeFields() {
  const mode = document.getElementById("tripType").value;
  const daysGrp = document.getElementById("daysGroup");
  const kmGrp = document.getElementById("kmGroup");
  const kmLbl = document.getElementById("kmLabel");
  if (daysGrp) daysGrp.style.display = mode === "multiday" ? "flex" : "none";
  if (kmGrp) kmGrp.style.display = mode === "multiday" ? "none" : "flex";
  if (kmLbl) kmLbl.textContent = mode === "round" ? "One-Way Distance (km)" : "Distance (km)";
}

function updateFare() {
  const { settings } = getData();
  const cabSelect = document.getElementById("cabType");
  const tripSel = document.getElementById("tripType");
  let mode = tripSel ? tripSel.value : "oneway";
  if (mode === "local") {
    mode = "oneway";
    if (tripSel) tripSel.value = "oneway";
  }
  const estEl = document.getElementById("fareAmount");
  const bdEl = document.getElementById("fareBreakdown");
  if (!cabSelect || !cabSelect.selectedOptions.length || !estEl) return;

  const opt = cabSelect.selectedOptions[0];
  const isNight = Boolean(document.getElementById("nightToggle")?.checked);
  const nightAdd = isNight ? Number(settings.nightExtraPerKm ?? 2) : 0;

  const baseOne = Number(opt.getAttribute("data-oneway") || settings.rateOneWay || 20);
  const baseRound = Number(opt.getAttribute("data-round") || settings.rateRoundTrip || 18);
  const baseDrop = Number(opt.getAttribute("data-drop") || settings.rateAirportDrop || 35);
  const basePick = Number(opt.getAttribute("data-pickup") || settings.rateAirportPickup || 45);
  if (tripSel) {
    const labels = {
      oneway: `One Way (₹${baseOne + nightAdd}/km)`,
      round: `Round Trip (₹${baseRound + nightAdd}/km)`,
      multiday: `Multi-Day Tour (₹${baseRound + nightAdd}/km)`,
      airport_drop: `Airport Drop (₹${baseDrop + nightAdd}/km)`,
      airport_pickup: `Airport Pickup (₹${basePick + nightAdd}/km)`,
    };
    Array.from(tripSel.options).forEach((o) => {
      if (labels[o.value] && o.textContent !== labels[o.value]) o.textContent = labels[o.value];
    });
  }

  const rOne = baseOne + nightAdd;
  const rRound = baseRound + nightAdd;
  const rDrop = baseDrop + nightAdd;
  const rPick = basePick + nightAdd;

  const kmEl = document.getElementById("estKm");
  const kmRawStr = kmEl ? String(kmEl.value || "").trim() : "";
  const rawKmInput = kmRawStr === "" ? NaN : Number(kmRawStr);
  const hasValidKm = Number.isFinite(rawKmInput) && rawKmInput > 0;
  const kmClampedMax = hasValidKm && rawKmInput > 4000;
  const rawKm = hasValidKm ? Math.round(Math.min(4000, rawKmInput) * 100) / 100 : 0;
  const daysInput = Number(document.getElementById("tourDays")?.value);
  const days = Number.isFinite(daysInput) && daysInput >= 1 ? Math.min(20, Math.round(daysInput)) : 1;
  const minKmPerDay = Number(settings.minKmPerDay ?? 300);

  if (mode !== "multiday" && !hasValidKm) {
    estEl.textContent = "₹0";
    estEl.setAttribute("data-amount", "0");
    if (bdEl) {
      const promptMsg = "Enter distance (km) to calculate fare.";
      bdEl.textContent = window.VidhikaI18n ? window.VidhikaI18n.tr(promptMsg, currentLang) : promptMsg;
    }
    if (tripSel && window.VidhikaI18n && currentLang === "gu") {
      Array.from(tripSel.options).forEach((o) => {
        o.textContent = window.VidhikaI18n.tr(o.textContent, "gu");
      });
    }
    return;
  }

  const maxNote = kmClampedMax ? " (max 4000 km)" : "";
  const nightNote = isNight ? ` (incl. night +₹${nightAdd})` : "";

  let base = 0;
  let note = "";

  if (mode === "airport_drop") {
    base = rawKm * rDrop;
    note = `Airport Drop: ${rawKm} km${maxNote} × ₹${rDrop}/km${nightNote} · toll & parking extra.`;
  } else if (mode === "airport_pickup") {
    base = rawKm * rPick;
    note = `Airport Pickup: ${rawKm} km${maxNote} × ₹${rPick}/km${nightNote} · toll & parking extra.`;
  } else if (mode === "round") {
    const returnKm = Math.round(rawKm * 2 * 100) / 100;
    base = returnKm * rRound;
    note = `Round Trip: ${rawKm}×2 = ${returnKm} km${maxNote} × ₹${rRound}/km${nightNote} · allowance/toll extra.`;
  } else if (mode === "multiday") {
    const billedKm = days * minKmPerDay;
    base = billedKm * rRound;
    note = `Multi-Day: ${days}d × ${minKmPerDay} km/d = ${billedKm} km × ₹${rRound}/km${nightNote} · allowance/toll extra.`;
  } else {
    base = rawKm * rOne;
    note = `One Way: ${rawKm} km${maxNote} × ₹${rOne}/km${nightNote} · toll & parking extra.`;
  }

  let discount = 0;
  if (appliedPromo && appliedPromo.active !== false) {
    discount = appliedPromo.type === "percent" ? Math.round((base * Number(appliedPromo.value)) / 100) : Number(appliedPromo.value);
    discount = Math.min(discount, Math.round(base * 0.4));
    note += ` Promo ${appliedPromo.code}: -₹${discount.toLocaleString("en-IN")}.`;
  }

  const total = Math.max(0, Math.round(base) - discount);
  estEl.textContent = `₹${total.toLocaleString("en-IN")}`;
  estEl.setAttribute("data-amount", String(total));
  if (bdEl) bdEl.textContent = window.VidhikaI18n ? window.VidhikaI18n.tr(note, currentLang) : note;
  if (tripSel && window.VidhikaI18n && currentLang === "gu") {
    Array.from(tripSel.options).forEach((o) => {
      o.textContent = window.VidhikaI18n.tr(o.textContent, "gu");
    });
  }
}

function switchWidgetTab(tab) {
  document.querySelectorAll(".widget-tab").forEach((b) => {
    const on = b.getAttribute("data-tab") === tab;
    b.classList.toggle("active", on);
    b.setAttribute("aria-selected", on ? "true" : "false");
  });
  document.querySelectorAll(".widget-panel").forEach((p) => {
    p.classList.toggle("active", p.getAttribute("data-panel") === tab);
  });
}

function openModal(title, badge, msg) {
  const active = getActiveContacts();
  const primary = active.find((c) => c.isPrimary) || active[0];
  const cleanWa = extractWaDigits(resolveWaBase(primary));
  document.getElementById("modalTitle").textContent = title;
  document.getElementById("modalBadge").textContent = badge;
  document.getElementById("modalSummary").textContent = msg;
  document.getElementById("openWaBtn").href = `https://wa.me/${cleanWa}?text=${encodeURIComponent(msg)}`;
  document.getElementById("copyMsgBtn").textContent = "Copy";
  document.getElementById("confirmModal").classList.add("open");
}

function printBookingSlip(summary) {
  const active = getActiveContacts();
  const contactLine = active.map((c) => `${c.phone} ${c.name}`).join(" | ");
  const w = window.open("", "_blank", "width=600,height=640");
  if (!w) return;
  w.document.open();
  w.document.write(
    "<!DOCTYPE html><html><head><title>VIDHIKA Booking Slip</title>" +
      "<style>body{font-family:system-ui,sans-serif;padding:32px;color:#111;}h1{margin:0 0 4px;font-size:24px;}small{color:#666;}pre{background:#f7f4ec;border:1px solid #e5dfd2;padding:18px;border-radius:10px;white-space:pre-wrap;font-family:inherit;line-height:1.7;margin:20px 0;}.bar{height:6px;background:repeating-linear-gradient(90deg,#f5b301 0 16px,#111 16px 32px);margin-bottom:20px;}<\/style>" +
      "<\/head><body><div class=\"bar\"></div><h1>VIDHIKA</h1><small>INSURANCE | TOUR &amp; TRAVEL — સુરક્ષિત • આરામદાયક • વિશ્વાસપાત્ર</small>" +
      `<pre>${esc(summary)}</pre><small>Booking &amp; Enquiry: ${esc(contactLine)}</small>` +
      "<\/body><\/html>"
  );
  w.document.close();
  w.focus();
  setTimeout(() => { try { w.print(); } catch {} }, 150);
}

function renderAll() {
  applySettings();
  renderOfficialRateCard();
  renderFleet();
  renderRoutesTable();
  renderPackages();
  renderInsurance();
  renderTestimonials();
  renderFaqs();
  document.querySelectorAll(".lang-btn").forEach((b) => b.classList.toggle("active", b.getAttribute("data-lang") === currentLang));
  window.VidhikaI18n?.apply(currentLang);
}

document.addEventListener("DOMContentLoaded", () => {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const dEl = document.getElementById("tripDate");
  if (dEl) {
    dEl.value = tomorrow.toISOString().split("T")[0];
    dEl.min = new Date().toISOString().split("T")[0];
  }
  const eaDate = document.getElementById("eaDate");
  if (eaDate) eaDate.value = new Date(Date.now() + 86400000 * 14).toISOString().split("T")[0];

  renderAll();

  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      currentLang = btn.getAttribute("data-lang") === "gu" ? "gu" : "en";
      try { localStorage.setItem("vidhika_lang", currentLang); } catch {}
      document.documentElement.lang = currentLang;
      const dict = STATIC_I18N[currentLang];
      document.querySelectorAll("[data-i18n]").forEach((el) => {
        const k = el.getAttribute("data-i18n");
        if (dict[k]) el.textContent = dict[k];
      });
      renderAll();
      // Ensure Hero/Services/Dock/Promo match exact language cleanly
      const promoMsg = document.getElementById("promoMsg");
      if (promoMsg && promoMsg.getAttribute("data-en-msg")) {
        const raw = promoMsg.getAttribute("data-en-msg");
        promoMsg.textContent = window.VidhikaI18n ? window.VidhikaI18n.tr(raw, currentLang) : raw;
      }
      window.VidhikaI18n?.apply(currentLang);
    });
  });

  document.querySelectorAll(".widget-tab").forEach((b) => b.addEventListener("click", () => switchWidgetTab(b.getAttribute("data-tab"))));
  document.querySelectorAll("[data-open-tab]").forEach((b) =>
    b.addEventListener("click", () => {
      switchWidgetTab(b.getAttribute("data-open-tab"));
      document.getElementById("quick-booking")?.scrollIntoView({ behavior: "smooth" });
    })
  );

  document.querySelectorAll(".filter-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      activeInsuranceFilter = tab.getAttribute("data-filter");
      document.querySelectorAll(".filter-tab").forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      renderInsurance();
      window.VidhikaI18n?.apply(currentLang);
    });
  });

  document.getElementById("tripType")?.addEventListener("change", (e) => {
    const mode = e.target.value;
    document.querySelectorAll("button.rate-tile").forEach((b) => {
      const on = b.getAttribute("data-rate-mode") === mode;
      b.classList.toggle("is-selected", on);
      const hint = b.querySelector(".rt-tap-hint");
      if (hint) hint.textContent = on ? "✓ Selected" : "Tap to select →";
    });
    toggleTripModeFields();
    updateFare();
    window.VidhikaI18n?.apply(currentLang);
  });
  document.getElementById("cabType")?.addEventListener("change", (e) => {
    setSelectedVehicle(e.target.value, { animate: true });
  });
  ["estKm", "tourDays", "nightToggle"].forEach((id) => {
    document.getElementById(id)?.addEventListener("input", updateFare);
    document.getElementById(id)?.addEventListener("change", updateFare);
  });

  document.getElementById("promoInput")?.addEventListener("input", (e) => {
    const msg = document.getElementById("promoMsg");
    if (!e.target.value.trim()) {
      appliedPromo = null;
      if (msg) {
        msg.textContent = "";
        msg.removeAttribute("data-en-msg");
        msg.className = "promo-msg";
      }
      updateFare();
    } else if (msg && msg.classList.contains("err")) {
      msg.textContent = "";
      msg.removeAttribute("data-en-msg");
      msg.className = "promo-msg";
    }
  });
  document.getElementById("applyPromoBtn")?.addEventListener("click", () => {
    const code = (document.getElementById("promoInput").value || "").trim().toUpperCase();
    const msg = document.getElementById("promoMsg");
    if (!code) {
      appliedPromo = null;
      if (msg) {
        msg.textContent = "";
        msg.removeAttribute("data-en-msg");
        msg.className = "promo-msg";
      }
      updateFare();
      return;
    }
    const found = getData().promoCodes.find((p) => p.active !== false && p.code.toUpperCase() === code);
    if (found) {
      appliedPromo = found;
      msg.className = "promo-msg";
      const rawPromo = `Applied ${found.code} (${found.type === "percent" ? found.value + "% off" : "₹" + found.value + " off"})!`;
      msg.setAttribute("data-en-msg", rawPromo);
      msg.textContent = window.VidhikaI18n ? window.VidhikaI18n.tr(rawPromo, currentLang) : rawPromo;
    } else {
      appliedPromo = null;
      msg.className = "promo-msg err";
      const rawErr = "Invalid or expired promo code.";
      msg.setAttribute("data-en-msg", rawErr);
      msg.textContent = window.VidhikaI18n ? window.VidhikaI18n.tr(rawErr, currentLang) : rawErr;
    }
    updateFare();
  });

  document.getElementById("taxiForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const tripMode = document.getElementById("tripType").value;
    const kmEl = document.getElementById("estKm");
    const kmVal = kmEl ? Number(String(kmEl.value || "").trim()) : NaN;
    if (tripMode !== "multiday" && (!Number.isFinite(kmVal) || kmVal <= 0 || kmVal > 4000)) {
      const errTxt = "Please enter valid distance (1–4000 km).";
      showUiToast(window.VidhikaI18n ? window.VidhikaI18n.tr(errTxt, currentLang) : errTxt);
      kmEl?.focus();
      return;
    }
    const trip = document.getElementById("tripType").selectedOptions[0].text;
    const cab = document.getElementById("cabType").selectedOptions[0].text;
    const from = document.getElementById("pickupCity").value.trim();
    const to = document.getElementById("dropCity").value.trim();
    const date = document.getElementById("tripDate").value;
    const time = document.getElementById("pickupTime").value || "07:00";
    const name = document.getElementById("taxiName").value.trim();
    const phone = document.getElementById("taxiPhone").value.trim();
    const fareEl = document.getElementById("fareAmount");
    const fare = fareEl.textContent;
    const estAmount = Number(fareEl.getAttribute("data-amount") || 0);
    const night = document.getElementById("nightToggle")?.checked ? " · Night (+₹2/km)" : "";
    const promo = appliedPromo ? ` · Promo: ${appliedPromo.code}` : "";

    const lead = window.VidhikaStore.addLead({
      type: "taxi",
      name,
      phone,
      pickupTime: time,
      estAmount,
      summary: `${from} → ${to} (${trip})`,
      detail: `${cab} · Date: ${date} ${time} · Est: ${fare}${night}${promo}`,
    });

    const activeContacts = getActiveContacts();
    const contactLine = activeContacts.map((c) => `${c.name} (${c.phone})`).join(" | ");
    const slip =
      `VIDHIKA Tour & Travel — Booking Request\n` +
      `Booking: ${contactLine}\n` +
      `Ref ID: ${lead.id}\n` +
      `Name: ${name}\nPhone: ${phone}\nTrip: ${trip}\nCar: ${cab}\nRoute: ${from} → ${to}\nPickup: ${date} at ${time}\nEst. Fare: ${fare}${night}${promo}\n` +
      `Note: Toll, parking, waiting & driver allowance extra.`;
    openModal("Taxi Booking Saved!", `Ref ID: ${lead.id}`, slip);
  });

  document.getElementById("insuranceForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const type = document.getElementById("policyType").value;
    const status = document.getElementById("policyStatus").value;
    const ref = document.getElementById("vehicleOrAge").value.trim() || "Not provided";
    const name = document.getElementById("insName").value.trim();
    const phone = document.getElementById("insPhone").value.trim();
    const lead = window.VidhikaStore.addLead({
      type: "insurance",
      name,
      phone,
      summary: `${type} (${status})`,
      detail: `Vehicle/Age: ${ref}`,
    });
    const slip =
      `VIDHIKA Insurance — Quote Request\nRef ID: ${lead.id}\nName: ${name}\nPhone: ${phone}\nPolicy: ${type}\nStatus: ${status}\nVehicle/Age: ${ref}`;
    openModal("Insurance Quote Saved!", `Ref ID: ${lead.id}`, slip);
  });

  document.getElementById("expiryAlertForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const holder = document.getElementById("eaName").value.trim();
    const phone = document.getElementById("eaPhone").value.trim();
    const veh = document.getElementById("eaVehicle").value.trim();
    const expiryDate = document.getElementById("eaDate").value;
    const lead = window.VidhikaStore.addLead({
      type: "insurance",
      name: holder,
      phone,
      summary: `Renewal Reminder · ${veh}`,
      detail: `Expiry Date: ${expiryDate} · Vehicle: ${veh}`,
    });
    e.target.reset();
    openModal("Renewal Reminder Saved!", lead.id, `VIDHIKA Insurance — Renewal Reminder\nRef ID: ${lead.id}\nName: ${holder}\nPhone: ${phone}\nVehicle: ${veh}\nExpiry Date: ${expiryDate}`);
  });

  document.getElementById("trackerForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const q = (document.getElementById("trackQuery").value || "").trim().toLowerCase();
    const box = document.getElementById("trackerResult");
    const match = getData().leads.find(
      (l) => l.id.toLowerCase() === q || (l.phone.replace(/\D/g, "").endsWith(q.replace(/\D/g, "")) && q.replace(/\D/g, "").length >= 6)
    );
    box.hidden = false;
    if (!match) {
      box.innerHTML = `For your privacy, bookings are kept private on our Admin desk. No matching request found on this device for "<strong>${esc(q)}</strong>". Please call or WhatsApp <strong>+91 7990776975</strong> for live status updates.`;
      return;
    }
    const steps = ["New", "Contacted", "Confirmed", "Completed"];
    const stepIdx = match.status === "Cancelled" ? -1 : Math.max(0, steps.indexOf(match.status));
    const driverClean = (match.assignedDriverPhone || "").replace(/\D/g, "");
    box.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
        <strong>${esc(match.id)} · ${esc(match.summary)}</strong>
        <span class="status-pill">${esc(match.status)}</span>
      </div>
      <div class="tracker-stepper">
        ${steps.map((st, idx) => `<div class="track-step ${idx <= stepIdx ? "done" : ""}">${st}</div>`).join("")}
      </div>
      <div style="color:#d6dae2;font-size:0.84rem;">${esc(match.detail)}${match.pickupTime ? ` · Pickup ${esc(match.pickupTime)}` : ""}</div>
      ${match.assignedDriver ? `<div style="margin-top:8px;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;"><span style="color:#ffcb2e;font-weight:700;">🧑‍✈️ ${esc(match.assignedDriver)}</span>${driverClean.length >= 10 ? `<a href="tel:+${driverClean.length === 10 ? "91" + driverClean : driverClean}" class="btn btn-gold btn-sm">Call Driver</a>` : ""}</div>` : ""}
      ${match.notes ? `<div style="margin-top:6px;color:#b9c0cc;">Note: ${esc(match.notes)}</div>` : ""}
    `;
  });

  document.getElementById("contactForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("cName").value.trim();
    const phone = document.getElementById("cPhone").value.trim();
    const service = document.getElementById("cService").value;
    const note = document.getElementById("cMsg").value.trim();
    const lead = window.VidhikaStore.addLead({ type: "contact", name, phone, summary: service, detail: note });
    openModal("Message Saved!", `Ref ID: ${lead.id}`, `VIDHIKA Inquiry\nRef: ${lead.id}\nName: ${name}\nPhone: ${phone}\nService: ${service}\nDetails: ${note}`);
    e.target.reset();
  });

  document.getElementById("modalCloseBtn")?.addEventListener("click", () => document.getElementById("confirmModal").classList.remove("open"));
  document.getElementById("confirmModal")?.addEventListener("click", (e) => {
    if (e.target.id === "confirmModal") e.target.classList.remove("open");
  });
  document.getElementById("copyMsgBtn")?.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(document.getElementById("modalSummary").textContent);
      document.getElementById("copyMsgBtn").textContent = "Copied!";
    } catch {
      document.getElementById("copyMsgBtn").textContent = "Select text";
    }
  });
  document.getElementById("printSlipBtn")?.addEventListener("click", () => {
    printBookingSlip(document.getElementById("modalSummary").textContent);
  });

  // Policy Copy Request (saved to Admin leads + pre-filled WhatsApp button; NO direct download)
  document.getElementById("policyRequestForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const resBox = document.getElementById("policyRequestResult");
    const name = (document.getElementById("prName")?.value || "").trim();
    const rawPhone = (document.getElementById("prPhone")?.value || "").trim();
    const phoneDigits = rawPhone.replace(/\D/g, "").slice(-10);
    const vehicle = (document.getElementById("prVehicle")?.value || "").trim();
    const dob = (document.getElementById("prDob")?.value || "").trim();
    const note = (document.getElementById("prNote")?.value || "").trim();

    if (name.length < 2 || phoneDigits.length < 10 || !vehicle) {
      resBox.innerHTML = `<div class="pd-error-box">Please enter your full name, a valid 10-digit mobile number, and Vehicle No. / Policy ID.</div>`;
      return;
    }

    const detailParts = [`Vehicle/Policy: ${vehicle}`];
    if (dob) detailParts.push(`DOB: ${dob}`);
    if (note) detailParts.push(`Note: ${note}`);

    const lead = window.VidhikaStore.addLead({
      type: "policy_copy",
      name,
      phone: phoneDigits,
      summary: `Policy Copy Request · ${vehicle}`,
      detail: detailParts.join(" · "),
    });

    const activeContacts = getActiveContacts();
    const primary = activeContacts.find((c) => c.isPrimary) || activeContacts[0];
    const waNum = extractWaDigits(resolveWaBase(primary));
    const waDisplay = primary.phone || "+91 7990776975";
    const waMsg = encodeURIComponent(
      `Hello VIDHIKA Insurance, I have requested my policy copy.\nRef ID: ${lead.id}\nName: ${name}\nMobile: ${phoneDigits}\nVehicle / Policy ID: ${vehicle}${dob ? `\nDOB: ${dob}` : ""}${note ? `\nNote: ${note}` : ""}`
    );

    resBox.innerHTML = `
      <div class="pd-verified-box">
        <div class="pd-verified-head">
          <strong>Request Saved · ${esc(lead.id)}</strong>
          <span class="pd-verified-badge">✓ Sent to Admin</span>
        </div>
        <div style="font-size:0.86rem;color:var(--ink-soft);margin-bottom:12px;">
          Your request is saved in our Admin desk. Tap below to send it directly on <strong>WhatsApp</strong> so we can verify and reply with your official PDF copy.
        </div>
        <a href="https://wa.me/${esc(waNum)}?text=${waMsg}" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-block" style="background:#16a34a;color:#fff;border:none;text-align:center;">
          💬 Send Request on WhatsApp (${esc(waDisplay)})
        </a>
      </div>`;

    e.target.reset();
  });

  window.addEventListener("storage", (e) => {
    if (e.key === window.VidhikaStore.STORAGE_KEY) renderAll();
  });
  window.addEventListener("vidhika:cloud-sync", () => {
    renderAll();
  });

  // Global tactile click ripple on buttons, tabs, rate tiles & mobile nav
  document.addEventListener("pointerdown", (e) => {
    const target = e.target.closest(".btn, .widget-tab, .filter-tab, button.rate-tile, .mobile-bottom-bar a, .mobile-bottom-bar button");
    if (!target) return;
    const rect = target.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height) * 0.9;
    const ripple = document.createElement("span");
    ripple.className = "click-ripple";
    ripple.style.width = `${size}px`;
    ripple.style.height = `${size}px`;
    ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
    ripple.style.top = `${e.clientY - rect.top - size / 2}px`;
    target.appendChild(ripple);
    setTimeout(() => ripple.remove(), 550);
  });

  // Accessible Email Copy button (copies exact email address and shows localized toast)
  document.getElementById("copyEmailBtn")?.addEventListener("click", async () => {
    const email = (document.getElementById("contactEmailText")?.textContent || getData().settings.email || "info@vidhikaservices.com").trim();
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      const tmp = document.createElement("textarea");
      tmp.value = email;
      tmp.setAttribute("readonly", "");
      tmp.style.position = "fixed";
      tmp.style.opacity = "0";
      document.body.appendChild(tmp);
      tmp.select();
      try { document.execCommand("copy"); } catch {}
      tmp.remove();
    }
    const raw = `✓ Copied ${email}`;
    showUiToast(window.VidhikaI18n ? window.VidhikaI18n.tr(raw, currentLang) : raw);
  });

  // Compact single-row mobile header drawer toggle
  const mobBtn = document.getElementById("mobileMenuBtn");
  const mobNav = document.getElementById("mobileNav");
  const siteHeader = document.querySelector(".site-header");
  const syncMobNavTop = () => {
    if (!mobNav || !mobNav.classList.contains("open")) return;
    const hBottom = siteHeader ? Math.round(siteHeader.getBoundingClientRect().bottom) : 66;
    mobNav.style.top = `${Math.max(0, hBottom)}px`;
  };
  const setMobOpen = (open) => {
    if (!mobBtn || !mobNav) return;
    mobNav.classList.toggle("open", open);
    mobBtn.setAttribute("aria-expanded", open ? "true" : "false");
    mobNav.hidden = !open;
    if (open) syncMobNavTop();
  };
  mobBtn?.addEventListener("click", () => setMobOpen(!mobNav.classList.contains("open")));
  mobNav?.querySelectorAll("a, button").forEach((el) => el.addEventListener("click", () => setMobOpen(false)));
  window.addEventListener("scroll", syncMobNavTop, { passive: true });
  window.addEventListener("resize", syncMobNavTop, { passive: true });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      setMobOpen(false);
      document.getElementById("confirmModal")?.classList.remove("open");
    }
  });

  // Table horizontal scroll fade state for mobile scroll cues
  document.querySelectorAll(".table-scroll-wrap").forEach((wrap) => {
    const scroller = wrap.querySelector(".table-scroll");
    if (!scroller) return;
    const syncScrollState = () => {
      const max = scroller.scrollWidth - scroller.clientWidth;
      wrap.classList.toggle("has-overflow", max > 4);
      wrap.classList.toggle("at-end", scroller.scrollLeft >= max - 4);
    };
    scroller.addEventListener("scroll", syncScrollState, { passive: true });
    window.addEventListener("resize", syncScrollState, { passive: true });
    syncScrollState();
  });

  // Active pill highlight on top nav links (click + scroll spy)
  const navAnchors = Array.from(document.querySelectorAll(".nav-links a"));
  navAnchors.forEach((a) => {
    a.addEventListener("click", () => {
      navAnchors.forEach((x) => x.classList.toggle("is-active", x === a));
    });
  });
  const spyIds = ["services", "fleet", "tours", "insurance", "track", "contact"];
  // Smooth scroll-to-top on Header & Footer Logo clicks (sticky header broke native #top anchor)
  document.querySelectorAll(".brand, .footer-logo-badge").forEach((logoLink) => {
    logoLink.addEventListener("click", (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
      navAnchors.forEach((x) => x.classList.remove("is-active"));
      if (window.history?.replaceState && window.location.hash) {
        window.history.replaceState(null, "", window.location.pathname + window.location.search);
      }
    });
  });

  window.addEventListener(
    "scroll",
    () => {
      const pos = window.scrollY + 130;
      let current = "";
      for (const id of spyIds) {
        const sec = document.getElementById(id);
        if (sec && sec.offsetTop <= pos) current = id;
      }
      navAnchors.forEach((a) => a.classList.toggle("is-active", Boolean(current) && a.getAttribute("href") === `#${current}`));
    },
    { passive: true }
  );
});

let uiToastTimer = null;
function showUiToast(msg) {
  const el = document.getElementById("uiToast");
  if (!el) return;
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(uiToastTimer);
  uiToastTimer = setTimeout(() => el.classList.remove("show"), 2600);
}
