// Ce primește fiecare: la 8:00 (dimineața) și la 21:00 (seara), ora României.
// Folosit de worker.js (trimitere) și de cli.mjs (verificare locală).

import {
  FIREBASE_CONFIG, COLLECTION, PEOPLE, NAMES, START, HABITS, GOSPEL, VAPID_PUBLIC_KEY,
  nextOccurrence, occurrenceLabel
} from "../core.js";
import { sendPush } from "./webpush.js";

const pad = n => String(n).padStart(2, "0");

/** Data și ora din România. */
export function bucharestNow(date = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Bucharest", year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", hour12: false, weekday: "short"
  }).formatToParts(date).map(x => [x.type, x.value]));
  return {
    year: +p.year, month: +p.month, day: +p.day,
    hour: +p.hour % 24,
    key: `${p.year}${p.month}${p.day}`,
    weekday: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(p.weekday)
  };
}

export function modeFor(now) {
  return now.hour === 8 ? "morning" : now.hour === 21 ? "evening" : "";
}

/* ---------------- Firestore (REST) ---------------- */
const base = `https://firestore.googleapis.com/v1/projects/${FIREBASE_CONFIG.projectId}/databases/(default)/documents/${COLLECTION}`;

function fromFs(v) {
  if (!v) return undefined;
  if ("mapValue" in v) return Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, fromFs(x)]));
  if ("arrayValue" in v) return (v.arrayValue.values || []).map(fromFs);
  if ("booleanValue" in v) return v.booleanValue;
  if ("stringValue" in v) return v.stringValue;
  if ("integerValue" in v) return Number(v.integerValue);
  if ("doubleValue" in v) return v.doubleValue;
  return null;
}

async function load(p) {
  const r = await fetch(`${base}/${p}?key=${FIREBASE_CONFIG.apiKey}`);
  if (r.status === 404) return {};
  if (!r.ok) throw new Error(`Firestore ${p}: ${r.status} ${await r.text()}`);
  const j = await r.json();
  return fromFs({ mapValue: { fields: j.fields || {} } });
}

// updateMask cu câmpul și fără valoare în body = ștergere
async function patch(p, fieldPath, fields) {
  const url = `${base}/${p}?key=${FIREBASE_CONFIG.apiKey}&updateMask.fieldPaths=${encodeURIComponent(fieldPath)}`;
  const r = await fetch(url, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ fields }) });
  if (!r.ok) console.error(`PATCH ${p} ${fieldPath}: ${r.status} ${await r.text()}`);
}

/* ---------------- textul mesajelor ---------------- */
/** Aniversările de azi și de mâine, ca rânduri de text. */
export function eventLines(events, now, onlyTomorrow = false) {
  return Object.values(events || {})
    .filter(e => e && e.t && e.d)
    .map(e => ({ e, o: nextOccurrence(e, now.key) }))
    .filter(({ o }) => onlyTomorrow ? o.days === 1 : o.days === 0 || o.days === 1)
    .sort((a, b) => a.o.days - b.o.days)
    .map(({ e, o }) => {
      const lbl = occurrenceLabel(e, o.n);
      return `${o.days === 0 ? "Azi" : "Mâine"}: ${e.t}${lbl ? ` (${lbl})` : ""}`;
    });
}

export function buildMessage(mode, p, data, now, events = {}) {
  const startKey = `${START.getFullYear()}${pad(START.getMonth() + 1)}${pad(START.getDate())}`;
  const scheduled = h => now.key >= startKey && (!h.days || h.days.includes(now.weekday));
  const habits = HABITS.filter(h => h.people.includes(p));
  const label = i => `${GOSPEL[i].book} ${GOSPEL[i].ch}`;

  const ev = data.ev || {};
  const read = GOSPEL.map((_, i) => ev["c" + i]);
  const readToday = read.some(v => v === now.key);
  const next = read.findIndex(v => !v);
  const count = read.filter(Boolean).length;
  const dayIdx = Math.round((Date.UTC(now.year, now.month - 1, now.day)
    - Date.UTC(START.getFullYear(), START.getMonth(), START.getDate())) / 864e5);
  const behind = Math.max(0, Math.min(GOSPEL.length, dayIdx + 1) - count - (readToday ? 0 : 1));
  const isDone = h => h.id === "citire" ? readToday : !!(data.h && data.h[now.key] && data.h[now.key][h.id]);

  if (mode === "morning") {
    const lines = eventLines(events, now);
    if (readToday) lines.push("Citire: ai citit deja capitolul de azi.");
    else if (next >= 0) lines.push(`Citire: ${label(next)} - ${GOSPEL[next].title}${behind ? ` (${behind} ${behind === 1 ? "restant" : "restante"})` : ""}`);
    habits.filter(h => h.church && scheduled(h)).forEach(h => lines.push(h.name));
    if (habits.some(h => h.id === "vioara" && scheduled(h))) lines.push("Repetat vioara");
    const daily = habits.filter(h => !h.optional && !h.church && h.id !== "citire" && h.id !== "vioara" && scheduled(h));
    if (daily.length) lines.push("Zilnic: " + daily.map(h => h.name.toLowerCase()).join(", "));
    return { title: `Bună dimineața, ${NAMES[p]}`, body: lines.join("\n"), tag: "planner-morning" };
  }

  const req = habits.filter(h => !h.optional && scheduled(h));
  const tomorrow = eventLines(events, now, true);
  if (!req.length) return tomorrow.length ? { title: tomorrow[0], body: tomorrow.slice(1).join("\n"), tag: "planner-evening" } : null;
  const missing = req.filter(h => !isDone(h));
  if (!missing.length) return {
    title: `${NAMES[p]}, ai bifat tot azi`,
    body: [`${req.length} din ${req.length}. Noapte bună.`, ...tomorrow].join("\n"), tag: "planner-evening"
  };
  return {
    title: `${NAMES[p]}, mai ai ${missing.length} de bifat`,
    body: [...missing.map(h => h.id === "citire" && next >= 0 ? `Citire: ${label(next)}` : h.name), ...tomorrow].join("\n"),
    tag: "planner-evening"
  };
}

/* ---------------- rularea propriu-zisă ---------------- */
/**
 * opts: { mode, force, dry, privateKey, site, only }
 * mode gol = se alege după ora din România (8 = dimineața, 21 = seara)
 */
export async function run(opts = {}) {
  const now = bucharestNow();
  const mode = opts.mode || modeFor(now);
  const log = [];
  const site = opts.site || "https://galanmarian.github.io/Planner/";

  const docs = Object.fromEntries(await Promise.all(PEOPLE.map(async p => [p, await load(p)])));
  // aniversările sunt comune și stau în planner/marian, câmpul shared.events
  const events = docs.marian?.shared?.events || {};

  if (mode === "morning" || mode === "evening") {
    for (const p of PEOPLE) {
      if (opts.only && opts.only !== p) continue;
      const data = docs[p];
      // nu trimitem de două ori același mesaj în aceeași zi
      if (!opts.force && !opts.dry && data.sent && data.sent[mode] === now.key) {
        log.push(`${p}: ${mode} deja trimis azi`);
        continue;
      }
      const msg = buildMessage(mode, p, data, now, events);
      if (!msg) { log.push(`${p}: nimic de trimis`); continue; }
      msg.url = `${site}#/${p}`;
      await deliver(p, data, msg, opts, log, site);
      if (!opts.force && !opts.dry) await patch(p, `sent.${mode}`, { sent: { mapValue: { fields: { [mode]: { stringValue: now.key } } } } });
    }
  }

  // la fiecare rulare (din 5 în 5 minute): ce a bifat sau a adăugat celălalt
  if (!opts.mode || opts.mode === "activity") await activity(docs, now, opts, log, site);
  return log;
}

async function deliver(p, data, msg, opts, log, site) {
  const subs = Object.entries(data.push || {}).filter(([, s]) => s && s.endpoint);
  log.push(`${p} (${subs.length} telefoane): ${msg.title} | ${msg.body.replace(/\n/g, " | ")}`);
  if (opts.dry) return;
  for (const [id, s] of subs) {
    const r = await sendPush(s, JSON.stringify(msg), {
      subject: site, publicKey: VAPID_PUBLIC_KEY, privateKey: opts.privateKey
    });
    log.push(`  ${r.status < 300 ? "ok" : "eroare"} ${id}: ${r.status} ${r.text}`);
    if (r.status === 404 || r.status === 410) await patch(p, `push.${id}`, {});
  }
}

/* ---------------- ce a făcut celălalt ---------------- */
const other = p => PEOPLE.find(q => q !== p);
const parseJson = v => { try { return v ? JSON.parse(v) : null; } catch { return null; } };
const saveJson = (p, field, val) => patch(p, field, { [field]: { stringValue: JSON.stringify(val) } });

/** Ce a bifat p azi, ca listă de chei: h:<obicei>, ev:c<i> (Evanghelii), nt:<cheie> (restanțe). */
export function todayItems(data, key) {
  const out = [];
  Object.entries((data.h || {})[key] || {}).forEach(([id, v]) => { if (v) out.push("h:" + id); });
  Object.entries(data.ev || {}).forEach(([k, v]) => { if (v === key) out.push("ev:" + k); });
  Object.entries(data.days || {}).forEach(([k, v]) => { if (v === key) out.push("nt:" + k); });
  return out.sort();
}

function itemLabel(item) {
  const [kind, id] = item.split(":");
  if (kind === "h") return (HABITS.find(h => h.id === id) || { name: id }).name;
  if (kind === "ev") { const g = GOSPEL[+id.slice(1)]; return g ? `Citire: ${g.book} ${g.ch}` : "Citire"; }
  return "Un capitol din restanțe";
}

const SHARED_WHAT = { dates: "un date", ideas: "o idee", events: "o aniversare" };

/** Mesajul pentru partener despre ce e nou de la p (bifate azi + adăugate în comun). */
export function activityMessage(p, data, now, newItems, newShared) {
  const lines = newItems.map(itemLabel);
  newShared.forEach(({ kind, val }) => lines.push(`A adăugat ${SHARED_WHAT[kind]}: ${val.t}`));
  if (!lines.length) return null;
  let title = `${NAMES[p]} a adăugat ceva`;
  if (newItems.length) {
    const ev = buildMessage("evening", p, data, now);
    title = ev && /ai bifat tot azi/.test(ev.title) ? `${NAMES[p]} a bifat tot azi` : `${NAMES[p]} a bifat`;
  }
  return { title, body: lines.join("\n"), tag: `planner-activity-${p}` };
}

export async function activity(docs, now, opts, log, site) {
  const quiet = now.hour >= 23 || now.hour < 7; // noaptea doar ținem evidența, fără notificări

  // ce s-a adăugat în comun (date-uri, idei, aniversări); cine a adăugat: câmpul by
  const sharedNow = [];
  const sh = docs.marian?.shared || {};
  Object.keys(SHARED_WHAT).forEach(kind => Object.entries(sh[kind] || {}).forEach(([id, val]) => {
    if (val && val.t) sharedNow.push({ key: `${kind}:${id}`, kind, val });
  }));
  const seenShared = parseJson(docs.marian?.notifiedShared);
  const newSharedAll = seenShared ? sharedNow.filter(x => !seenShared.includes(x.key)) : [];

  for (const p of PEOPLE) {
    const q = other(p);
    const data = docs[p];
    const items = todayItems(data, now.key);
    const seen = parseJson(data.notified);
    // prima rulare sau zi nouă: pornim de la zero (prima rulare fără notificări)
    const base = !seen ? items : seen.k === now.key ? seen.items : [];
    const newItems = items.filter(i => !base.includes(i));
    const newShared = newSharedAll.filter(x => x.val.by === p);

    if ((newItems.length || newShared.length) && !quiet && (!opts.only || opts.only === q)) {
      const msg = activityMessage(p, data, now, newItems, newShared);
      if (msg) { msg.url = `${site}#/${newItems.length ? p : "date-uri"}`; await deliver(q, docs[q], msg, opts, log, site); }
    }
    const changed = !seen || seen.k !== now.key || items.join() !== (seen.items || []).join();
    if (changed && !opts.dry) await saveJson(p, "notified", { k: now.key, items });
  }
  const sharedKeys = sharedNow.map(x => x.key).sort();
  if (!opts.dry && (!seenShared || sharedKeys.join() !== [...seenShared].sort().join())) await saveJson("marian", "notifiedShared", sharedKeys);
  if (!log.length) log.push("nimic nou");
}
