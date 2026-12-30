/* =========================================================
   VIDHIKA — Real Firebase Auth & Firestore Live Sync Module
   Project: vidhikatour (Cloudflare Pages + GitHub + Firebase)
   - Zero Demo PIN; Admin secured by Firebase Email/Password + users/{uid}.role == 'admin'
   - Public visitors can ONLY submit new leads; ZERO public read on leads/policies/finance
   - Admin edits sync live to every visitor's phone via siteState/public
   ========================================================= */

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  deleteDoc,
  collection,
  getDocs,
  onSnapshot,
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const FIREBASE_CONFIG = {
  apiKey: "AIzaSyAFLWyvwRAuh0sP7rlV7OCbcClY_o5GX_E",
  authDomain: "vidhikatour.firebaseapp.com",
  projectId: "vidhikatour",
  storageBucket: "vidhikatour.firebasestorage.app",
  messagingSenderId: "1025307236441",
  appId: "1:1025307236441:web:17defd3a6b74e661be3948",
  measurementId: "G-VJP738BGSE",
};

const app = initializeApp(FIREBASE_CONFIG);
const auth = getAuth(app);
const db = getFirestore(app);

const isAdminPage = Boolean(document.body?.hasAttribute("data-admin-app") || document.getElementById("adminAuthForm"));
const SYNC_KEYS = ["leads", "policies", "finance"];
const MEDIA_REF_PREFIX = "fsmedia:";

let isApplyingRemote = false;
let adminReady = false;
let saveTimer = null;
let lastKnownIds = { leads: new Set(), policies: new Set(), finance: new Set() };
let unsubLeads = null;
let unsubSite = null;
let initialLeadsLoaded = false;

function setBadge(text, state) {
  const el = document.getElementById("cloudSyncBadge");
  if (!el) return;
  el.textContent = text;
  el.className = `sync-badge sync-${state}`;
}

function toast(msg) {
  const el = document.getElementById(isAdminPage ? "toast" : "uiToast");
  if (!el) return;
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(window.__vidSyncToastTimer);
  window.__vidSyncToastTimer = setTimeout(() => el.classList.remove("show"), 2800);
}

function clone(v) {
  return JSON.parse(JSON.stringify(v));
}

function cleanLeadForRules(lead) {
  const allowedTypes = ["taxi", "insurance", "policy_copy", "contact"];
  const type = allowedTypes.includes(lead?.type) ? lead.type : "contact";
  const name = String(lead?.name || "Visitor").trim().slice(0, 120) || "Visitor";
  let phone = String(lead?.phone || "0000000000").trim();
  if (phone.length < 6) phone = phone.padEnd(6, "0");
  phone = phone.slice(0, 25);
  const summary = String(lead?.summary || "Website Inquiry").trim().slice(0, 300) || "Website Inquiry";
  const estRaw = Number(lead?.estAmount || 0);
  const estAmount = Number.isFinite(estRaw) ? Math.min(1000000, Math.max(0, estRaw)) : 0;
  return {
    id: String(lead?.id || `LD-${Date.now()}`).slice(0, 80),
    type,
    status: "New",
    createdAt: String(lead?.createdAt || new Date().toISOString()).slice(0, 40),
    name,
    phone,
    pickupTime: String(lead?.pickupTime || "").slice(0, 30),
    summary,
    detail: String(lead?.detail || "").slice(0, 1200),
    assignedDriverId: "",
    assignedDriver: "",
    assignedDriverPhone: "",
    estAmount,
    notes: String(lead?.notes || "").slice(0, 600),
  };
}

function hashSlot(prefix, str) {
  let h = 5381;
  for (let i = 0; i < str.length; i++) h = (h * 33) ^ str.charCodeAt(i);
  return `${prefix}_${(h >>> 0).toString(36)}`;
}

// Extract large data:image strings into separate mediaAssets/{slot} docs so siteState/public stays tiny
function extractMediaRefs(obj, bucket, prefix = "img") {
  if (typeof obj === "string") {
    if (obj.startsWith("data:image/") && obj.length > 2000) {
      const key = hashSlot(prefix, obj.slice(0, 256) + ":" + obj.length);
      bucket[key] = obj;
      return `${MEDIA_REF_PREFIX}${key}`;
    }
    return obj;
  }
  if (Array.isArray(obj)) return obj.map((item, idx) => extractMediaRefs(item, bucket, `${prefix}_${idx}`));
  if (obj && typeof obj === "object") {
    const out = {};
    for (const [k, v] of Object.entries(obj)) out[k] = extractMediaRefs(v, bucket, `${prefix}_${k}`);
    return out;
  }
  return obj;
}

function collectMediaKeys(obj, set = new Set()) {
  if (typeof obj === "string" && obj.startsWith(MEDIA_REF_PREFIX)) {
    set.add(obj.slice(MEDIA_REF_PREFIX.length));
  } else if (Array.isArray(obj)) {
    obj.forEach((x) => collectMediaKeys(x, set));
  } else if (obj && typeof obj === "object") {
    Object.values(obj).forEach((x) => collectMediaKeys(x, set));
  }
  return set;
}

function hydrateMediaRefs(obj, map) {
  if (typeof obj === "string" && obj.startsWith(MEDIA_REF_PREFIX)) {
    const key = obj.slice(MEDIA_REF_PREFIX.length);
    return map[key] || "assets/dzire.webp?v=2";
  }
  if (Array.isArray(obj)) return obj.map((x) => hydrateMediaRefs(x, map));
  if (obj && typeof obj === "object") {
    const out = {};
    for (const [k, v] of Object.entries(obj)) out[k] = hydrateMediaRefs(v, map);
    return out;
  }
  return obj;
}

async function resolvePublicState(rawState) {
  const keys = Array.from(collectMediaKeys(rawState));
  const map = {};
  if (keys.length) {
    await Promise.all(
      keys.map(async (k) => {
        try {
          const snap = await getDoc(doc(db, "mediaAssets", k));
          if (snap.exists() && snap.data()?.dataUrl) map[k] = snap.data().dataUrl;
        } catch (err) {
          console.warn("Media fetch skipped:", k, err?.message);
        }
      })
    );
  }
  return hydrateMediaRefs(rawState, map);
}

function writeLocalOnly(data) {
  isApplyingRemote = true;
  try {
    localStorage.setItem(window.VidhikaStore.STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    console.warn("Local cache warning:", e?.message);
  } finally {
    isApplyingRemote = false;
  }
  window.dispatchEvent(new CustomEvent("vidhika:cloud-sync", { detail: data }));
}

function buildPublicPayload(fullData) {
  const mediaBucket = {};
  const settings = clone(fullData.settings || {});
  delete settings.adminPin; // Never store legacy PIN in Firestore
  const raw = {
    settings,
    pillars: clone(fullData.pillars || {}),
    media: clone(fullData.media || {}),
    fleet: clone(fullData.fleet || []),
    routes: clone(fullData.routes || []),
    tourPackages: clone(fullData.tourPackages || []),
    promoCodes: clone(fullData.promoCodes || []),
    insurancePlans: clone(fullData.insurancePlans || []),
    faqs: clone(fullData.faqs || []),
    testimonials: clone(fullData.testimonials || []),
    contacts: clone(fullData.contacts || []),
    updatedAt: new Date().toISOString(),
  };
  return { payload: extractMediaRefs(raw, mediaBucket), mediaBucket };
}

function mergePublicIntoLocal(pub) {
  const cur = window.VidhikaStore.loadData();
  const def = window.VidhikaStore.DEFAULT_DATA;
  return {
    ...def,
    ...cur,
    settings: { ...def.settings, ...(cur.settings || {}), ...(pub.settings || {}) },
    pillars: { ...def.pillars, ...(pub.pillars || {}) },
    media: { ...def.media, ...(pub.media || {}) },
    fleet: Array.isArray(pub.fleet) && pub.fleet.length ? pub.fleet : cur.fleet || def.fleet,
    routes: Array.isArray(pub.routes) ? pub.routes : cur.routes || def.routes,
    tourPackages: Array.isArray(pub.tourPackages) ? pub.tourPackages : cur.tourPackages || def.tourPackages,
    promoCodes: Array.isArray(pub.promoCodes) ? pub.promoCodes : cur.promoCodes || def.promoCodes,
    insurancePlans: Array.isArray(pub.insurancePlans) ? pub.insurancePlans : cur.insurancePlans || def.insurancePlans,
    faqs: Array.isArray(pub.faqs) ? pub.faqs : cur.faqs || def.faqs,
    testimonials: Array.isArray(pub.testimonials) ? pub.testimonials : cur.testimonials || def.testimonials,
    contacts: Array.isArray(pub.contacts) && pub.contacts.length ? pub.contacts : cur.contacts || def.contacts,
    drivers: Array.isArray(pub.drivers) ? pub.drivers : cur.drivers || def.drivers,
  };
}

// Intercept VidhikaStore methods so every form & Admin edit syncs seamlessly
const origSaveData = window.VidhikaStore.saveData.bind(window.VidhikaStore);
const origAddLead = window.VidhikaStore.addLead.bind(window.VidhikaStore);

window.VidhikaStore.addLead = function (lead) {
  const entry = origAddLead(lead);
  const payload = cleanLeadForRules(entry);
  setDoc(doc(db, "leads", payload.id), payload)
    .then(() => {
      if (isAdminPage) {
        lastKnownIds.leads.add(payload.id);
        setBadge("● Cloud Synced", "ok");
      } else {
        toast("✓ Request saved online to Admin desk!");
      }
    })
    .catch((err) => {
      console.error("Firestore lead save error:", err);
      toast("⚠️ Could not save online — please tap WhatsApp or Call.");
    });
  return entry;
};

let isPushInFlight = false;
let queuedPushData = null;

async function pushAllToCloud(data, isManual = false) {
  if (!adminReady) {
    if (isManual) toast("⚠️ Please sign in as Admin first.");
    return;
  }
  if (isPushInFlight) {
    queuedPushData = data;
    return;
  }
  isPushInFlight = true;
  setBadge("● Saving...", "saving");
  let siteSaved = false;
  let partialWarn = "";
  try {
    const { payload, mediaBucket } = buildPublicPayload(data);
    // 1. Save custom uploaded images first (isolated so one image error doesn't block siteState)
    for (const [key, dataUrl] of Object.entries(mediaBucket)) {
      if (dataUrl.length < 900000) {
        try {
          await setDoc(doc(db, "mediaAssets", key), { dataUrl, updatedAt: payload.updatedAt });
        } catch (imgErr) {
          console.warn("Media save warning:", key, imgErr?.message);
          partialWarn = partialWarn || "some photo skipped";
        }
      }
    }
    // 2. Immediately publish public catalog/rates/contacts to live website!
    await setDoc(doc(db, "siteState", "public"), payload);
    siteSaved = true;

    // 3. Save Admin-only drivers safely
    try {
      await setDoc(doc(db, "adminData", "drivers"), { items: clone(data.drivers || []), updatedAt: payload.updatedAt });
    } catch (e) {
      if (e?.code !== "permission-denied") console.warn("Drivers sync skipped:", e?.message);
    }

    // 4. Sync leads, policies, finance diffs (isolated so secondary issue never blocks live site!)
    for (const colName of SYNC_KEYS) {
      try {
        const list = Array.isArray(data[colName]) ? data[colName] : [];
        const nextIds = new Set();
        for (const item of list) {
          if (!item || !item.id) continue;
          const docId = String(item.id);
          nextIds.add(docId);
          const cleanItem = clone(item);
          if (colName === "policies" && cleanItem.fileData && cleanItem.fileData.length > 900000) {
            cleanItem.fileData = "";
            cleanItem.fileName = `${cleanItem.fileName || "file"} (too large for Firestore — share on WhatsApp)`;
          }
          await setDoc(doc(db, colName, docId), cleanItem);
        }
        for (const oldId of lastKnownIds[colName]) {
          if (!nextIds.has(oldId)) {
            await deleteDoc(doc(db, colName, oldId));
          }
        }
        lastKnownIds[colName] = nextIds;
      } catch (colErr) {
        console.warn(`${colName} sync warning:`, colErr?.message);
        partialWarn = partialWarn || colName;
      }
    }

    if (partialWarn) {
      setBadge("● Live (Partial)", "saving");
      toast(`✓ Live website updated! (Note: ${partialWarn})`);
    } else {
      setBadge("● Cloud Synced", "ok");
      toast("✓ Live on website!");
    }
  } catch (err) {
    console.error("Cloud sync save error:", err);
    setBadge(siteSaved ? "● Live (Partial)" : "● Sync Error", siteSaved ? "saving" : "err");
    toast("⚠️ Cloud save error: " + (err?.code || err?.message || "check connection"));
  } finally {
    isPushInFlight = false;
    if (queuedPushData) {
      const next = queuedPushData;
      queuedPushData = null;
      pushAllToCloud(next);
    }
  }
}

let pendingSaveSnapshot = null;
function flushPendingSave() {
  if (!pendingSaveSnapshot || !adminReady || !isAdminPage) return;
  clearTimeout(saveTimer);
  saveTimer = null;
  const snap = pendingSaveSnapshot;
  pendingSaveSnapshot = null;
  pushAllToCloud(snap);
}

window.addEventListener("pagehide", flushPendingSave);
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") flushPendingSave();
});

window.VidhikaStore.saveData = function (data) {
  const ok = origSaveData(data);
  if (!isApplyingRemote && adminReady && isAdminPage) {
    pendingSaveSnapshot = clone(data);
    clearTimeout(saveTimer);
    setBadge("● Saving...", "saving");
    saveTimer = setTimeout(flushPendingSave, 150);
  }
  return ok;
};

if (isAdminPage) {
  const badgeEl = document.getElementById("cloudSyncBadge");
  if (badgeEl) {
    badgeEl.style.cursor = "pointer";
    badgeEl.title = "Click to push all changes live to the website now";
    badgeEl.addEventListener("click", () => {
      pushAllToCloud(clone(window.VidhikaStore.loadData()), true);
    });
  }
}

// ================= PUBLIC WEBSITE MODE =================
function startPublicListener() {
  if (unsubSite) unsubSite();
  unsubSite = onSnapshot(
    doc(db, "siteState", "public"),
    async (snap) => {
      if (!snap.exists()) return;
      try {
        const hydrated = await resolvePublicState(snap.data());
        const merged = mergePublicIntoLocal(hydrated);
        writeLocalOnly(merged);
      } catch (err) {
        console.warn("Public state sync warning:", err);
      }
    },
    (err) => console.warn("Public snapshot error:", err?.message)
  );
}

// ================= ADMIN CONSOLE MODE (REAL EMAIL/PASS AUTH) =================
async function loadAdminCloudData(user) {
  setBadge("● Loading...", "saving");
  initialLeadsLoaded = false;

  const [siteSnap, leadsSnap, polSnap, finSnap] = await Promise.all([
    getDoc(doc(db, "siteState", "public")),
    getDocs(collection(db, "leads")),
    getDocs(collection(db, "policies")),
    getDocs(collection(db, "finance")),
  ]);

  let current = window.VidhikaStore.loadData();
  if (siteSnap.exists()) {
    const hydrated = await resolvePublicState(siteSnap.data());
    current = mergePublicIntoLocal(hydrated);
  } else {
    // First-time seed: push current clean default catalog to Firestore
    const { payload, mediaBucket } = buildPublicPayload(current);
    for (const [k, dataUrl] of Object.entries(mediaBucket)) {
      if (dataUrl.length < 900000) await setDoc(doc(db, "mediaAssets", k), { dataUrl, updatedAt: payload.updatedAt });
    }
    await setDoc(doc(db, "siteState", "public"), payload);
  }

  const leads = leadsSnap.docs.map((d) => ({ ...d.data(), id: d.id })).sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")));
  const policies = polSnap.docs.map((d) => ({ ...d.data(), id: d.id }));
  const finance = finSnap.docs.map((d) => ({ ...d.data(), id: d.id })).sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));

  try {
    const drvSnap = await getDoc(doc(db, "adminData", "drivers"));
    if (drvSnap.exists() && Array.isArray(drvSnap.data()?.items)) {
      current.drivers = drvSnap.data().items;
    }
  } catch (e) {
    if (e?.code !== "permission-denied") console.warn("Drivers load skipped:", e?.message);
  }

  current.leads = leads;
  current.policies = policies;
  current.finance = finance;

  lastKnownIds = {
    leads: new Set(leads.map((x) => String(x.id))),
    policies: new Set(policies.map((x) => String(x.id))),
    finance: new Set(finance.map((x) => String(x.id))),
  };

  adminReady = true;
  writeLocalOnly(current);
  setBadge("● Cloud Synced", "ok");

  // Live listener for new customer bookings arriving from any phone!
  if (unsubLeads) unsubLeads();
  unsubLeads = onSnapshot(collection(db, "leads"), (snap) => {
    if (!initialLeadsLoaded) {
      initialLeadsLoaded = true;
      return;
    }
    let hasNew = false;
    snap.docChanges().forEach((ch) => {
      if (ch.type === "added" && !lastKnownIds.leads.has(ch.doc.id)) hasNew = true;
    });
    const nextLeads = snap.docs
      .map((d) => ({ ...d.data(), id: d.id }))
      .sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")));
    lastKnownIds.leads = new Set(nextLeads.map((x) => String(x.id)));
    const latest = window.VidhikaStore.loadData();
    latest.leads = nextLeads;
    writeLocalOnly(latest);
    if (hasNew) toast("📥 New booking / inquiry received live!");
  });

  const userLbl = document.getElementById("adminUserEmail");
  if (userLbl && user?.email) userLbl.textContent = user.email;
}

function initAdminAuth() {
  const overlay = document.getElementById("pinOverlay");
  const form = document.getElementById("adminAuthForm");
  const emailEl = document.getElementById("adminEmailInput");
  const passEl = document.getElementById("adminPassInput");
  const errEl = document.getElementById("pinError");
  const submitBtn = document.getElementById("adminLoginBtn");
  const forgotBtn = document.getElementById("adminForgotBtn");
  const signOutBtn = document.getElementById("lockAdminBtn");

  if (!overlay || !form) return;
  overlay.hidden = false;
  setBadge("● Sign In Required", "saving");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    errEl.textContent = "";
    const email = (emailEl?.value || "").trim();
    const pass = passEl?.value || "";
    if (!email || !pass) {
      errEl.textContent = "Please enter email and password.";
      return;
    }
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Signing in...";
    }
    try {
      await signInWithEmailAndPassword(auth, email, pass);
    } catch (err) {
      const code = err?.code || "";
      if (code === "auth/invalid-credential" || code === "auth/wrong-password" || code === "auth/user-not-found") {
        errEl.textContent = "Wrong email or password.";
      } else if (code === "auth/too-many-requests") {
        errEl.textContent = "Too many attempts. Wait a minute and try again.";
      } else if (code === "auth/unauthorized-domain") {
        errEl.textContent = "Add this domain in Firebase Auth → Settings → Authorized domains.";
      } else {
        errEl.textContent = err?.message || "Login failed.";
      }
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = "Sign In to Console";
      }
    }
  });

  forgotBtn?.addEventListener("click", async () => {
    const email = (emailEl?.value || "").trim();
    if (!email) {
      errEl.textContent = "Enter your Admin email first, then click Forgot password.";
      return;
    }
    try {
      await sendPasswordResetEmail(auth, email);
      errEl.style.color = "#15803d";
      errEl.textContent = "Password reset link sent to your email!";
      setTimeout(() => { errEl.style.color = ""; }, 5000);
    } catch (err) {
      errEl.textContent = err?.message || "Could not send reset email.";
    }
  });

  signOutBtn?.addEventListener("click", async () => {
    adminReady = false;
    if (unsubLeads) { unsubLeads(); unsubLeads = null; }
    await signOut(auth);
    if (passEl) passEl.value = "";
    overlay.hidden = false;
    setBadge("● Signed Out", "saving");
  });

  onAuthStateChanged(auth, async (user) => {
    if (!user) {
      adminReady = false;
      overlay.hidden = false;
      setBadge("● Sign In", "saving");
      return;
    }
    try {
      const roleSnap = await getDoc(doc(db, "users", user.uid));
      const role = roleSnap.exists() ? roleSnap.data()?.role : null;
      if (role !== "admin") {
        await signOut(auth);
        errEl.textContent = "Access denied: this account does not have admin role.";
        overlay.hidden = false;
        return;
      }
      overlay.hidden = true;
      errEl.textContent = "";
      await loadAdminCloudData(user);
      toast("✓ Connected to live Firebase Database!");
    } catch (err) {
      console.error("Admin role verification error:", err);
      errEl.textContent = "Could not verify admin access (" + (err?.code || "error") + ").";
      overlay.hidden = false;
      setBadge("● Error", "err");
    }
  });
}

window.VidhikaCloud = {
  forcePush: () => pushAllToCloud(window.VidhikaStore.loadData()),
  isAdminReady: () => adminReady,
};

if (isAdminPage) {
  initAdminAuth();
} else {
  startPublicListener();
}
