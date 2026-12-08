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
  if (!mode) return [`Ora ${now.hour} în România: nu e 8 sau 21, nu trimit nimic.`];
  const site = opts.site || "https://galanmarian.github.io/Planner/";

  // aniversările sunt comune și stau în planner/marian, câmpul shared.events
  const docs = Object.fromEntries(await Promise.all(PEOPLE.map(async p => [p, await load(p)])));
  const events = docs.marian?.shared?.events || {};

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

    const subs = Object.entries(data.push || {}).filter(([, s]) => s && s.endpoint);
    log.push(`${p} (${subs.length} telefoane): ${msg.title} | ${msg.body.replace(/\n/g, " | ")}`);
    if (opts.dry) continue;

    for (const [id, s] of subs) {
      const r = await sendPush(s, JSON.stringify(msg), {
        subject: site, publicKey: VAPID_PUBLIC_KEY, privateKey: opts.privateKey
      });
      log.push(`  ${r.status < 300 ? "ok" : "eroare"} ${id}: ${r.status} ${r.text}`);
      if (r.status === 404 || r.status === 410) await patch(p, `push.${id}`, {});
    }
    if (!opts.force) await patch(p, `sent.${mode}`, { sent: { mapValue: { fields: { [mode]: { stringValue: now.key } } } } });
  }
  return log;
}
