/* =========================================================
   VIDHIKA — Shared Data Store v5 (localStorage-backed)
   ALL text details & ALL photos (logo, hero, pillars, cars)
   are editable in Admin Console with client-side image compression
   ========================================================= */

(function (global) {
  const STORAGE_KEY = "vidhika_site_data_v10";

  const DEFAULT_DATA = {
    media: {
      logo: "assets/logo.webp?v=2",
      hero: "assets/hero.webp?v=2",
      insurance: "assets/insurance.webp?v=2",
      travel: "assets/travel.webp?v=2",
    },

    settings: {
      businessName: "VIDHIKA",
      ownerName: "Pragnesh Sodhaparmar",
      ownerPhone: "+91 7990776975",
      ownerRole: "Founder · Booking & Insurance Advisory",
      secondaryName: "",
      secondaryPhone: "",
      mottoGu: "સુરક્ષિત • આરામદાયક • વિશ્વાસપાત્ર",
      taglineEn: "Two Services, One Trusted Name",
      taglineGu: "સુરક્ષિત • આરામદાયક • વિશ્વાસપાત્ર",
      heroTitleEn: "Motor Insurance & Taxi Service, Made Simple.",
      heroTitleGu: "વાહન વીમો અને ટેક્સી સેવા, સરળ અને વિશ્વસનીય.",
      heroDescEn:
        "Trusted car, bike & commercial taxi insurance advisory paired with our clean Swift Dzire & Ertiga AC taxis for airport rides, outstation trips & tours.",
      heroDescGu:
        "કાર, બાઇક અને કોમર્શિયલ ટેક્સી વીમા માટે સાચી સલાહ — અને અમારી સ્વચ્છ AC Swift Dzire અને Ertiga ગાડીઓ સાથે એરપોર્ટ અને આઉટસ્ટેશન સેવા.",
      phoneDisplay: "+91 7990776975 (Pragnesh Sodhaparmar)",
      whatsappNumber: "917990776975",
      email: "info@vidhikaservices.com",
      address: "Gujarat, India",
      instagramUrl: "https://www.instagram.com/vidhika_tour?jplx=MWhzd3l4cmtmZDFmZg==",
      mapUrl: "https://maps.app.goo.gl/gbgRyTEWZZVWjrAJ6",
      hours: "24/7 Booking & Enquiry",
      footerNote: "© 2026 VIDHIKA Insurance | Tour & Travel. All rights reserved.",
      noticeBar: "",
      rateOneWay: 20,
      rateRoundTrip: 18,
      rateAirportDrop: 35,
      rateAirportPickup: 45,
      nightExtraPerKm: 2,
      driverAllowancePerDay: 300,
      minKmPerDay: 300,
      finalFareNote:
        "Final fare will be calculated based on confirmed booking details, applicable KM rate and additional charges.",
    },

    pillars: {
      insBadge: "VIDHIKA Insurance",
      insTitle: "Smart Insurance Advisory",
      insDesc: "Honest comparisons with zero confusing jargon. We stay with you during policy renewals, add-ons, and claims.",
      insBullets: [
        "Private Car, Bike & Commercial Taxi Cover",
        "Zero-Dep, Engine & Roadside Assistance Add-ons",
        "Third-Party, Comprehensive & Expired Policy Renewal",
        "Direct Claim & Renewal Reminder Support",
      ],
      trvBadge: "VIDHIKA Tour & Travel",
      trvTitle: "Taxi Service & Holiday Tours",
      trvDesc: "Safe, comfortable & reliable AC cab service for city rides, airport drops/pickups, and family outstation tours.",
      trvBullets: [
        "Swift Dzire (4+1): ₹20/km One Way · ₹18/km Round Trip",
        "Ertiga MPV (6+1): ₹22/km One Way · ₹20/km Round Trip",
        "Airport Drop ₹35/₹37 · Pickup ₹45/₹47 (per km)",
        "Gujarat Darshan & Rajasthan Holiday Packages",
      ],
    },

    fleet: [
      {
        id: "dzire",
        type: "Own AC Sedan · 4+1",
        name: "Maruti Swift Dzire",
        shortLabel: "Swift Dzire",
        models: "Clean Pearl-White AC Sedan",
        image: "assets/dzire.webp?v=2",
        rate: 20,
        rateRoundTrip: 18,
        rateAirportDrop: 35,
        rateAirportPickup: 45,
        localBase: 2200,
        seats: "4 Passengers",
        luggage: "2–3 Bags",
        ac: "Chilled AC",
        bestFor: "One-Way, Round Trip & Airport",
        plateNo: "",
        fuel: "CNG / Petrol",
        driverName: "Pragnesh Sodhaparmar",
        driverPhone: "+91 7990776975",
        active: true,
      },
      {
        id: "ertiga",
        type: "Own AC MPV · 6+1",
        name: "Maruti Ertiga",
        shortLabel: "Ertiga MPV",
        models: "Spacious 7-Seater Family AC MPV",
        image: "assets/ertiga.webp?v=2",
        rate: 22,
        rateRoundTrip: 20,
        rateAirportDrop: 37,
        rateAirportPickup: 47,
        localBase: 2600,
        seats: "6–7 Passengers",
        luggage: "4–5 Bags",
        ac: "Rear AC Vents",
        bestFor: "Family Tours, Groups & Airport",
        plateNo: "",
        fuel: "CNG / Petrol",
        driverName: "Pragnesh Sodhaparmar",
        driverPhone: "+91 7990776975",
        active: true,
      },
    ],

    contacts: [
      {
        id: "ct1",
        name: "Pragnesh Sodhaparmar",
        role: "Founder · Booking & Insurance Advisory",
        phone: "+91 7990776975",
        whatsappUrl: "https://wa.me/917990776975",
        isPrimary: true,
        active: true,
      },
    ],

    drivers: [
      { id: "drv1", name: "Pragnesh Sodhaparmar", phone: "+91 7990776975", carId: "dzire", carLabel: "Maruti Swift Dzire", status: "Free" },
    ],

    routes: [
      { id: "r1", from: "Ahmedabad", to: "Surat", km: 265, label: "Ahmedabad ↔ Surat" },
      { id: "r2", from: "Ahmedabad", to: "Vadodara", km: 112, label: "Ahmedabad ↔ Vadodara" },
      { id: "r3", from: "Ahmedabad", to: "Rajkot", km: 215, label: "Ahmedabad ↔ Rajkot" },
      { id: "r4", from: "Ahmedabad", to: "Statue of Unity", km: 198, label: "Statue of Unity" },
      { id: "r5", from: "Ahmedabad", to: "Somnath / Dwarka", km: 420, label: "Somnath & Dwarka" },
      { id: "r6", from: "Ahmedabad", to: "Udaipur", km: 260, label: "Ahmedabad ↔ Udaipur" },
      { id: "r7", from: "Ahmedabad", to: "Mount Abu", km: 225, label: "Ahmedabad ↔ Mount Abu" },
    ],

    tourPackages: [
      { id: "tp1", title: "Dwarka & Somnath Darshan", duration: "3 Days / 2 Nights", route: "Dwarka → Porbandar → Somnath", vehicle: "Swift Dzire AC", startPrice: 16200, image: "assets/dwarka.webp?v=2", highlights: "Temple darshan, beach visit, clean AC cab, flexible pickup time.", active: true },
      { id: "tp2", title: "Statue of Unity Day Trip", duration: "1 Day Return", route: "Pickup → Ekta Nagar → Return", vehicle: "Swift Dzire AC", startPrice: 5400, image: "assets/statue_unity.webp?v=2", highlights: "Morning pickup, viewing gallery drop, evening light show wait.", active: true },
      { id: "tp3", title: "Udaipur & Mount Abu", duration: "3 Days / 2 Nights", route: "Mount Abu → Udaipur Lakes", vehicle: "Swift Dzire AC", startPrice: 16200, image: "assets/udaipur.webp?v=2", highlights: "Hill station sightseeing, lake palaces, polite highway driver.", active: true },
    ],

    promoCodes: [
      { id: "pr1", code: "VIDHIKA10", type: "percent", value: 10, note: "10% off base fare", active: true },
      { id: "pr2", code: "FIRST200", type: "flat", value: 200, note: "₹200 flat off first trip", active: true },
    ],

    insurancePlans: [
      { id: "p1", category: "motor", icon: "car", title: "Car & Bike Insurance", description: "Third-party, comprehensive, and zero-depreciation cover with quick expired-policy inspection help.", ctaLabel: "Get Quote →", quoteValue: "Motor - Car Insurance", active: true },
      { id: "p2", category: "motor", icon: "taxi", title: "Commercial Taxi Cover", description: "Specialized passenger-carrying insurance tailored for yellow-board taxi & cab owners.", ctaLabel: "Get Quote →", quoteValue: "Motor - Commercial Taxi / Cab", active: true },
      { id: "p7", category: "support", icon: "clock", title: "Fast Renewal Reminder", description: "Share your old policy or expiry date and we send renewal options before it lapses.", ctaLabel: "Set Alert →", quoteValue: "Motor - Car Insurance", active: true },
      { id: "p8", category: "support", icon: "doc", title: "Claim Support Desk", description: "Step-by-step guidance for cashless garage claims, surveyor follow-up & paperwork.", ctaLabel: "Talk to Us →", quoteValue: "Claim Assistance", active: true },
    ],

    policies: [],

    faqs: [
      { id: "f1", q: "What are VIDHIKA's official per-km taxi rates?", a: "One Way: ₹20/km · Round Trip: ₹18/km · Airport Drop: ₹35/km · Airport Pickup: ₹45/km. Night Charge: applicable rate + ₹2/km extra. Ertiga MPV: +₹2/km." },
      { id: "f2", q: "Are toll, parking, waiting & driver allowance included?", a: "Toll, parking, waiting charges (if applicable), and driver allowance (for applicable outstation trips) are extra. Final fare is calculated based on confirmed booking details, applicable KM rate and additional charges." },
      { id: "f3", q: "How can I book a cab or inquire about motor insurance?", a: "Submit the quick form on this website or call/WhatsApp Pragnesh Sodhaparmar directly at +91 7990776975." },
      { id: "f4", q: "Can I renew an expired car, bike or commercial taxi insurance policy?", a: "Yes! Share your RC book or previous policy photo on WhatsApp. We arrange quick video inspection and send multiple insurer comparisons." },
      { id: "f5", q: "Do you help during accident or motor insurance claims?", a: "Yes. Call or WhatsApp Pragnesh Sodhaparmar (+91 7990776975) directly for claim filing, cashless garage coordination, and surveyor follow-ups." },
    ],

    testimonials: [
      { id: "t1", name: "Rajesh Patel", role: "Car Insurance Client", rating: 5, quote: "Renewed my car zero-dep policy through VIDHIKA. Clear explanation, best rate comparison and prompt support from Pragnesh." },
      { id: "t2", name: "Meena Shah", role: "Family Tour Client", rating: 5, quote: "Booked their Swift Dzire for our family trip. Spotless car, polite driving, and honest billing!" },
      { id: "t3", name: "Karan Mehta", role: "Airport Transfer Client", rating: 5, quote: "Always punctual for early morning airport drops. One reliable name for both taxi service and motor insurance." },
    ],

    leads: [],

    finance: [],
  };

  function todayIso() { return new Date().toISOString().split("T")[0]; }
  function addDaysIso(days) { const d = new Date(); d.setDate(d.getDate() + days); return d.toISOString().split("T")[0]; }
  function clone(obj) { return JSON.parse(JSON.stringify(obj)); }
  function escapeHtml(value) {
    return String(value ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function loadData() {
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return clone(DEFAULT_DATA);
      const parsed = JSON.parse(raw);
      return {
        media: Object.assign(clone(DEFAULT_DATA.media), parsed.media || {}),
        settings: Object.assign(clone(DEFAULT_DATA.settings), parsed.settings || {}),
        pillars: Object.assign(clone(DEFAULT_DATA.pillars), parsed.pillars || {}),
        contacts: Array.isArray(parsed.contacts) ? parsed.contacts : clone(DEFAULT_DATA.contacts),
        fleet: Array.isArray(parsed.fleet) ? parsed.fleet : clone(DEFAULT_DATA.fleet),
        drivers: Array.isArray(parsed.drivers) ? parsed.drivers : clone(DEFAULT_DATA.drivers),
        routes: Array.isArray(parsed.routes) ? parsed.routes : clone(DEFAULT_DATA.routes),
        tourPackages: Array.isArray(parsed.tourPackages) ? parsed.tourPackages : clone(DEFAULT_DATA.tourPackages),
        promoCodes: Array.isArray(parsed.promoCodes) ? parsed.promoCodes : clone(DEFAULT_DATA.promoCodes),
        insurancePlans: Array.isArray(parsed.insurancePlans) ? parsed.insurancePlans : clone(DEFAULT_DATA.insurancePlans),
        policies: Array.isArray(parsed.policies) ? parsed.policies : clone(DEFAULT_DATA.policies),
        faqs: Array.isArray(parsed.faqs) ? parsed.faqs : clone(DEFAULT_DATA.faqs),
        testimonials: Array.isArray(parsed.testimonials) ? parsed.testimonials : clone(DEFAULT_DATA.testimonials),
        leads: Array.isArray(parsed.leads) ? parsed.leads : clone(DEFAULT_DATA.leads),
        finance: Array.isArray(parsed.finance) ? parsed.finance : clone(DEFAULT_DATA.finance),
      };
    } catch {
      return clone(DEFAULT_DATA);
    }
  }

  function saveData(data) {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      return true;
    } catch {
      return false;
    }
  }

  function compressImageFile(file, maxW = 900, quality = 0.78, keepPng = false) {
    return new Promise((resolve, reject) => {
      if (!file) return reject(new Error("No file selected"));
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Could not read file"));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error("Invalid image file"));
        img.onload = () => {
          let w = img.width;
          let h = img.height;
          if (w > maxW) {
            h = Math.round(h * (maxW / w));
            w = maxW;
          }
          const canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d");
          if (!keepPng) {
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(0, 0, w, h);
          }
          ctx.drawImage(img, 0, 0, w, h);
          const mime = keepPng && file.type === "image/png" ? "image/png" : "image/jpeg";
          resolve(canvas.toDataURL(mime, quality));
        };
        img.src = String(reader.result);
      };
      reader.readAsDataURL(file);
    });
  }

  function addLead(lead) {
    const data = loadData();
    const num = 1001 + data.leads.length;
    const entry = {
      id: `LD-${num}-${Math.floor(Math.random() * 90 + 10)}`,
      type: lead.type || "contact",
      status: "New",
      createdAt: new Date().toISOString(),
      name: lead.name || "Website Visitor",
      phone: lead.phone || "—",
      pickupTime: lead.pickupTime || "",
      summary: lead.summary || "Inquiry",
      detail: lead.detail || "",
      assignedDriverId: "",
      assignedDriver: "",
      assignedDriverPhone: "",
      estAmount: Number(lead.estAmount || 0),
      notes: "",
    };
    data.leads.unshift(entry);
    saveData(data);
    return entry;
  }

  function addPolicyAlert(policy) {
    const data = loadData();
    const entry = {
      id: `POL-${200 + data.policies.length + 1}`,
      holder: policy.holder || "Renewal Lead",
      phone: policy.phone || "",
      dob: policy.dob || "",
      vehicleOrMember: policy.vehicleOrMember || "",
      insurer: policy.insurer || "To Compare",
      type: policy.type || "Motor Renewal",
      premium: Number(policy.premium || 0),
      expiryDate: policy.expiryDate || addDaysIso(30),
      claimStatus: policy.claimStatus || "Renewal Due",
      fileData: policy.fileData || "",
      fileName: policy.fileName || "",
      fileType: policy.fileType || "",
    };
    data.policies.unshift(entry);
    saveData(data);
    return entry;
  }

  function resetData() { const fresh = clone(DEFAULT_DATA); saveData(fresh); return fresh; }
  function uid(prefix) { return `${prefix}_${Date.now().toString(36)}_${Math.floor(Math.random() * 1000)}`; }
  function daysUntil(dateStr) {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    return Math.ceil((new Date(dateStr + "T00:00:00") - today) / 86400000);
  }

  function sanitizeUrl(url, fallback = "") {
    const s = String(url ?? "").trim();
    if (!s) return fallback;
    if (/^(https:\/\/|http:\/\/|assets\/|data:image\/(?:png|jpeg|jpg|webp|gif);base64,|tel:|mailto:)/i.test(s)) {
      return s;
    }
    return fallback;
  }

  const WEBP_MAP = {
    "assets/logo.png": "assets/logo.webp?v=2",
    "assets/hero.jpg": "assets/hero.webp?v=2",
    "assets/travel.jpg": "assets/travel.webp?v=2",
    "assets/insurance.jpg": "assets/insurance.webp?v=2",
    "assets/dzire.jpg": "assets/dzire.webp?v=2",
    "assets/ertiga.jpg": "assets/ertiga.webp?v=2",
    "assets/dwarka.jpg": "assets/dwarka.webp?v=2",
    "assets/statue_unity.jpg": "assets/statue_unity.webp?v=2",
    "assets/udaipur.jpg": "assets/udaipur.webp?v=2",
  };
  function toWebpAsset(src) {
    const s = String(src ?? "").trim();
    if (!s) return "";
    const base = s.split("?")[0];
    if (WEBP_MAP[base]) return WEBP_MAP[base];
    if (/^assets\/(logo|logo-footer|hero|travel|insurance|dzire|ertiga|dwarka|statue_unity|udaipur)\.webp$/i.test(base)) {
      return `${base}?v=2`;
    }
    return s;
  }
  function cleanPlateNo(p) {
    const s = String(p ?? "").trim();
    if (!s || /XX/i.test(s) || /^GJ PASSING$/i.test(s)) return "";
    return s;
  }
  function cleanAddress(a) {
    const s = String(a ?? "").trim();
    if (!s || /update address in admin/i.test(s)) return "Gujarat, India";
    return s;
  }

  function validateBackup(parsed) {
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
    if (!parsed.settings || typeof parsed.settings !== "object") return null;
    if (!Array.isArray(parsed.fleet)) return null;
    const clean = clone(DEFAULT_DATA);
    clean.settings = Object.assign(clean.settings, parsed.settings);
    delete clean.settings.adminPin;
    clean.settings.address = cleanAddress(clean.settings.address);
    clean.settings.instagramUrl = sanitizeUrl(clean.settings.instagramUrl, DEFAULT_DATA.settings.instagramUrl);
    clean.settings.mapUrl = sanitizeUrl(clean.settings.mapUrl, DEFAULT_DATA.settings.mapUrl);
    if (parsed.pillars && typeof parsed.pillars === "object") {
      clean.pillars = Object.assign(clean.pillars, parsed.pillars);
    }
    if (parsed.media && typeof parsed.media === "object") {
      Object.keys(clean.media).forEach((k) => {
        if (parsed.media[k]) clean.media[k] = sanitizeUrl(toWebpAsset(parsed.media[k]), clean.media[k]);
      });
    }
    clean.fleet = parsed.fleet
      .filter((v) => v && typeof v === "object" && v.id && v.name)
      .map((v) => ({ ...v, plateNo: cleanPlateNo(v.plateNo), image: sanitizeUrl(toWebpAsset(v.image), "assets/dzire.webp?v=2") }));
    if (Array.isArray(parsed.tourPackages)) {
      clean.tourPackages = parsed.tourPackages
        .filter((p) => p && typeof p === "object" && p.id && p.title)
        .map((p) => ({ ...p, image: sanitizeUrl(toWebpAsset(p.image), "assets/dwarka.webp?v=2") }));
    }
    if (Array.isArray(parsed.contacts)) {
      clean.contacts = parsed.contacts
        .filter((c) => c && typeof c === "object" && c.name && c.phone)
        .map((c) => ({ ...c, whatsappUrl: sanitizeUrl(c.whatsappUrl, "") }));
    }
    ["drivers", "routes", "promoCodes", "insurancePlans", "policies", "faqs", "testimonials", "leads", "finance"].forEach((k) => {
      if (Array.isArray(parsed[k])) {
        clean[k] = parsed[k].filter((item) => item && typeof item === "object");
      }
    });
    return clean;
  }

  function csvSafe(v) {
    let s = String(v ?? "");
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
    return `"${s.replace(/"/g, '""')}"`;
  }
  function toCsv(headers, rows) {
    return "\uFEFF" + [headers.map(csvSafe).join(","), ...rows.map((r) => r.map(csvSafe).join(","))].join("\r\n");
  }
  function exportCsv(leads) {
    return toCsv(
      ["ID", "Date", "Type", "Status", "Name", "Phone", "Pickup Time", "Summary", "Details", "Est. ₹", "Assigned Driver", "Driver Phone", "Notes"],
      leads.map((l) => [l.id, l.createdAt, l.type, l.status, l.name, l.phone, l.pickupTime, l.summary, l.detail, l.estAmount, l.assignedDriver, l.assignedDriverPhone, l.notes])
    );
  }
  function exportPoliciesCsv(policies) {
    return toCsv(
      ["ID", "Policy Holder", "Phone", "DOB", "Vehicle / Member", "Insurer", "Type", "Premium ₹", "Expiry Date", "Status", "Policy File"],
      policies.map((p) => [p.id, p.holder, p.phone, p.dob || "", p.vehicleOrMember, p.insurer, p.type, p.premium, p.expiryDate, p.claimStatus || "Active", p.fileName || "Summary Only"])
    );
  }
  function exportFinanceCsv(finance) {
    return toCsv(
      ["ID", "Date", "Type", "Category", "Note", "Amount ₹"],
      finance.map((f) => [f.id, f.date, f.kind, f.category, f.note, f.amount])
    );
  }

  global.VidhikaStore = {
    STORAGE_KEY,
    DEFAULT_DATA,
    loadData,
    saveData,
    compressImageFile,
    addLead,
    addPolicyAlert,
    resetData,
    uid,
    daysUntil,
    escapeHtml,
    sanitizeUrl,
    toWebpAsset,
    cleanPlateNo,
    cleanAddress,
    validateBackup,
    exportCsv,
    exportPoliciesCsv,
    exportFinanceCsv,
  };
})(window);
