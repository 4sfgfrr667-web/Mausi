/* Mausi – Zyklus-App für zwei. Kein Build-Schritt, läuft direkt im Browser. */
'use strict';

const VERSION = '1.8.1';

/* ---------- Hilfsfunktionen ---------- */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = (n) => String(n).padStart(2, '0');
const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const heute = () => iso(new Date());
const plus = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
const tageZwischen = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);
const jetzt = () => Date.now();
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const avg = (a) => a.reduce((x, y) => x + y, 0) / a.length;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const WT = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
const WT_LANG = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
const MONATE = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
const datumLang = (s) => { const d = parse(s); return `${WT_LANG[d.getDay()]}, ${d.getDate()}. ${MONATE[d.getMonth()]}`; };
const datumKurz = (s) => { const d = parse(s); return `${d.getDate()}. ${MONATE[d.getMonth()].slice(0, 3)}.`; };
function relativ(n) {
  if (n === 0) return 'heute';
  if (n === 1) return 'morgen';
  if (n === 2) return 'übermorgen';
  if (n === -1) return 'gestern';
  return n > 0 ? `in ${n} Tagen` : `vor ${-n} Tagen`;
}
function uhrzeit(ts) {
  if (!Number.isFinite(ts)) return '';
  const d = new Date(ts);
  const tag = iso(d);
  const h = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  if (tag === heute()) return h;
  if (tag === plus(heute(), -1)) return `gestern, ${h}`;
  return `${datumKurz(tag)}, ${h}`;
}
function stabil(x) {
  if (Array.isArray(x)) return '[' + x.map(stabil).join(',') + ']';
  if (x && typeof x === 'object') return '{' + Object.keys(x).filter((k) => x[k] !== undefined).sort().map((k) => JSON.stringify(k) + ':' + stabil(x[k])).join(',') + '}';
  return JSON.stringify(x);
}
function bytesZuB64(bytes) {
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(s);
}
function b64zuBytes(b64) {
  const s = atob(b64.replace(/\s/g, ''));
  const u = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
  return u;
}
const textZuBytes = (t) => new TextEncoder().encode(t);
const jsonAus = (bytes) => JSON.parse(new TextDecoder().decode(bytes));
const b64url = (t) => bytesZuB64(textZuBytes(t)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const ausB64url = (t) => new TextDecoder().decode(b64zuBytes(t.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((t.length + 3) % 4)));

/* ---------- Speicher ---------- */
let allesGeloescht = false; /* nach „Alles löschen“ schreibt auch ein noch laufender Sync nichts mehr zurück */
const LS = {
  get(k, d) { try { const v = localStorage.getItem('mausi.' + k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) {
    if (allesGeloescht) return true;
    try { localStorage.setItem('mausi.' + k, JSON.stringify(v)); return true; } catch (e) { console.warn(e); return false; }
  },
  del(k) { localStorage.removeItem('mausi.' + k); },
};

const S = {
  config: LS.get('config', null),
  eigen: LS.get('eigen', null),
  partner: LS.get('partner', null),
  meta: LS.get('meta', null) || { dirty: false, eigenSha: null, eigenEtag: null, partnerEtag: null, letzterSync: 0, fehler: null, gesehen: {}, zuLoeschen: [] },
};
let speicherVoll = false;
function speichern() {
  LS.set('config', S.config);
  const eigenOk = LS.set('eigen', S.eigen);
  const partnerOk = LS.set('partner', S.partner);
  /* Passt etwas nicht mehr in den Gerätespeicher, liegt dort noch der alte Stand. Dann den Merker „schon geladen“ weglassen,
     damit die App beim nächsten Start alles frisch aus dem Repo holt, statt den alten Stand für den neuesten zu halten. */
  LS.set('meta', { ...S.meta, ...(eigenOk ? {} : { eigenEtag: null }), ...(partnerOk ? {} : { partnerEtag: null }) });
  const voll = !eigenOk || !partnerOk;
  if (voll && !speicherVoll) setTimeout(() => toast(verbunden() ? 'Der Speicher auf diesem Handy ist voll. Lass die App offen, bis alles synchronisiert ist, und mach Platz.' : 'Der Speicher auf diesem Handy ist voll. Neue Einträge gehen beim Schließen verloren.'), 300);
  speicherVoll = voll;
}

const UI = {
  tab: 'heute',
  monat: heute().slice(0, 7),
  essenPhase: null,
  tippsPhase: null,
  wissenFilter: 'jetzt',
  entwurf: '',
  entwurfFoto: null,
  ob: null,
  syncStatus: 'aus',
};

/* Dateien im Repo */
const rolle = () => S.config?.rolle;
const partnerRolle = () => (rolle() === 'sie' ? 'er' : 'sie');
const sieDaten = () => (rolle() === 'sie' ? S.eigen : S.partner);
const meinName = () => S.eigen?.profil?.name || '';
const partnerName = () => S.partner?.profil?.name || S.config?.partnerName || (rolle() === 'sie' ? 'Er' : 'Sie');
const ihrName = () => (rolle() === 'sie' ? meinName() : partnerName()) || 'Sie';
const verbunden = () => !!(S.config?.sync?.token && S.config?.sync?.owner && S.config?.sync?.repo);
const dateiPfad = (r) => `${S.config.sync.pfad || 'daten'}/${r}.json`;

function neueDatei(r, name) {
  /* geaendert: 0, damit vorhandene Daten aus dem Repo beim ersten Sync Vorrang haben */
  const d = { schema: 1, rolle: r, profil: { name: name || '', geaendert: name ? 1 : 0 }, nachrichten: [], gelesen: {}, reaktionen: {} };
  if (r === 'sie') {
    d.perioden = [];
    d.eintraege = {};
    d.zyklus = { laenge: 28, periode: 5, geaendert: 0 };
    d.freigabe = { zyklus: true, stimmung: true, lust: true, symptome: true, gewohnheiten: false, notizen: false, geaendert: 0 };
    d.wunsch = null;
  }
  return d;
}

function geaendert() {
  S.meta.dirty = true;
  speichern();
  syncBald();
}

/* ---------- Zyklus-Modell ---------- */
function median(a) {
  const x = [...a].sort((p, q) => p - q);
  const n = x.length;
  return n ? (n % 2 ? x[(n - 1) / 2] : (x[n / 2 - 1] + x[n / 2]) / 2) : null;
}

/* Eisprung aus Ovulationstest (LH) oder Temperatur erkennen.
   LH positiv: Eisprung meist am Tag danach.
   Temperatur: drei Messungen über dem Höchstwert der sechs davor, die dritte mindestens 0,2 °C höher
   ("3-über-6-Regel"); Eisprung am Tag vor der ersten hohen Messung. */
function eisprungMarker(sie, start, ende) {
  const e = sie.eintraege || {};
  const tage = Object.keys(e).filter((d) => d >= start && (!ende || d < ende) && e[d] && !e[d].geloescht).sort();
  for (const d of tage) if (e[d].lh === 1 && tageZwischen(start, d) >= 5) return { tag: tageZwischen(start, d) + 2, art: 'lh' };
  const t = tage.filter((d) => typeof e[d].temp === 'number').map((d) => ({ d, v: e[d].temp }));
  for (let i = 6; i + 2 < t.length; i++) {
    const vorher = Math.max(...t.slice(i - 6, i).map((x) => x.v));
    /* in Hundertstel vergleichen: 36,35 + 0,2 ergibt im Rechner sonst 36,550000001 und ein echter Anstieg um 0,2 fiele durch */
    if (t[i].v > vorher && t[i + 1].v > vorher && Math.round((t[i + 2].v - vorher) * 100) >= 20) return { tag: Math.max(1, tageZwischen(start, t[i].d)), art: 'temp' };
  }
  return null;
}

/* Statistik über ihre Zyklen:
   - gewichteter Durchschnitt, der jüngste Zyklus zählt am meisten (Gewicht 0,65 hoch Alter),
   - einzelne Ausreißer (mehr als 6 Tage bzw. 3 MAD vom Median) fließen nicht ein,
   - bis drei Zyklen da sind, zählt ihr angegebener Startwert mit,
   - Spanne: Streuung ihrer Zyklen (leicht zu typischen 2,5 Tagen gezogen, solange es wenige sind)
     plus Unsicherheit des Durchschnitts; so gewählt, dass die Periode in etwa 8 von 10 Zyklen hineinfällt,
   - Lutealphase (Eisprung bis Periode) persönlich, sobald Eisprünge erkannt wurden, sonst 13 Tage. */
function modell(sie) {
  if (!sie) return null;
  const per = (sie.perioden || []).filter((p) => !p.geloescht && p.start).sort((a, b) => (a.start < b.start ? -1 : 1));
  const starts = [];
  for (const p of per) if (starts[starts.length - 1] !== p.start) starts.push(p.start);
  const marker = {};
  for (let i = 0; i < starts.length; i++) {
    const mk = eisprungMarker(sie, starts[i], starts[i + 1] || null);
    if (mk) marker[starts[i]] = mk;
  }
  const zyklen = [];
  for (let i = 1; i < starts.length; i++) {
    const len = tageZwischen(starts[i - 1], starts[i]);
    if (len >= 15 && len <= 60) zyklen.push({ start: starts[i - 1], len, marker: marker[starts[i - 1]] || null });
  }
  const juengste = zyklen.slice(-12);
  let liste = juengste.map((z, i) => ({ len: z.len, alter: juengste.length - 1 - i }));
  let ausreisser = 0;
  if (liste.length >= 2) {
    /* Ein Zyklus, der mehr als 1,6-mal so lang ist wie die anderen, ist meist eine vergessene Periode */
    const vorher = liste.length;
    liste = liste.filter((x, i) => x.len <= 1.6 * median(liste.filter((_, j) => j !== i).map((y) => y.len)));
    ausreisser += vorher - liste.length;
  }
  if (liste.length >= 4) {
    const med = median(liste.map((x) => x.len));
    const mad = median(liste.map((x) => Math.abs(x.len - med)));
    const gut = liste.filter((x) => Math.abs(x.len - med) <= Math.max(6, 3 * mad));
    ausreisser += liste.length - gut.length;
    liste = gut;
  }
  const startwert = sie.zyklus?.laenge || 28;
  const wPrior = liste.length >= 3 ? 0 : 1;
  let sw = wPrior, summe = wPrior * startwert;
  for (const x of liste) { const w = Math.pow(0.65, x.alter); sw += w; summe += w * x.len; }
  const Lroh = summe / sw;
  let sd = 3;
  if (liste.length >= 3) {
    const n = liste.length, mu = avg(liste.map((x) => x.len));
    const s2 = liste.reduce((q, x) => q + (x.len - mu) ** 2, 0) / (n - 1);
    const v = (2.5 ** 2 + (n - 1) * s2) / n;
    let V1 = 0, V2 = 0;
    for (const x of liste) { const w = Math.pow(0.65, x.alter); V1 += w; V2 += w * w; }
    sd = Math.sqrt(v * (1 + V2 / (V1 * V1)));
  }
  const luts = zyklen.filter((z) => z.marker).map((z) => z.len - z.marker.tag).filter((x) => x >= 7 && x <= 18).slice(-6);
  const lut = luts.length ? Math.round(avg(luts)) : 13;
  const pl = per.filter((p) => p.ende).map((p) => tageZwischen(p.start, p.ende) + 1).filter((x) => x >= 1 && x <= 12).slice(-6);
  let P = sie.zyklus?.periode || 5;
  if (pl.length) {
    let w = 0, ss = 0;
    pl.forEach((x, i) => { const g = Math.pow(0.65, pl.length - 1 - i); w += g; ss += g * x; });
    P = Math.round(ss / w);
  }
  return {
    per, starts, marker,
    L: clamp(Math.round(Lroh), 18, 60),
    P: clamp(P, 1, 12),
    n: liste.length, alle: zyklen.length, ausreisser,
    sd, spanne: clamp(Math.round(1.28 * sd), 1, 7),
    lut, lutN: luts.length,
    min: liste.length ? Math.min(...liste.map((x) => x.len)) : null,
    max: liste.length ? Math.max(...liste.map((x) => x.len)) : null,
  };
}

function phaseVon(tag, L, P, O) {
  if (tag <= P) return 'periode';
  /* Zyklustag L+1 ist der Tag, an dem die Periode erwartet wird: noch nicht verspätet */
  if (tag > L + 1) return 'spaet';
  if (tag >= O - 5 && tag <= O + 1) return 'eisprung';
  if (tag < O - 5) return 'follikel';
  if (tag > L - 5) return 'vorher';
  return 'luteal';
}

/* Wo im Zyklus liegt ein Datum? */
function zyklusAm(m, datum) {
  if (!m || !m.starts.length) return null;
  const s = m.starts;
  if (datum < s[0]) return null;
  const h = heute();
  let i = s.length - 1;
  while (i >= 0 && s[i] > datum) i--;
  let start = s[i];
  let laenge;
  let art = 'echt';
  let mk = m.marker[start] || null;
  const letzter = i === s.length - 1;
  if (!letzter) {
    laenge = tageZwischen(start, s[i + 1]);
  } else {
    const Lakt = mk ? clamp(mk.tag + m.lut, 15, 60) : m.L;
    let naechster = plus(start, Lakt);
    if (naechster <= h) naechster = plus(h, 1);
    if (datum < naechster) {
      laenge = Lakt;
    } else {
      const k = Math.floor(tageZwischen(naechster, datum) / m.L);
      start = plus(naechster, k * m.L);
      laenge = m.L;
      art = 'prognose';
      mk = null;
    }
  }
  const tag = tageZwischen(start, datum) + 1;
  let P = m.P;
  let periodeEnde = null;
  if (art === 'echt') {
    const p = m.per.filter((x) => x.start === start).pop();
    if (p && p.ende) { P = tageZwischen(p.start, p.ende) + 1; periodeEnde = p.ende; }
    else if (p && letzter) {
      /* Periode läuft noch und dauert länger als sonst: bis heute als Periode zählen (höchstens 10 Tage) */
      const bisher = tageZwischen(start, h) + 1;
      if (bisher > P && bisher <= 10) P = bisher;
    }
  }
  const O = mk ? clamp(mk.tag, P + 1, Math.max(P + 1, laenge - 2)) : Math.max(P + 2, laenge - m.lut);
  const phase = phaseVon(tag, laenge, P, O);
  return {
    start, tag, laenge, P, O, phase, art, periodeEnde,
    eisprungSicher: !!mk, eisprungArt: mk ? mk.art : null,
    aktuell: letzter && art === 'echt',
    komplett: !letzter && art === 'echt',
    verspaetet: phase === 'spaet',
    fruchtbar: tag >= O - 5 && tag <= O,
    eisprungTag: tag === O,
  };
}

/* Ist ein Tag ein eingetragener Periodentag? */
function periodeEcht(m, datum) {
  if (!m) return null;
  for (let i = m.per.length - 1; i >= 0; i--) {
    const p = m.per[i];
    if (p.start > datum) continue;
    let ende = p.ende;
    if (!ende) {
      const vor = plus(p.start, m.P - 1);
      ende = vor;
      const istLetzte = i === m.per.length - 1;
      if (istLetzte && datum <= heute() && tageZwischen(p.start, heute()) < 10 && heute() > vor) ende = heute();
    }
    if (datum <= ende) return p;
    return null;
  }
  return null;
}

/* Typischer Verlauf (Durchschnitt aus der Forschung, grob vereinfacht), Skala 1–5, Schmerz 0–3 */
function typisch(z) {
  const { tag, laenge: L, P, O } = z;
  if (z.phase === 'spaet') return { energie: 2.8, stimmung: 3.3, lust: 2.5, schmerz: 0.6 };
  let e, s, l, sch;
  if (tag <= P) {
    const t = tag - 1;
    e = [2.2, 2.3, 2.8, 3.1, 3.3, 3.4, 3.5][t] ?? 3.5;
    s = [2.8, 3.0, 3.3, 3.5, 3.6, 3.7, 3.7][t] ?? 3.7;
    l = Math.min(2.8, 2.2 + t * 0.15);
    sch = [2.2, 1.8, 1.0, 0.6, 0.4, 0.3, 0.3][t] ?? 0.3;
  } else if (tag <= O + 1) {
    const x = clamp((tag - P) / Math.max(1, O - 1 - P), 0, 1);
    e = 3.4 + 1.0 * x;
    s = 3.7 + 0.6 * x;
    l = 2.8 + 1.7 * Math.pow(x, 1.5);
    sch = tag === O ? 0.5 : 0.2;
    if (tag >= O) { e = 4.3; s = 4.2; l = tag === O ? 4.4 : 3.9; }
  } else {
    const y = clamp((tag - (O + 1)) / Math.max(1, L - (O + 1)), 0, 1);
    e = 3.9 - 1.3 * y;
    s = 4.0 - 1.2 * y;
    l = 3.2 - 0.8 * y;
    sch = y > 0.75 ? 0.4 + (y - 0.75) * 2 : 0.2;
  }
  // Stimmung hängt bei den meisten Frauen kaum am Zyklus (Romans u. a. 2012): nur halbe Ausschläge
  return { energie: e, stimmung: 3.5 + (s - 3.5) * 0.5, lust: l, schmerz: sch };
}

const schluessel = (z) => (z.tag <= z.O ? 'v' + z.tag : 'h' + (z.laenge - z.tag + 1));

/* Eigenes Muster aus ihren Einträgen (felder: was einfließen darf, bei ihm nach Freigabe) */
const MUSTER_FELDER = ['energie', 'stimmung', 'lust', 'schmerz'];
function persoenlich(sie, m, felder = MUSTER_FELDER) {
  const map = {};
  let anzahl = 0;
  if (!sie || !m) return { map, anzahl };
  for (const [d, e] of Object.entries(sie.eintraege || {})) {
    if (!e || e.geloescht) continue;
    const z = zyklusAm(m, d);
    if (!z || z.art !== 'echt') continue;
    const k = schluessel(z);
    if (k[0] === 'h' && !z.komplett) continue;
    const ziel = (map[k] = map[k] || { n: {}, summe: {}, zyklen: {} });
    let genutzt = false;
    for (const f of felder) {
      if (typeof e[f] === 'number' && Number.isFinite(e[f])) {
        ziel.n[f] = (ziel.n[f] || 0) + 1; ziel.summe[f] = (ziel.summe[f] || 0) + e[f];
        const pz = ((ziel.zyklen[f] = ziel.zyklen[f] || {})[z.start] = ziel.zyklen[f][z.start] || [0, 0]);
        pz[0] += e[f]; pz[1] += 1;
        genutzt = true;
      }
    }
    if (genutzt) anzahl++;
  }
  return { map, anzahl };
}

/* Ihre Werte um diesen Zyklustag, je Zyklus gemittelt (gleicher Tag voll, Tag davor/danach halb).
   Ein einzelner Zyklus zählt höchstens einfach, damit ein stressiger Monat nicht alles verschiebt. */
function persUm(pers, z, f, ohne, nurDerTag) {
  const k = schluessel(z);
  const n = parseInt(k.slice(1), 10);
  const proZyklus = {};
  for (const [kk, g] of nurDerTag ? [[k, 1]] : [[k, 1], [k[0] + (n - 1), 0.5], [k[0] + (n + 1), 0.5]]) {
    const p = pers?.map[kk];
    for (const [st, [su, an]] of Object.entries(p?.zyklen?.[f] || {})) {
      if (st === ohne) continue;
      const c = (proZyklus[st] = proZyklus[st] || { g: 0, s: 0 });
      c.g += g * an; c.s += g * su;
    }
  }
  const werte = Object.values(proZyklus).map((c) => ({ mittel: c.s / c.g, gewicht: Math.min(1, c.g) }));
  const gewicht = werte.reduce((a, c) => a + c.gewicht, 0);
  const summe = werte.reduce((a, c) => a + c.gewicht * c.mittel, 0);
  return { gewicht, summe, werte, zyklen: werte.length, mittel: gewicht ? summe / gewicht : null };
}
/* Wie stark der Durchschnitt zählt: bei Stimmung doppelt so stark, weil sie viel mehr von Schlaf, Stress und Alltag abhängt als vom Zyklus */
const PRIOR = { energie: 2, stimmung: 4, lust: 2, schmerz: 2 };
function prognose(m, pers, datum) {
  const z = zyklusAm(m, datum);
  if (!z) return null;
  const t = typisch(z);
  const w = {};
  let eigen = 0;
  for (const f of MUSTER_FELDER) {
    const u = z.verspaetet ? { gewicht: 0 } : persUm(pers, z, f);
    w[f] = u.gewicht ? (t[f] * PRIOR[f] + u.summe) / (PRIOR[f] + u.gewicht) : t[f];
    eigen = Math.max(eigen, u.gewicht);
  }
  return { ...z, ...w, datum, eigen };
}

function wort(v) {
  if (v <= 1.8) return 'niedrig';
  if (v <= 2.6) return 'eher niedrig';
  if (v <= 3.4) return 'mittel';
  if (v <= 4.2) return 'eher hoch';
  return 'hoch';
}

/* Nächste Ereignisse für die Vorschau */
function ausblick(m, pers, tage = 7) {
  const h = heute();
  const liste = [];
  for (let i = 0; i < tage; i++) liste.push(prognose(m, pers, plus(h, i)));
  return liste.filter(Boolean);
}

function naechstePeriode(m) {
  if (!m || !m.starts.length) return null;
  const h = heute();
  const z0 = zyklusAm(m, h);
  if (z0 && z0.aktuell && z0.tag === z0.laenge + 1) return { datum: h, in: 0 };
  for (let i = 1; i <= 70; i++) {
    const d = plus(h, i);
    const z = zyklusAm(m, d);
    if (z && z.tag === 1) return { datum: d, in: i };
  }
  return null;
}
function periodeFenster(m) {
  const np = naechstePeriode(m);
  if (!np) return null;
  const z = zyklusAm(m, heute());
  const sp = z && z.eisprungSicher ? Math.min(2, m.spanne) : m.spanne;
  let von = plus(np.datum, -sp);
  /* Spanne beginnt frühestens morgen, am erwarteten Tag selbst schon heute */
  if (von <= heute()) von = np.in === 0 ? heute() : plus(heute(), 1);
  return { ...np, von, bis: plus(np.datum, sp), spanne: sp };
}
function datumsBereich(a, b) {
  const da = parse(a), db = parse(b);
  if (a === b) return datumKurz(a);
  if (da.getMonth() === db.getMonth()) return `${da.getDate()}.–${db.getDate()}. ${MONATE[db.getMonth()].slice(0, 3)}.`;
  return `${datumKurz(a)} – ${datumKurz(b)}`;
}
function periodeSatz(m, z) {
  if (z.verspaetet) return '';
  const f = periodeFenster(m);
  if (!f) return '';
  if (f.in <= 2) return `Nächste Periode wahrscheinlich ${relativ(f.in)}.`;
  return `Nächste Periode um den ${datumKurz(f.datum)} (${datumsBereich(f.von, f.bis)})`;
}
function naechsteFruchtbar(m) {
  if (!m) return null;
  const h = heute();
  for (let i = 0; i <= 60; i++) {
    const d = plus(h, i);
    const z = zyklusAm(m, d);
    if (z && z.fruchtbar) return { datum: d, in: i };
  }
  return null;
}

function hinweise(m, pers, fuerIhn) {
  const out = [];
  const a = ausblick(m, pers, 8);
  if (!a.length) return out;
  const wer = fuerIhn ? ihrName() : null;
  const z0 = a[0];
  if (z0.eisprungSicher && z0.tag > z0.O && z0.phase !== 'periode') {
    const wie = z0.eisprungArt === 'lh' ? 'den Ovulationstest' : 'die Temperatur';
    out.push(fuerIhn ? `Ihr Eisprung wurde über ${wie} erkannt. Die Vorhersage ist jetzt genauer.` : `Dein Eisprung wurde über ${wie} erkannt. Die Vorhersage ist jetzt genauer.`);
  }
  if (z0.verspaetet) {
    const sp = z0.tag - z0.laenge - 1;
    const tage = sp === 1 ? 'einen Tag' : sp + ' Tage';
    const rahmen = sp <= m.spanne ? ' Das liegt noch in der üblichen Spanne.' : '';
    out.push((fuerIhn ? `Die Periode ist ${tage} später dran als berechnet.` : `Deine Periode ist ${tage} später dran als berechnet.`) + rahmen);
  }
  const np = naechstePeriode(m);
  if (np && np.in <= 7 && !z0.verspaetet) {
    const wt = WT_LANG[parse(np.datum).getDay()];
    out.push(np.in <= 2 ? `Periode wahrscheinlich ${relativ(np.in)}.` : `Periode wahrscheinlich ${relativ(np.in)} (${wt}).`);
  }
  const nf = naechsteFruchtbar(m);
  if (nf && nf.in > 0 && nf.in <= 7) out.push(`Fruchtbare Tage beginnen ${relativ(nf.in)}.`);
  else if (z0.fruchtbar) out.push(fuerIhn ? 'Gerade sind die fruchtbaren Tage.' : 'Gerade sind deine fruchtbaren Tage.');
  if (a.length >= 4) {
    const jetztE = a[0].energie;
    const spaeter = avg(a.slice(2, 5).map((x) => x.energie));
    if (spaeter - jetztE >= 0.5) out.push(fuerIhn ? `In den nächsten Tagen kommt bei ${wer} meist die Energie zurück.` : 'In den nächsten Tagen kommt bei dir meist die Energie zurück.');
    else if (jetztE - spaeter >= 0.5) out.push(fuerIhn ? 'Die nächsten Tage sind bei ihr meist ruhiger.' : 'Die nächsten Tage sind bei dir meist ruhiger. Plan dir Pausen ein.');
  }
  return out;
}

/* ---------- Darstellung: Bausteine ---------- */
const farbe = (phase) => INHALT.phasen[phase]?.farbe || 'var(--ink-2)';

function perlenkette(z, opts = {}) {
  const L = z.laenge;
  const n = Math.min(Math.max(L, z.tag), 60);
  const cx = 160, cy = 160, R = 128;
  const r = Math.min(9.5, ((2 * Math.PI * R) / n) * 0.34);
  let perlen = '';
  for (let d = 1; d <= n; d++) {
    const a = ((-90 + ((d - 1) * 360) / n) * Math.PI) / 180;
    const x = cx + R * Math.cos(a), y = cy + R * Math.sin(a);
    const ph = d > L ? 'spaet' : phaseVon(d, L, z.P, z.O);
    const f = farbe(ph);
    if (d === z.tag) continue;
    const vorbei = d < z.tag;
    perlen += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" style="fill:${f};opacity:${vorbei ? 1 : 0.3}"/>`;
    if (d === z.O) perlen += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(r * 0.36).toFixed(1)}" style="fill:var(--surface)"/>`;
  }
  const a = ((-90 + ((Math.min(z.tag, n) - 1) * 360) / n) * Math.PI) / 180;
  const tx = cx + R * Math.cos(a), ty = cy + R * Math.sin(a);
  const tf = farbe(z.phase);
  const heutePerle = `<circle class="heute-glanz" cx="${tx.toFixed(1)}" cy="${ty.toFixed(1)}" r="${(r * 2.4).toFixed(1)}" style="fill:${tf}"/>
    <circle cx="${tx.toFixed(1)}" cy="${ty.toFixed(1)}" r="${(r * 1.7).toFixed(1)}" style="fill:${tf};stroke:var(--surface);stroke-width:3"/>`;
  const name = INHALT.phasen[z.phase].name;
  return `<svg class="kette" viewBox="0 0 320 320" role="img" aria-label="Zyklustag ${z.tag} von etwa ${L}, ${esc(name)}">
    ${perlen}${heutePerle}
    <text x="160" y="118" class="kette-klein" text-anchor="middle">${esc(opts.oben || 'Tag')}</text>
    <text x="160" y="196" class="kette-zahl" text-anchor="middle">${z.tag}</text>
    <text x="160" y="232" class="kette-phase" text-anchor="middle" style="fill:color-mix(in srgb, ${tf} 78%, var(--ink))">${esc(name)}</text>
  </svg>`;
}

function phasenBereiche(z) {
  const L = z.laenge, P = z.P, O = z.O;
  return [
    ['periode', 1, Math.min(P, L)],
    ['follikel', P + 1, O - 6],
    ['eisprung', Math.max(P + 1, O - 5), Math.min(O + 1, L)],
    ['luteal', O + 2, L - 5],
    ['vorher', Math.max(O + 2, L - 4), L],
  ].filter(([, a, b]) => b >= a).map(([k, a, b]) => ({ k, von: a, bis: b, vonDatum: plus(z.start, a - 1), bisDatum: plus(z.start, b - 1) }));
}
function phasenBlock(z, titel) {
  const b = phasenBereiche(z);
  const L = Math.max(z.laenge, z.tag);
  const pos = ((Math.min(z.tag, L) - 0.5) / L) * 100;
  const ziel = rolle() === 'sie' ? 'essen' : 'tipps';
  return `<section class="block phasen-block">
    <h2>${esc(titel)}</h2>
    <div class="pl-balken" aria-hidden="true">
      ${b.map((x) => `<span style="flex:${x.bis - x.von + 1};background:${farbe(x.k)}"></span>`).join('')}
      ${z.tag > z.laenge ? `<span style="flex:${z.tag - z.laenge};background:var(--line)"></span>` : ''}
      <i class="pl-heute" style="left:${pos.toFixed(1)}%"></i>
    </div>
    <ul class="pl-liste">${b
      .map((x) => {
        const t = Math.min(z.tag, z.laenge);
        const jetzt = !z.verspaetet && t >= x.von && t <= x.bis;
        const name = x.k === 'eisprung' ? (z.eisprungSicher ? 'Eisprung (erkannt)' : 'Eisprung und fruchtbare Tage') : INHALT.phasen[x.k].name;
        return `<li class="${jetzt ? 'jetzt' : ''}"><button data-action="phase-oeffnen" data-phase="${x.k}" data-ziel="${ziel}">
          <span class="perle-mini" style="background:${farbe(x.k)}"></span>
          <span class="pl-name">${esc(name)}${jetzt ? ' <em>jetzt</em>' : ''}</span>
          <span class="pl-datum">${esc(datumsBereich(x.vonDatum, x.bisDatum))}</span>
        </button></li>`;
      })
      .join('')}</ul>
    ${z.art === 'echt' && !z.eisprungSicher && z.aktuell ? `<p class="klein-text">Der Eisprung ist aus dem Kalender geschätzt.${rolle() === 'sie' ? ' Mit Ovulationstest oder Temperatur im Tagebuch wird er genauer.' : ''}</p>` : ''}
  </section>`;
}

function legende() {
  return `<ul class="legende" aria-label="Farben der Phasen">${INHALT.phasenReihenfolge
    .map((p) => `<li><span class="perle-mini" style="background:${farbe(p)}"></span>${esc(INHALT.phasen[p].name)}</li>`)
    .join('')}</ul>`;
}

function skala(label, wert, hinweis) {
  const voll = Math.round(wert * 2) / 2;
  let perlen = '';
  for (let i = 1; i <= 5; i++) {
    const cls = voll >= i ? 'voll' : voll >= i - 0.5 ? 'halb' : '';
    perlen += `<span class="sk-perle ${cls}"></span>`;
  }
  return `<div class="skala"><span class="sk-label">${esc(label)}</span><span class="sk-perlen" aria-hidden="true">${perlen}</span><span class="sk-wort">${esc(hinweis || wort(wert))}</span></div>`;
}

function studienLinks(ids) {
  if (!ids || !ids.length) return '';
  return `<p class="quellen">${ids
    .map((id) => INHALT.studien[id])
    .filter(Boolean)
    .map((s) => `<a href="https://doi.org/${esc(s.doi)}" target="_blank" rel="noopener">${esc(s.kurz)}</a>`)
    .join(', ')}</p>`;
}

function staerkeBadge(k) {
  const s = INHALT.staerke[k];
  if (!s) return '';
  return `<span class="badge badge-${k}" title="${esc(s.text)}">${esc(s.label)}</span>`;
}

function vorschauStreifen(a) {
  return `<ol class="streifen">${a
    .map((p, i) => {
      const d = parse(p.datum);
      const echt = periodeEcht(modellCache(), p.datum);
      const istPeriode = p.phase === 'periode' || !!echt;
      return `<li class="${i === 0 ? 'ist-heute' : ''}">
        <span class="st-tag">${i === 0 ? 'Heute' : WT[d.getDay()]}</span>
        <span class="st-perle ${istPeriode ? 'st-periode' : ''} ${p.fruchtbar ? 'st-fruchtbar' : ''}" style="background:${farbe(p.phase)}" title="${esc(INHALT.phasen[p.phase].name)}"></span>
        <span class="st-zahl">${d.getDate()}</span>
      </li>`;
    })
    .join('')}</ol>`;
}

let _mc = null, _mcKey = '';
function modellCache() {
  const sie = sieDaten();
  const key = sie ? stabil(sie.perioden || []) + stabil(sie.zyklus || {}) + stabil(sie.eintraege || {}) + heute() : '';
  if (key !== _mcKey) { _mc = modell(sie); _mcKey = key; }
  return _mc;
}
let _pc = null, _pcKey = '';
function persCache() {
  const sie = sieDaten();
  const m = modellCache();
  const key = _mcKey;
  const f = rolle() === 'er' ? sie?.freigabe || {} : null;
  const felder = f ? MUSTER_FELDER.filter((x) => (x === 'lust' ? f.lust : x === 'schmerz' ? f.symptome : f.stimmung)) : MUSTER_FELDER;
  const k2 = key + felder.join();
  if (k2 !== _pcKey) { _pc = persoenlich(sie, m, felder); _pcKey = k2; }
  return _pc;
}

/* ---------- Icons ---------- */
const ICON = {
  wagen: '<svg viewBox="0 0 24 24" aria-hidden="true" class="strich"><path d="M3 4h2.2l2.2 10.2a1.5 1.5 0 0 0 1.5 1.2h8.4a1.5 1.5 0 0 0 1.4-1.1L20.5 8H6.3"/><circle cx="9.5" cy="19.5" r="1.3"/><circle cx="17" cy="19.5" r="1.3"/></svg>',
  heute: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="4" r="1.6"/><circle cx="18.9" cy="8" r="1.6"/><circle cx="18.9" cy="16" r="1.6"/><circle cx="12" cy="20" r="1.6"/><circle cx="5.1" cy="16" r="1.6"/><circle cx="5.1" cy="8" r="2.6"/></svg>',
  kalender: '<svg viewBox="0 0 24 24" aria-hidden="true" class="strich"><rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
  essen: '<svg viewBox="0 0 24 24" aria-hidden="true" class="strich"><path d="M3.5 11h17a8.5 8.5 0 0 1-17 0Z"/><path d="M9 7c0-1.5 1-2 1-3.5M13.5 7c0-1.5 1-2 1-3.5"/></svg>',
  wissen: '<svg viewBox="0 0 24 24" aria-hidden="true" class="strich"><path d="M12 6.5C10 5 7 4.5 4 5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V5c-3-.5-6 0-8 1.5Z"/><path d="M12 6.5V19"/></svg>',
  post: '<svg viewBox="0 0 24 24" aria-hidden="true" class="strich"><rect x="3" y="5.5" width="18" height="13" rx="3"/><path d="m4 7.5 8 6 8-6"/></svg>',
  tipps: '<svg viewBox="0 0 24 24" aria-hidden="true" class="strich"><path d="M12 20s-7.5-4.4-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.6-7.5 10-7.5 10Z"/></svg>',
  zahnrad: '<svg viewBox="0 0 24 24" aria-hidden="true" class="strich"><circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M21.5 12h-3M5.5 12h-3M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1M18.7 18.7l-2.1-2.1M7.4 7.4 5.3 5.3"/></svg>',
  foto: '<svg viewBox="0 0 24 24" aria-hidden="true" class="strich"><rect x="3" y="6" width="18" height="13" rx="3"/><circle cx="12" cy="12.5" r="3.5"/><path d="M8.5 6l1.5-2h4l1.5 2"/></svg>',
  senden: '<svg viewBox="0 0 24 24" aria-hidden="true" class="strich"><path d="M4 12 20 4l-5 16-3.5-6.5Z"/><path d="m11.5 13.5 3-3"/></svg>',
  herz: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7.5-4.4-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.6-7.5 10-7.5 10Z"/></svg>',
  zurueck: '<svg viewBox="0 0 24 24" aria-hidden="true" class="strich"><path d="m14.5 6-6 6 6 6"/></svg>',
  weiter: '<svg viewBox="0 0 24 24" aria-hidden="true" class="strich"><path d="m9.5 6 6 6-6 6"/></svg>',
  zu: '<svg viewBox="0 0 24 24" aria-hidden="true" class="strich"><path d="M6 6l12 12M18 6 6 18"/></svg>',
};

/* ---------- Haupt-Render ---------- */
function tabs() {
  const liste = rolle() === 'sie'
    ? [['heute', 'Heute'], ['kalender', 'Kalender'], ['essen', 'Essen'], ['wissen', 'Wissen'], ['post', 'Post']]
    : [['heute', 'Heute'], ['kalender', 'Kalender'], ['tipps', 'Für ' + ihrName()], ['wissen', 'Wissen'], ['post', 'Post']];
  const ungelesen = ungeleseneAnzahl();
  return liste
    .map(([id, label]) => `<button class="tab ${UI.tab === id ? 'aktiv' : ''}" data-action="tab" data-tab="${id}" ${UI.tab === id ? 'aria-current="page"' : ''}>
      ${ICON[id]}<span>${esc(label)}</span>${id === 'post' && ungelesen ? `<b class="punkt" aria-label="${ungelesen} neu">${ungelesen}</b>` : ''}
    </button>`)
    .join('');
}

let renderWartet = false;
function render(erzwingen) {
  const aktiv = document.activeElement;
  if (!erzwingen && aktiv && aktiv.closest && aktiv.closest('#inhalt') && aktiv.matches('input[type=text], input:not([type]), textarea')) {
    renderWartet = true;
    return;
  }
  renderWartet = false;
  const app = $('#app');
  if (!S.config || !S.config.fertig) {
    app.classList.add('ohne-tabs');
    $('#inhalt').innerHTML = onboarding();
    $('#tabs').innerHTML = '';
    kopfAktualisieren();
    return;
  }
  app.classList.remove('ohne-tabs');
  const views = { heute: rolle() === 'sie' ? heuteSie : heuteEr, kalender: kalender, essen: essen, tipps: tipps, wissen: wissen, post: post };
  const fn = views[UI.tab] || views.heute;
  let html;
  try {
    html = fn();
  } catch (e) {
    console.error(e);
    html = `<section class="leer"><h2>Hier ist etwas schiefgelaufen</h2><p>${esc(e.message)}</p><button class="knopf zweit" data-action="tab" data-tab="heute">Zurück zu Heute</button></section>`;
  }
  $('#inhalt').innerHTML = html;
  $('#tabs').innerHTML = tabs();
  kopfAktualisieren();
  fotosEinsetzen();
  if (UI.tab === 'post') {
    const liste = $('.post-liste');
    if (liste) liste.scrollIntoView({ block: 'end' });
    alsGelesenMarkieren();
  }
  if (UI.tab === 'essen' || UI.tab === 'tipps') vorratAuffrischen();
  try { if ('setAppBadge' in navigator) { const n = ungeleseneAnzahl(); (n ? navigator.setAppBadge(n) : navigator.clearAppBadge()).catch(() => {}); } } catch {}
}
document.addEventListener('focusout', () => setTimeout(() => { if (renderWartet) render(); }, 600));

function kopfAktualisieren() {
  const p = $('#sync-punkt');
  if (!p) return;
  const st = UI.syncStatus;
  p.dataset.status = st;
  const t = { aus: 'Nur auf diesem Gerät', laeuft: 'Synchronisiert …', ok: 'Synchron', fehler: 'Sync-Fehler' }[st];
  p.setAttribute('aria-label', `Einstellungen. ${t}`);
  p.title = t;
}

/* ---------- Onboarding ---------- */
function onboarding() {
  const ob = UI.ob || (UI.ob = { schritt: 'start', freigabe: { zyklus: true, stimmung: true, lust: true, symptome: true, gewohnheiten: false, notizen: false } });
  const s = ob.schritt;
  if (s === 'start') {
    return `<section class="ob">
      <div class="ob-kette">${perlenkette({ tag: 9, laenge: 28, P: 5, O: 15, phase: 'follikel' }, { oben: 'Tag' })}</div>
      <h1 class="ob-titel">Mausi</h1>
      <p class="ob-text">Euer gemeinsamer Zyklus-Kalender. Sie sieht, was ihrem Körper gerade guttut. Er sieht, wie es ihr wahrscheinlich geht und wie er helfen kann. Alles bleibt privat zwischen euch beiden.</p>
      <div class="ob-wahl">
        <button class="knopf gross" data-action="ob-rolle" data-rolle="sie"><strong>Ich bin sie</strong><span>Ich trage meinen Zyklus ein</span></button>
        <button class="knopf gross zweit" data-action="ob-rolle" data-rolle="er"><strong>Ich bin er</strong><span>Ich schaue mit und unterstütze</span></button>
      </div>
      <button class="link" data-action="ob-schritt" data-schritt="code">Ich habe einen Verbindungscode</button>
    </section>`;
  }
  if (s === 'code') {
    return `<section class="ob">
      <button class="zurueck" data-action="ob-schritt" data-schritt="start">${ICON.zurueck}Zurück</button>
      <h1 class="ob-titel klein">Verbindungscode</h1>
      <p class="ob-text">Dein Partner öffnet in seiner App die Einstellungen und tippt auf „Einladen“. Dann erscheint ein QR-Code.</p>
      <button class="knopf" data-action="scannen" data-ziel="ob">${ICON.foto}QR-Code scannen</button>
      <label class="feld"><span>Oder den Code einfügen</span><textarea id="ob-code" rows="4" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="M1.…">${esc(ob.code || '')}</textarea></label>
      <p class="fehler" role="alert">${esc(ob.fehler || '')}</p>
      <button class="knopf zweit" data-action="ob-code">Mit diesem Code verbinden</button>
    </section>`;
  }
  if (s === 'namen') {
    const sie = ob.rolle === 'sie';
    return `<section class="ob">
      <button class="zurueck" data-action="ob-schritt" data-schritt="start">${ICON.zurueck}Zurück</button>
      <h1 class="ob-titel klein">Wie heißt ihr?</h1>
      <label class="feld"><span>Dein Name</span><input id="ob-name" type="text" autocomplete="given-name" value="${esc(ob.name || '')}"></label>
      <label class="feld"><span>${sie ? 'Sein Name' : 'Ihr Name'}</span><input id="ob-partner" type="text" value="${esc(ob.partner ?? (sie ? '' : 'Mausi'))}"></label>
      <button class="knopf" data-action="ob-namen">Weiter</button>
    </section>`;
  }
  if (s === 'periode') {
    return `<section class="ob">
      <h1 class="ob-titel klein">Dein Zyklus</h1>
      <p class="ob-text">Damit die App weiß, wo du gerade bist. Ungefähr reicht, du kannst alles später ändern.</p>
      <label class="feld"><span>Wann hat deine letzte Periode begonnen?</span><input id="ob-start" type="date" max="${heute()}" value="${esc(ob.start || '')}"></label>
      <div class="zwei-felder">
        <label class="feld"><span>Zykluslänge (Tage)</span><input id="ob-laenge" type="number" inputmode="numeric" min="18" max="60" value="${ob.laenge || 28}"></label>
        <label class="feld"><span>Periode dauert (Tage)</span><input id="ob-dauer" type="number" inputmode="numeric" min="1" max="12" value="${ob.dauer || 5}"></label>
      </div>
      <p class="klein-text">Weißt du es nicht genau? 28 und 5 sind ein guter Start. Mit jeder Periode, die du einträgst, rechnet die App mehr mit deinen echten Werten, ab drei Zyklen nur noch damit.</p>
      <p class="fehler" role="alert">${esc(ob.fehler || '')}</p>
      <button class="knopf" data-action="ob-periode">Weiter</button>
    </section>`;
  }
  if (s === 'freigabe') {
    const p = ob.partner || partnerName() || 'er';
    return `<section class="ob">
      <h1 class="ob-titel klein">Was darf ${esc(p)} sehen?</h1>
      <p class="ob-text">Du entscheidest. Das kannst du jederzeit in den Einstellungen ändern.</p>
      ${freigabeSchalter(ob.freigabe, 'ob-frei')}
      <button class="knopf" data-action="ob-freigabe">Weiter</button>
    </section>`;
  }
  if (s === 'sync') {
    return `<section class="ob">
      <h1 class="ob-titel klein">Mit ${rolle() === 'sie' || ob.rolle === 'sie' ? 'ihm' : 'ihr'} verbinden</h1>
      <p class="ob-text">Eure Daten liegen in eurem privaten GitHub-Repo. Hast du einen Verbindungscode bekommen? Dann nimm den, das ist am einfachsten.</p>
      ${verbindenFormular(ob)}
      <button class="link" data-action="ob-fertig">Später verbinden${ob.rolle === 'er' ? ' (du siehst dann noch nichts von ihr)' : ''}</button>
    </section>`;
  }
  return '';
}

function freigabeSchalter(f, prefix) {
  const punkte = [
    ['zyklus', 'Zyklus und Phase', 'Wo du im Zyklus bist und die Vorschau'],
    ['stimmung', 'Stimmung, Gefühle und Energie', 'Was du unter „Kopf und Herz“ einträgst. Er bekommt außerdem vorab Tipps, wann er dich besonders entlasten kann'],
    ['lust', 'Lust', 'Prognose und deine Einträge'],
    ['symptome', 'Körper', 'Schmerzen, Bauch, Haut, Blutung und Schlaf'],
    ['gewohnheiten', 'Gewohnheiten', 'Was du abhakst, zum Beispiel Bewegung oder Wasser'],
    ['notizen', 'Tagebuch', 'Was du ins Tagebuch schreibst'],
  ];
  return `<div class="schalter-liste">${punkte
    .map(([k, t, u]) => `<label class="schalter"><span><strong>${esc(t)}</strong><small>${esc(u)}</small></span>
      <input type="checkbox" role="switch" data-feld="${prefix}" data-key="${k}" ${f[k] ? 'checked' : ''}></label>`)
    .join('')}</div>
    <p class="klein-text">Deine Wünsche für den Tag und eure Nachrichten sieht er immer, die sind ja für ihn.</p>`;
}

function verbindenFormular(ob = {}) {
  const c = S.config?.sync || {};
  return `<div class="verbinden">
    <button class="knopf zweit" data-action="scannen" data-ziel="vb">${ICON.foto}QR-Code scannen</button>
    <label class="feld"><span>Oder Verbindungscode einfügen</span><textarea id="vb-code" rows="3" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="M1.…"></textarea></label>
    <details class="manuell" ${ob.manuell ? 'open' : ''}>
      <summary>Oder selbst eintragen</summary>
      <label class="feld"><span>GitHub-Name des Repo-Besitzers</span><input id="vb-owner" type="text" autocapitalize="off" autocomplete="off" value="${esc(c.owner || '')}"></label>
      <label class="feld"><span>Name des privaten Daten-Repos</span><input id="vb-repo" type="text" autocapitalize="off" autocomplete="off" value="${esc(c.repo || 'mausi-daten')}"></label>
      <label class="feld"><span>Token</span><input id="vb-token" type="password" autocomplete="off" value=""></label>
      <div class="zwei-felder">
        <label class="feld"><span>Branch</span><input id="vb-branch" type="text" autocapitalize="off" value="${esc(c.branch || 'main')}"></label>
        <label class="feld"><span>Ordner</span><input id="vb-pfad" type="text" autocapitalize="off" value="${esc(c.pfad || 'daten')}"></label>
      </div>
      <p class="klein-text">Der Token braucht nur Zugriff auf dieses eine Repo mit „Contents: Read and write“. Wie das geht, steht in der Anleitung im Repo.</p>
    </details>
    <p class="fehler" role="alert" id="vb-fehler">${esc(ob.fehler || '')}</p>
    <button class="knopf" data-action="verbinden">Verbinden</button>
  </div>`;
}

/* ---------- Heute: sie ---------- */
function heuteSie() {
  const m = modellCache();
  const h = heute();
  let html = postHinweis();
  if (!m || !m.starts.length) {
    html += `<section class="block">
      <h2>Wann hat deine letzte Periode begonnen?</h2>
      <label class="feld"><span>Datum</span><input id="erst-start" type="date" max="${h}"></label>
      <button class="knopf" data-action="erst-periode">Speichern</button>
    </section>`;
    return html + rueckblickHinweis() + checkinBlock(h) + gehoertBlock(h) + fuerHeuteBlock() + wunschBlock();
  }
  const z = zyklusAm(m, h);
  const pers = persCache();
  const p = prognose(m, pers, h);
  const inPeriode = periodeEcht(m, h);
  const offen = inPeriode && !inPeriode.ende;
  const ph = INHALT.phasen[z.phase];

  html += `<section class="held">
    ${perlenkette(z)}
    <p class="held-satz">${z.verspaetet ? 'Deine Periode lässt auf sich warten.' : esc(ph.kurz)}
      ${periodeSatz(m, z) ? `<br><span class="leise">${esc(periodeSatz(m, z))}</span>` : ''}</p>
    <div class="held-knoepfe">
      ${offen ? `<button class="knopf" data-action="periode-ende" data-datum="${h}">Periode ist vorbei</button>`
        : `<button class="knopf" data-action="periode-start" data-datum="${h}">Periode hat heute begonnen</button>`}
      <button class="knopf zweit" data-action="periode-anderer-tag">Anderer Tag</button>
    </div>
  </section>
  ${phasenBlock(z, 'Deine Phasen in diesem Zyklus')}`;

  html += `<section class="block">
    <h2>Was diese Tage oft bringen</h2>
    ${skala('Energie', p.energie)}${skala('Lust', p.lust)}
    <p>${esc(ph.gefuehlSie)}</p>
    ${z.verspaetet ? '' : musterKurz(S.eigen, m, z.phase, false)}
    <p class="klein-text">${p.eigen ? 'Berechnet aus dem typischen Verlauf und deinen Einträgen von früheren Zyklen um diesen Zyklustag.' : 'Typischer Verlauf. Je mehr du einträgst, desto mehr passt sich die Vorschau an dich an.'}</p>
  </section>`;

  const a = ausblick(m, pers, 7);
  const hw = hinweise(m, pers, false);
  html += `<section class="block">
    <h2>Die nächsten Tage</h2>
    ${vorschauStreifen(a)}
    ${hw.length ? `<ul class="hinweise">${hw.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
  </section>`;

  html += rueckblickHinweis() + checkinBlock(h) + gehoertBlock(h) + fuerHeuteBlock() + wunschBlock();
  const g = ph.gerichte || [];
  if (g.length) {
    html += `<section class="block">
      <h2>Passt heute auf den Teller</h2>
      <ul class="gerichte">${g.slice(0, 2).map(gericht).join('')}</ul>
      <button class="link" data-action="tab" data-tab="essen">Warum und was noch</button>
    </section>`;
  }
  return html;
}

/* ---------- Tipps nach Einträgen ---------- */
function tippHtml(t) {
  return `<article class="tipp ${t.dringend ? 'dringend' : ''} ${t.vorwarnung ? 'vorwarnung' : ''} ${t.gut ? 'gut' : ''}"><h3>${esc(t.titel)}</h3><p>${esc(t.text)}</p>${studienLinks(t.studien)}</article>`;
}
const gross = (t) => t.charAt(0).toUpperCase() + t.slice(1);

/* Welche Beschwerden hatte sie in früheren Zyklen an welchem Zyklustag? (nur vergangene Tage) */
/* Welche Beschwerden hatte sie in früheren Zyklen an welchem Zyklustag, und an welchen Tagen hat sie überhaupt etwas eingetragen? */
function symptomMuster(sie, m) { return gemerkt('symptome', sie, m, () => symptomeRechnen(sie, m)); }
function symptomeRechnen(sie, m) {
  const map = {}, beob = {};
  if (!sie || !m) return { map, beob };
  const h = heute();
  for (const [d, e] of Object.entries(sie.eintraege || {})) {
    if (!e || e.geloescht || d >= h) continue;
    const z = zyklusAm(m, d);
    if (!z || z.art !== 'echt') continue;
    const k = schluessel(z);
    if (k[0] === 'h' && !z.komplett) continue;
    (beob[k] = beob[k] || new Set()).add(z.start);
    for (const x of nurTexte(e.symptome).filter((y) => hat(INHALT.hilfeSie, y))) {
      map[k] = map[k] || {};
      (map[k][x] = map[k][x] || new Set()).add(z.start);
    }
  }
  return { map, beob };
}
/* Wiederkehrend heißt: Einträge aus mindestens 3 Zyklen um diesen Tag, und in mindestens zwei Dritteln davon war es so.
   Weniger ist oft Zufall, und eine falsche Vorwarnung kann den Tag schlechter machen, als er wäre (Ruble 1977). */
const regelmaessig = (treffer, beobachtet) => beobachtet >= 3 && treffer >= 2 && treffer / beobachtet >= 0.66;
const fenster = (k) => { const n = parseInt(k.slice(1), 10); return [k, k[0] + (n - 1), k[0] + (n + 1)]; };
function erwarteteBeschwerden(sie, m, tage = 2) {
  if (!sie || !m) return [];
  const { map, beob } = symptomMuster(sie, m);
  const um = (z, nurDerTag) => {
    const zyklen = {}, gesehen = new Set();
    if (!z || z.verspaetet) return { zyklen, gesehen };
    for (const kk of nurDerTag ? [schluessel(z)] : fenster(schluessel(z))) {
      (beob[kk] || []).forEach((st) => st !== z.start && gesehen.add(st));
      for (const [x, set] of Object.entries(map[kk] || {})) {
        zyklen[x] = zyklen[x] || new Set();
        set.forEach((st) => st !== z.start && zyklen[x].add(st));
      }
    }
    return { zyklen, gesehen };
  };
  const heuteSchon = um(zyklusAm(m, heute()), true);
  const out = [];
  for (let i = 1; i <= tage; i++) {
    const { zyklen, gesehen } = um(zyklusAm(m, plus(heute(), i)));
    for (const [x, set] of Object.entries(zyklen)) {
      if (!regelmaessig(set.size, gesehen.size) || out.some((o) => o.symptom === x)) continue;
      const h0 = heuteSchon.zyklen[x];
      if (h0 && regelmaessig(h0.size, heuteSchon.gesehen.size)) continue; // ist heute schon dran
      out.push({ symptom: x, in: i, zyklen: set.size, von: gesehen.size });
    }
  }
  return out;
}
/* Wie es ihr in den Phasen bisher meistens ging (nur vergangene und heutige Einträge) */
const _memo = new Map();
function gemerkt(name, sie, m, rechnen) {
  if (!sie || !m || m !== modellCache()) return rechnen();
  const key = name + '|' + (sie === S.eigen ? 'e' : 'p') + '|' + _mcKey;
  if (!_memo.has(key)) { if (_memo.size > 20) _memo.clear(); _memo.set(key, rechnen()); }
  return _memo.get(key);
}
function musterNachPhase(sie, m) { return gemerkt('muster', sie, m, () => musterRechnen(sie, m)); }
function musterRechnen(sie, m) {
  const out = { phasen: {}, zyklen: new Set(), eintraege: 0 };
  if (!sie || !m) return out;
  const h = heute();
  for (const [d, e] of Object.entries(sie.eintraege || {})) {
    if (!e || e.geloescht || d > h) continue;
    const z = zyklusAm(m, d);
    if (!z || z.art !== 'echt' || z.phase === 'spaet' || !INHALT.phasen[z.phase]) continue;
    const sym = nurTexte(e.symptome);
    const werte = MUSTER_FELDER.filter((f) => typeof e[f] === 'number' && Number.isFinite(e[f]));
    if (!werte.length && !sym.length) continue;
    out.eintraege++;
    out.zyklen.add(z.start);
    const ph = (out.phasen[z.phase] = out.phasen[z.phase] || { n: 0, zyklen: new Set(), summe: {}, anzahl: {}, typ: {}, sym: {} });
    ph.n++;
    ph.zyklen.add(z.start);
    const t = typisch(z);
    for (const f of werte) {
      ph.summe[f] = (ph.summe[f] || 0) + e[f];
      ph.anzahl[f] = (ph.anzahl[f] || 0) + 1;
      ph.typ[f] = (ph.typ[f] || 0) + t[f];
    }
    const k = schluessel(z);
    for (const x of sym) {
      const ziel = (ph.sym[x] = ph.sym[x] || { zyklen: new Set(), tage: [] });
      ziel.zyklen.add(z.start);
      if (k[0] === 'v' || z.komplett) ziel.tage.push(k);
    }
  }
  return out;
}
const schmerzWort = (v) => (v < 0.5 ? 'kaum' : v < 1.2 ? 'leicht' : v < 2 ? 'mittel' : 'stark');
/* Wann kommt eine Beschwerde meistens? Nur wenn die Tage nah beieinander liegen. */
function wannMeist(tage, phase) {
  if (tage.length < 2) return '';
  const art = tage.filter((k) => k[0] === 'h').length * 2 >= tage.length ? 'h' : 'v';
  const zahlen = tage.filter((k) => k[0] === art).map((k) => parseInt(k.slice(1), 10)).sort((a, b) => a - b);
  if (zahlen.length < 2 || zahlen[zahlen.length - 1] - zahlen[0] > 4) return '';
  const md = zahlen[Math.floor((zahlen.length - 1) / 2)];
  if (art === 'h') return md === 1 ? 'meist am Tag vor der Periode' : `meist ${md} Tage vor der Periode`;
  return phase === 'periode' ? `meist am ${md}. Tag der Periode` : `meist um Zyklustag ${md}`;
}
/* Eine Phase in Zahlen und Worten. f = Freigabe (bei ihm), null = alles (bei ihr).
   Kein Vergleich mit anderen Frauen: Es geht um sie, nicht um eine Norm. */
function musterPhase(ph, phase, f) {
  if (!ph || ph.n < 3 || ph.zyklen.size < 2) return null;
  const darf = (x) => !f || (x === 'lust' ? f.lust : x === 'schmerz' ? f.symptome : f.stimmung);
  const werte = [];
  for (const [feld, label] of [['energie', 'Energie'], ['stimmung', 'Stimmung'], ['lust', 'Lust'], ['schmerz', 'Schmerzen']]) {
    if (!darf(feld) || (ph.anzahl[feld] || 0) < 2) continue;
    const v = ph.summe[feld] / ph.anzahl[feld];
    werte.push({ feld, v, text: `${label} ${feld === 'schmerz' ? schmerzWort(v) : wort(v)}` });
  }
  const oft = Object.entries(ph.sym)
        .filter(([x]) => !f || (istKopf(x) ? f.stimmung : f.symptome))
        .filter(([, v]) => regelmaessig(v.zyklen.size, ph.zyklen.size))
        .sort((a, b) => b[1].zyklen.size - a[1].zyklen.size)
        .map(([x, v]) => ({ x, n: v.zyklen.size, von: ph.zyklen.size, wann: wannMeist(v.tage, phase) }));
  if (!werte.length && !oft.length) return null;
  return { werte, oft, n: ph.n, zyklen: ph.zyklen.size };
}
const PHASEN_REIHE = ['periode', 'follikel', 'eisprung', 'luteal', 'vorher'];
const oftText = (o) => `${nomen(o.x)} (in ${o.n} von ${o.von} Zyklen${o.wann ? ', ' + o.wann : ''})`;
const wert = (t, feld) => t.werte.find((w) => w.feld === feld)?.v;
/* Stärken in Worten, nur was wirklich gut war */
function staerken(t) {
  const out = [];
  const e = wert(t, 'energie'), st = wert(t, 'stimmung'), l = wert(t, 'lust');
  if (e >= 3.6) out.push(e >= 4.2 ? 'viel Energie' : 'eher viel Energie');
  if (st >= 3.8) out.push(st >= 4.2 ? 'gute Stimmung' : 'eher gute Stimmung');
  if (l >= 3.8) out.push(l >= 4.2 ? 'viel Lust' : 'eher viel Lust');
  const gut = t.oft.filter((o) => POSITIV_TAGS.has(o.x)).map((o) => o.x.toLowerCase());
  if (gut.length) out.push('oft ' + gut.slice(0, 3).join(' und '));
  return out;
}
function phasenListe(zeilen, oftFilter = () => true) {
  return `<ul class="muster-liste">${zeilen.map(({ k, t }) => {
    const oft = t.oft.filter(oftFilter);
    return `<li>
      <span class="muster-punkt" style="background:${farbe(k)}"></span>
      <div><h3>${esc(INHALT.phasen[k].name)}</h3>
        ${t.werte.length ? `<p>${esc(t.werte.map((w) => w.text).join(', '))}</p>` : ''}
        ${oft.length ? `<p>Kam regelmäßig: ${esc(oft.map(oftText).join(', '))}</p>` : ''}
        <p class="klein-text">${t.n} Einträge aus ${t.zyklen} Zyklen</p></div>
    </li>`;
  }).join('')}</ul>`;
}
function musterBlock(sie, m, fuerIhn) {
  const f = fuerIhn ? sie?.freigabe || {} : null;
  if (f && f.zyklus === false) return '';
  if (f && !f.stimmung && !f.lust && !f.symptome) return '';
  const mu = musterNachPhase(sie, m);
  const name = ihrName();
  const zeilen = PHASEN_REIHE.map((k) => ({ k, t: musterPhase(mu.phasen[k], k, f) })).filter((x) => x.t);
  if (!zeilen.length) {
    if (fuerIhn) return '';
    const zz = mu.zyklen.size;
    return `<section class="block" id="muster"><h2>Dein Rhythmus</h2>
      <p>Hier steht bald, in welchen Phasen du meist viel Energie hast und wofür du vorsorgen kannst.</p>
      <p class="klein-text">Dafür braucht die App Einträge aus mindestens zwei Zyklen. Bisher: ${mu.eintraege === 1 ? 'ein Eintrag' : mu.eintraege + ' Einträge'} in ${zz === 1 ? 'einem Zyklus' : zz + ' Zyklen'}.</p>
    </section>`;
  }
  const fehlen = PHASEN_REIHE.filter((k) => !zeilen.some((x) => x.k === k)).map((k) => INHALT.phasen[k].name);
  const fehlenText = fehlen.length ? `<p class="klein-text">Für ${esc(fehlen.join(', '))} fehlen noch Einträge.</p>` : '';
  if (fuerIhn) {
    return `<section class="block" id="muster"><h2>So geht es ${esc(name)} meistens</h2>
      <p class="leise">Aus ihren Einträgen der letzten Zyklen, nur was sie freigegeben hat. Nutz es, um ihr Dinge abzunehmen und Pläne auf gute Tage zu legen. Sprich sie nicht auf ihren Zyklus an.</p>
      ${phasenListe(zeilen)}${fehlenText}
    </section>`;
  }
  // Bei ihr: zuerst Stärken, dann was beim Planen hilft. Alle Werte nur auf Wunsch.
  const stark = zeilen.map(({ k, t }) => ({ k, s: staerken(t) })).filter((x) => x.s.length);
  const ruhig = zeilen.filter(({ t }) => wert(t, 'energie') <= 2.6).map(({ k }) => INHALT.phasen[k].name);
  const vorsorge = zeilen.flatMap(({ t }) => t.oft.filter((o) => !istKopf(o.x) && !POSITIV_TAGS.has(o.x)))
    .filter((o, i, a) => a.findIndex((x) => x.x === o.x) === i);
  return `<section class="block" id="muster"><h2>Dein Rhythmus</h2>
    <p class="leise">Aus deinen Einträgen der letzten Zyklen. Das zeigt, was bisher war, nicht wie es werden muss.</p>
    ${stark.length ? `<h3 class="unter-titel">Deine starken Phasen</h3><ul class="muster-liste">${stark.map(({ k, s: st }) => `<li><span class="muster-punkt" style="background:${farbe(k)}"></span><div><h3>${esc(INHALT.phasen[k].name)}</h3><p>${esc(gross(st.join(', ')))}</p></div></li>`).join('')}</ul>` : ''}
    ${ruhig.length || vorsorge.length ? `<h3 class="unter-titel">Gut zum Planen</h3><ul class="planen-liste">
      ${ruhig.length ? `<li>${esc(ruhig.join(' und '))}: bisher eher wenig Energie. Plan dort lieber weniger ein.</li>` : ''}
      ${vorsorge.map((o) => `<li><strong>${esc(nomen(o.x))}</strong> kam in ${o.n} von ${o.von} Zyklen${o.wann ? ', ' + esc(o.wann) : ''}. ${esc((INHALT.vorbereitungSie[o.x] || '').replace('{partner}', partnerName()))}</li>`).join('')}
    </ul>` : ''}
    <details class="alle-werte"><summary>Alle Werte nach Phase</summary>${phasenListe(zeilen)}</details>
    ${fehlenText}
  </section>`;
}
/* Kurzform für „So fühlst du dich wahrscheinlich“. Bei ihr ohne Stimmung, die spürt sie selbst. */
function musterKurz(sie, m, phase, fuerIhn) {
  const f = fuerIhn ? sie?.freigabe || {} : null;
  if (f && f.zyklus === false) return '';
  const t = musterPhase(musterNachPhase(sie, m).phasen[phase], phase, f);
  if (!t) return '';
  const teile = t.werte.filter((w) => fuerIhn || w.feld !== 'stimmung').map((w) => w.text);
  const oft = t.oft.filter((o) => fuerIhn || !istKopf(o.x)).map((o) => nomen(o.x));
  if (oft.length) teile.push('oft ' + oft.join(', '));
  if (!teile.length) return '';
  return `<p class="muster-kurz"><strong>${fuerIhn ? 'Bei ihr' : 'Bei dir'} bisher in dieser Phase:</strong> ${esc(teile.join(', '))}. <button class="link" data-action="muster-zeigen">${fuerIhn ? 'Mehr' : 'Dein Rhythmus'}</button></p>`;
}
/* Was um die nächsten Tage in früheren Zyklen regelmäßig so war: wenig/viel Energie, gedrückte Stimmung, Schmerzen */
const MUSTER_ARTEN = [
  ['energie', 'tief', (v) => v <= 2.2],
  ['energie', 'hoch', (v) => v >= 4],
  ['stimmung', 'tief', (v) => v <= 2.2],
  ['schmerz', 'hoch', (v) => v >= 1.6],
];
function erwarteteMuster(m, pers, tage = 2) {
  const out = [];
  if (!m || !pers) return out;
  const pruefe = (z, passt, feld, nurDerTag) => {
    if (!z || z.verspaetet) return null;
    const u = persUm(pers, z, feld, z.start, nurDerTag);
    const treffer = u.werte.filter((w) => passt(w.mittel)).length;
    return regelmaessig(treffer, u.zyklen) ? { zyklen: treffer, von: u.zyklen } : null;
  };
  const z0 = zyklusAm(m, heute());
  for (const [feld, art, passt] of MUSTER_ARTEN) {
    if (pruefe(z0, passt, feld, true)) continue; // war an genau diesem Tag schon so: nicht ankündigen, das merkt sie selbst
    for (let i = 1; i <= tage; i++) {
      const r = pruefe(zyklusAm(m, plus(heute(), i)), passt, feld);
      if (r && !out.some((o) => o.feld === feld)) { out.push({ feld, art, in: i, ...r }); break; }
    }
  }
  return out.sort((a, b) => a.in - b.in);
}
/* Körperliche Beschwerden und Energie helfen ihr beim Planen. Stimmungsvorwarnungen bekommt sie nicht:
   Sie spürt ihre Stimmung selbst, und eine Ankündigung kann sie erst auslösen. */
/* Gefühle (Kopf und Herz) bekommen keine Vorab-Warnung bei ihr */
const NOMEN = { 'Müde': 'Müdigkeit', 'Schlecht geschlafen': 'Schlechter Schlaf' };
const nomen = (x) => NOMEN[x] || x;
const MUSTER_SIE = {
  'energie-tief': ['lieber Kraft sparen', (v) => `Um diesen Zyklustag hattest du bisher meist weniger Energie (in ${v.zyklen} von ${v.von} Zyklen). Plan was Ruhiges ein, dann bleibt Luft für dich.`],
  'energie-hoch': ['viel Energie', (v) => `Um diesen Zyklustag hattest du bisher meist viel Energie (in ${v.zyklen} von ${v.von} Zyklen). Gut für Sport, Treffen oder etwas, das du dir vorgenommen hast.`],
  'schmerz-hoch': ['an Schmerzmittel denken', (v) => `Um diesen Zyklustag hattest du bisher oft Schmerzen (in ${v.zyklen} von ${v.von} Zyklen). Leg dir Wärmflasche und dein Schmerzmittel bereit. Früh genommen wirkt es meist besser.`],
};
/* Ihm hilft eine Vorwarnung, um sie zu entlasten. Er soll sie aber nicht auf ihren Zyklus ansprechen:
   Verständnis und praktische Hilfe entlasten, „Das ist bestimmt PMS“ belastet (Ussher & Perz). */
const MUSTER_ER = {
  'energie-tief': ['weniger Energie bei ihr', (v, name) => `Um diesen Zyklustag hatte ${name} bisher meist weniger Energie (in ${v.zyklen} von ${v.von} Zyklen). Nimm ihr Alltagskram ab und plant lieber etwas Ruhiges.`],
  'energie-hoch': ['gute Tage für Pläne', (v, name) => `Um diesen Zyklustag hatte ${name} bisher meist viel Energie (in ${v.zyklen} von ${v.von} Zyklen). Ein guter Zeitpunkt für einen Ausflug oder etwas, das ihr gemeinsam vorhabt.`],
  'stimmung-tief': ['besonders für sie da sein', (v, name) => `Um diesen Zyklustag ging es ${name} bisher oft nicht so gut (in ${v.zyklen} von ${v.von} Zyklen). Nimm ihr Arbeit ab, plan nichts Stressiges und frag, was ihr guttut. Sprich sie nicht auf ihren Zyklus an: Ihre Gefühle sind echt, egal woher sie kommen.`],
  'schmerz-hoch': ['vielleicht Schmerzen bei ihr', (v, name) => `Um diesen Zyklustag hatte ${name} bisher oft Schmerzen (in ${v.zyklen} von ${v.von} Zyklen). Wärmflasche und Tee bereitstellen, ihr Ruhe lassen.`],
};
/* Ist dasselbe schon als Beschwerde angekündigt, nicht doppelt */
const MUSTER_SYMPTOM = { 'energie-tief': ['Müde', 'Schlecht geschlafen', 'Antriebslos'], 'stimmung-tief': ['Traurig', 'Gereizt', 'Unruhig', 'Ängstlich', 'Gestresst', 'Überfordert', 'Dünnhäutig', 'Schwankend', 'Einsam', 'Wütend'], 'schmerz-hoch': ['Krämpfe', 'Kopfschmerzen', 'Migräne', 'Rückenschmerzen', 'Gliederschmerzen'], 'energie-hoch': [] };

function tippsFuerSie(sie, m) {
  const out = [];
  const name = partnerName();
  const mit = (t, extra = {}) => ({ ...t, ...extra, text: t.text.replace('{partner}', name) });
  const e = sie.eintraege?.[heute()];
  if (e && !e.geloescht) {
    const sym = nurTexte(e.symptome);
    /* zuerst, damit der Hinweis auf die Ärztin nie hinter vielen Beschwerden verschwindet */
    if (e.blutung >= 3) out.push(mit(INHALT.hilfeSie.starkeBlutung, { dringend: true }));
    for (const x of sym) if (hat(INHALT.hilfeSie, x)) out.push(mit(INHALT.hilfeSie[x], { dringend: true }));
    if (e.schmerz >= 2 && !sym.includes('Krämpfe')) out.push(mit(INHALT.hilfeSie['Krämpfe'], { titel: 'Gegen die Schmerzen', dringend: true }));
    if (e.energie && e.energie <= 2 && !sym.includes('Müde')) out.push(mit(INHALT.hilfeSie['Müde'], { dringend: true }));
    if (e.stimmung && e.stimmung <= 2 && !sym.includes('Traurig')) out.push(mit(INHALT.hilfeSie['Traurig'], { titel: 'Nicht dein bester Tag', dringend: true }));
    if (e.lh === 1) out.push(mit(INHALT.hilfeSie.lhPositiv));
  }
  const beschwerden = erwarteteBeschwerden(sie, m).filter((v) => !istKopf(v.symptom));
  for (const v of beschwerden) {
    const prep = (INHALT.vorbereitungSie[v.symptom] || 'Plane den Tag etwas ruhiger.').replace('{partner}', name);
    out.push({ titel: `${gross(relativ(v.in))} vorsorgen: ${nomen(v.symptom)}`, text: `Kam bisher in ${v.zyklen} von ${v.von} Zyklen um diesen Zyklustag. ${prep}`, vorwarnung: true });
  }
  for (const v of erwarteteMuster(m, persCache())) {
    const key = v.feld + '-' + v.art;
    if (!MUSTER_SIE[key] || beschwerden.some((b) => MUSTER_SYMPTOM[key].includes(b.symptom))) continue;
    const [titel, text] = MUSTER_SIE[key];
    out.push({ titel: `${gross(relativ(v.in))} ${titel}`, text: text(v), vorwarnung: v.art !== 'hoch' || v.feld === 'schmerz', gut: v.feld === 'energie' && v.art === 'hoch' });
  }
  return out;
}
function fuerHeuteBlock() {
  const sie = S.eigen;
  const m = modellCache();
  const z = m ? zyklusAm(m, heute()) : null;
  const eigene = tippsFuerSie(sie, m).slice(0, 5);
  const allg = z ? INHALT.phasen[z.phase].fuerSie || [] : [];
  const t = allg.length ? allg[parse(heute()).getDate() % allg.length] : null;
  const e = sie.eintraege?.[heute()];
  const nochNichts = !e || (!nurTexte(e.symptome).length && e.stimmung == null && e.energie == null && e.schmerz == null);
  return `<section class="block" id="fuer-heute">
    <h2>Für dich heute</h2>
    ${eigene.map(tippHtml).join('')}
    ${t ? tippHtml(t) : ''}
    ${nochNichts ? '<p class="klein-text">Trag oben ein, wie es dir geht. Dann bekommst du hier passende Tipps.</p>' : ''}
    <button class="link" data-action="tab" data-tab="wissen">Mehr aus der Forschung</button>
  </section>`;
}
function tippsNeu() {
  const alt = $('#inhalt #fuer-heute');
  if (!alt || rolle() !== 'sie') return;
  const tmp = document.createElement('div');
  tmp.innerHTML = fuerHeuteBlock();
  alt.replaceWith(tmp.firstElementChild);
}

function gericht(g) {
  const r = INHALT.rezepte[g.name];
  return `<li><strong>${esc(g.name)}</strong><span>${esc(g.text)}</span>${(g.tags || []).length ? `<span class="tags">${g.tags.map((t) => `<em>${esc(INHALT.naehrstoffe[t]?.name || t)}</em>`).join('')}</span>` : ''}${r ? `<button class="gericht-knopf" data-action="rezept" data-name="${esc(g.name)}">${VR.verbunden() ? `${ICON.wagen} Zutaten auf die Einkaufsliste` : 'Zutaten und Rezept'}</button>` : ''}</li>`;
}

function postHinweis() {
  const n = ungeleseneAnzahl();
  if (!n) return '';
  const letzte = (S.partner?.nachrichten || []).filter((x) => !x.geloescht && !S.eigen.gelesen?.[x.id]).pop();
  return `<button class="post-hinweis" data-action="tab" data-tab="post">
    ${letzte?.foto ? `<img data-foto="${esc(letzte.foto)}" alt="">` : `<span class="ph-herz">${ICON.herz}</span>`}
    <span><strong>${n === 1 ? 'Neue Nachricht' : n + ' neue Nachrichten'} von ${esc(partnerName())}</strong>${letzte?.text ? `<small>${esc(letzte.text.slice(0, 60))}</small>` : ''}</span>
  </button>`;
}

/* ---------- Eintragen ---------- */
const STIMMUNG_WORTE = ['Sehr schlecht', 'Nicht so gut', 'Geht so', 'Gut', 'Sehr gut'];
const ENERGIE_WORTE = ['Erschöpft', 'Schlapp', 'Okay', 'Fit', 'Voller Energie'];
const LUST_WORTE = ['Keine', 'Wenig', 'Etwas', 'Viel', 'Sehr viel'];
const SCHMERZ_WORTE = ['keine', 'leicht', 'mittel', 'stark'];
const BLUTUNG_WORTE = ['Leicht', 'Mittel', 'Stark', 'Sehr stark'];
const KOPF_TAGS = new Set(INHALT.tags.kopf.flatMap((g) => g.namen));
const POSITIV_TAGS = new Set(INHALT.tags.positiv);
const istKopf = (x) => KOPF_TAGS.has(x);
const trennbar = (x) => INHALT.trenn[x] || x;
const bildFuer = (x) => BILD.fuer(x) || BILD.gewohnheit('eigen');

/* Ihre Gewohnheiten: Vorschläge plus eigene; welche sichtbar sind, entscheidet sie */
function meineGewohnheiten(sie = S.eigen) {
  const g = sie?.gewohnheitenListe || {};
  const eigene = (Array.isArray(g.eigene) ? g.eigene : []).filter((x) => x && typeof x.id === 'string' && typeof x.name === 'string' && x.name.trim())
    .map((x) => ({ id: x.id, name: x.name.trim().slice(0, 30), icon: 'eigen', eigen: true }));
  const alle = [...INHALT.gewohnheiten, ...eigene];
  const aktivIds = Array.isArray(g.aktiv) ? g.aktiv.filter((id) => alle.some((x) => x.id === id)) : INHALT.gewohnheiten.filter((x) => x.standard).map((x) => x.id);
  return { alle, aktivIds, aktiv: aktivIds.map((id) => alle.find((x) => x.id === id)) };
}
function gewohnheitenSetzen(aenderung) {
  const g = meineGewohnheiten();
  const neu = { aktiv: [...g.aktivIds], eigene: g.alle.filter((x) => x.eigen).map(({ id, name }) => ({ id, name })) };
  aenderung(neu);
  S.eigen.gewohnheitenListe = { ...neu, geaendert: jetzt() };
  geaendert();
}

function hatInhalt(e) {
  return !!e && !e.geloescht && (nurTexte(e.symptome).length || nurTexte(e.gewohnheiten).length || ['stimmung', 'energie', 'lust', 'schmerz', 'blutung', 'schlaf'].some((f) => typeof e[f] === 'number') || !!(e.notiz || '').trim());
}

/* Eine Kachel mit Bild. Ankreuzen = data-action, Wert im data-wert */
function kachel({ an, action, datum, feld, wert, bild, label, radio, klein }) {
  return `<button type="button" class="kachel ${an ? 'an' : ''} ${klein ? 'klein' : ''}" ${radio ? `role="radio" aria-checked="${!!an}"` : `aria-pressed="${!!an}"`} data-action="${action}" data-datum="${datum}"${feld ? ` data-feld="${feld}"` : ''} data-wert="${esc(String(wert))}"><span class="k-bild">${bild}</span><span class="k-text">${esc(trennbar(label))}</span></button>`;
}
function skalaKacheln(datum, e, feld, worte, bild, start = 1) {
  return `<div class="kacheln k-skala" style="--n:${worte.length}" role="radiogroup" aria-label="${esc(gross(feld))}">${worte.map((w, i) => kachel({ an: e[feld] === i + start, action: 'checkin', datum, feld, wert: i + start, bild: bild(i + start), label: w, radio: true })).join('')}</div>`;
}
function tagKacheln(datum, e, namen) {
  const an = nurTexte(e.symptome);
  return `<div class="kacheln">${namen.map((x) => kachel({ an: an.includes(x), action: 'symptom', datum, wert: x, bild: bildFuer(x), label: trennbar(x) })).join('')}</div>`;
}

/* Kurzfassung eines Eintrags: kleine Bildchen mit Namen */
function eintragChips(namen, cls = '') {
  return namen.length ? `<ul class="mini-tags ${cls}">${namen.map((x) => `<li><span class="mt-bild">${bildFuer(x)}</span>${esc(x)}</li>`).join('')}</ul>` : '';
}

/* Auf „Heute“: schnell die Stimmung, darunter was schon eingetragen ist */
const zahlIn = (v, min, max) => (Number.isInteger(v) && v >= min && v <= max ? v : null);
const schlafText = (v) => (typeof v === 'number' && v > 0 && v <= 14 ? `${String(v).replace('.', ',')} Stunden` : null);
/* Was an einem Tag eingetragen ist, kurz. f = Freigabe (bei ihm), null = alles */
function eintragKurz(e, f = null, sie = S.eigen) {
  if (!e || e.geloescht) return '';
  const darf = (x) => !f || !!f[x];
  const zeilen = [];
  if (darf('stimmung') && zahlIn(e.stimmung, 1, 5)) zeilen.push(`Stimmung: ${STIMMUNG_WORTE[e.stimmung - 1].toLowerCase()}`);
  if (darf('stimmung') && zahlIn(e.energie, 1, 5)) zeilen.push(`Energie: ${ENERGIE_WORTE[e.energie - 1].toLowerCase()}`);
  if (darf('lust') && zahlIn(e.lust, 1, 5)) zeilen.push(`Lust: ${LUST_WORTE[e.lust - 1].toLowerCase()}`);
  if (darf('symptome') && zahlIn(e.schmerz, 1, 3)) zeilen.push(`Schmerzen: ${SCHMERZ_WORTE[e.schmerz]}`);
  if (darf('symptome') && zahlIn(e.blutung, 1, 4)) zeilen.push(`Blutung: ${BLUTUNG_WORTE[e.blutung - 1].toLowerCase()}`);
  if (darf('symptome') && schlafText(e.schlaf)) zeilen.push(`Schlaf: ${schlafText(e.schlaf)}`);
  const sym = nurTexte(e.symptome);
  const kopf = sym.filter((x) => istKopf(x) && darf('stimmung'));
  const koerper = sym.filter((x) => !istKopf(x) && darf('symptome'));
  const gew = darf('gewohnheiten') ? meineGewohnheiten(sie).alle.filter((x) => nurTexte(e.gewohnheiten).includes(x.id)) : [];
  const notiz = darf('notizen') && typeof e.notiz === 'string' && e.notiz.trim() ? e.notiz.trim() : '';
  if (!zeilen.length && !kopf.length && !koerper.length && !gew.length && !notiz) return '';
  return `<div class="ein-kurz">
    ${zeilen.length ? `<p class="klein-text">${esc(zeilen.join(' · '))}</p>` : ''}
    ${eintragChips(kopf, 'mt-kopf')}${eintragChips(koerper, 'mt-koerper')}
    ${gew.length ? `<ul class="mini-tags mt-gew">${gew.map((x) => `<li><span class="mt-bild">${BILD.gewohnheit(x.icon)}</span>${esc(x.name)}</li>`).join('')}</ul>` : ''}
    ${notiz ? `<p class="ein-notiz">„${esc(notiz.length > 280 ? notiz.slice(0, 280) + '…' : notiz)}“</p>` : ''}
  </div>`;
}
function checkinBlock(datum) {
  const e = S.eigen.eintraege?.[datum] || {};
  const voll = hatInhalt(e);
  return `<section class="block checkin" id="checkin" data-datum="${datum}">
    <h2>${datum === heute() ? 'Wie geht’s dir heute?' : 'Eintrag für ' + esc(datumLang(datum))}</h2>
    <div class="kacheln k-skala schnell" role="radiogroup" aria-label="Stimmung">${STIMMUNG_WORTE.map((w, i) => kachel({ an: e.stimmung === i + 1, action: 'checkin', datum, feld: 'stimmung', wert: i + 1, bild: BILD.stimmung(i + 1), label: w, radio: true, klein: true })).join('')}</div>
    ${voll ? eintragKurz(e) : ''}
    <button class="knopf ${voll ? 'zweit' : ''} breit" data-action="eintragen" data-datum="${datum}">${voll ? 'Mehr eintragen' : 'Gefühle, Körper und Gewohnheiten eintragen'}</button>
  </section>`;
}

/* Das ganze Eintragen, als großes Blatt */
function eintragenInhalt(datum) {
  const e = S.eigen.eintraege?.[datum] || {};
  const m = modellCache();
  const z = m ? zyklusAm(m, datum) : null;
  const h = heute();
  const montag = plus(datum, -((parse(datum).getDay() + 6) % 7));
  const woche = Array.from({ length: 7 }, (_, i) => plus(montag, i));
  const wt = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
  const nahePeriode = (m && periodeEcht(m, datum)) || (z && ['periode', 'vorher', 'spaet'].includes(z.phase)) || typeof e.blutung === 'number';
  const g = meineGewohnheiten();
  const gewAn = nurTexte(e.gewohnheiten);
  const ein = UI.ein || {};
  const anpassen = ein.anpassen ? `<div class="gew-anpassen">
      <p class="klein-text">Tipp an, was du verfolgen willst.</p>
      <div class="chips">${g.alle.map((x) => `<button type="button" class="chip ${g.aktivIds.includes(x.id) ? 'an' : ''}" aria-pressed="${g.aktivIds.includes(x.id)}" data-action="gew-aktiv" data-wert="${esc(x.id)}">${esc(x.name)}</button>`).join('')}</div>
      ${g.alle.some((x) => x.eigen) ? `<p class="klein-text">Eigene löschen: ${g.alle.filter((x) => x.eigen).map((x) => `<button type="button" class="link" data-action="gew-weg" data-wert="${esc(x.id)}" aria-label="${esc(x.name)} löschen">${esc(x.name)} ✕</button>`).join(' ')}</p>` : ''}
      <div class="zeile-mit-knopf"><label class="feld"><span>Eigene Gewohnheit</span><input type="text" id="gew-neu" maxlength="30" placeholder="z. B. Lesen, Dehnen, Vitamin D"></label><button type="button" class="knopf zweit" data-action="gew-neu">Hinzufügen</button></div>
    </div>` : '';
  const sch = typeof e.schlaf === 'number' ? e.schlaf : null;
  return `<div class="ein">
    <div class="ein-kopf">
      <div class="ein-titel"><h2>${datum === h ? 'Wie geht’s dir heute?' : esc(datumLang(datum))}</h2><button type="button" class="knopf klein" data-action="ein-fertig">Fertig</button></div>
      <div class="woche" role="group" aria-label="Tag wählen">${woche.map((d, i) => `<button type="button" aria-pressed="${d === datum}" aria-label="${esc(datumLang(d))}" class="w-tag ${d === datum ? 'an' : ''} ${d === h ? 'heute' : ''} ${hatInhalt(S.eigen.eintraege?.[d]) ? 'voll' : ''}" data-action="ein-tag" data-datum="${d}" ${d > h ? 'disabled' : ''}><small>${wt[i]}</small>${parse(d).getDate()}</button>`).join('')}</div>
      ${z ? `<p class="ein-phase"><span class="perle-mini" style="background:${farbe(z.phase)}"></span>Tag ${z.tag}, ${esc(INHALT.phasen[z.phase].name)}</p>` : ''}
    </div>

    <section class="ein-teil"><h3>Stimmung</h3>${skalaKacheln(datum, e, 'stimmung', STIMMUNG_WORTE, (n) => BILD.stimmung(n))}</section>
    <section class="ein-teil"><h3>Energie</h3>${skalaKacheln(datum, e, 'energie', ENERGIE_WORTE, (n) => BILD.energie(n))}</section>

    <section class="ein-bereich b-kopf" style="--akzent:var(--c-luteal)">
      <h3 class="bereich">Kopf und Herz</h3>
      ${INHALT.tags.kopf.map((gr) => `<h4>${esc(gr.gruppe)}</h4>${tagKacheln(datum, e, gr.namen)}`).join('')}
      <h4>Lust</h4>
      <div class="chips" role="radiogroup" aria-label="Lust">${LUST_WORTE.map((w, i) => `<button type="button" role="radio" aria-checked="${e.lust === i + 1}" class="chip ${e.lust === i + 1 ? 'an' : ''}" data-action="checkin" data-datum="${datum}" data-feld="lust" data-wert="${i + 1}">${w}</button>`).join('')}</div>
    </section>

    <section class="ein-bereich b-koerper" style="--akzent:var(--c-periode)">
      <h3 class="bereich">Körper</h3>
      ${nahePeriode ? `<h4>Blutung</h4>${skalaKacheln(datum, e, 'blutung', BLUTUNG_WORTE, (n) => BILD.blutung(n))}` : ''}
      ${INHALT.tags.koerper.map((gr) => `<h4>${esc(gr.gruppe)}</h4>${tagKacheln(datum, e, gr.namen)}${gr.gruppe === 'Schmerzen' ? `<div class="chips stark" role="radiogroup" aria-label="Wie stark"><span class="chip-label">Wie stark?</span>${SCHMERZ_WORTE.map((w, i) => `<button type="button" role="radio" aria-checked="${e.schmerz === i}" class="chip ${e.schmerz === i ? 'an' : ''}" data-action="checkin" data-datum="${datum}" data-feld="schmerz" data-wert="${i}">${w}</button>`).join('')}</div>` : ''}`).join('')}
      <h4>Schlaf</h4>
      <div class="schlaf">
        <button type="button" class="rund" data-action="schlaf" data-datum="${datum}" data-wert="-0.5" aria-label="Weniger Schlaf">−</button>
        <span class="schlaf-wert" aria-live="polite">${sch === null ? '– h' : String(sch).replace('.', ',') + ' h'}</span>
        <button type="button" class="rund" data-action="schlaf" data-datum="${datum}" data-wert="0.5" aria-label="Mehr Schlaf">+</button>
        <span class="klein-text">letzte Nacht</span>
      </div>
      ${tagKacheln(datum, e, INHALT.tags.schlaf)}
      <details class="eisprung-zeichen" ${UI.zeichenOffen || typeof e.lh === 'number' || typeof e.temp === 'number' ? 'open' : ''}>
        <summary>Eisprung bestimmen (optional)</summary>
        <p class="klein-text">Mit Ovulationstests oder der Temperatur direkt nach dem Aufwachen erkennt die App deinen echten Eisprung und sagt die nächste Periode genauer voraus.</p>
        <div class="chips" role="radiogroup" aria-label="Ovulationstest"><span class="chip-label">Ovulationstest</span>${['negativ', 'positiv'].map((w, i) => `<button type="button" role="radio" aria-checked="${e.lh === i}" class="chip ${e.lh === i ? 'an' : ''}" data-action="checkin" data-datum="${datum}" data-feld="lh" data-wert="${i}">${w}</button>`).join('')}</div>
        <label class="feld"><span>Temperatur nach dem Aufwachen (°C)</span><input type="text" inputmode="decimal" autocomplete="off" data-feld="temp" data-datum="${datum}" placeholder="z. B. 36,45" value="${typeof e.temp === 'number' ? String(e.temp).replace('.', ',') : ''}"></label>
      </details>
    </section>

    <section class="ein-bereich b-gew" style="--akzent:var(--c-follikel)">
      <div class="bereich-zeile"><h3 class="bereich">Gewohnheiten</h3><button type="button" class="link" data-action="ein-anpassen">${ein.anpassen ? 'Fertig mit Anpassen' : 'Anpassen'}</button></div>
      ${anpassen}
      ${g.aktiv.length ? `<div class="kacheln">${g.aktiv.map((x) => kachel({ an: gewAn.includes(x.id), action: 'gew', datum, wert: x.id, bild: BILD.gewohnheit(x.icon), label: x.name })).join('')}</div>` : '<p class="klein-text">Noch keine Gewohnheiten ausgewählt. Tipp auf „Anpassen“.</p>'}
    </section>

    <section class="ein-teil">
      <h3>Tagebuch</h3>
      <label class="feld"><span>Was war heute?${S.eigen.freigabe?.notizen ? ` (sieht auch ${esc(partnerName())})` : ' (nur für dich)'}</span><textarea rows="4" data-feld="notiz" data-datum="${datum}" maxlength="2000">${esc(e.notiz || '')}</textarea></label>
    </section>
    <button type="button" class="knopf breit ein-fertig" data-action="ein-fertig">Fertig</button>
  </div>`;
}

/* ---------- Gehört: eine Antwort auf das, was sie eingetragen hat ----------
   Erst spiegeln, dann einordnen (am liebsten mit ihren eigenen Erfahrungen), dann eine kleine Idee.
   Keine Ursachen behaupten, nichts kleinreden. */
const GUTE_GEFUEHLE = new Set([...(INHALT.tags.kopf.find((g) => g.gruppe === 'Gute Gefühle')?.namen || []), 'Konzentriert', 'Kreativ', 'Produktiv']);
const ECHO = { Grübeln: 'am Grübeln', Streit: 'Streit gehabt' };
/* Weder schwer noch gut, einfach ein Bedürfnis */
const BEDUERFNIS = { 'Lieber für mich': 'Heute brauchst du Zeit für dich. Nimm sie dir, ohne schlechtes Gewissen.', Kuschelbedürftig: 'Heute ist Kuschelzeit. Sag es ruhig.', Gesellig: 'Lust auf Menschen heute. Schön.' };
const ADJEKTIV = new Set([...KOPF_TAGS].filter((x) => !['Grübeln', 'Streit', 'Lieber für mich'].includes(x)).concat(['Müde']));
const ueblich = {
  vorher: ['Krämpfe', 'Rückenschmerzen', 'Kopfschmerzen', 'Migräne', 'Brustspannen', 'Blähbauch', 'Wassereinlagerung', 'Pickel', 'Heißhunger', 'Müde', 'Schlecht geschlafen', 'Gereizt', 'Dünnhäutig', 'Schwankend', 'Traurig', 'Antriebslos', 'Unruhig', 'Kuschelbedürftig', 'Lieber für mich'],
  periode: ['Krämpfe', 'Rückenschmerzen', 'Kopfschmerzen', 'Migräne', 'Müde', 'Übelkeit', 'Durchfall', 'Blähbauch', 'Antriebslos', 'Gliederschmerzen', 'Schlecht geschlafen', 'Kuschelbedürftig', 'Lieber für mich'],
  eisprung: ['Eisprungschmerz', 'Brustspannen'],
  luteal: ['Brustspannen', 'Blähbauch', 'Heißhunger', 'Pickel', 'Müde', 'Wassereinlagerung'],
};
const UEBLICH_TEXT = {
  vorher: 'In den Tagen vor der Periode kennen das viele Frauen. Du bist damit nicht allein.',
  periode: 'Während der Periode geht es vielen genauso.',
  eisprung: 'Rund um den Eisprung ist das häufig.',
  luteal: 'In der zweiten Zyklushälfte geht es vielen so.',
};
const aufzaehlen = (l) => (l.length <= 1 ? l.join('') : l.slice(0, -1).join(', ') + ' und ' + l[l.length - 1]);
const tagesZahl = (d) => { let h = 0; for (const c of d) h = (h * 31 + c.charCodeAt(0)) % 9973; return h; };

/* Hatte sie das schon in früheren Zyklen um diesen Zyklustag (±2 Tage)? Und war es danach wieder weg? */
function eigeneErfahrung(sie, m, datum, x) {
  const z = zyklusAm(m, datum);
  if (!z || z.art !== 'echt' || z.verspaetet) return null;
  const k = schluessel(z);
  const n = parseInt(k.slice(1), 10);
  const nah = new Set([-2, -1, 0, 1, 2].map((i) => k[0] + (n + i)));
  const treffer = new Map();
  for (const [d, e] of Object.entries(sie.eintraege || {})) {
    if (!e || e.geloescht || d >= datum || !nurTexte(e.symptome).includes(x)) continue;
    const zz = zyklusAm(m, d);
    if (!zz || zz.art !== 'echt' || zz.start === z.start) continue;
    if (zz.komplett === false && k[0] === 'h') continue;
    if (!nah.has(schluessel(zz))) continue;
    if (!treffer.has(zz.start) || d > treffer.get(zz.start)) treffer.set(zz.start, d);
  }
  if (!treffer.size) return null;
  const idx = m.starts.indexOf(z.start);
  const letzter = idx > 0 && treffer.has(m.starts[idx - 1]);
  // Wurde es danach leichter? In den 3 bis 7 Tagen danach eingetragen, und das Gefühl war nicht mehr da
  let leichter = 0, gesehen = 0;
  for (const d of treffer.values()) {
    const spaeter = [3, 4, 5, 6, 7].map((i) => sie.eintraege?.[plus(d, i)]).filter((e) => hatInhalt(e));
    if (!spaeter.length) continue;
    gesehen++;
    if (!spaeter.some((e) => nurTexte(e.symptome).includes(x))) leichter++;
  }
  return { zyklen: treffer.size, letzter, leichter: gesehen > 0 && leichter === gesehen };
}
function erfahrungsSatz(x, r) {
  const wer = ADJEKTIV.has(x) ? `${x} warst du` : `${x} hattest du`;
  const wann = r.letzter && r.zyklen === 1 ? 'auch im letzten Zyklus um diese Zeit' : r.letzter ? `um diese Zeit schon öfter, auch im letzten Zyklus` : 'schon in einem früheren Zyklus um diese Zeit';
  return `${wer} ${wann}.${r.leichter ? ' Ein paar Tage später war es wieder weg.' : ''}`;
}

function antwortFuerSie(e, datum) {
  const sie = S.eigen;
  const m = modellCache();
  const z = m ? zyklusAm(m, datum) : null;
  const sym = nurTexte(e.symptome);
  const gut = sym.filter((x) => POSITIV_TAGS.has(x) && !BEDUERFNIS[x]);
  const schwer = sym.filter((x) => !POSITIV_TAGS.has(x) && !BEDUERFNIS[x] && x !== 'Schmierblutung' && x !== 'Gut geschlafen');
  const beduerfnis = sym.filter((x) => BEDUERFNIS[x]);
  const schwerKopf = schwer.filter(istKopf), schwerKoerper = schwer.filter((x) => !istKopf(x));
  const tief = (e.stimmung && e.stimmung <= 2) || schwerKopf.length > 0 || e.energie === 1 || e.schmerz >= 2 || schwerKoerper.length >= 2;
  const froh = gut.filter((x) => GUTE_GEFUEHLE.has(x));
  const hoch = (e.stimmung && e.stimmung >= 4) || froh.length > 0;
  const nr = tagesZahl(datum);
  const waehle = (l) => l[nr % l.length];
  const saetze = [];
  let titel;
  const echoKopf = (l) => l.map((x) => ECHO[x] || x.toLowerCase());
  const nomen = (l) => l.map((x) => (x === 'Müde' ? 'Müdigkeit' : x));

  if (tief && hoch && !(e.stimmung && e.stimmung <= 2)) {
    titel = 'Danke dir';
    const schwerT = [...echoKopf(schwerKopf.slice(0, 2)), ...nomen(schwerKoerper.slice(0, 1))];
    const gutT = echoKopf(froh.slice(0, 2));
    saetze.push(schwerT.length && gutT.length ? `${gross(aufzaehlen(schwerT))}, aber auch ${aufzaehlen(gutT)}. Beides darf an einem Tag Platz haben.` : 'Ein bisschen von allem heute. Das ist völlig in Ordnung.');
  } else if (tief) {
    titel = waehle(['Danke, dass du es aufschreibst', 'Gut, dass du es festhältst', 'Schön, dass du dir die Zeit nimmst']);
    if (schwerKopf.length) {
      const k = echoKopf(schwerKopf.slice(0, 3));
      const dazu = schwerKoerper.length ? `, dazu ${aufzaehlen(nomen(schwerKoerper.slice(0, 2)))}` : '';
      saetze.push(`${gross(aufzaehlen(k))}${dazu}. ${schwerKopf.length + schwerKoerper.length > 1 ? 'Das ist viel auf einmal.' : 'Das kostet Kraft.'}`);
    } else if (schwerKoerper.length) {
      saetze.push(`${gross(aufzaehlen(nomen(schwerKoerper.slice(0, 3))))}. Das zehrt.`);
    } else if (e.stimmung && e.stimmung <= 2) saetze.push('Kein guter Tag heute.');
    else if (e.energie === 1) saetze.push('Heute ist der Akku leer.');
    else saetze.push('Schmerzen machen alles schwerer.');
    // Einordnen: zuerst ihre eigene Erfahrung, dann was viele kennen, sonst etwas, das immer stimmt
    let eingeordnet = false;
    if (m) {
      for (const x of [...schwerKopf, ...schwerKoerper].filter((y) => !ECHO[y])) {
        const r = eigeneErfahrung(sie, m, datum, x);
        if (r) { saetze.push(erfahrungsSatz(x, r)); eingeordnet = true; break; }
      }
    }
    if (!eingeordnet && z && !z.verspaetet && ueblich[z.phase] && [...schwerKopf, ...schwerKoerper].some((x) => ueblich[z.phase].includes(x))) {
      saetze.push(UEBLICH_TEXT[z.phase]);
      eingeordnet = true;
    }
    if (!eingeordnet) saetze.push(schwerKopf.length || (e.stimmung && e.stimmung <= 2)
      ? waehle(['Gefühle brauchen keinen Grund. Sie dürfen einfach da sein.', 'Ein schwerer Tag sagt nichts darüber, wie gut du das alles machst.', 'Du musst heute nichts leisten.'])
      : 'Dein Körper arbeitet heute viel. Gönn ihm Ruhe.');
  } else if (hoch) {
    titel = waehle(['Schön, das zu lesen', 'Wie schön', 'Das klingt gut']);
    const k = echoKopf(gut.filter(istKopf).slice(0, 3));
    saetze.push(k.length ? `${gross(aufzaehlen(k))}. Genieß das.` : 'Ein guter Tag. Genieß ihn.');
    let eingeordnet = false;
    if (m) for (const x of gut.filter(istKopf)) {
      const r = eigeneErfahrung(sie, m, datum, x);
      if (r) { saetze.push(`So ging es dir ${r.letzter ? 'auch im letzten Zyklus' : 'schon früher'} um diese Zeit. Das ist deine Phase.`); eingeordnet = true; break; }
    }
    if (!eingeordnet && !(e.notiz || '').trim()) saetze.push('Was hat dir heute gut getan? Ein Satz im Tagebuch reicht, dann findest du es wieder.');
  } else {
    titel = 'Notiert';
    for (const x of beduerfnis.slice(0, 2)) saetze.push(BEDUERFNIS[x]);
    if (schwerKoerper.length) {
      saetze.push(`Heute dabei: ${aufzaehlen(nomen(schwerKoerper.slice(0, 3)))}. Pass gut auf dich auf.`);
      if (z && !z.verspaetet && ueblich[z.phase] && schwerKoerper.some((x) => ueblich[z.phase].includes(x))) saetze.push(UEBLICH_TEXT[z.phase]);
    }
    if (!saetze.length) saetze.push('Danke dir.');
  }
  if (titel !== 'Notiert') for (const x of beduerfnis.slice(0, 1)) saetze.push(BEDUERFNIS[x]);
  // Gewohnheiten würdigen
  const gew = meineGewohnheiten().alle.filter((x) => nurTexte(e.gewohnheiten).includes(x.id)).map((x) => x.name);
  if (gew.length) saetze.push(tief ? `Und du hast trotzdem ${aufzaehlen(gew.slice(0, 3).map((x) => '„' + x + '“'))} geschafft. Stark.` : `Abgehakt: ${aufzaehlen(gew.slice(0, 3).map((x) => '„' + x + '“'))}.`);
  // Kleine Idee für schwere Tage
  if (tief && datum === heute() && S.partner) {
    const w = S.eigen.wunsch && S.eigen.wunsch.datum === datum && (nurTexte(S.eigen.wunsch.liste).length || S.eigen.wunsch.text);
    saetze.push(w ? `${partnerName()} sieht deinen Wunsch für heute.` : `Wenn du magst, sag ${partnerName()} unten mit „Heute wünsche ich mir“, was dir guttun würde.`);
  }
  // Schon lange schwer? Dann behutsam auf Hilfe hinweisen
  let schwereTage = 0;
  for (let i = 0; i < 14; i++) {
    const x = sie.eintraege?.[plus(datum, -i)];
    if (x && !x.geloescht && ((x.stimmung && x.stimmung <= 2) || nurTexte(x.symptome).some((y) => ['Traurig', 'Antriebslos', 'Einsam', 'Überfordert', 'Ängstlich'].includes(y)))) schwereTage++;
  }
  if (schwereTage >= 10) saetze.push('Dir geht es schon länger nicht gut. Sprich mit jemandem darüber, zum Beispiel mit deiner Hausärztin. Das musst du nicht allein tragen.');
  return { titel, saetze };
}
function gehoertBlock(datum) {
  const e = S.eigen.eintraege?.[datum];
  if (datum !== heute() || !hatInhalt(e)) return '';
  const t = antwortFuerSie(e, datum);
  return `<section class="block gehoert" id="gehoert" aria-live="polite">
    <div class="g-baer">${BILD.baer({ augen: 'zu', mund: 'laecheln', extra: ['herzchen'], wange: 1 }, 'gehoert')}</div>
    <div><h2>${esc(t.titel)}</h2>${t.saetze.map((x) => `<p>${esc(x)}</p>`).join('')}</div>
  </section>`;
}

/* ---------- Gewohnheiten über den Zyklus ---------- */
const phaseBucket = (z) => (!z ? null : z.phase === 'spaet' ? 'vorher' : z.phase);
function gewohnheitenBlock(sie, m) {
  const g = meineGewohnheiten(sie);
  if (!g.aktiv.length) return '';
  const h = heute();
  const zh = m ? zyklusAm(m, h) : null;
  const start = zh && zh.art === 'echt' && zh.tag <= 45 ? zh.start : plus(h, -27);
  const tage = [];
  for (let d = start; d <= h; d = plus(d, 1)) tage.push(d);
  // Wie oft in welcher Phase (letzte 90 Tage, nur Tage mit Eintrag zählen)
  const proPhase = {};
  let irgendwas = false;
  for (let i = 0; i < 90; i++) {
    const d = plus(h, -i), e = sie.eintraege?.[d];
    if (!hatInhalt(e)) continue;
    const ph = m ? phaseBucket(zyklusAm(m, d)) : null;
    if (!ph) continue;
    const gew = nurTexte(e.gewohnheiten);
    if (gew.length) irgendwas = true;
    const p = (proPhase[ph] = proPhase[ph] || { tage: 0, je: {} });
    p.tage++;
    for (const id of gew) p.je[id] = (p.je[id] || 0) + 1;
  }
  const zeilen = g.aktiv.map((x) => {
    const zellen = tage.map((d) => {
      const e = sie.eintraege?.[d];
      const an = !!e && !e.geloescht && nurTexte(e.gewohnheiten).includes(x.id);
      const z = m ? zyklusAm(m, d) : null;
      return `<i class="gp ${an ? 'gp-an' : hatInhalt(e) ? 'gp-offen' : ''}" style="--pf:${z ? farbe(z.phase) : 'var(--ink-2)'}" title="${esc(datumKurz(d))}"></i>`;
    }).join('');
    const n = tage.filter((d) => nurTexte(sie.eintraege?.[d]?.gewohnheiten).includes(x.id) && !sie.eintraege[d].geloescht).length;
    // In welcher Phase fiel es am leichtesten?
    const raten = PHASEN_REIHE.filter((ph) => proPhase[ph]?.tage >= 3).map((ph) => ({ ph, r: (proPhase[ph].je[x.id] || 0) / proPhase[ph].tage }));
    const best = raten.length >= 2 ? raten.reduce((a, b) => (b.r > a.r ? b : a)) : null;
    const schwach = raten.length >= 2 ? raten.reduce((a, b) => (b.r < a.r ? b : a)) : null;
    const leicht = best && best.r >= 0.3 && best.r - schwach.r >= 0.25 ? `Am leichtesten fällt es dir ${PHASE_IN[best.ph]}.` : '';
    return `<li class="gz">
      <div class="gz-kopf"><span class="mt-bild">${BILD.gewohnheit(x.icon)}</span><b>${esc(x.name)}</b><span class="leise">${n} ${n === 1 ? 'Tag' : 'Tage'}</span></div>
      <div class="gz-punkte" aria-label="${esc(x.name)}: an ${n} von ${tage.length} Tagen in diesem Zyklus">${zellen}</div>
      ${leicht ? `<p class="klein-text">${esc(leicht)}</p>` : ''}
    </li>`;
  }).join('');
  return `<section class="block gewohnheiten-block">
    <h2>Deine Gewohnheiten</h2>
    <p class="klein-text">${zh && zh.art === 'echt' && start === zh.start ? 'Dieser Zyklus, ein Punkt pro Tag. Farbig heißt geschafft.' : 'Die letzten vier Wochen, ein Punkt pro Tag. Farbig heißt geschafft.'}</p>
    <ul class="gz-liste">${zeilen}</ul>
    ${irgendwas ? '' : '<p class="klein-text">Hak beim Eintragen ab, was du geschafft hast. Mit der Zeit siehst du hier, in welcher Phase dir was leichter fällt.</p>'}
    <button class="knopf zweit" data-action="eintragen" data-datum="${heute()}">Heute abhaken</button>
  </section>`;
}

/* ---------- Rückblick alle drei Monate ---------- */
const PHASE_IN = { periode: 'während der Periode', follikel: 'in der Follikelphase', eisprung: 'rund um den Eisprung', luteal: 'in der Lutealphase', vorher: 'in den Tagen vor der Periode' };
const QUARTALE = ['Januar bis März', 'April bis Juni', 'Juli bis September', 'Oktober bis Dezember'];
function quartalVon(datum) {
  const [y, mo] = datum.split('-').map(Number);
  return { y, q: Math.floor((mo - 1) / 3) };
}
function quartalGrenzen({ y, q }) {
  const von = `${y}-${pad(q * 3 + 1)}-01`;
  const bis = plus(q === 3 ? `${y + 1}-01-01` : `${y}-${pad(q * 3 + 4)}-01`, -1);
  return { von, bis, key: `${y}-Q${q + 1}`, name: `${QUARTALE[q]} ${y}` };
}
const quartalPlus = ({ y, q }, n) => { const k = y * 4 + q + n; return { y: Math.floor(k / 4), q: ((k % 4) + 4) % 4 }; };
const schnitt = (l) => (l.length ? l.reduce((a, b) => a + b, 0) / l.length : null);

function rueckblickDaten(sie, m, qq) {
  const { von, bis } = quartalGrenzen(qq);
  const ende = bis < heute() ? bis : heute();
  const r = { tage: 0, phasen: {}, tags: {}, gew: {}, stimmung: [], energie: [], schlaf: [], mitGew: {}, schlafStimmung: { viel: [], wenig: [] } };
  for (const ph of PHASEN_REIHE) r.phasen[ph] = { tage: 0, stimmung: [], energie: [], tags: {} };
  const g = meineGewohnheiten(sie);
  for (let d = von; d <= ende; d = plus(d, 1)) {
    const e = sie.eintraege?.[d];
    if (!hatInhalt(e)) continue;
    r.tage++;
    const ph = m ? phaseBucket(zyklusAm(m, d)) : null;
    const P = ph ? r.phasen[ph] : null;
    if (P) P.tage++;
    const st = zahlIn(e.stimmung, 1, 5), en = zahlIn(e.energie, 1, 5);
    if (st) { r.stimmung.push(st); if (P) P.stimmung.push(st); }
    if (en) { r.energie.push(en); if (P) P.energie.push(en); }
    for (const t of nurTexte(e.symptome)) {
      r.tags[t] = (r.tags[t] || 0) + 1;
      if (P) P.tags[t] = (P.tags[t] || 0) + 1;
    }
    const gew = nurTexte(e.gewohnheiten);
    for (const id of gew) r.gew[id] = (r.gew[id] || 0) + 1;
    if (st) for (const x of g.alle) ((r.mitGew[x.id] = r.mitGew[x.id] || { mit: [], ohne: [] })[gew.includes(x.id) ? 'mit' : 'ohne']).push(st);
    const sch = typeof e.schlaf === 'number' && e.schlaf > 0 && e.schlaf <= 14 ? e.schlaf : null;
    if (sch) {
      r.schlaf.push(sch);
      if (st) r.schlafStimmung[sch >= 7 ? 'viel' : 'wenig'].push(st);
    }
  }
  return r;
}
const stimmungWort = (v) => STIMMUNG_WORTE[Math.round(v) - 1].toLowerCase();
const malText = (n) => (n === 1 ? 'einmal' : `${n} Mal`);

function rueckblickKurve(r, vor) {
  const W = 320, H = 150, l = 52, rr = 12, o = 14, u = 30;
  const x = (i) => l + (i * (W - l - rr)) / (PHASEN_REIHE.length - 1);
  const y = (v) => o + ((5 - v) * (H - o - u)) / 4;
  const reihe = (daten, feld) => PHASEN_REIHE.map((ph, i) => { const w = daten.phasen[ph][feld]; return w.length >= 2 ? [x(i), y(schnitt(w))] : null; });
  const linie = (pts, cls) => {
    let pfad = '', offen = false;
    for (const p of pts) { if (!p) { offen = false; continue; } pfad += `${offen ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)} `; offen = true; }
    return `<path d="${pfad}" class="${cls}"/>` + pts.filter(Boolean).map((p) => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3.6" class="${cls}-p"/>`).join('');
  };
  const st = reihe(r, 'stimmung'), en = reihe(r, 'energie');
  const alt = vor && vor.tage >= 8 ? reihe(vor, 'stimmung') : null;
  if (st.filter(Boolean).length < 2 && en.filter(Boolean).length < 2) return '';
  return `<svg viewBox="0 0 ${W} ${H}" class="rb-kurve" role="img" aria-label="Stimmung und Energie je Phase">
    ${[1, 3, 5].map((v) => `<line x1="${l}" x2="${W - rr}" y1="${y(v)}" y2="${y(v)}" class="rb-gitter"/>`).join('')}
    <text x="${l - 8}" y="${y(5) + 4}" class="rb-achse" text-anchor="end">gut</text>
    <text x="${l - 8}" y="${y(1) + 4}" class="rb-achse" text-anchor="end">schwer</text>
    ${PHASEN_REIHE.map((ph, i) => `<circle cx="${x(i)}" cy="${H - 16}" r="4.5" fill="${farbe(ph)}"/>`).join('')}
    ${alt ? linie(alt, 'rb-alt') : ''}${linie(en, 'rb-en')}${linie(st, 'rb-st')}
  </svg>
  <ul class="rb-legende"><li><i class="rb-l-st"></i>Stimmung</li><li><i class="rb-l-en"></i>Energie</li>${alt ? '<li><i class="rb-l-alt"></i>Stimmung im Quartal davor</li>' : ''}</ul>
  <p class="rb-phasen klein-text">${PHASEN_REIHE.map((ph) => `<span><i style="background:${farbe(ph)}"></i>${esc(INHALT.phasen[ph].name)}</span>`).join('')}</p>`;
}

function rueckblickInhalt(qq) {
  const sie = S.eigen, m = modellCache();
  const gr = quartalGrenzen(qq);
  const r = rueckblickDaten(sie, m, qq);
  const vorQ = quartalPlus(qq, -1);
  const vor = rueckblickDaten(sie, m, vorQ);
  const laeuft = gr.bis >= heute();
  const g = meineGewohnheiten(sie);
  const erste = Object.keys(sie.eintraege || {}).filter((d) => hatInhalt(sie.eintraege[d])).sort()[0];
  const kannZurueck = erste && erste < gr.von;
  const kopf = `<h2>Dein Rückblick</h2><div class="rb-nav">
      <button class="rund" data-action="rb-q" data-schritt="-1" aria-label="Vorheriges Quartal" ${kannZurueck ? '' : 'disabled'}>${ICON.zurueck}</button>
      <p><b>${esc(gr.name)}</b>${laeuft ? '<br><span class="leise">bis heute</span>' : ''}</p>
      <button class="rund" data-action="rb-q" data-schritt="1" aria-label="Nächstes Quartal" ${laeuft ? 'disabled' : ''}>${ICON.weiter}</button>
    </div>`;
  if (r.tage < 8) {
    return `<div class="rb">${kopf}<p>${r.tage ? `Hier sind erst ${r.tage} ${r.tage === 1 ? 'Tag' : 'Tage'} eingetragen.` : 'Hier ist noch nichts eingetragen.'} Ab etwa zwei Wochen mit Einträgen zeigt dir der Rückblick, wie sich deine Gefühle über den Zyklus verteilen.</p></div>`;
  }
  const teile = [];
  // Das Wichtigste, gute Dinge zuerst
  const wichtig = [`An ${r.tage} Tagen hast du eingetragen. Danke, dass du dir die Zeit genommen hast.`];
  const phSt = PHASEN_REIHE.filter((ph) => r.phasen[ph].stimmung.length >= 3).map((ph) => ({ ph, v: schnitt(r.phasen[ph].stimmung) }));
  if (phSt.length >= 2) {
    const best = phSt.reduce((a, b) => (b.v > a.v ? b : a));
    if (best.v >= 3) wichtig.push(`Am besten ging es dir ${PHASE_IN[best.ph]}, meist ${stimmungWort(best.v)}.`);
  }
  const gut = Object.entries(r.tags).filter(([t]) => POSITIV_TAGS.has(t) && istKopf(t)).sort((a, b) => b[1] - a[1]);
  if (gut.length) wichtig.push(`Dein häufigstes gutes Gefühl: ${gut[0][0]} (${malText(gut[0][1])}).`);
  const topGew = g.alle.filter((x) => r.gew[x.id]).sort((a, b) => r.gew[b.id] - r.gew[a.id])[0];
  if (topGew) wichtig.push(`„${topGew.name}“ hast du an ${r.gew[topGew.id]} Tagen geschafft.`);
  teile.push(`<section class="rb-teil"><h3>Das Wichtigste</h3><ul class="rb-punkte">${wichtig.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></section>`);

  // Gefühle je Phase
  const phZeilen = PHASEN_REIHE.filter((ph) => r.phasen[ph].tage >= 2).map((ph) => {
    const P = r.phasen[ph];
    const top = Object.entries(P.tags).filter(([, n]) => n >= 2).sort((a, b) => b[1] - a[1]).slice(0, 4);
    const st = schnitt(P.stimmung);
    return `<li class="rb-ph" style="--pf:${farbe(ph)}">
      <div class="rb-ph-kopf"><span class="perle-mini" style="background:${farbe(ph)}"></span><b>${esc(INHALT.phasen[ph].name)}</b><span class="leise">${P.tage} Tage</span></div>
      <div class="rb-ph-inhalt">
        ${st ? `<span class="rb-baer">${BILD.stimmung(Math.round(st))}</span>` : ''}
        <div>${st ? `<p>Meist ${esc(stimmungWort(st))}</p>` : ''}
        ${top.length ? `<ul class="mini-tags">${top.map(([t, n]) => `<li><span class="mt-bild">${bildFuer(t)}</span>${esc(t)} <span class="leise">${n}×</span></li>`).join('')}</ul>` : '<p class="klein-text">Keine Gefühle, die öfter vorkamen.</p>'}</div>
      </div>
    </li>`;
  });
  if (phZeilen.length) teile.push(`<section class="rb-teil"><h3>Deine Gefühle über den Zyklus</h3><ul class="rb-ph-liste">${phZeilen.join('')}</ul></section>`);

  const kurve = rueckblickKurve(r, vor);
  if (kurve) teile.push(`<section class="rb-teil"><h3>Stimmung und Energie</h3>${kurve}</section>`);

  // Was sich verändert hat (nur wenn das Quartal davor genug Einträge hat)
  if (vor.tage >= 8) {
    // Je Phase rechnen, damit ein Quartal mit mehr Periodentagen nicht automatisch „mehr Krämpfe“ zeigt
    const gemeinsam = PHASEN_REIHE.filter((ph) => r.phasen[ph].tage >= 3 && vor.phasen[ph].tage >= 3);
    const rate = (d, t) => (gemeinsam.length ? schnitt(gemeinsam.map((ph) => (d.phasen[ph].tags[t] || 0) / d.phasen[ph].tage)) : (d.tags[t] || 0) / d.tage);
    const alle = new Set([...Object.keys(r.tags), ...Object.keys(vor.tags)]);
    const mehr = [], weniger = [];
    for (const t of alle) {
      const a = rate(vor, t), b = rate(r, t);
      const hoch = Math.max(a, b), tief = Math.min(a, b);
      if (Math.max(r.tags[t] || 0, vor.tags[t] || 0) < 4 || hoch - tief < 0.07 || hoch < tief * 1.5) continue;
      (b > a ? mehr : weniger).push({ t, d: Math.abs(b - a) });
    }
    const sort = (l) => l.sort((a, b) => b.d - a.d).map((x) => x.t);
    const gutMehr = sort(mehr.filter((x) => POSITIV_TAGS.has(x.t))), schwerWeniger = sort(weniger.filter((x) => !POSITIV_TAGS.has(x.t)));
    const schwerMehr = sort(mehr.filter((x) => !POSITIV_TAGS.has(x.t))), gutWeniger = sort(weniger.filter((x) => POSITIV_TAGS.has(x.t)));
    const saetze = [];
    if (gutMehr.length) saetze.push(`Öfter als im Quartal davor: ${aufzaehlen(gutMehr.slice(0, 3))}. Schön.`);
    if (schwerWeniger.length) saetze.push(`Seltener geworden: ${aufzaehlen(schwerWeniger.slice(0, 3))}.`);
    const a = schnitt(vor.stimmung), b = schnitt(r.stimmung);
    if (a && b && b - a >= 0.3) saetze.push('Im Schnitt ging es dir besser als im Quartal davor.');
    const kopfMehr = schwerMehr.filter(istKopf), koerperMehr = schwerMehr.filter((t) => !istKopf(t));
    if (kopfMehr.length) saetze.push(`Häufiger als zuvor: ${aufzaehlen(kopfMehr.slice(0, 3))}. Wenn gerade viel los ist, plan dir bewusst Pausen ein. Du musst nicht alles gleichzeitig schaffen.`);
    if (koerperMehr.length) saetze.push(`Körperlich öfter als zuvor: ${aufzaehlen(koerperMehr.slice(0, 3))}. Wenn dich das belastet, sprich es bei deiner Frauenärztin an.`);
    if (schwerMehr.length) { /* schon gesagt */ }
    else if (a && b && a - b >= 0.3) saetze.push('Dieses Quartal war im Schnitt etwas schwerer als das davor. Das ist kein Rückschritt. Manche Monate sind einfach voller.');
    if (gutWeniger.length && !schwerMehr.length) saetze.push(`Etwas seltener: ${aufzaehlen(gutWeniger.slice(0, 2))}.`);
    if (!saetze.length) saetze.push('Ziemlich ähnlich wie im Quartal davor. Dein Rhythmus ist stabil.');
    teile.push(`<section class="rb-teil"><h3>Was sich verändert hat</h3>${saetze.map((x) => `<p>${esc(x)}</p>`).join('')}</section>`);
  }

  // Gewohnheiten
  const gewZeilen = g.alle.filter((x) => r.gew[x.id]).sort((a, b) => r.gew[b.id] - r.gew[a.id]).map((x) => {
    const mg = r.mitGew[x.id];
    let zusatz = '';
    if (mg && mg.mit.length >= 5 && mg.ohne.length >= 5) {
      const d = schnitt(mg.mit) - schnitt(mg.ohne);
      if (d >= 0.4) zusatz = `An Tagen mit „${x.name}“ ging es dir im Schnitt besser.`;
    }
    return `<li><span class="mt-bild">${BILD.gewohnheit(x.icon)}</span><div><b>${esc(x.name)}</b> <span class="leise">an ${r.gew[x.id]} Tagen</span>${zusatz ? `<p class="klein-text">${esc(zusatz)}</p>` : ''}</div></li>`;
  });
  if (gewZeilen.length) teile.push(`<section class="rb-teil"><h3>Gewohnheiten</h3><ul class="rb-gew">${gewZeilen.join('')}</ul></section>`);

  // Schlaf
  if (r.schlaf.length >= 5) {
    const s = schnitt(r.schlaf);
    const { viel, wenig } = r.schlafStimmung;
    const zus = viel.length >= 5 && wenig.length >= 5 && schnitt(viel) - schnitt(wenig) >= 0.4 ? ' Nach Nächten mit 7 Stunden oder mehr ging es dir im Schnitt besser.' : '';
    teile.push(`<section class="rb-teil"><h3>Schlaf</h3><p>Im Schnitt ${esc(String(Math.round(s * 2) / 2).replace('.', ','))} Stunden pro Nacht.${esc(zus)}</p></section>`);
  }
  teile.push('<p class="rb-schluss">Das hier ist dein Muster. Niemand sonst hat genau dieses, und es muss sich mit niemandem messen.</p>');
  return `<div class="rb">${kopf}${teile.join('')}</div>`;
}
function rueckblickBlock() {
  const h = heute();
  const q = quartalVon(h);
  const gr = quartalGrenzen(q);
  return `<section class="block rueckblick-block">
    <h2>Rückblick</h2>
    <p>Alle drei Monate fasst die App zusammen, wie es dir über deinen Zyklus ging: deine Gefühle je Phase, was sich verändert hat und was dir gut tut.</p>
    <button class="knopf zweit" data-action="rueckblick" data-q="${gr.key}">${esc(QUARTALE[q.q])} ansehen</button>
  </section>`;
}
/* Auf „Heute“: in den ersten drei Wochen eines Quartals ein Hinweis, dass der Rückblick fertig ist */
function rueckblickHinweis() {
  const h = heute();
  const q = quartalVon(h);
  const gr = quartalGrenzen(q);
  if (tageZwischen(gr.von, h) > 21) return '';
  const vq = quartalPlus(q, -1), vgr = quartalGrenzen(vq);
  if (LS.get('rueckblickGesehen', '') >= vgr.key) return '';
  const r = rueckblickDaten(S.eigen, modellCache(), vq);
  if (r.tage < 10) return '';
  return `<section class="block rb-hinweis">
    <div class="g-baer">${BILD.baer({ augen: 'gross', mund: 'grinsen', extra: ['funken'], wange: 1 }, 'rbh')}</div>
    <div><h2>Dein Rückblick ist da</h2><p>${esc(QUARTALE[vq.q])}: wie es dir über deinen Zyklus ging.</p>
    <button class="knopf" data-action="rueckblick" data-q="${vgr.key}">Ansehen</button></div>
  </section>`;
}

function wunschBlock() {
  const w0 = S.eigen.wunsch && S.eigen.wunsch.datum === heute() ? S.eigen.wunsch : { liste: [], text: '' };
  const w = { ...w0, liste: nurTexte(w0.liste) };
  return `<section class="block wunsch">
    <h2>Heute wünsche ich mir</h2>
    <p class="klein-text">Sieht ${esc(partnerName())} sofort in seiner App.</p>
    <div class="chips">${INHALT.wuensche
      .map((x) => `<button class="chip ${w.liste.includes(x) ? 'an' : ''}" aria-pressed="${w.liste.includes(x)}" data-action="wunsch" data-wert="${esc(x)}">${esc(x)}</button>`)
      .join('')}</div>
    <label class="feld"><span>Oder in deinen Worten</span><input type="text" data-feld="wunsch-text" value="${esc(w.text || '')}" maxlength="140"></label>
  </section>`;
}

/* ---------- Heute: er ---------- */
function heuteEr() {
  const sie = S.partner;
  const name = ihrName();
  if (!sie) {
    return `<section class="leer">
      <h2>Noch nichts von ${esc(name)} da</h2>
      <p>${verbunden() ? `Sobald ${esc(name)} die App eingerichtet und verbunden hat, siehst du hier, wo sie in ihrem Zyklus ist.` : 'Verbinde die App zuerst mit eurem privaten Repo.'}</p>
      ${verbunden() ? `<button class="knopf zweit" data-action="sync-jetzt">Jetzt nachsehen</button>` : `<button class="knopf" data-action="einstellungen">Verbinden</button>`}
    </section>`;
  }
  const f = sie.freigabe || {};
  const h = heute();
  let html = postHinweis();
  const w = sie.wunsch && sie.wunsch.datum === h && (nurTexte(sie.wunsch.liste).length || sie.wunsch.text) ? sie.wunsch : null;
  if (w) {
    html += `<section class="wunsch-er">
      <p class="we-titel">${esc(name)} wünscht sich heute</p>
      ${nurTexte(w.liste).length ? `<p class="we-liste">${nurTexte(w.liste).map(esc).join(', ')}</p>` : ''}
      ${w.text ? `<p class="we-text">„${esc(w.text)}“</p>` : ''}
    </section>`;
  }
  if (f.zyklus === false) {
    return html + `<section class="leer"><h2>Zyklus nicht freigegeben</h2><p>${esc(name)} hat ihren Zyklus gerade nicht für dich freigegeben. Nachrichten und Wünsche funktionieren trotzdem.</p></section>` + gruesseBlock();
  }
  const m = modellCache();
  if (!m || !m.starts.length) {
    return html + `<section class="leer"><h2>${esc(name)} hat noch keine Periode eingetragen</h2><p>Sobald sie das tut, siehst du hier, wo sie gerade ist.</p></section>` + gruesseBlock();
  }
  const z = zyklusAm(m, h);
  const pers = persCache();
  const p = prognose(m, pers, h);
  const ph = INHALT.phasen[z.phase];

  html += `<section class="held">
    ${perlenkette(z, { oben: name + ' ist an Tag' })}
    <p class="held-satz">${z.verspaetet ? 'Ihre Periode lässt auf sich warten.' : esc(ph.kurz)}
      ${periodeSatz(m, z) ? `<br><span class="leise">${esc(periodeSatz(m, z))}</span>` : ''}</p>
  </section>
  ${phasenBlock(z, 'Ihre Phasen in diesem Zyklus')}`;

  const e = sie.eintraege?.[h];
  const eingetragen = e && !e.geloescht ? eintragFuerIhn(e, f) : '';
  const echt = eingetragen ? `<div class="echt"><p class="echt-titel">Heute eingetragen</p>${eingetragen}</div>` : '';
  html += `<section class="block">
    <h2>So geht’s ${esc(name)} wahrscheinlich</h2>
    ${echt}
    ${skala('Energie', p.energie)}${skala('Stimmung', p.stimmung)}${f.lust ? skala('Lust', p.lust) : ''}
    <p>${esc(ph.gefuehlEr.replace('{name}', name))}</p>
    ${f.lust ? `<p class="leise">${esc(ph.lustEr)}</p>` : ''}
    ${z.verspaetet ? '' : musterKurz(sie, m, z.phase, true)}
  </section>`;

  const tipps = tippsFuerHeute(sie, z, e, w);
  html += `<section class="block">
    <h2>Was du heute tun kannst</h2>
    ${tipps.map(tippHtml).join('')}
    <button class="link" data-action="tab" data-tab="tipps">Alle Tipps für diese Phase</button>
  </section>`;

  const a = ausblick(m, pers, 7);
  const hw = hinweise(m, pers, true);
  html += `<section class="block">
    <h2>Die nächsten Tage</h2>
    ${vorschauStreifen(a)}
    ${hw.length ? `<ul class="hinweise">${hw.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
  </section>`;

  html += gruesseBlock();
  const g = ph.gerichte || [];
  if (g.length) {
    html += `<section class="block">
      <h2>Koch ihr was</h2>
      <ul class="gerichte">${g.slice(0, 2).map(gericht).join('')}</ul>
    </section>`;
  }
  return html;
}

const hat = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const nurTexte = (x) => (Array.isArray(x) ? x.filter((y) => typeof y === 'string') : []);
/* Ihr Eintrag, so wie er ihn sehen darf */
function eintragFuerIhn(e, f, sie = S.partner) {
  return eintragKurz(e, { stimmung: !!f.stimmung, lust: !!f.lust, symptome: !!f.symptome, gewohnheiten: !!f.gewohnheiten, notizen: !!f.notizen }, sie);
}

function tippsFuerHeute(sie, z, e, w) {
  const f = sie.freigabe || {};
  const out = [];
  if (e && f.symptome && e.blutung >= 3) out.push({ ...INHALT.reaktionen.starkeBlutung, dringend: true });
  if (w) for (const x of nurTexte(w.liste)) if (hat(INHALT.wunschTipps, x)) out.push({ titel: 'Ihr Wunsch: ' + x, text: INHALT.wunschTipps[x], dringend: true });
  const sym = nurTexte(e?.symptome).filter((x) => (istKopf(x) ? f.stimmung : f.symptome));
  if (e) for (const s of sym) if (hat(INHALT.reaktionen, s)) out.push({ ...INHALT.reaktionen[s], dringend: true });
  if (e && f.symptome) {
    if (e.schmerz >= 2 && !sym.includes('Krämpfe')) out.push({ ...INHALT.reaktionen['Krämpfe'], titel: 'Sie hat Schmerzen', dringend: true });
  }
  if (e && f.zyklus !== false && e.lh === 1) out.push({ titel: 'Ihr Ovulationstest war positiv', text: 'Ihr Eisprung kommt wahrscheinlich in den nächsten ein bis zwei Tagen. Das sind die fruchtbarsten Tage, wichtig fürs Verhüten genauso wie für einen Kinderwunsch.', studien: ['wilcox1995'] });
  const beschwerden = f.zyklus !== false ? erwarteteBeschwerden(sie, modellCache()).filter((v) => (istKopf(v.symptom) ? f.stimmung : f.symptome)) : [];
  for (const v of beschwerden) {
    if (!hat(INHALT.reaktionen, v.symptom)) continue;
    const r = INHALT.reaktionen[v.symptom];
    const stimmungsTipp = istKopf(v.symptom) ? ' Sprich sie nicht auf ihren Zyklus an, sei einfach aufmerksam.' : '';
    out.push({ titel: `${gross(relativ(v.in))} vielleicht: ${v.symptom}`, text: `Kam bei ${ihrName()} bisher in ${v.zyklen} von ${v.von} Zyklen um diesen Zyklustag. ${r.text}${stimmungsTipp}`, studien: r.studien, vorwarnung: true });
  }
  if (f.zyklus !== false) {
    // persCache enthält bei ihm nur freigegebene Werte
    for (const v of erwarteteMuster(modellCache(), persCache())) {
      const key = v.feld + '-' + v.art;
      if (!MUSTER_ER[key] || beschwerden.some((b) => MUSTER_SYMPTOM[key].includes(b.symptom))) continue;
      const [titel, text] = MUSTER_ER[key];
      out.push({ titel: `${gross(relativ(v.in))}: ${titel}`, text: text(v, ihrName()), vorwarnung: !(v.feld === 'energie' && v.art === 'hoch'), gut: v.feld === 'energie' && v.art === 'hoch' });
    }
  }
  if (e && f.stimmung) {
    if (e.energie && e.energie <= 2 && !sym.includes('Müde')) out.push({ ...INHALT.reaktionen['Müde'], titel: 'Wenig Energie heute' });
    if (e.stimmung && e.stimmung <= 2 && !sym.includes('Traurig')) out.push({ titel: 'Nicht ihr bester Tag', text: 'Frag: „Willst du reden oder lieber abgelenkt werden?“ Und dann mach genau das.' });
  }
  const phasenTipps = (INHALT.phasen[z.phase].fuerIhn || []).filter((t) => !(t.lust && f.lust === false));
  const start = parse(heute()).getDate() % Math.max(1, phasenTipps.length);
  for (let i = 0; i < phasenTipps.length && out.length < 4; i++) out.push(phasenTipps[(start + i) % phasenTipps.length]);
  return out.slice(0, 6);
}

function gruesseBlock() {
  return `<section class="block">
    <h2>Schick ${esc(ihrName())} was Liebes</h2>
    <div class="chips">${INHALT.gruesse.map((g) => `<button class="chip" data-action="gruss" data-wert="${esc(g)}">${esc(g)}</button>`).join('')}</div>
    <button class="knopf zweit" data-action="tab" data-tab="post">${ICON.foto}Foto oder eigene Nachricht</button>
  </section>`;
}

/* ---------- Kalender ---------- */
function kalender() {
  const m = modellCache();
  const sie = sieDaten();
  const [y, mo] = UI.monat.split('-').map(Number);
  const erster = new Date(y, mo - 1, 1);
  const versatz = (erster.getDay() + 6) % 7;
  const tage = new Date(y, mo, 0).getDate();
  const h = heute();
  const erIstEr = rolle() === 'er';
  const f = sie?.freigabe || {};
  const versteckt = erIstEr && f.zyklus === false;
  let zellen = '';
  for (let i = 0; i < versatz; i++) zellen += '<span class="kz leer-zelle"></span>';
  for (let d = 1; d <= tage; d++) {
    const ds = `${y}-${pad(mo)}-${pad(d)}`;
    let cls = 'kz';
    let stil = '';
    let label = datumLang(ds);
    if (!versteckt && m) {
      const echt = ds <= h ? periodeEcht(m, ds) : null;
      const z = zyklusAm(m, ds);
      if (echt) { cls += ' k-periode'; label += ', Periode'; }
      else if (z && ((z.tag <= z.P && (z.art === 'prognose' || ds > h)) || (ds === h && z.aktuell && z.tag === z.laenge + 1))) { cls += ' k-prognose'; label += ', Periode erwartet'; }
      else if (z && z.fruchtbar && !z.verspaetet) { cls += ' k-fruchtbar'; label += ', fruchtbar'; }
      if (z && z.eisprungTag && !z.verspaetet) { cls += z.eisprungSicher ? ' k-eisprung k-sicher' : ' k-eisprung'; label += z.eisprungSicher ? ', Eisprung erkannt' : ', Eisprung geschätzt'; }
      if (z && !echt) stil = `--pf:${farbe(z.phase)}`;
    }
    if (ds === h) { cls += ' k-heute'; label += ', heute'; }
    const e = sie?.eintraege?.[ds];
    /* Bei ihm nur, wenn er an dem Tag wirklich etwas sehen darf */
    const hatEintrag = e && !e.geloescht && (!erIstEr || !!eintragFuerIhn(e, f, sie));
    zellen += `<button class="${cls}" style="${stil}" data-action="tag" data-datum="${ds}" aria-label="${esc(label)}"><span>${d}</span>${hatEintrag ? '<i class="k-punkt"></i>' : ''}</button>`;
  }
  let html = `<section class="block kalender">
    <div class="k-kopf">
      <button class="rund" data-action="monat" data-schritt="-1" aria-label="Vorheriger Monat">${ICON.zurueck}</button>
      <h2>${MONATE[mo - 1]} ${y}</h2>
      <button class="rund" data-action="monat" data-schritt="1" aria-label="Nächster Monat">${ICON.weiter}</button>
    </div>
    <div class="k-wt">${['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map((t) => `<span>${t}</span>`).join('')}</div>
    <div class="k-gitter">${zellen}</div>
    <ul class="k-legende">
      <li><span class="kl kl-periode"></span>Periode</li>
      <li><span class="kl kl-prognose"></span>Periode erwartet</li>
      <li><span class="kl kl-fruchtbar"></span>Fruchtbare Tage</li>
      <li><span class="kl kl-eisprung"></span>Eisprung</li>
      <li><span class="kl" style="background:color-mix(in srgb, var(--c-follikel) 22%, transparent)"></span>Follikelphase</li>
      <li><span class="kl" style="background:color-mix(in srgb, var(--c-luteal) 22%, transparent)"></span>Lutealphase</li>
      <li><span class="kl" style="background:color-mix(in srgb, var(--c-vorher) 22%, transparent)"></span>Vor der Periode</li>
    </ul>
    ${UI.monat !== h.slice(0, 7) ? `<button class="link" data-action="monat-heute">Zurück zu heute</button>` : ''}
  </section>`;
  if (m && !versteckt) {
    const zh = zyklusAm(m, h);
    if (zh) html += phasenBlock(zh, erIstEr ? 'Ihre Phasen in diesem Zyklus' : 'Deine Phasen in diesem Zyklus');
    html += `<section class="block">
      <h2>${erIstEr ? 'Ihr Zyklus' : 'Dein Zyklus'} in Zahlen</h2>
      <dl class="zahlen">
        <div><dt>Zykluslänge</dt><dd>${m.L} Tage</dd></div>
        <div><dt>Genauigkeit</dt><dd>± ${m.spanne} ${m.spanne === 1 ? 'Tag' : 'Tage'}</dd></div>
        <div><dt>Periode</dt><dd>${m.P} Tage</dd></div>
        <div><dt>Lutealphase</dt><dd>${m.lut} Tage</dd></div>
      </dl>
      <p class="klein-text">${m.n >= 1 ? `Berechnet aus ${m.n === 1 ? 'einem vollständigen Zyklus' : m.n + ' vollständigen Zyklen'}${m.n >= 2 ? ` (${m.min} bis ${m.max} Tage)` : ''}, neuere zählen mehr.` : 'Noch geschätzt aus dem Startwert. Mit jeder eingetragenen Periode fließen echte Werte ein, ab drei vollständigen Zyklen zählen nur noch diese.'}${m.ausreisser ? ` ${m.ausreisser === 1 ? 'Ein ungewöhnlicher Zyklus wurde' : m.ausreisser + ' ungewöhnliche Zyklen wurden'} nicht mitgerechnet.` : ''} ${m.lutN ? `Die Lutealphase stammt aus ${m.lutN} erkannten Eisprüngen.` : 'Die Lutealphase ist ein Durchschnittswert, bis Eisprünge erkannt wurden.'}</p>
      <button class="link" data-action="wissen-prognose">So rechnet die App</button>
    </section>`;
    html += musterBlock(sie, m, erIstEr);
  }
  if (!erIstEr) html += gewohnheitenBlock(S.eigen, versteckt ? null : m) + rueckblickBlock();
  if (!erIstEr) {
    const per = (S.eigen.perioden || []).filter((p) => !p.geloescht).sort((a, b) => (a.start < b.start ? 1 : -1));
    html += `<section class="block">
      <h2>Deine Perioden</h2>
      ${per.length ? `<ul class="perioden">${per
        .slice(0, 12)
        .map((p) => `<li><button data-action="periode-bearbeiten" data-id="${esc(p.id)}"><span>${esc(datumKurz(p.start))}${p.ende ? ' bis ' + esc(datumKurz(p.ende)) : ', läuft noch'}</span><span class="leise">${p.ende ? tageZwischen(p.start, p.ende) + 1 + ' Tage' : ''}</span></button></li>`)
        .join('')}</ul>` : '<p>Noch keine Perioden eingetragen.</p>'}
      <button class="knopf zweit" data-action="periode-nachtragen">Periode nachtragen</button>
    </section>`;
  }
  return html;
}

function tagSheet(datum) {
  const m = modellCache();
  const sie = sieDaten();
  const erIstEr = rolle() === 'er';
  const f = sie?.freigabe || {};
  const z = m && !(erIstEr && f.zyklus === false) ? zyklusAm(m, datum) : null;
  const echt = m ? periodeEcht(m, datum) : null;
  let html = `<h2>${esc(datumLang(datum))}</h2>`;
  if (z) {
    html += `<p class="sheet-unter"><span class="perle-mini" style="background:${farbe(z.phase)}"></span>Tag ${z.tag}, ${esc(INHALT.phasen[z.phase].name)}${z.art === 'prognose' || datum > heute() ? ' (Prognose)' : ''}${z.fruchtbar && !z.verspaetet ? ', fruchtbar' : ''}${z.eisprungTag ? (z.eisprungSicher ? ', Eisprung erkannt' : ', Eisprung geschätzt') : ''}</p>`;
  }
  if (!erIstEr) {
    if (datum <= heute()) {
      const knoepfe = [];
      const startHier = (S.eigen.perioden || []).find((p) => !p.geloescht && p.start === datum);
      if (startHier) knoepfe.push(`<button class="knopf zweit" data-action="periode-bearbeiten" data-id="${esc(startHier.id)}">Diese Periode bearbeiten</button>`);
      else if (echt) knoepfe.push(`<button class="knopf zweit" data-action="periode-ende" data-datum="${datum}">Periode endete an diesem Tag</button>`);
      else {
        knoepfe.push(`<button class="knopf zweit" data-action="periode-start" data-datum="${datum}">Periode begann an diesem Tag</button>`);
        const letzte = (S.eigen.perioden || []).filter((p) => !p.geloescht && p.start < datum).sort((x, y) => (x.start < y.start ? -1 : 1)).pop();
        const kurzDavor = letzte && tageZwischen(letzte.start, datum) <= 9 && (!letzte.ende || letzte.ende < datum);
        if (kurzDavor) knoepfe.push(`<button class="knopf zweit" data-action="periode-ende" data-datum="${datum}">Periode endete an diesem Tag</button>`);
      }
      html += `<div class="sheet-knoepfe">${knoepfe.join('')}</div>`;
      const e = S.eigen.eintraege?.[datum];
      html += hatInhalt(e) ? eintragKurz(e) : '<p class="leise">Noch nichts eingetragen.</p>';
      html += `<button class="knopf breit" data-action="eintragen" data-datum="${datum}">${hatInhalt(e) ? 'Eintrag bearbeiten' : 'Eintragen'}</button>`;
    } else {
      html += `<p>Für Tage in der Zukunft kannst du noch nichts eintragen.</p>`;
    }
  } else {
    const e = sie?.eintraege?.[datum];
    const inhalt = e && !e.geloescht ? eintragFuerIhn(e, f) : '';
    if (inhalt) {
      html += inhalt;
    } else if (datum <= heute()) {
      html += `<p class="leise">Kein Eintrag an diesem Tag.</p>`;
    }
  }
  return html;
}

/* ---------- Essen (sie) ---------- */
function phasenWahl(aktiv, action) {
  return `<div class="phasen-wahl" role="tablist">${INHALT.phasenReihenfolge
    .map((p) => `<button role="tab" aria-selected="${p === aktiv}" class="pw ${p === aktiv ? 'an' : ''}" style="--pf:${farbe(p)}" data-action="${action}" data-phase="${p}"><span class="perle-mini" style="background:${farbe(p)}"></span>${esc(INHALT.phasen[p].name)}</button>`)
    .join('')}</div>`;
}
const zyklusVerborgen = () => rolle() === 'er' && sieDaten()?.freigabe?.zyklus === false;
function aktuellePhase() {
  if (zyklusVerborgen()) return null;
  const m = modellCache();
  const z = m ? zyklusAm(m, heute()) : null;
  return z ? (z.phase === 'spaet' ? 'vorher' : z.phase) : 'periode';
}
function essen() {
  const ph = UI.essenPhase || aktuellePhase();
  const p = INHALT.phasen[ph];
  const jetztPh = aktuellePhase();
  return `<section class="block">
    <h1 class="seiten-titel">Essen nach Zyklus</h1>
    ${phasenWahl(ph, 'essen-phase')}
    <p class="leise">${ph === jetztPh ? 'Deine Phase gerade.' : 'Zum Vorausplanen.'}</p>
    <p class="einleitung">${esc(p.essenText)}</p>
  </section>
  <section class="block">
    <h2>Passt jetzt besonders</h2>
    ${p.essen.map((k) => naehrstoffKarte(k)).join('')}
  </section>
  ${VR.verbunden() ? '<p class="klein-text vr-hinweis">Tipp ein Lebensmittel an, um es auf eure Einkaufsliste zu setzen. ✓ heißt: ist daheim.</p>' : ''}
  ${p.gerichte.length ? `<section class="block"><h2>Ideen</h2><ul class="gerichte">${p.gerichte.map(gericht).join('')}</ul></section>` : ''}
  <section class="block ehrlich">
    <h2>Ehrlich gesagt</h2>
    <p>${esc(INHALT.ehrlich)}</p>
    <p class="klein-text">Tageswerte: Referenzwerte der Deutschen Gesellschaft für Ernährung (DGE/ÖGE, Stand 2025) für Frauen von 25 bis 50 Jahren mit Periode. Nahrungsergänzung nur nach Rücksprache mit Ärztin oder Arzt.</p>
  </section>`;
}
function lmChips(quellen) {
  if (!VR.verbunden()) return `<p class="chips statisch">${quellen.map((q) => `<span class="chip">${esc(q)}</span>`).join('')}</p>`;
  return `<p class="chips">${quellen.map((q) => {
    if (!INHALT.lebensmittel[q]) return `<span class="chip still">${esc(q)}</span>`;
    const st = lmStatus(q);
    return `<button class="chip kaufbar ${st}" data-action="lm" data-chip="${esc(q)}" aria-label="${esc(q)}${st === 'da' ? ', daheim' : st === 'liste' ? ', steht auf der Liste' : ''}. Auf die Einkaufsliste setzen">${esc(q)}${st === 'da' ? ' <span aria-hidden="true">✓</span>' : st === 'liste' ? ` <span aria-hidden="true" class="mini-wagen">${ICON.wagen}</span>` : ''}</button>`;
  }).join('')}</p>`;
}
function naehrstoffKarte(k) {
  const n = INHALT.naehrstoffe[k];
  if (!n) return '';
  return `<article class="naehrstoff">
    <header><h3>${esc(n.name)}</h3><span class="wert">${esc(n.wert)}<small>${n.wert.includes('kein') ? '' : ' pro Tag'}</small></span></header>
    <p>${esc(n.warum)}</p>
    ${lmChips(n.quellen)}
    ${n.tipp ? `<p class="leise">${esc(n.tipp)}</p>` : ''}
    ${studienLinks(n.studien)}
  </article>`;
}

/* ---------- Tipps (er) ---------- */
function tipps() {
  const ph = UI.tippsPhase || aktuellePhase() || 'periode';
  const p = INHALT.phasen[ph];
  const name = ihrName();
  return `<section class="block">
    <h1 class="seiten-titel">Für ${esc(name)}</h1>
    ${zyklusVerborgen() ? `<p class="hinweis-box">${esc(name)} hat ihren Zyklus nicht freigegeben. Wähle eine Phase, um die Tipps dafür zu lesen.</p>` : ''}
    ${phasenWahl(UI.tippsPhase || aktuellePhase() || '', 'tipps-phase')}
    <p class="einleitung">${esc(p.koerper)}</p>
    <p>${esc(p.gefuehlEr.replace('{name}', name))}</p>
    ${(sieDaten()?.freigabe || {}).lust !== false ? `<p class="leise">${esc(p.lustEr)}</p>` : ''}
  </section>
  <section class="block">
    <h2>Was hilft</h2>
    ${p.fuerIhn.filter((t) => !(t.lust && (sieDaten()?.freigabe || {}).lust === false)).map((t) => `<article class="tipp"><h3>${esc(t.titel)}</h3><p>${esc(t.text)}</p>${studienLinks(t.studien)}</article>`).join('')}
  </section>
  ${p.gerichte.length || p.essen.length ? `<section class="block"><h2>Koch ihr was</h2><p class="leise">${esc(p.essenText)}</p>${p.gerichte.length ? `<ul class="gerichte">${p.gerichte.map(gericht).join('')}</ul>` : ''}
    <h3 class="unter-titel">Gut für diese Phase</h3>
    ${p.essen.map((k) => INHALT.naehrstoffe[k]).filter(Boolean).map((n) => `<div class="lm-zeile"><span>${esc(n.name)}</span>${lmChips(n.quellen)}</div>`).join('')}
    ${VR.verbunden() ? '<p class="klein-text">Tipp ein Lebensmittel an, um es auf eure Einkaufsliste zu setzen. ✓ heißt: ist daheim.</p>' : ''}
  </section>` : ''}
  <section class="block">
    <h2>Wenn sie …</h2>
    <div class="aufklapp">${Object.entries(INHALT.reaktionen)
      .map(([k, r]) => `<details><summary>${esc(k)}</summary><p>${esc(r.text)}</p>${studienLinks(r.studien)}</details>`)
      .join('')}</div>
  </section>`;
}

/* ---------- Wissen ---------- */
function wissen() {
  const ph = aktuellePhase();
  const filter = !ph && UI.wissenFilter === 'jetzt' ? 'alle' : UI.wissenFilter;
  let karten = INHALT.wissen.slice();
  if (filter === 'jetzt') karten = karten.filter((k) => !k.phasen.length || k.phasen.includes(ph));
  else if (filter !== 'alle') karten = karten.filter((k) => k.phasen.includes(filter));
  if (rolle() === 'er') karten.sort((a, b) => (b.rolle === 'beide') - (a.rolle === 'beide'));
  const pills = [...(ph ? [['jetzt', 'Passt gerade']] : []), ['alle', 'Alle'], ...INHALT.phasenReihenfolge.map((p) => [p, INHALT.phasen[p].name])];
  return `<section class="block">
    <h1 class="seiten-titel">Aus der Forschung</h1>
    <p class="einleitung">Einfach erklärt, mit Quelle. Die Kennzeichnung zeigt, wie sicher ein Ergebnis ist.</p>
    <div class="phasen-wahl">${pills.map(([k, l]) => `<button class="pw ${filter === k ? 'an' : ''}" aria-pressed="${filter === k}" data-action="wissen-filter" data-wert="${k}">${esc(l)}</button>`).join('')}</div>
  </section>
  <section class="karten">
    ${karten
      .map((k) => `<article class="wissen-karte" id="karte-${esc(k.id)}">
        <header>${staerkeBadge(k.staerke)}<h2>${esc(k.titel)}</h2></header>
        <p>${esc(k.text)}</p>
        <p class="fazit">${esc(k.fazit)}</p>
        ${studienLinks(k.studien)}
      </article>`)
      .join('')}
  </section>
  <section class="block hinweis-box">
    <h2>Keine Verhütung, kein Arzt-Ersatz</h2>
    <p>Die App schätzt aus dem Kalender. Für Verhütung ist das zu ungenau, und sie ersetzt keine Untersuchung. Geh zur Frauenärztin bei:</p>
    <ul>${INHALT.arzt.map((a) => `<li>${esc(a)}</li>`).join('')}</ul>
  </section>`;
}

/* ---------- Post ---------- */
function alleNachrichten() {
  const mein = (S.eigen?.nachrichten || []).map((n) => ({ ...n, vonMir: true }));
  const dein = (S.partner?.nachrichten || []).map((n) => ({ ...n, vonMir: false }));
  return [...mein, ...dein].filter((n) => n && !n.geloescht && Number.isFinite(n.erstellt)).sort((a, b) => a.erstellt - b.erstellt);
}
function ungeleseneAnzahl() {
  if (!S.eigen || !S.partner) return 0;
  return (S.partner.nachrichten || []).filter((n) => !n.geloescht && !S.eigen.gelesen?.[n.id]).length;
}
function alsGelesenMarkieren() {
  if (!S.partner) return;
  let neu = false;
  S.eigen.gelesen = S.eigen.gelesen || {};
  for (const n of S.partner.nachrichten || []) if (!n.geloescht && !S.eigen.gelesen[n.id]) { S.eigen.gelesen[n.id] = jetzt(); neu = true; }
  if (neu) { geaendert(); $$('.tab .punkt').forEach((p) => p.remove()); }
}
function post() {
  const liste = alleNachrichten();
  let letzterTag = '';
  const items = liste
    .map((n) => {
      const tag = iso(new Date(n.erstellt));
      let trenner = '';
      if (tag !== letzterTag) { trenner = `<li class="trenner">${tag === heute() ? 'Heute' : esc(datumLang(tag))}</li>`; letzterTag = tag; }
      const herzVonPartner = n.vonMir && S.partner?.reaktionen?.[n.id]?.herz;
      const herzVonMir = !n.vonMir && S.eigen?.reaktionen?.[n.id]?.herz;
      const gelesen = n.vonMir && S.partner?.gelesen?.[n.id];
      return `${trenner}<li class="nachricht ${n.vonMir ? 'mir' : 'dir'}">
        <div class="blase">
          ${n.foto ? `<img data-foto="${esc(n.foto)}" alt="Foto" class="post-foto" data-action="foto-gross">` : ''}
          ${n.text ? `<p>${esc(n.text)}</p>` : ''}
          ${herzVonPartner || herzVonMir ? `<span class="herz-an" aria-label="Herz">${ICON.herz}</span>` : ''}
        </div>
        <div class="meta">
          <span>${esc(uhrzeit(n.erstellt))}${n.vonMir ? (n.ausstehend ? ', wird gesendet' : gelesen ? ', gelesen' : '') : ''}</span>
          ${n.vonMir ? `<button class="link klein" data-action="post-loeschen" data-id="${esc(n.id)}">Löschen</button>`
            : `<button class="link klein ${herzVonMir ? 'an' : ''}" data-action="herz" data-id="${esc(n.id)}" aria-pressed="${!!herzVonMir}">${herzVonMir ? 'Herz entfernen' : 'Herz schicken'}</button>`}
        </div>
      </li>`;
    })
    .join('');
  const name = partnerName();
  return `<section class="block post">
    <h1 class="seiten-titel">Post</h1>
    ${!verbunden() ? `<p class="hinweis-box">Nachrichten kommen erst bei ${esc(name)} an, wenn die App verbunden ist.</p>` : ''}
    ${liste.length ? `<ol class="post-liste">${items}</ol>` : `<p class="leer-text">Noch keine Nachrichten. Schreib ${esc(name)} etwas Liebes oder schick ein Foto.</p>`}
  </section>
  <section class="verfassen">
    <div class="chips schmal">${INHALT.gruesse.slice(0, 5).map((g) => `<button class="chip" data-action="gruss-vorlage" data-wert="${esc(g)}">${esc(g)}</button>`).join('')}</div>
    ${UI.entwurfFoto ? `<div class="vorschau"><img src="${UI.entwurfFoto.url}" alt="Ausgewähltes Foto"><button class="rund" data-action="foto-weg" aria-label="Foto entfernen">${ICON.zu}</button></div>` : ''}
    <div class="verfassen-zeile">
      <label class="rund foto-knopf" aria-label="Foto auswählen">${ICON.foto}<input type="file" accept="image/*" id="foto-input" hidden></label>
      <textarea id="entwurf" rows="1" placeholder="Nachricht an ${esc(name)}" data-feld="entwurf">${esc(UI.entwurf)}</textarea>
      <button class="rund senden" data-action="senden" aria-label="Senden">${ICON.senden}</button>
    </div>
  </section>`;
}

/* ---------- Sheets ---------- */
function sheetAuf(html, opts = {}) {
  const s = $('#sheet');
  $('#sheet-inhalt').innerHTML = html;
  s.hidden = false;
  s.dataset.art = opts.art || '';
  if (!history.state || !history.state.sheet) history.pushState({ sheet: true }, '');
  document.body.classList.add('sheet-offen');
  requestAnimationFrame(() => s.classList.add('auf'));
  const fokus = $('#sheet-inhalt h2, #sheet-inhalt [autofocus]');
  if (fokus) { fokus.setAttribute('tabindex', '-1'); fokus.focus({ preventScroll: true }); }
  fotosEinsetzen();
}
let popIgnorieren = false;
window.addEventListener('popstate', () => {
  if (popIgnorieren) { popIgnorieren = false; return; }
  if (sheetOffen()) sheetZu(true);
});
function sheetZu(ausVerlauf) {
  scannerStoppen();
  if (!ausVerlauf && history.state && history.state.sheet) { popIgnorieren = true; history.back(); }
  const s = $('#sheet');
  s.classList.remove('auf');
  document.body.classList.remove('sheet-offen');
  setTimeout(() => { s.hidden = true; $('#sheet-inhalt').innerHTML = ''; }, 200);
  render();
}
const sheetOffen = () => !$('#sheet').hidden;

function einstellungen() {
  const sie = rolle() === 'sie';
  const c = S.config.sync;
  const z = S.eigen.zyklus || {};
  const m = sie ? modellCache() : null;
  const st = { aus: 'Nicht verbunden. Alles liegt nur auf diesem Gerät.', laeuft: 'Synchronisiert gerade …', ok: `Synchron${S.meta.letzterSync ? ', zuletzt ' + uhrzeit(S.meta.letzterSync) : ''}.`, fehler: 'Fehler: ' + (S.meta.fehler || 'unbekannt') }[UI.syncStatus];
  return `<h2>Einstellungen</h2>
  <section class="es">
    <h3>Ihr zwei</h3>
    <label class="feld"><span>Dein Name</span><input type="text" data-feld="es-name" value="${esc(meinName())}"></label>
    <label class="feld"><span>${sie ? 'Sein Name' : 'Ihr Name'}</span><input type="text" data-feld="es-partner" value="${esc(S.config.partnerName || '')}" placeholder="${esc(partnerName())}"></label>
  </section>
  ${sie ? `<section class="es">
    <h3>Dein Zyklus</h3>
    <div class="zwei-felder">
      <label class="feld"><span>Zykluslänge</span><input type="number" inputmode="numeric" min="18" max="60" data-feld="es-laenge" value="${z.laenge || 28}"></label>
      <label class="feld"><span>Periodenlänge</span><input type="number" inputmode="numeric" min="1" max="12" data-feld="es-periode" value="${z.periode || 5}"></label>
    </div>
    <p class="klein-text">${m && m.n >= 1 ? `Aus deinen Daten: Zyklus im Schnitt ${m.L} Tage, Periode ${m.P} Tage. Sobald Daten da sind, haben sie Vorrang vor diesen Werten.` : 'Diese Werte gelten, bis du ein paar Perioden eingetragen hast.'}</p>
  </section>
  <section class="es">
    <h3>Was ${esc(partnerName())} sehen darf</h3>
    ${freigabeSchalter(S.eigen.freigabe || {}, 'es-frei')}
  </section>` : ''}
  <section class="es">
    <h3>Verbindung</h3>
    <p class="sync-zeile" data-status="${UI.syncStatus}"><span class="sync-dot"></span>${esc(st)}</p>
    ${verbunden() ? `<p class="klein-text">Repo: ${esc(c.owner)}/${esc(c.repo)}, Branch „${esc(c.branch)}“, Ordner „${esc(c.pfad)}“</p>
      <div class="knopf-reihe">
        <button class="knopf zweit" data-action="sync-jetzt">Jetzt synchronisieren</button>
        <button class="knopf zweit" data-action="einladen">${esc(partnerName())} einladen</button>
      </div>
      <button class="link gefahr" data-action="trennen">Verbindung auf diesem Gerät trennen</button>`
      : verbindenFormular()}
  </section>
  <section class="es" id="es-vorrat">
    <h3>Vorratsplaner</h3>
    ${vorratEinstellungen()}
  </section>
  <section class="es">
    <h3>Benachrichtigungen</h3>
    <p class="klein-text">Die App meldet neue Nachrichten, solange sie geöffnet ist oder im Hintergrund läuft.</p>
    ${'Notification' in window ? (Notification.permission === 'granted' ? '<p>Erlaubt.</p>' : `<button class="knopf zweit" data-action="benachrichtigungen">Benachrichtigungen erlauben</button>`) : '<p class="klein-text">Dieser Browser unterstützt keine Benachrichtigungen. Auf dem iPhone geht das, wenn die App auf dem Home-Bildschirm liegt.</p>'}
  </section>
  <section class="es">
    <h3>Daten</h3>
    <div class="knopf-reihe">
      <button class="knopf zweit" data-action="export">Sicherung herunterladen</button>
      <button class="knopf zweit gefahr" data-action="alles-loeschen">Alles auf diesem Gerät löschen</button>
    </div>
  </section>
  <section class="es">
    <h3>Über Mausi</h3>
    <p class="klein-text">Version ${VERSION}. Die Prognosen sind Schätzungen aus dem Kalender und Durchschnittswerten aus Studien. Keine Verhütung, kein Ersatz für ärztlichen Rat.</p>
    <p class="klein-text">Nährstoffwerte: DGE/ÖGE-Referenzwerte (Stand 2025). Schrift: Fraunces (SIL Open Font License). QR-Codes: qrcode-generator von Kazuhiko Arase (MIT).</p>
  </section>`;
}

function vorratEinstellungen() {
  const v = S.config.vorrat;
  if (VR.verbunden()) {
    const c = VR.cfg();
    return `<p>Verbunden mit dem Haushalt „${esc(v.haushaltName || v.haushalt)}“.</p>
      <p class="klein-text">${esc(c.owner)}/${esc(c.repo)}${v.vonVorrat ? ', mit der Verbindung des Vorratsplaners auf diesem Gerät' : ''}. Zutaten aus Mausi kommen auf die Einkaufsliste dieses Haushalts. Zyklusdaten landen dort nie.</p>
      <button class="link gefahr" data-action="vr-trennen">Vorratsplaner trennen</button>`;
  }
  const vr = UI.vr || {};
  const vk = vorratKonfig();
  const st = S.config.sync || {};
  const kopf = `<p class="klein-text">Dann kommen Rezepte und Lebensmittel aus Mausi mit einem Tipp auf eure Einkaufsliste. Mausi schreibt dort nur Einkaufsliste und Rezepte hinein, nichts über den Zyklus.</p>`;
  /* Gleiche Namen (jedes neue Gerät legt „Zuhause“ an) mit der Kennung unterscheiden */
  const haushaltKnoepfe = (liste, quelle) => `<div class="vr-liste">${liste.map((h) => {
    const doppelt = liste.filter((x) => x.name === h.name).length > 1;
    return `<button class="knopf zweit" data-action="vr-waehlen" data-quelle="${quelle}" data-id="${esc(h.id)}" data-name="${esc(h.name)}">${esc(h.name)}${doppelt ? ` <small>(${esc(h.id)})</small>` : ''}</button>`;
  }).join('')}</div>`;
  const auto = vk && vk.haushalte.length
    ? `<p>Der Vorratsplaner ist auf diesem Gerät eingerichtet. Welcher Haushalt?</p>${haushaltKnoepfe(vk.haushalte, 'vorrat')}`
    : '';
  const gefunden = vr.liste ? (vr.liste.length ? `<p>Gefunden:</p>${haushaltKnoepfe(vr.liste, 'hand')}` : '<p>In diesem Ordner liegt noch kein Haushalt. Leg im Vorratsplaner zuerst einen an und synchronisiere ihn.</p>') : '';
  return `${kopf}${auto}
    <details class="vr-hand" ${!vk || vr.offen ? 'open' : ''}>
      <summary>${vk ? 'Anderes Repo eintragen' : 'Verbindung eintragen'}</summary>
      <label class="feld"><span>Repo mit den Vorratsdaten</span><input type="text" id="vr-repo" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(vr.repo ?? ((st.owner || 'DEINNAME') + '/vorrat-daten'))}"></label>
      <div class="zwei-felder">
        <label class="feld"><span>Ordner</span><input type="text" id="vr-ordner" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(vr.ordner ?? 'haushalte')}"></label>
        <label class="feld"><span>Branch</span><input type="text" id="vr-branch" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(vr.branch ?? 'main')}"></label>
      </div>
      <label class="feld"><span>Token (leer lassen, wenn dein Mausi-Token auch das Vorrat-Repo darf)</span><input type="password" id="vr-token" autocomplete="off" placeholder="github_pat_…" value="${esc(vr.token || '')}"></label>
      <p class="fehler" role="alert">${esc(vr.fehler || '')}</p>
      ${vr.tokenLink && !vr.laeuft ? `<div class="hinweis-box">So bekommst du einen passenden Token:
        <ol>
          <li><a href="${esc(tokenLink(st.owner || ''))}" target="_blank" rel="noopener">Token auf GitHub erstellen</a> (Name und Rechte sind schon ausgefüllt)</li>
          <li>Bei „Repository access“: <strong>Only select repositories</strong> → <strong>vorrat-daten</strong></li>
          <li>Ganz unten „Generate token“, den Token kopieren</li>
          <li>Hier oben ins Feld „Token“ einfügen und nochmal „Haushalte suchen“</li>
        </ol></div>` : ''}
      ${vr.ordnerVorschlag?.length && !vr.laeuft ? `<div class="vr-liste">${vr.ordnerVorschlag.map((o) => `<button class="knopf zweit" data-action="vr-ordner" data-ordner="${esc(o)}">📁 ${esc(o)}</button>`).join('')}</div>` : ''}
      <button class="knopf zweit" data-action="vr-suchen" ${vr.laeuft ? 'disabled' : ''}>${vr.laeuft ? 'Suche …' : 'Haushalte suchen'}</button>
      ${gefunden}
    </details>`;
}

function einladenSheet(tokenPartner, zeigen) {
  const name0 = partnerName();
  if (!zeigen) {
    return `<h2>${esc(name0)} einladen</h2>
    <p>Am sichersten bekommt ${esc(name0)} einen eigenen Token. Den kannst du einzeln löschen, falls ein Handy verloren geht.</p>
    <label class="feld"><span>Token für ${esc(name0)}</span><input type="password" id="einladen-token" autocomplete="off" placeholder="github_pat_…"></label>
    <p class="fehler" role="alert" id="einladen-fehler"></p>
    <div class="knopf-reihe">
      <button class="knopf" data-action="einladen-neu">QR-Code erstellen</button>
      <button class="knopf zweit" data-action="einladen-eigener">Meinen Token mitgeben</button>
    </div>`;
  }
  const code = einladungsCode(tokenPartner);
  const link = location.origin + location.pathname + '#verbinden=' + code;
  let qr = '';
  try {
    const q = qrcode(0, 'M');
    q.addData(link);
    q.make();
    qr = q.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
  } catch (e) { qr = ''; }
  const name = partnerName();
  return `<h2>${esc(name)} einladen</h2>
    <p>Wer diesen Code hat, kann eure Daten lesen und schreiben. Zeig ihn also nur ${esc(name)}, am besten direkt von Handy zu Handy.</p>
    <p class="klein-text">${tokenPartner ? `Mit dem eigenen Token für ${esc(name)}.` : 'Mit deinem eigenen Token.'}</p>
    <div class="qr">${qr}</div>
    <div class="knopf-reihe">
      ${navigator.share ? `<button class="knopf" data-action="teilen" data-wert="${esc(link)}">Link teilen</button>` : ''}
      <button class="knopf zweit" data-action="kopieren" data-wert="${esc(code)}">Code kopieren</button>
    </div>
    <p class="klein-text">So klappt es auf jedem Handy: ${esc(name)} öffnet die Webseite, legt sie auf den Home-Bildschirm (iPhone: Teilen, „Zum Home-Bildschirm“) und startet die App von dort. Dann „Ich habe einen Verbindungscode“, „QR-Code scannen“ und die Kamera auf diesen Code halten.</p>`;
}

function einladungsCode(tokenPartner) {
  const c = S.config.sync;
  const obj = { v: 1, o: c.owner, r: c.repo, b: c.branch, p: c.pfad, t: tokenPartner || c.token, rolle: partnerRolle(), name: S.config.partnerName || '', partner: meinName() };
  return 'M1.' + b64url(JSON.stringify(obj));
}
function codeLesen(text) {
  let t = String(text || '').trim();
  const i = t.indexOf('verbinden=');
  if (i >= 0) t = t.slice(i + 'verbinden='.length);
  t = t.replace(/\s/g, '');
  if (!t.startsWith('M1.')) throw new Error('Das sieht nicht wie ein Verbindungscode aus.');
  const obj = JSON.parse(ausB64url(t.slice(3)));
  if (!obj.o || !obj.r || !obj.t || !['sie', 'er'].includes(obj.rolle)) throw new Error('Der Code ist unvollständig.');
  return obj;
}

function periodeSheet(id) {
  const p = (S.eigen.perioden || []).find((x) => x.id === id);
  if (!p) return '<p>Nicht gefunden.</p>';
  return `<h2>Periode bearbeiten</h2>
    <label class="feld"><span>Begonnen am</span><input type="date" id="pe-start" max="${heute()}" value="${esc(p.start)}"></label>
    <label class="feld"><span>Vorbei am (leer lassen, wenn sie noch läuft)</span><input type="date" id="pe-ende" max="${heute()}" value="${esc(p.ende || '')}"></label>
    <p class="fehler" role="alert" id="pe-fehler"></p>
    <div class="knopf-reihe">
      <button class="knopf" data-action="periode-speichern" data-id="${esc(id)}">Speichern</button>
      <button class="knopf zweit gefahr" data-action="periode-loeschen" data-id="${esc(id)}">Löschen</button>
    </div>`;
}
function periodeNeuSheet() {
  return `<h2>Periode nachtragen</h2>
    <label class="feld"><span>Begonnen am</span><input type="date" id="pe-start" max="${heute()}"></label>
    <label class="feld"><span>Vorbei am (optional)</span><input type="date" id="pe-ende" max="${heute()}"></label>
    <p class="fehler" role="alert" id="pe-fehler"></p>
    <button class="knopf" data-action="periode-speichern">Speichern</button>`;
}

/* ---------- QR-Scanner ---------- */
function skriptLaden(src) {
  if (document.querySelector(`script[src="${src}"]`)) return Promise.resolve();
  return new Promise((ok, nein) => {
    const sc = document.createElement('script');
    sc.src = src;
    sc.onload = ok;
    sc.onerror = () => nein(new Error('Laden fehlgeschlagen'));
    document.head.appendChild(sc);
  });
}
let scanStrom = null, scanLaeuft = false;
async function scannerStarten() {
  sheetAuf(`<h2>QR-Code scannen</h2>
    <p class="klein-text">Halte die Kamera auf den QR-Code im anderen Handy.</p>
    <div class="scanner"><video id="scan-video" playsinline muted></video><span class="scan-rahmen"></span></div>
    <p class="fehler" role="alert" id="scan-fehler"></p>`, { art: 'scanner' });
  try {
    if (!navigator.mediaDevices?.getUserMedia) throw Object.assign(new Error(), { name: 'KeineKamera' });
    await skriptLaden('vendor/jsQR.min.js');
    scanStrom = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
    const v = $('#scan-video');
    if (!v) return scannerStoppen();
    v.srcObject = scanStrom;
    await v.play();
    const c = document.createElement('canvas');
    const ctx = c.getContext('2d', { willReadFrequently: true });
    scanLaeuft = true;
    const schritt = () => {
      if (!scanLaeuft) return;
      if (v.readyState >= 2 && v.videoWidth) {
        const f = Math.min(1, 720 / Math.max(v.videoWidth, v.videoHeight));
        c.width = Math.round(v.videoWidth * f);
        c.height = Math.round(v.videoHeight * f);
        ctx.drawImage(v, 0, 0, c.width, c.height);
        const t = jsQR(ctx.getImageData(0, 0, c.width, c.height).data, c.width, c.height, { inversionAttempts: 'dontInvert' });
        if (t && t.data) {
          try {
            codeLesen(t.data);
            scannerStoppen();
            scanErgebnis(t.data);
            return;
          } catch {
            const fe = $('#scan-fehler');
            if (fe) fe.textContent = 'Das ist kein Mausi-Code.';
          }
        }
      }
      requestAnimationFrame(schritt);
    };
    requestAnimationFrame(schritt);
  } catch (e) {
    scannerStoppen();
    const fe = $('#scan-fehler');
    if (fe) fe.textContent = e.name === 'NotAllowedError'
      ? 'Die App darf die Kamera nicht benutzen. Erlaube es in den Einstellungen des Handys oder füge den Code ein.'
      : 'Die Kamera ließ sich nicht starten. Füge den Code stattdessen ein.';
  }
}
function scannerStoppen() {
  scanLaeuft = false;
  if (scanStrom) { scanStrom.getTracks().forEach((t) => t.stop()); scanStrom = null; }
}
function scanErgebnis(text) {
  sheetZu();
  if (UI.scanZiel === 'ob' && UI.ob) {
    UI.ob.code = text;
    UI.ob.schritt = 'code';
    render();
    AKTION['ob-code']();
  } else {
    AKTION.verbinden(null, null, text);
  }
}

/* ---------- Perioden-Logik ---------- */
function periodeStart(datum) {
  const m = modellCache();
  const sie = S.eigen;
  sie.perioden = sie.perioden || [];
  if (sie.perioden.some((p) => !p.geloescht && p.start === datum)) return toast('Ist schon eingetragen.');
  const drin = periodeEcht(m, datum);
  if (drin && drin.ende) return toast('Dieser Tag liegt schon in einer eingetragenen Periode.');
  const t = jetzt();
  const vorher = (sie.perioden || []).filter((p) => !p.geloescht && p.start < datum).sort((a, b) => (a.start < b.start ? -1 : 1)).pop();
  if (vorher && !vorher.ende) {
    const abstand = tageZwischen(vorher.start, datum);
    if (abstand < 10) {
      return toast('Die letzte Periode ist erst ' + abstand + ' Tage her. Bearbeite sie lieber im Kalender.');
    }
    vorher.ende = plus(vorher.start, Math.min((m?.P || 5) - 1, abstand - 1));
    vorher.geaendert = t;
  }
  /* Kurz danach steht schon ein Beginn: dieselbe Periode, sie hat nur früher angefangen */
  const danach = sie.perioden.filter((p) => !p.geloescht && p.start > datum && tageZwischen(datum, p.start) < 10).sort((a, b) => (a.start < b.start ? -1 : 1))[0];
  if (danach) {
    danach.start = datum;
    danach.geaendert = t;
    geaendert();
    return toast(`Beginn auf den ${datumKurz(datum)} geändert.`);
  }
  sie.perioden.push({ id: uid(), start: datum, ende: null, geaendert: t });
  geaendert();
  toast(datum === heute() ? 'Eingetragen. Gute Besserung, falls es zieht.' : 'Periode eingetragen.');
}
function periodeEnde(datum) {
  const sie = S.eigen;
  const p = (sie.perioden || []).filter((x) => !x.geloescht && x.start <= datum && tageZwischen(x.start, datum) <= 14).sort((a, b) => (a.start < b.start ? -1 : 1)).pop();
  if (!p) return toast('Keine Periode davor gefunden.');
  p.ende = datum;
  p.geaendert = jetzt();
  geaendert();
  toast('Periode als beendet eingetragen.');
}

/* Seine Sicherung enthält von ihr nur, was für ihn bestimmt ist: Name und Nachrichten, keine Einträge aus ihrem Kalender */
function nurSichtbaresVonIhr(p) {
  return p ? { rolle: p.rolle, profil: p.profil, nachrichten: p.nachrichten, reaktionen: p.reaktionen } : null;
}

/* ---------- Aktionen ---------- */
/* Warum wurde nichts gefunden? Repo, Token, Branch oder Ordner. Wirft immer eine verständliche Meldung. */
async function vrUrsache(c, mausiToken, vr) {
  const name = `${c.owner}/${c.repo}`;
  const repo = await GH.anfrage('GET', '', { c });
  if (repo.status === 401) throw new GhFehler('Der Token ist ungültig oder abgelaufen.');
  if (repo.status === 404 || repo.status === 403) {
    vr.tokenLink = true;
    throw new GhFehler(mausiToken
      ? `Dein Mausi-Token darf nicht auf „${name}“ zugreifen. Trag unten einen Token ein, der das darf.`
      : `Dieser Token darf nicht auf „${name}“ zugreifen (oder das Repo heißt anders).`);
  }
  if (!repo.ok) throw await ghFehler(repo);
  const ast = await GH.anfrage('GET', '/branches/' + encodeURIComponent(c.branch), { c });
  if (ast.status === 404) {
    const info = await repo.json().catch(() => ({}));
    throw new GhFehler(`Den Branch „${c.branch}“ gibt es in „${name}“ nicht${info.default_branch ? `, er heißt „${info.default_branch}“` : ''}.`);
  }
  const wurzel = await GH.anfrage('GET', '/contents?ref=' + encodeURIComponent(c.branch), { c });
  const ordner = wurzel.ok ? (await wurzel.json().catch(() => [])).filter((f) => f && f.type === 'dir').map((f) => String(f.name)) : [];
  vr.ordnerVorschlag = ordner.filter((n) => /^[\w.-]+$/.test(n)).slice(0, 8);
  throw new GhFehler(ordner.length
    ? `Den Ordner „${c.dir}“ gibt es in „${name}“ nicht. Tipp einen der Ordner unten an.`
    : `In „${name}“ gibt es noch keine Haushalte. Öffne zuerst den Vorratsplaner und synchronisiere ihn.`);
}
function tokenLink(owner) {
  const q = new URLSearchParams({ name: 'Mausi Vorrat', description: 'Mausi darf die Einkaufsliste im Vorratsplaner ergänzen', target_name: owner || '', expires_in: '366', contents: 'write' });
  return 'https://github.com/settings/personal-access-tokens/new?' + q.toString();
}

function einstellungenErneuern() {
  if (sheetOffen() && $('#sheet').dataset.art === 'einstellungen') sheetErneuern(einstellungen());
}
function vrFormular() {
  const vr = (UI.vr = UI.vr || {});
  vr.repo = $('#vr-repo')?.value.trim() ?? vr.repo;
  vr.ordner = $('#vr-ordner')?.value.trim() ?? vr.ordner;
  vr.branch = $('#vr-branch')?.value.trim() ?? vr.branch;
  const feld = $('#vr-token');
  if (feld) vr.token = feld.value.trim() || undefined;
  return vr;
}

const AKTION = {
  'muster-zeigen'() {
    UI.tab = 'kalender';
    render(true);
    setTimeout(() => $('#muster')?.scrollIntoView({ block: 'start', behavior: 'smooth' }), 60);
  },
  rezept(el) {
    const name = el.dataset.name;
    const r = INHALT.rezepte[name];
    if (!r) return;
    UI.einkauf = { name, portionen: r.portionen || 2, vd: null, fehler: '', wahl: null, rezept: true };
    sheetAuf(rezeptSheet(), { art: 'rezept' });
    if (VR.verbunden()) einkaufLaden();
  },
  'ek-neu-laden'() { if (UI.einkauf) { UI.einkauf.fehler = ''; sheetErneuern(rezeptSheet()); einkaufLaden(0); } },
  'ek-portionen'(el) {
    const ek = UI.einkauf;
    if (!ek) return;
    ek.portionen = clamp(ek.portionen + Number(el.dataset.schritt), 1, 12);
    ek.wahl = null;
    sheetErneuern(rezeptSheet());
  },
  async 'ek-ausfuehren'() {
    const ek = UI.einkauf;
    if (!ek || ek.laeuft || !VR.verbunden()) return;
    const zeilen = einkaufZeilen();
    const auswahl = zeilen.filter((z, i) => ek.wahl?.[i] && z.kaufen.menge > 0);
    const mitRezept = ek.rezept !== false;
    if (!auswahl.length && !mitRezept) return;
    ek.laeuft = true;
    ek.schreibFehler = '';
    sheetErneuern(rezeptSheet());
    try {
      await vEintragen(auswahl, mitRezept ? { name: ek.name, ...INHALT.rezepte[ek.name] } : null);
      ek.laeuft = false;
      sheetZu();
      toast(auswahl.length ? `${auswahl.length === 1 ? '1 Sache steht' : auswahl.length + ' Sachen stehen'} jetzt auf eurer Einkaufsliste.` : 'Rezept im Vorratsplaner gespeichert.');
    } catch (e) {
      ek.laeuft = false;
      ek.schreibFehler = e.message || 'Das hat nicht geklappt.';
      if (UI.einkauf === ek && sheetOffen()) sheetErneuern(rezeptSheet());
    }
  },
  lm(el) {
    const chip = el.dataset.chip;
    if (!INHALT.lebensmittel[chip] || !VR.verbunden()) return;
    const lm = (UI.lm = { chip, vd: vorratCache && vorratCache.key === vorratSchluessel() ? vorratCache.daten : null });
    sheetAuf(lmSheetInhalt(), { art: 'lm' });
    vorratLaden(15000).then((vd) => { lm.vd = vd; }, (e) => { lm.ladeFehler = e.message; })
      .finally(() => { if (UI.lm === lm && sheetOffen() && $('#sheet').dataset.art === 'lm') { lm.menge = $('#lm-menge')?.value; sheetErneuern(lmSheetInhalt()); } });
  },
  async 'lm-ausfuehren'() {
    const lm = UI.lm;
    if (!lm || lm.laeuft || !VR.verbunden()) return;
    const z = lebensmittelZutat(lm.chip);
    lm.menge = $('#lm-menge')?.value || '';
    const roh = lm.menge.trim().replace(/\s/g, '');
    const menge = Math.round(parseFloat((/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(roh) ? roh.replace(/\./g, '') : roh).replace(',', '.')) * 1000) / 1000;
    if (!(menge > 0 && menge < 100000)) { lm.fehler = 'Bitte eine Menge eingeben.'; sheetErneuern(lmSheetInhalt()); return; }
    lm.laeuft = true;
    lm.fehler = '';
    sheetErneuern(lmSheetInhalt());
    try {
      await vEintragen([{ ...z, kaufen: { menge: V_ZAEHL.includes(z.einheit) ? Math.ceil(menge) : menge, einheit: z.einheit } }], null);
      lm.laeuft = false;
      sheetZu();
      toast(`${z.name} steht auf eurer Einkaufsliste.`);
    } catch (e) {
      lm.laeuft = false;
      lm.fehler = e.message || 'Das hat nicht geklappt.';
      if (UI.lm === lm && sheetOffen()) sheetErneuern(lmSheetInhalt());
    }
  },
  'vr-einrichten'() {
    sheetAuf(einstellungen(), { art: 'einstellungen' });
    setTimeout(() => $('#es-vorrat')?.scrollIntoView({ block: 'start' }), 60);
  },
  async 'vr-suchen'() {
    const vr = vrFormular();
    if (vr.laeuft) return;
    const teile = (vr.repo || '').replace(/^https?:\/\/github\.com\//i, '').replace(/\.git$/, '').split('/').filter(Boolean);
    const owner = teile.length >= 2 ? teile[0] : S.config.sync?.owner;
    const repo = teile.length >= 2 ? teile[1] : teile[0];
    const token = vr.token || S.config.sync?.token;
    vr.liste = null;
    vr.ordnerVorschlag = null;
    if (!owner || !repo || !/^[\w.-]+$/.test(owner) || !/^[\w.-]+$/.test(repo)) { vr.fehler = 'Bitte das Repo als „name/vorrat-daten“ eintragen.'; return einstellungenErneuern(); }
    if (!token) { vr.fehler = 'Bitte einen Token eintragen.'; return einstellungenErneuern(); }
    const c = { owner, repo, branch: vr.branch || 'main', dir: (vr.ordner || 'haushalte').replace(/^\/+|\/+$/g, ''), token };
    vr.laeuft = true;
    vr.fehler = '';
    einstellungenErneuern();
    vr.tokenLink = false;
    try {
      const r = await GH.anfrage('GET', GH.inhalt(c.dir) + '?ref=' + encodeURIComponent(c.branch), { c });
      if (r.status === 404 || r.status === 403) await vrUrsache(c, !vr.token, vr);
      if (!r.ok) throw await ghFehler(r);
      const j = await r.json();
      if (!Array.isArray(j)) throw new GhFehler(`„${c.dir}“ ist eine Datei, kein Ordner. Im Vorratsplaner heißt der Ordner meist „haushalte“.`);
      const dateien = (Array.isArray(j) ? j : []).filter((f) => f.type === 'file' && /^[\w.-]+\.json$/.test(f.name)).slice(0, 12);
      const liste = [];
      for (const f of dateien) {
        const id = f.name.slice(0, -5);
        let name = id, weg = false;
        try { const d = await GH.lesen(VR.pfad(id, c), null, c); if (d.status === 200) { const j = jsonAus(d.bytes); weg = !!j.removedAt; name = String(j.name || id); } } catch {}
        if (!weg) liste.push({ id, name });
      }
      vr.liste = liste;
      vr.cfg = c;
      vr.eigenerToken = !!vr.token;
    } catch (e) {
      vr.fehler = e.message || 'Das hat nicht geklappt.';
    }
    vr.laeuft = false;
    vr.offen = true;
    einstellungenErneuern();
  },
  'vr-ordner'(el) { const vr = vrFormular(); vr.ordner = el.dataset.ordner; einstellungenErneuern(); AKTION['vr-suchen'](); },
  async 'vr-waehlen'(el) {
    const vr = UI.vr || {};
    const id = el.dataset.id;
    if (!/^[\w.-]+$/.test(id)) return;
    const vorher = S.config.vorrat;
    if (el.dataset.quelle === 'vorrat') {
      const vk = vorratKonfig();
      if (!vk) return;
      S.config.vorrat = { vonVorrat: true, owner: vk.owner, repo: vk.repo, branch: vk.branch, dir: vk.dir, haushalt: id, haushaltName: el.dataset.name };
    } else {
      if (!vr.cfg) return;
      const { token, ...rest } = vr.cfg;
      S.config.vorrat = { ...rest, token: vr.eigenerToken ? token : null, haushalt: id, haushaltName: el.dataset.name };
    }
    vorratCache = null;
    el.disabled = true;
    try {
      await vorratLaden(0);
    } catch (e) {
      S.config.vorrat = vorher;
      vorratCache = null;
      (UI.vr = UI.vr || {}).fehler = e.message || 'Kein Zugriff auf diesen Haushalt.';
      UI.vr.offen = true;
      return einstellungenErneuern();
    }
    speichern();
    UI.vr = null;
    einstellungenErneuern();
    toast(`Mit „${S.config.vorrat.haushaltName}“ verbunden.`);
  },
  'vr-trennen'() {
    delete S.config.vorrat;
    vorratCache = null;
    UI.vr = null;
    speichern();
    einstellungenErneuern();
  },
  tab(el) { UI.tab = el.dataset.tab; if (sheetOffen()) sheetZu(); render(); window.scrollTo({ top: 0 }); },
  einstellungen() { if (S.config?.fertig) sheetAuf(einstellungen(), { art: 'einstellungen' }); },
  'sheet-zu': () => sheetZu(),

  'ob-rolle'(el) { UI.ob.rolle = el.dataset.rolle; UI.ob.schritt = 'namen'; render(); },
  'ob-schritt'(el) { UI.ob.schritt = el.dataset.schritt; UI.ob.fehler = ''; render(); },
  'ob-namen'() {
    const ob = UI.ob;
    ob.name = $('#ob-name').value.trim();
    ob.partner = $('#ob-partner').value.trim();
    S.config = { rolle: ob.rolle, partnerName: ob.partner, sync: null, fertig: false };
    S.eigen = neueDatei(ob.rolle, ob.name);
    speichern();
    ob.schritt = ob.rolle === 'sie' ? 'periode' : 'sync';
    render();
  },
  'ob-periode'() {
    const ob = UI.ob;
    const start = $('#ob-start').value;
    const laenge = clamp(parseInt($('#ob-laenge').value, 10) || 28, 18, 60);
    const dauer = clamp(parseInt($('#ob-dauer').value, 10) || 5, 1, 12);
    if (!start) { ob.fehler = 'Bitte wähle ein Datum. Ungefähr reicht.'; return render(); }
    if (start > heute()) { ob.fehler = 'Das Datum liegt in der Zukunft.'; return render(); }
    ob.fehler = '';
    const t = jetzt();
    S.eigen.zyklus = { laenge, periode: dauer, geaendert: t };
    S.eigen.perioden = (S.eigen.perioden || []).filter((p) => p.start !== start);
    const ende = tageZwischen(start, heute()) >= dauer ? plus(start, dauer - 1) : null;
    S.eigen.perioden.push({ id: uid(), start, ende, geaendert: t });
    speichern();
    ob.schritt = 'freigabe';
    render();
  },
  'ob-freigabe'() {
    S.eigen.freigabe = { ...UI.ob.freigabe, geaendert: jetzt() };
    speichern();
    if (verbunden()) { AKTION['ob-fertig'](); geaendert(); return; }
    UI.ob.schritt = 'sync';
    render();
  },
  'ob-fertig'() { S.config.fertig = true; UI.ob = null; UI.tab = 'heute'; speichern(); render(); if (verbunden()) sync(); },
  async 'ob-code'() {
    const ob = UI.ob;
    ob.code = $('#ob-code')?.value || ob.code;
    if (verbindetGerade) return;
    verbindetGerade = true;
    try {
      const c = codeLesen(ob.code);
      ob.fehler = '';
      ob.rolle = c.rolle;
      S.config = { rolle: c.rolle, partnerName: c.partner || '', sync: { owner: c.o, repo: c.r, branch: c.b || 'main', pfad: c.p || 'daten', token: c.t }, fertig: false };
      S.eigen = neueDatei(c.rolle, c.name || '');
      S.meta = { dirty: false, eigenSha: null, eigenEtag: null, partnerEtag: null, letzterSync: 0, fehler: null, gesehen: {}, zuLoeschen: [] };
      speichern();
      toast('Verbinde …');
      await verbindungPruefen(S.config.sync);
      await syncAbwarten();
      if (UI.syncStatus === 'fehler') throw new Error(S.meta.fehler || 'Synchronisieren hat nicht geklappt.');
      if (c.rolle === 'sie') {
        const hatPerioden = (S.eigen.perioden || []).some((p) => !p.geloescht);
        ob.schritt = hatPerioden ? 'freigabe' : 'periode';
        ob.freigabe = { ...(S.eigen.freigabe || ob.freigabe) };
        ob.partner = c.partner;
        render();
      } else {
        AKTION['ob-fertig']();
      }
    } catch (e) {
      ob.fehler = e.message;
      if (S.config && !S.config.fertig) { S.config.sync = null; speichern(); statusSetzen('aus'); }
      render();
    } finally {
      verbindetGerade = false;
    }
  },

  async verbinden(el, ev, gescannt) {
    const fehler = $('#vb-fehler');
    const codeText = gescannt || $('#vb-code')?.value.trim();
    let c;
    if (verbindetGerade) return;
    verbindetGerade = true;
    const vorher = S.config.sync;
    const vorherPartner = S.partner;
    try {
      if (codeText) {
        const k = codeLesen(codeText);
        if (k.rolle !== rolle()) throw new Error(`Dieser Code ist für ${k.rolle === 'sie' ? 'sie' : 'ihn'} gedacht, nicht für dich.`);
        c = { owner: k.o, repo: k.r, branch: k.b || 'main', pfad: k.p || 'daten', token: k.t };
        if (!S.config.partnerName && k.partner) S.config.partnerName = k.partner;
      } else {
        c = {
          owner: $('#vb-owner').value.trim(), repo: $('#vb-repo').value.trim(), token: $('#vb-token').value.trim(),
          branch: $('#vb-branch').value.trim() || 'main', pfad: ($('#vb-pfad').value.trim() || 'daten').replace(/^\/+|\/+$/g, ''),
        };
        if (!c.owner || !c.repo || !c.token) throw new Error('Bitte Code einfügen oder Name, Repo und Token eintragen.');
      }
      if (fehler) fehler.textContent = 'Prüfe Zugriff …';
      await verbindungPruefen(c);
      const anderesRepo = !vorher || ['owner', 'repo', 'branch', 'pfad'].some((k) => String(vorher[k]).toLowerCase() !== String(c[k]).toLowerCase());
      S.config.sync = c;
      if (anderesRepo) S.partner = null;
      S.meta.eigenSha = null; S.meta.eigenEtag = null; S.meta.partnerEtag = null; S.meta.dirty = true;
      speichern();
      await syncAbwarten();
      if (UI.syncStatus === 'fehler') {
        const meldung = S.meta.fehler || 'Synchronisieren hat nicht geklappt.';
        S.config.sync = vorher;
        S.partner = vorherPartner;
        speichern();
        statusSetzen(verbunden() ? 'fehler' : 'aus');
        throw new Error(meldung);
      }
      toast('Verbunden.');
      if (UI.ob) AKTION['ob-fertig']();
      else if (sheetOffen()) sheetAuf(einstellungen(), { art: 'einstellungen' });
    } catch (e) {
      const f = $('#vb-fehler');
      if (f) f.textContent = e.message;
      else toast(e.message);
    } finally {
      verbindetGerade = false;
    }
  },
  'sync-jetzt': async () => { await sync(); if (sheetOffen() && $('#sheet').dataset.art === 'einstellungen') sheetAuf(einstellungen(), { art: 'einstellungen' }); },
  trennen() {
    if (!confirm('Verbindung auf diesem Gerät trennen? Deine Daten bleiben hier und im Repo erhalten.')) return;
    S.config.sync = null;
    UI.syncStatus = 'aus';
    speichern();
    sheetAuf(einstellungen(), { art: 'einstellungen' });
  },
  einladen() { sheetAuf(einladenSheet('', false), { art: 'einladen' }); },
  'einladen-neu'() {
    const t = $('#einladen-token').value.trim();
    if (!t) { $('#einladen-fehler').textContent = 'Bitte den Token eintragen oder „Meinen Token mitgeben“ wählen.'; return; }
    if (t === S.config.sync.token) { sheetAuf(einladenSheet('', true), { art: 'einladen' }); return; }
    sheetAuf(einladenSheet(t, true), { art: 'einladen' });
  },
  'einladen-eigener'() { sheetAuf(einladenSheet('', true), { art: 'einladen' }); },
  async teilen(el) { try { await navigator.share({ title: 'Mausi', text: 'Hier ist dein Zugang zu unserer Mausi-App:', url: el.dataset.wert }); } catch {} },
  async kopieren(el) { try { await navigator.clipboard.writeText(el.dataset.wert); toast('Kopiert.'); } catch { toast('Kopieren ging nicht. Markiere den Code von Hand.'); } },
  async benachrichtigungen() {
    try { const p = await Notification.requestPermission(); toast(p === 'granted' ? 'Benachrichtigungen sind an.' : 'Nicht erlaubt.'); } catch {}
    sheetAuf(einstellungen(), { art: 'einstellungen' });
  },
  export() {
    const daten = { exportiert: new Date().toISOString(), version: VERSION, eigen: S.eigen, partner: rolle() === 'er' ? nurSichtbaresVonIhr(S.partner) : S.partner };
    const blob = new Blob([JSON.stringify(daten, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `mausi-sicherung-${heute()}.json`;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  },
  async 'alles-loeschen'() {
    if (!confirm('Alle Daten und den Token auf diesem Gerät löschen? Was schon im Repo liegt, bleibt dort.')) return;
    allesGeloescht = true;
    for (const k of ['config', 'eigen', 'partner', 'meta']) LS.del(k);
    try { indexedDB.deleteDatabase('mausi'); } catch {}
    location.hash = '';
    location.reload();
  },

  'periode-start'(el) { periodeStart(el.dataset.datum); if (sheetOffen()) sheetZu(); else render(); },
  'periode-ende'(el) { periodeEnde(el.dataset.datum); if (sheetOffen()) sheetZu(); else render(); },
  'periode-anderer-tag'() {
    sheetAuf(`<h2>Periode eintragen</h2>
      <label class="feld"><span>Datum</span><input type="date" id="at-datum" max="${heute()}" value="${plus(heute(), -1)}"></label>
      <div class="knopf-reihe">
        <button class="knopf" data-action="at-start">Hat begonnen</button>
        <button class="knopf zweit" data-action="at-ende">War vorbei</button>
      </div>`);
  },
  'at-start'() { const d = $('#at-datum').value; if (d && d <= heute()) { periodeStart(d); sheetZu(); } },
  'at-ende'() { const d = $('#at-datum').value; if (d && d <= heute()) { periodeEnde(d); sheetZu(); } },
  'erst-periode'() {
    const d = $('#erst-start').value;
    if (!d || d > heute()) return toast('Bitte ein Datum bis heute wählen.');
    const dauer = S.eigen.zyklus?.periode || 5;
    S.eigen.perioden = S.eigen.perioden || [];
    S.eigen.perioden.push({ id: uid(), start: d, ende: tageZwischen(d, heute()) >= dauer ? plus(d, dauer - 1) : null, geaendert: jetzt() });
    geaendert();
    render();
  },
  'periode-bearbeiten'(el) { sheetAuf(periodeSheet(el.dataset.id)); },
  'periode-nachtragen'() { sheetAuf(periodeNeuSheet()); },
  'periode-speichern'(el) {
    const start = $('#pe-start').value;
    const ende = $('#pe-ende').value || null;
    const f = $('#pe-fehler');
    if (!start) { f.textContent = 'Bitte ein Startdatum wählen.'; return; }
    if (start > heute() || (ende && ende > heute())) { f.textContent = 'Daten in der Zukunft gehen nicht.'; return; }
    if (ende && ende < start) { f.textContent = 'Das Ende liegt vor dem Beginn.'; return; }
    if (ende && tageZwischen(start, ende) > 14) { f.textContent = 'Länger als 15 Tage? Bitte prüfe die Daten.'; return; }
    const id = el.dataset.id;
    const andere = (S.eigen.perioden || []).find((p) => !p.geloescht && p.start === start && p.id !== id);
    if (andere) { f.textContent = 'An diesem Tag beginnt schon eine Periode.'; return; }
    if (id) {
      const p = S.eigen.perioden.find((x) => x.id === id);
      Object.assign(p, { start, ende, geaendert: jetzt() });
    } else {
      S.eigen.perioden = S.eigen.perioden || [];
      S.eigen.perioden.push({ id: uid(), start, ende, geaendert: jetzt() });
    }
    geaendert();
    sheetZu();
    toast('Gespeichert.');
  },
  'periode-loeschen'(el) {
    if (!confirm('Diese Periode löschen?')) return;
    const p = S.eigen.perioden.find((x) => x.id === el.dataset.id);
    if (p) { p.geloescht = true; p.geaendert = jetzt(); }
    geaendert();
    sheetZu();
  },

  checkin(el) {
    const d = el.dataset.datum, f = el.dataset.feld, v = Number(el.dataset.wert);
    const e = (S.eigen.eintraege[d] = S.eigen.eintraege[d] || {});
    e[f] = e[f] === v ? null : v;
    if (e[f] === null) delete e[f];
    e.geaendert = jetzt();
    geaendert();
    nachEintrag(d, f === 'lh');
  },
  symptom(el) {
    const d = el.dataset.datum, s = el.dataset.wert;
    const e = (S.eigen.eintraege[d] = S.eigen.eintraege[d] || {});
    const alt = nurTexte(e.symptome);
    e.symptome = alt.includes(s) ? alt.filter((x) => x !== s) : [...alt, s];
    e.geaendert = jetzt();
    geaendert();
    nachEintrag(d);
  },
  gew(el) {
    const d = el.dataset.datum, id = el.dataset.wert;
    const e = (S.eigen.eintraege[d] = S.eigen.eintraege[d] || {});
    const alt = nurTexte(e.gewohnheiten);
    e.gewohnheiten = alt.includes(id) ? alt.filter((x) => x !== id) : [...alt, id];
    if (!e.gewohnheiten.length) delete e.gewohnheiten;
    e.geaendert = jetzt();
    geaendert();
    nachEintrag(d);
  },
  schlaf(el) {
    const d = el.dataset.datum, schritt = Number(el.dataset.wert);
    const e = (S.eigen.eintraege[d] = S.eigen.eintraege[d] || {});
    const v = typeof e.schlaf === 'number' ? Math.round((e.schlaf + schritt) * 2) / 2 : 7;
    if (v <= 0) delete e.schlaf;
    else e.schlaf = Math.min(14, v);
    e.geaendert = jetzt();
    geaendert();
    nachEintrag(d);
  },
  eintragen(el) {
    UI.ein = { datum: el.dataset.datum || heute(), anpassen: false };
    sheetAuf(eintragenInhalt(UI.ein.datum), { art: 'eintragen' });
  },
  'ein-tag'(el) {
    if (!UI.ein || el.disabled) return;
    UI.ein.datum = el.dataset.datum;
    sheetErneuern(eintragenInhalt(UI.ein.datum));
    const k = $('.sheet-karte'); if (k) k.scrollTop = 0;
  },
  rueckblick(el) {
    const [y, q] = (el.dataset.q || '').split('-Q').map(Number);
    UI.rb = Number.isInteger(y) && q >= 1 && q <= 4 ? { y, q: q - 1 } : quartalVon(heute());
    const gr = quartalGrenzen(UI.rb);
    if (gr.bis < heute() && LS.get('rueckblickGesehen', '') < gr.key) LS.set('rueckblickGesehen', gr.key);
    sheetAuf(rueckblickInhalt(UI.rb), { art: 'rueckblick' });
  },
  'rb-q'(el) {
    if (!UI.rb || el.disabled) return;
    UI.rb = quartalPlus(UI.rb, Number(el.dataset.schritt));
    sheetErneuern(rueckblickInhalt(UI.rb));
    const k = $('.sheet-karte'); if (k) k.scrollTop = 0;
  },
  'ein-anpassen'() { if (!UI.ein) return; UI.ein.anpassen = !UI.ein.anpassen; sheetErneuern(eintragenInhalt(UI.ein.datum)); },
  'gew-aktiv'(el) {
    const id = el.dataset.wert;
    gewohnheitenSetzen((n) => { n.aktiv = n.aktiv.includes(id) ? n.aktiv.filter((x) => x !== id) : [...n.aktiv, id]; });
    sheetErneuern(eintragenInhalt(UI.ein.datum));
  },
  'gew-neu'() {
    const name = ($('#gew-neu')?.value || '').trim().slice(0, 30);
    if (!name) return;
    if (meineGewohnheiten().alle.some((x) => x.name.toLowerCase() === name.toLowerCase())) { toast('Die gibt es schon.'); return; }
    const id = 'e-' + uid();
    gewohnheitenSetzen((n) => { n.eigene.push({ id, name }); n.aktiv.push(id); });
    sheetErneuern(eintragenInhalt(UI.ein.datum));
  },
  'gew-weg'(el) {
    const id = el.dataset.wert;
    gewohnheitenSetzen((n) => { n.eigene = n.eigene.filter((x) => x.id !== id); n.aktiv = n.aktiv.filter((x) => x !== id); });
    sheetErneuern(eintragenInhalt(UI.ein.datum));
  },
  'ein-fertig'() {
    const d = UI.ein?.datum;
    sheetZu();
    if (d === heute() && UI.tab === 'heute') setTimeout(() => $('#gehoert')?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 260);
  },
  wunsch(el) {
    const x = el.dataset.wert;
    const w = S.eigen.wunsch && S.eigen.wunsch.datum === heute() ? S.eigen.wunsch : { datum: heute(), liste: [], text: '' };
    const alt = nurTexte(w.liste);
    w.liste = alt.includes(x) ? alt.filter((y) => y !== x) : [...alt, x];
    w.geaendert = jetzt();
    S.eigen.wunsch = w;
    geaendert();
    el.classList.toggle('an');
    el.setAttribute('aria-pressed', el.classList.contains('an'));
  },

  tag(el) { sheetAuf(tagSheet(el.dataset.datum)); },
  monat(el) {
    const [y, m] = UI.monat.split('-').map(Number);
    const d = new Date(y, m - 1 + Number(el.dataset.schritt), 1);
    UI.monat = `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
    render();
  },
  'monat-heute'() { UI.monat = heute().slice(0, 7); render(); },
  'essen-phase'(el) { UI.essenPhase = el.dataset.phase; render(); },
  'phase-oeffnen'(el) {
    if (el.dataset.ziel === 'essen') UI.essenPhase = el.dataset.phase;
    else UI.tippsPhase = el.dataset.phase;
    UI.tab = el.dataset.ziel;
    render();
    window.scrollTo({ top: 0 });
  },
  'wissen-prognose'() { UI.tab = 'wissen'; UI.wissenFilter = 'alle'; render(); const k = $('#karte-prognose'); if (k) k.scrollIntoView({ block: 'start' }); },
  scannen(el) { UI.scanZiel = el.dataset.ziel; scannerStarten(); },
  'tipps-phase'(el) { UI.tippsPhase = el.dataset.phase; render(); },
  'wissen-filter'(el) { UI.wissenFilter = el.dataset.wert; render(); },

  gruss(el) { UI.entwurf = el.dataset.wert; UI.tab = 'post'; render(); $('#entwurf')?.focus(); },
  'gruss-vorlage'(el) { UI.entwurf = el.dataset.wert; const t = $('#entwurf'); if (t) { t.value = UI.entwurf; t.focus(); } },
  'foto-weg'() { if (UI.entwurfFoto) URL.revokeObjectURL(UI.entwurfFoto.url); UI.entwurfFoto = null; render(true); },
  async senden() {
    const text = ($('#entwurf')?.value || UI.entwurf || '').trim().slice(0, 1000);
    const foto = UI.entwurfFoto;
    if (!text && !foto) return;
    const t = jetzt();
    const id = uid();
    const n = { id, text, foto: null, erstellt: t, geaendert: t };
    if (foto) {
      const pfad = `${S.config.sync?.pfad || 'daten'}/fotos/${id}.jpg`;
      await DB.set('ausstehend', pfad, foto.blob);
      fotoUrls.set(pfad, foto.url);
      n.foto = pfad;
      n.ausstehend = true;
      S.meta.ausstehend = [...(S.meta.ausstehend || []), pfad];
    }
    S.eigen.nachrichten = [...(S.eigen.nachrichten || []), n];
    UI.entwurf = '';
    UI.entwurfFoto = null;
    const ta = $('#entwurf');
    if (ta) { ta.value = ''; ta.blur(); }
    geaendert();
    render(true);
    if (!verbunden()) toast('Gespeichert. Kommt an, sobald die App verbunden ist.');
  },
  herz(el) {
    const id = el.dataset.id;
    S.eigen.reaktionen = S.eigen.reaktionen || {};
    const r = S.eigen.reaktionen[id];
    S.eigen.reaktionen[id] = { herz: !(r && r.herz), geaendert: jetzt() };
    geaendert();
    render();
  },
  'post-loeschen'(el) {
    if (!confirm('Nachricht löschen? Sie verschwindet auch bei ' + partnerName() + '.')) return;
    const n = S.eigen.nachrichten.find((x) => x.id === el.dataset.id);
    if (!n) return;
    if (n.foto) {
      S.meta.zuLoeschen = [...(S.meta.zuLoeschen || []), n.foto];
      S.meta.ausstehend = (S.meta.ausstehend || []).filter((p) => p !== n.foto);
      DB.del('ausstehend', n.foto);
    }
    Object.assign(n, { geloescht: true, text: '', foto: null, geaendert: jetzt() });
    geaendert();
    render();
  },
  'foto-gross'(el) { if (el.src && el.src.startsWith('blob:')) sheetAuf(`<img class="foto-gross" src="${esc(el.src)}" alt="Foto">`, { art: 'foto' }); },
};

const blattArt = () => (!$('#sheet').hidden && $('#sheet').classList.contains('auf') ? $('#sheet').dataset.art : '');
function nachEintrag(d, modellGeaendert) {
  if (blattArt() === 'eintragen') einAktualisieren(d);
  else if (modellGeaendert && !blattArt()) { const y = window.scrollY; render(true); window.scrollTo(0, y); return; }
  else checkinNeu(d);
  if (d === heute() && !blattArt()) tippsNeu();
}
function einAktualisieren(datum) {
  const root = $('#sheet-inhalt .ein');
  if (!root) return;
  const e = S.eigen.eintraege?.[datum] || {};
  const setz = (b, an) => { b.classList.toggle('an', an); b.setAttribute(b.getAttribute('role') === 'radio' ? 'aria-checked' : 'aria-pressed', String(an)); };
  root.querySelectorAll('[data-action=checkin]').forEach((b) => setz(b, e[b.dataset.feld] === Number(b.dataset.wert)));
  const sym = nurTexte(e.symptome), gew = nurTexte(e.gewohnheiten);
  root.querySelectorAll('[data-action=symptom]').forEach((b) => setz(b, sym.includes(b.dataset.wert)));
  root.querySelectorAll('[data-action=gew]').forEach((b) => setz(b, gew.includes(b.dataset.wert)));
  const sw = root.querySelector('.schlaf-wert');
  if (sw) sw.textContent = typeof e.schlaf === 'number' ? String(e.schlaf).replace('.', ',') + ' h' : '– h';
  root.querySelectorAll('.w-tag').forEach((b) => b.classList.toggle('voll', hatInhalt(S.eigen.eintraege?.[b.dataset.datum])));
}
function checkinNeu(datum) {
  const alt = $('#inhalt #checkin');
  if (!alt) return render();
  const tmp = document.createElement('div');
  tmp.innerHTML = checkinBlock(datum);
  alt.replaceWith(tmp.firstElementChild);
  const g = $('#inhalt #gehoert');
  if (g || datum === heute()) {
    const t2 = document.createElement('div');
    t2.innerHTML = gehoertBlock(datum) || '<div id="gehoert" hidden></div>';
    if (g) g.replaceWith(t2.firstElementChild);
    else $('#inhalt #checkin')?.after(t2.firstElementChild);
  }
}

/* ---------- Ereignisse ---------- */
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-action]');
  if (!el) return;
  const fn = AKTION[el.dataset.action];
  if (!fn) return;
  e.preventDefault();
  fn(el, e);
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && sheetOffen()) sheetZu(); });
document.addEventListener('toggle', (e) => { if (e.target.classList?.contains('eisprung-zeichen')) UI.zeichenOffen = e.target.open; }, true);

let tippTimer = null;
document.addEventListener('input', (e) => {
  const el = e.target;
  const f = el.dataset?.feld;
  if (!f) return;
  if (f === 'temp' || f === 'ek-wahl') return;
  if (f === 'entwurf') {
    UI.entwurf = el.value;
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 160) + 'px';
    return;
  }
  clearTimeout(tippTimer);
  tippTimer = setTimeout(() => feldSpeichern(el), 400);
});
document.addEventListener('change', (e) => {
  const el = e.target;
  if (el.id === 'foto-input' && el.files?.[0]) return fotoGewaehlt(el.files[0]);
  if (el.dataset?.feld === 'ek-wahl' && UI.einkauf?.wahl) { UI.einkauf.wahl[Number(el.dataset.i)] = el.checked; return sheetErneuern(rezeptSheet()); }
  if (el.id === 'ek-rezept' && UI.einkauf) { UI.einkauf.rezept = el.checked; return sheetErneuern(rezeptSheet()); }
  if (el.dataset?.feld) feldSpeichern(el);
});

function feldSpeichern(el) {
  const f = el.dataset.feld;
  const t = jetzt();
  if (f === 'notiz') {
    const d = el.dataset.datum;
    const e = (S.eigen.eintraege[d] = S.eigen.eintraege[d] || {});
    if ((e.notiz || '') === el.value) return;
    e.notiz = el.value.slice(0, 2000);
    e.geaendert = t;
    geaendert();
  } else if (f === 'temp') {
    const d = el.dataset.datum;
    const roh = el.value.trim().replace(',', '.');
    const e = (S.eigen.eintraege[d] = S.eigen.eintraege[d] || {});
    if (roh === '') { if (typeof e.temp !== 'number') return; delete e.temp; }
    else {
      const v = Math.round(parseFloat(roh) * 100) / 100;
      if (!(v >= 35 && v <= 38.5)) { el.setCustomValidity('Zwischen 35 und 38,5 °C'); el.reportValidity(); return; }
      el.setCustomValidity('');
      if (e.temp === v) return;
      e.temp = v;
    }
    e.geaendert = t;
    geaendert();
    if ($('#sheet').hidden) render();
  } else if (f === 'wunsch-text') {
    const w = S.eigen.wunsch && S.eigen.wunsch.datum === heute() ? S.eigen.wunsch : { datum: heute(), liste: [], text: '' };
    if (w.text === el.value) return;
    w.text = el.value.slice(0, 140);
    w.geaendert = t;
    S.eigen.wunsch = w;
    geaendert();
  } else if (f === 'ob-frei') {
    UI.ob.freigabe[el.dataset.key] = el.checked;
  } else if (f === 'es-frei') {
    S.eigen.freigabe = { ...(S.eigen.freigabe || {}), [el.dataset.key]: el.checked, geaendert: t };
    geaendert();
  } else if (f === 'es-name') {
    S.eigen.profil = { ...S.eigen.profil, name: el.value.trim(), geaendert: t };
    geaendert();
  } else if (f === 'es-partner') {
    S.config.partnerName = el.value.trim();
    speichern();
  } else if (f === 'es-laenge' || f === 'es-periode') {
    const z = { ...(S.eigen.zyklus || { laenge: 28, periode: 5 }) };
    if (f === 'es-laenge') z.laenge = clamp(parseInt(el.value, 10) || 28, 18, 60);
    else z.periode = clamp(parseInt(el.value, 10) || 5, 1, 12);
    z.geaendert = t;
    S.eigen.zyklus = z;
    geaendert();
  }
}

async function fotoGewaehlt(file) {
  try {
    toast('Foto wird vorbereitet …');
    const blob = await bildVerkleinern(file);
    if (UI.entwurfFoto) URL.revokeObjectURL(UI.entwurfFoto.url);
    UI.entwurfFoto = { blob, url: URL.createObjectURL(blob) };
    UI.entwurf = $('#entwurf')?.value || UI.entwurf;
    render(true);
  } catch (e) {
    toast('Das Foto ließ sich nicht öffnen.');
  }
}

async function bildVerkleinern(file) {
  let quelle;
  try { quelle = await createImageBitmap(file, { imageOrientation: 'from-image' }); }
  catch {
    quelle = await new Promise((ok, nein) => { const img = new Image(); img.onload = () => ok(img); img.onerror = nein; img.src = URL.createObjectURL(file); });
  }
  const w0 = quelle.width, h0 = quelle.height;
  let max = 1600, q = 0.82, blob = null;
  for (let i = 0; i < 5; i++) {
    const s = Math.min(1, max / Math.max(w0, h0));
    const c = document.createElement('canvas');
    c.width = Math.round(w0 * s);
    c.height = Math.round(h0 * s);
    c.getContext('2d').drawImage(quelle, 0, 0, c.width, c.height);
    blob = await new Promise((ok) => c.toBlob(ok, 'image/jpeg', q));
    if (blob && blob.size < 650000) break;
    max = Math.round(max * 0.8);
    q = Math.max(0.6, q - 0.06);
  }
  return blob;
}

/* ---------- Fotos: Speicher und Anzeige ---------- */
const DB = {
  _db: null,
  open() {
    if (this._db) return this._db;
    this._db = new Promise((ok, nein) => {
      const r = indexedDB.open('mausi', 1);
      r.onupgradeneeded = () => { r.result.createObjectStore('fotos'); r.result.createObjectStore('ausstehend'); };
      r.onsuccess = () => ok(r.result);
      r.onerror = () => nein(r.error);
    });
    return this._db;
  },
  async tx(store, modus, fn) {
    const db = await this.open();
    return new Promise((ok, nein) => {
      const t = db.transaction(store, modus);
      const r = fn(t.objectStore(store));
      t.oncomplete = () => ok(r && r.result);
      t.onerror = () => nein(t.error);
    });
  },
  get(s, k) { return this.tx(s, 'readonly', (st) => st.get(k)).catch(() => null); },
  set(s, k, v) { return this.tx(s, 'readwrite', (st) => st.put(v, k)).catch(() => null); },
  del(s, k) { return this.tx(s, 'readwrite', (st) => st.delete(k)).catch(() => null); },
};
const fotoUrls = new Map();
const fotoLaedt = new Map();
async function fotoUrl(pfad) {
  if (fotoUrls.has(pfad)) return fotoUrls.get(pfad);
  if (fotoLaedt.has(pfad)) return fotoLaedt.get(pfad);
  const p = (async () => {
    let blob = (await DB.get('fotos', pfad)) || (await DB.get('ausstehend', pfad));
    if (!blob && verbunden()) {
      const r = await GH.lesen(pfad);
      if (r.status === 200) { blob = new Blob([r.bytes], { type: 'image/jpeg' }); await DB.set('fotos', pfad, blob); }
    }
    if (!blob) return null;
    const url = URL.createObjectURL(blob);
    fotoUrls.set(pfad, url);
    return url;
  })().finally(() => fotoLaedt.delete(pfad));
  fotoLaedt.set(pfad, p);
  return p;
}
function fotosEinsetzen() {
  for (const img of $$('img[data-foto]')) {
    if (img.src) continue;
    img.classList.add('laedt');
    fotoUrl(img.dataset.foto).then((u) => { if (u) { img.src = u; img.classList.remove('laedt'); } else img.classList.add('fehlt'); }).catch(() => img.classList.add('fehlt'));
  }
}

/* ---------- GitHub ---------- */
class GhFehler extends Error {}
async function ghFehler(r) {
  let detail = '';
  try { detail = (await r.json()).message || ''; } catch {}
  const msg = {
    401: 'Der Token ist ungültig oder abgelaufen. Erstelle einen neuen und verbinde neu.',
    403: /rate limit/i.test(detail) ? 'GitHub bremst gerade (zu viele Anfragen). In ein paar Minuten geht es wieder.' : 'Der Token hat keinen Zugriff. Prüfe „Contents: Read and write“ für dieses Repo.',
    404: 'Repo nicht gefunden, oder der Token hat keinen Zugriff darauf.',
  }[r.status] || `GitHub meldet Fehler ${r.status}${detail ? ': ' + detail : ''}.`;
  return new GhFehler(msg);
}
const GH = {
  cfg(c) { return c || S.config.sync; },
  basis(c) { c = this.cfg(c); return `https://api.github.com/repos/${encodeURIComponent(c.owner)}/${encodeURIComponent(c.repo)}`; },
  async anfrage(methode, pfad, { body, kopf, c } = {}) {
    c = this.cfg(c);
    try {
      return await fetch(this.basis(c) + pfad, {
        method: methode,
        cache: 'no-store',
        headers: { Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + c.token, 'X-GitHub-Api-Version': '2022-11-28', ...(kopf || {}) },
        body: body ? JSON.stringify(body) : undefined,
      });
    } catch (e) {
      throw new GhFehler(navigator.onLine === false ? 'Kein Internet. Die App synchronisiert, sobald du wieder online bist.' : 'GitHub ist gerade nicht erreichbar.');
    }
  },
  inhalt(p) { return '/contents/' + p.split('/').map(encodeURIComponent).join('/'); },
  async lesen(p, etag, c) {
    c = this.cfg(c);
    const r = await this.anfrage('GET', this.inhalt(p) + '?ref=' + encodeURIComponent(c.branch), { kopf: etag ? { 'If-None-Match': etag } : {}, c });
    if (r.status === 304) return { status: 304 };
    if (r.status === 404) return { status: 404 };
    if (!r.ok) throw await ghFehler(r);
    const j = await r.json();
    let bytes;
    if (j.content && j.encoding === 'base64') bytes = b64zuBytes(j.content);
    else {
      const roh = await this.anfrage('GET', this.inhalt(p) + '?ref=' + encodeURIComponent(c.branch), { kopf: { Accept: 'application/vnd.github.raw' }, c });
      if (!roh.ok) throw await ghFehler(roh);
      bytes = new Uint8Array(await roh.arrayBuffer());
    }
    return { status: 200, sha: j.sha, etag: r.headers.get('ETag'), bytes };
  },
  async schreiben(p, bytes, sha, nachricht, c) {
    c = this.cfg(c);
    const body = { message: nachricht, content: bytesZuB64(bytes), branch: c.branch };
    if (sha) body.sha = sha;
    const r = await this.anfrage('PUT', this.inhalt(p), { body, c });
    if (r.status === 409 || r.status === 422) return { konflikt: true };
    if (!r.ok) throw await ghFehler(r);
    const j = await r.json();
    return { sha: j.content?.sha };
  },
  async loeschen(p, nachricht) {
    const c = this.cfg();
    const info = await this.anfrage('GET', this.inhalt(p) + '?ref=' + encodeURIComponent(c.branch));
    if (info.status === 404) return;
    if (!info.ok) throw await ghFehler(info);
    const j = await info.json();
    const r = await this.anfrage('DELETE', this.inhalt(p), { body: { message: nachricht, sha: j.sha, branch: c.branch } });
    if (!r.ok && r.status !== 404) throw await ghFehler(r);
  },
};

async function verbindungPruefen(c) {
  const r = await GH.anfrage('GET', '', { c });
  if (!r.ok) throw await ghFehler(r);
  const repo = await r.json();
  if (repo.private === false) throw new GhFehler('Achtung: Dieses Repo ist öffentlich. Eure Daten wären für alle sichtbar. Nimm ein privates Repo.');
  const b = await GH.anfrage('GET', '/branches/' + encodeURIComponent(c.branch), { c });
  if (b.status === 404) {
    const haupt = repo.default_branch || 'main';
    if (haupt === c.branch) throw new GhFehler('Das Repo ist noch leer. Lege auf GitHub zuerst eine README an.');
    const ref = await GH.anfrage('GET', '/git/ref/heads/' + encodeURIComponent(haupt), { c });
    if (!ref.ok) throw new GhFehler('Das Repo ist noch leer. Lege auf GitHub zuerst eine README an.');
    const sha = (await ref.json()).object.sha;
    const neu = await GH.anfrage('POST', '/git/refs', { c, body: { ref: 'refs/heads/' + c.branch, sha } });
    if (!neu.ok && neu.status !== 422) throw await ghFehler(neu);
  } else if (!b.ok) {
    throw await ghFehler(b);
  }
  return true;
}

/* ---------- Sync ---------- */
function nachZeit(a, b) {
  if (!a) return b;
  if (!b) return a;
  return (b.geaendert || 0) > (a.geaendert || 0) ? b : a;
}
function listeMerge(a = [], b = []) {
  const m = new Map();
  for (const x of [...(a || []), ...(b || [])]) if (x && x.id) m.set(x.id, nachZeit(m.get(x.id), x));
  return [...m.values()];
}
function mapMerge(a = {}, b = {}) {
  const o = { ...(a || {}) };
  for (const [k, v] of Object.entries(b || {})) o[k] = nachZeit(o[k], v);
  return o;
}
function maxMerge(a = {}, b = {}) {
  const o = { ...(a || {}) };
  for (const [k, v] of Object.entries(b || {})) o[k] = Math.max(o[k] || 0, v || 0);
  return o;
}
function zusammenfuehren(lokal, remote) {
  if (!lokal) return remote;
  if (!remote) return lokal;
  const o = { ...remote, ...lokal };
  o.profil = nachZeit(lokal.profil, remote.profil);
  o.nachrichten = listeMerge(lokal.nachrichten, remote.nachrichten).sort((a, b) => a.erstellt - b.erstellt);
  o.gelesen = maxMerge(lokal.gelesen, remote.gelesen);
  o.reaktionen = mapMerge(lokal.reaktionen, remote.reaktionen);
  if (o.rolle === 'sie') {
    o.perioden = listeMerge(lokal.perioden, remote.perioden);
    o.eintraege = mapMerge(lokal.eintraege, remote.eintraege);
    o.zyklus = nachZeit(lokal.zyklus, remote.zyklus);
    o.freigabe = nachZeit(lokal.freigabe, remote.freigabe);
    o.wunsch = nachZeit(lokal.wunsch, remote.wunsch);
    o.gewohnheitenListe = nachZeit(lokal.gewohnheitenListe, remote.gewohnheitenListe);
  }
  return o;
}

let syncLaeuft = false, syncNochmal = false, syncTimer = null, verbindetGerade = false;
/* Wartet, bis ein laufender Sync fertig ist, und synchronisiert dann selbst */
async function syncAbwarten() {
  clearTimeout(syncTimer);
  while (syncLaeuft) await new Promise((ok) => setTimeout(ok, 100));
  await sync();
}
function syncBald() {
  if (!verbunden()) return;
  clearTimeout(syncTimer);
  syncTimer = setTimeout(sync, 1500);
}
function statusSetzen(s) {
  UI.syncStatus = s;
  kopfAktualisieren();
  const z = $('.sync-zeile');
  if (z) z.dataset.status = s;
}

async function sync() {
  if (allesGeloescht) return;
  if (!verbunden()) { statusSetzen('aus'); return; }
  if (syncLaeuft) { syncNochmal = true; return; }
  syncLaeuft = true;
  statusSetzen('laeuft');
  let partnerNeu = false;
  try {
    await fotosHochladen();
    await eigeneDatei();
    partnerNeu = await partnerDatei();
    await fotosLoeschen();
    S.meta.fehler = null;
    S.meta.letzterSync = jetzt();
    statusSetzen('ok');
  } catch (e) {
    console.warn(e);
    const neu = UI.syncStatus !== 'fehler' || S.meta.fehler !== e.message;
    S.meta.fehler = e.message;
    statusSetzen('fehler');
    if (neu && S.config?.fertig && !verbindetGerade) toast(e.message);
  } finally {
    speichern();
    syncLaeuft = false;
    if (syncNochmal) { syncNochmal = false; setTimeout(sync, 300); }
  }
  if (!S.config?.fertig) return;
  if (!sheetOffen()) render();
  else if (partnerNeu) $('#tabs').innerHTML = tabs();
}

function commitText() {
  return `${meinName() || (rolle() === 'sie' ? 'Sie' : 'Er')}: Aktualisierung`;
}

async function eigeneDatei() {
  const pfad = dateiPfad(rolle());
  for (let versuch = 0; versuch < 4; versuch++) {
    const res = await GH.lesen(pfad, S.meta.eigenEtag);
    let remote = null;
    let sha = S.meta.eigenSha;
    if (res.status === 304) {
      if (!S.meta.dirty) return;
    } else if (res.status === 404) {
      sha = null;
    } else {
      remote = jsonAus(res.bytes);
      sha = res.sha;
      S.meta.eigenSha = sha;
      S.meta.eigenEtag = res.etag;
      S.eigen = zusammenfuehren(S.eigen, remote);
      if (stabil(S.eigen) === stabil(remote)) { S.meta.dirty = false; return; }
    }
    const w = await GH.schreiben(pfad, textZuBytes(JSON.stringify(S.eigen, null, 1)), sha, commitText());
    if (w.konflikt) { S.meta.eigenEtag = null; await new Promise((ok) => setTimeout(ok, 700 * (versuch + 1))); continue; }
    S.meta.eigenSha = w.sha;
    S.meta.eigenEtag = null;
    S.meta.dirty = false;
    return;
  }
  throw new GhFehler('Speichern kollidierte mehrmals. Versuch es gleich noch einmal.');
}

async function partnerDatei() {
  const res = await GH.lesen(dateiPfad(partnerRolle()), S.meta.partnerEtag);
  if (res.status === 304) return false;
  if (res.status === 404) return false;
  const neu = jsonAus(res.bytes);
  neueNachrichtenMelden(neu);
  S.partner = neu;
  S.meta.partnerEtag = res.etag;
  return true;
}

function neueNachrichtenMelden(neu) {
  S.meta.gesehen = S.meta.gesehen || {};
  const ersteMal = !S.partner;
  const frische = (neu.nachrichten || []).filter((n) => !n.geloescht && !S.meta.gesehen[n.id]);
  for (const n of frische) S.meta.gesehen[n.id] = 1;
  if (ersteMal || !frische.length) return;
  const name = neu.profil?.name || partnerName();
  const n = frische[frische.length - 1];
  const text = n.text || (n.foto ? 'hat dir ein Foto geschickt' : 'Neue Nachricht');
  if (UI.tab !== 'post' || document.hidden) toast(`${name}: ${text.slice(0, 80)}`);
  try {
    if ('Notification' in window && Notification.permission === 'granted' && document.hidden) {
      navigator.serviceWorker?.ready.then((reg) => reg.showNotification(name, { body: text.slice(0, 120), icon: 'icons/icon-192.png', tag: 'mausi-post' }))
        .catch(() => new Notification(name, { body: text.slice(0, 120) }));
    }
  } catch {}
}

async function fotosHochladen() {
  const liste = S.meta.ausstehend || [];
  for (const pfad of [...liste]) {
    const blob = await DB.get('ausstehend', pfad);
    if (blob) {
      const bytes = new Uint8Array(await blob.arrayBuffer());
      /* Ein Konflikt heißt: Das Foto liegt schon im Repo (z. B. nach einem abgebrochenen Sync), oder es hat gerade jemand anders gespeichert.
         Darum nachsehen und notfalls noch einmal versuchen. */
      for (let versuch = 0; ; versuch++) {
        const w = await GH.schreiben(pfad, bytes, null, commitText() + ' (Foto)');
        if (!w.konflikt || (await GH.lesen(pfad)).status === 200) break;
        if (versuch >= 3) throw new GhFehler('Das Foto ist noch nicht hochgeladen. Die App versucht es gleich noch einmal.');
        await new Promise((ok) => setTimeout(ok, 700 * (versuch + 1)));
      }
      await DB.set('fotos', pfad, blob);
      await DB.del('ausstehend', pfad);
    }
    S.meta.ausstehend = (S.meta.ausstehend || []).filter((p) => p !== pfad);
    for (const n of S.eigen.nachrichten || []) if (n.foto === pfad && n.ausstehend) delete n.ausstehend;
    speichern();
  }
}
async function fotosLoeschen() {
  const liste = S.meta.zuLoeschen || [];
  for (const pfad of [...liste]) {
    await GH.loeschen(pfad, commitText() + ' (Foto gelöscht)');
    await DB.del('fotos', pfad);
    S.meta.zuLoeschen = (S.meta.zuLoeschen || []).filter((p) => p !== pfad);
    speichern();
  }
}

/* ---------- Vorratsplaner ----------
   Mausi schreibt in die Haushalts-Datei des Vorratsplaners (Repo „vorrat-daten“):
   nur Einkaufsliste, Artikel und Rezepte, nach denselben Regeln wie die Vorrat-App selbst
   (jeder Eintrag mit ID und Zeitstempel, die Vorrat-App führt es beim nächsten Sync zusammen).
   Zyklusdaten landen dort nie. */
const V_BASIS = { g: ['g', 1], kg: ['g', 1000], ml: ['ml', 1], l: ['ml', 1000] };
const V_ZAEHL = ['Stk', 'Pkg', 'Dose', 'Becher', 'Glas', 'Flasche', 'Bund', 'Portion'];
const vBasis = (u) => (V_BASIS[u] ? V_BASIS[u][0] : u);
const vZuBasis = (q, u) => (V_BASIS[u] ? q * V_BASIS[u][1] : q);
const vVonBasis = (v, u) => (V_BASIS[u] ? v / V_BASIS[u][1] : v);
const vPasst = (a, b) => vBasis(a) === vBasis(b);
const vRund = (n) => Math.round(n * 1000) / 1000;
const vNorm = (x) => String(x || '').trim().toLowerCase();
const vStamm = (x) => vNorm(x).replace(/(en|n|e|s)$/, '');
const vSlug = (x) => String(x).toLowerCase().replace(/ß/g, 'ss').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const vId = () => (crypto.randomUUID ? crypto.randomUUID() : uid() + uid());
function vMenge(q, u) {
  let v = q, e = u;
  if (u === 'g' && q >= 1000) { v = q / 1000; e = 'kg'; }
  if (u === 'ml' && q >= 1000) { v = q / 1000; e = 'l'; }
  return `${(Math.round(v * 100) / 100).toLocaleString('de-AT')} ${e}`;
}

/* Mausi und der Vorratsplaner laufen unter derselben Adresse (…github.io), teilen sich also den Gerätespeicher.
   Ist der Vorratsplaner auf diesem Handy eingerichtet, kann Mausi seine Verbindung mitbenutzen. */
function vorratKonfig() {
  try {
    const c = JSON.parse(localStorage.getItem('vorrat.config'));
    const g = c && c.github;
    if (!g || !g.token || !g.owner || !g.repo || !Array.isArray(c.households)) return null;
    return { owner: String(g.owner), repo: String(g.repo), branch: String(g.branch || 'main'), dir: String(g.dir || 'haushalte'), token: String(g.token),
      haushalte: c.households.filter((h) => h && /^[\w.-]+$/.test(String(h.id))).map((h) => ({ id: String(h.id), name: String(h.name || h.id) })), aktiv: c.active };
  } catch { return null; }
}
const VR = {
  cfg() {
    const v = S.config?.vorrat;
    if (!v) return null;
    if (v.vonVorrat) {
      const vk = vorratKonfig();
      return vk ? { owner: vk.owner, repo: vk.repo, branch: vk.branch, dir: vk.dir, token: vk.token } : null;
    }
    return { owner: v.owner, repo: v.repo, branch: v.branch || 'main', dir: v.dir || 'haushalte', token: v.token || S.config.sync?.token || '' };
  },
  verbunden() { const v = S.config?.vorrat; const c = this.cfg(); return !!(v && v.haushalt && c && c.token && c.owner && c.repo); },
  pfad(id, c) { c = c || this.cfg(); return `${(c.dir || 'haushalte').replace(/^\/+|\/+$/g, '')}/${id || S.config.vorrat.haushalt}.json`; },
};
let vorratCache = null, vorratLaedt = null;

function vVorbereiten(vd) {
  for (const k of ['categories', 'products', 'pantry', 'recipes', 'shopping', 'purchases', 'waste', 'plan']) if (!Array.isArray(vd[k])) vd[k] = [];
  if (!vd.deleted || typeof vd.deleted !== 'object') vd.deleted = {};
  return vd;
}
function vAufloesen(vd, id) { let n = 0; while (vd.redirects && vd.redirects[id] && n++ < 20) id = vd.redirects[id]; return id; }
function vProdukt(vd, namen) {
  const ziele = namen.map(vNorm);
  const staemme = namen.map(vStamm).filter((x) => x.length >= 4);
  return vd.products.find((p) => ziele.includes(vNorm(p.name)))
    || vd.products.find((p) => (p.aliases || []).some((a) => ziele.includes(vNorm(a))))
    || vd.products.find((p) => staemme.includes(vStamm(p.name)));
}
function vKategorie(vd, katId) {
  if (vd.categories.some((c) => c.id === katId)) return katId;
  const name = INHALT.kategorien[katId];
  const nachName = vd.categories.find((c) => vNorm(c.name) === vNorm(name));
  if (nachName) return nachName.id;
  return vd.categories.find((c) => c.id === 'cat-sonst')?.id || vd.categories[0]?.id || 'cat-sonst';
}
function vVorrat(vd, pid) { return vd.pantry.filter((i) => vAufloesen(vd, i.productId) === pid); }
function vHabe(vd, pid, einheit) {
  let q = 0;
  const anders = [];
  for (const i of vVorrat(vd, pid)) {
    if (vPasst(i.unit, einheit)) q += vVonBasis(vZuBasis(i.qty, i.unit), einheit);
    else anders.push(vMenge(i.qty, i.unit));
  }
  return { q: vRund(q), anders };
}
function vAufListe(vd, pid, einheit) {
  return vRund(vd.shopping.filter((x) => !x.checked && vAufloesen(vd, x.productId) === pid && vPasst(x.unit, einheit))
    .reduce((a, x) => a + vVonBasis(vZuBasis(x.qty, x.unit), einheit), 0));
}

const vorratSchluessel = () => { const c = VR.cfg(); return c ? [c.owner, c.repo, c.branch, VR.pfad()].join('|') : ''; };
async function vorratLaden(maxAlter = 120000) {
  if (!VR.verbunden()) return null;
  const key = vorratSchluessel();
  if (vorratCache && vorratCache.key === key && jetzt() - vorratCache.zeit < maxAlter) return vorratCache.daten;
  if (vorratLaedt && vorratLaedt.key === key) return vorratLaedt;
  const c = VR.cfg(), pfad = VR.pfad();
  const versprechen = (async () => {
    const r = await GH.lesen(pfad, null, c);
    if (r.status === 404) throw new GhFehler('Diesen Haushalt gibt es im Vorratsplaner nicht (mehr). Verbinde ihn in den Einstellungen neu.');
    let roh;
    try { roh = jsonAus(r.bytes); } catch { throw new GhFehler('Die Datei dieses Haushalts lässt sich nicht lesen.'); }
    if (roh && roh.removedAt) throw new GhFehler('Dieser Haushalt wurde im Vorratsplaner gelöscht. Wähle in den Einstellungen einen anderen.');
    const vd = vVorbereiten(roh);
    if (vorratSchluessel() === key) vorratCache = { key, zeit: jetzt(), daten: vd };
    return vd;
  })().finally(() => { if (vorratLaedt === versprechen) vorratLaedt = null; });
  versprechen.key = key;
  vorratLaedt = versprechen;
  return versprechen;
}

function lmStatus(chip) {
  const vd = vorratCache && vorratCache.key === vorratSchluessel() ? vorratCache.daten : null;
  const z = lebensmittelZutat(chip);
  if (!vd || !z) return '';
  const p = vProdukt(vd, [z.name, ...z.auch]);
  if (!p) return '';
  if (vVorrat(vd, p.id).length) return 'da';
  if (vd.shopping.some((x) => !x.checked && vAufloesen(vd, x.productId) === p.id)) return 'liste';
  return '';
}
let vorratFehlerZeit = 0;
function vorratAuffrischen() {
  if (!VR.verbunden() || vorratLaedt) return;
  if (vorratCache && vorratCache.key === vorratSchluessel() && jetzt() - vorratCache.zeit < 120000) return;
  if (jetzt() - vorratFehlerZeit < 60000) return;
  vorratLaden().then(() => { if (!sheetOffen()) render(); }, () => { vorratFehlerZeit = jetzt(); });
}

/* Zutaten aus INHALT in ein einheitliches Format bringen */
function zutatAus(t) { return { name: t[0], menge: t[1], einheit: t[2], kat: t[3], auch: t[4] || [] }; }
function lebensmittelZutat(chip) {
  const l = INHALT.lebensmittel[chip];
  return l ? zutatAus(l) : null;
}

/* Was fehlt für ein Rezept? (abzüglich Vorrat und dem, was schon auf der Liste steht) */
function vBedarf(vd, zutaten, faktor) {
  return zutaten.map((z) => {
    const p = vd ? vProdukt(vd, [z.name, ...z.auch]) : null;
    if (z.einheit === 'EL' || z.einheit === 'TL') {
      const [km, ke] = INHALT.vorratsartikel[z.name] || [1, 'Pkg'];
      const da = !!(p && vVorrat(vd, p.id).length);
      const gelistet = !!(p && vd.shopping.some((x) => !x.checked && vAufloesen(vd, x.productId) === p.id));
      return { ...z, p, brauche: vMenge(vRund(z.menge * faktor), z.einheit), kaufen: { menge: km, einheit: ke }, status: da ? 'da' : gelistet ? 'liste' : 'fehlt', vorschlag: !da && !gelistet };
    }
    const brauche = vRund(z.menge * faktor);
    const habe = p ? vHabe(vd, p.id, z.einheit) : { q: 0, anders: [] };
    const liste = p ? vAufListe(vd, p.id, z.einheit) : 0;
    const auf = (x) => (V_ZAEHL.includes(z.einheit) && x > 0 ? Math.ceil(x - 0.001) : x);
    const kauf = auf(Math.max(0, vRund(brauche - habe.q - liste)));
    let status = 'fehlt';
    if (kauf === 0) status = habe.q >= brauche ? 'da' : 'liste';
    else if (habe.anders.length) status = 'anders';
    else if (habe.q > 0 || liste > 0) status = 'teilweise';
    return { ...z, p, brauche: vMenge(brauche, z.einheit), habe, liste, kaufen: { menge: kauf || auf(brauche), einheit: z.einheit }, status, vorschlag: kauf > 0 && status !== 'anders' };
  });
}

/* Auf die Einkaufsliste des Vorratsplaners schreiben (mit Konfliktschutz) */
async function vEintragen(auswahl, rezept) {
  const c = VR.cfg();
  const pfad = VR.pfad();
  for (let versuch = 0; versuch < 4; versuch++) {
    const r = await GH.lesen(pfad, null, c);
    if (r.status === 404) throw new GhFehler('Diesen Haushalt gibt es im Vorratsplaner nicht mehr.');
    let roh;
    try { roh = jsonAus(r.bytes); } catch { throw new GhFehler('Die Datei dieses Haushalts lässt sich nicht lesen.'); }
    if (roh && roh.removedAt) throw new GhFehler('Dieser Haushalt wurde im Vorratsplaner gelöscht. Wähle in den Einstellungen einen anderen.');
    const vd = vVorbereiten(roh);
    const t = jetzt();
    const produktFuer = (z, einheit) => {
      let p = vProdukt(vd, [z.name, ...(z.auch || [])]);
      if (!p) {
        p = { id: vId(), name: z.name, categoryId: vKategorie(vd, z.kat), unit: einheit, updatedAt: t };
        vd.products.push(p);
      }
      return p;
    };
    let rid = null;
    if (rezept) {
      rid = 'r-mausi-' + vSlug(rezept.name);
      // Esslöffel-Zutaten speichert der Vorratsplaner als „nach Bedarf“ (Menge 0): er kauft sie nur, wenn keine daheim ist
      const zutaten = vd.recipes.some((x) => x.id === rid) ? [] : rezept.zutaten.map(zutatAus).map((z) => {
        const loeffel = z.einheit === 'EL' || z.einheit === 'TL';
        const einheit = loeffel ? (INHALT.vorratsartikel[z.name] || [1, 'Pkg'])[1] : z.einheit;
        return { productId: produktFuer(z, einheit).id, qty: loeffel ? 0 : z.menge, unit: einheit };
      });
      if (!vd.recipes.some((x) => x.id === rid)) {
        vd.recipes.push({ id: rid, name: rezept.name, emoji: rezept.emoji || '🍽', servings: rezept.portionen || 2, ingredients: zutaten, notes: rezept.zubereitung || '', links: [], updatedAt: t });
        delete vd.deleted[rid];
      }
    }
    for (const a of auswahl) {
      const p = produktFuer(a, a.kaufen.einheit);
      const ex = vd.shopping.find((x) => !x.checked && vAufloesen(vd, x.productId) === p.id && vPasst(x.unit, a.kaufen.einheit));
      if (ex) {
        ex.qty = vRund(ex.qty + vVonBasis(vZuBasis(a.kaufen.menge, a.kaufen.einheit), ex.unit));
        if (rid) ex.recipeIds = [...new Set([...(ex.recipeIds || []), rid])];
        ex.updatedAt = t;
      } else {
        vd.shopping.push({ id: vId(), productId: p.id, qty: a.kaufen.menge, unit: a.kaufen.einheit, checked: false, recipeIds: rid ? [rid] : [], createdAt: t, updatedAt: t });
      }
    }
    const w = await GH.schreiben(pfad, textZuBytes(JSON.stringify(vd, null, 1)), r.sha, 'Mausi: Einkaufsliste ergänzt', c);
    if (w.konflikt) { await new Promise((ok) => setTimeout(ok, 700 * (versuch + 1))); continue; }
    vorratCache = { key: vorratSchluessel(), zeit: jetzt(), daten: vd };
    return;
  }
  throw new GhFehler('Der Vorratsplaner hat gerade gleichzeitig gespeichert. Versuch es gleich noch einmal.');
}

function sheetErneuern(html) {
  const k = $('.sheet-karte');
  const oben = k ? k.scrollTop : 0;
  $('#sheet-inhalt').innerHTML = html;
  if (k) k.scrollTop = oben;
}
function einkaufZeilen() {
  const ek = UI.einkauf;
  const r = INHALT.rezepte[ek.name];
  return vBedarf(ek.vd, r.zutaten.map(zutatAus), ek.portionen / (r.portionen || 2));
}
function rezeptSheet() {
  const ek = UI.einkauf;
  const r = INHALT.rezepte[ek.name];
  const g = Object.values(INHALT.phasen).flatMap((p) => p.gerichte).find((x) => x.name === ek.name);
  const vr = VR.verbunden();
  const faktor = ek.portionen / (r.portionen || 2);
  const schritte = String(r.zubereitung || '').split('\n').map((x) => x.replace(/^\d+\.\s*/, '').trim()).filter(Boolean);
  let zutatenHtml;
  if (vr && ek.vd) zutatenHtml = einkaufSheetInhalt();
  else {
    zutatenHtml = `<ul class="einkauf-liste">${r.zutaten.map(zutatAus).map((z) => `<li><span class="ek-name">${esc(z.name)} <small>${esc(vMenge(vRund(z.menge * faktor), z.einheit))}</small></span></li>`).join('')}</ul>
      ${vr ? `<p class="klein-text" role="status">${ek.fehler ? '' : 'Schaue im Vorrat nach …'}</p><p class="fehler" role="alert">${esc(ek.fehler || '')}</p>
        ${ek.fehler ? '<button class="knopf zweit" data-action="ek-neu-laden">Nochmal versuchen</button>' : ''}`
      : `<p class="hinweis-box">Mit dem Vorratsplaner verbunden, kommen die Zutaten mit einem Tipp auf eure Einkaufsliste, und Mausi zieht ab, was schon daheim ist.<br><button class="link" data-action="vr-einrichten">Vorratsplaner verbinden</button></p>`}`;
  }
  return `<h2>${esc(r.emoji)} ${esc(ek.name)}</h2>
    ${g ? `<p class="leise">${esc(g.text)}</p>` : ''}
    <div class="portionen">
      <span>Portionen</span>
      <button class="rund" data-action="ek-portionen" data-schritt="-1" aria-label="Weniger Portionen" ${ek.portionen <= 1 ? 'disabled' : ''}>−</button>
      <strong aria-live="polite">${ek.portionen}</strong>
      <button class="rund" data-action="ek-portionen" data-schritt="1" aria-label="Mehr Portionen" ${ek.portionen >= 12 ? 'disabled' : ''}>+</button>
    </div>
    <h3 class="unter-titel">Zutaten</h3>
    ${zutatenHtml}
    <h3 class="unter-titel">So geht's</h3>
    <ol class="zubereitung">${schritte.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>
    <p class="klein-text">Salz, Pfeffer und Öl zum Anbraten stehen nicht auf der Liste.</p>`;
}
async function einkaufLaden(maxAlter = 15000) {
  const ek = UI.einkauf;
  try {
    ek.vd = await vorratLaden(maxAlter);
    ek.fehler = '';
  } catch (e) {
    ek.fehler = e.message || 'Der Vorratsplaner ist gerade nicht erreichbar.';
  }
  ek.wahl = null;
  if (UI.einkauf === ek && sheetOffen() && $('#sheet').dataset.art === 'rezept') sheetErneuern(rezeptSheet());
}

const V_STATUS = {
  da: 'Hast du da', liste: 'Steht schon auf der Liste', teilweise: 'Ein Teil ist da', fehlt: 'Fehlt', anders: 'Da, aber in anderer Einheit',
};
function einkaufSheetInhalt() {
  const ek = UI.einkauf;
  const zeilen = einkaufZeilen();
  if (!ek.wahl) ek.wahl = zeilen.map((z) => z.vorschlag);
  const anzahl = ek.wahl.filter(Boolean).length;
  const vk = vorratKonfig();
  return `<ul class="einkauf-liste mit-wahl">${zeilen.map((z, i) => `<li class="ek-${z.status}">
      <label>
        <input type="checkbox" data-feld="ek-wahl" data-i="${i}" ${ek.wahl[i] ? 'checked' : ''}>
        <span class="ek-name">${esc(z.name)} <small>${esc(z.brauche)}</small></span>
        <span class="ek-status">${esc(V_STATUS[z.status])}${z.status === 'teilweise' && z.habe ? ` (${esc(vMenge(z.habe.q, z.einheit))})` : ''}${z.status === 'anders' ? ` (${esc(z.habe.anders.join(', '))})` : ''}${ek.wahl[i] ? `<br>kaufen: ${esc(vMenge(z.kaufen.menge || 1, z.kaufen.einheit))}` : ''}</span>
      </label>
    </li>`).join('')}</ul>
    <label class="schalter"><span><strong>Rezept im Vorratsplaner speichern</strong><small>Dann kannst du dort später „Gekocht“ antippen.</small></span><input type="checkbox" role="switch" id="ek-rezept" ${ek.rezept !== false ? 'checked' : ''}></label>
    <p class="fehler" role="alert" id="ek-fehler">${esc(ek.schreibFehler || '')}</p>
    <button class="knopf breit" data-action="ek-ausfuehren" ${(anzahl || ek.rezept !== false) && !ek.laeuft ? '' : 'disabled'}>${ek.laeuft ? 'Wird eingetragen …' : anzahl ? `${anzahl === 1 ? '1 Sache' : anzahl + ' Sachen'} auf die Einkaufsliste` : 'Nur das Rezept speichern'}</button>
    <p class="klein-text">Haushalt „${esc(S.config.vorrat.haushaltName || S.config.vorrat.haushalt)}“ im Vorratsplaner.${vk ? ` <a href="${esc(location.origin)}/Vorrat/">Zum Vorratsplaner</a>` : ''}</p>`;
}
function lmSheetInhalt() {
  const lm = UI.lm;
  const z = lebensmittelZutat(lm.chip);
  const p = lm.vd ? vProdukt(lm.vd, [z.name, ...z.auch]) : null;
  const menge = lm.menge != null ? lm.menge : String(z.menge).replace('.', ',');
  const habe = p ? vVorrat(lm.vd, p.id).map((i) => vMenge(i.qty, i.unit)) : [];
  const liste = p ? lm.vd.shopping.filter((x) => !x.checked && vAufloesen(lm.vd, x.productId) === p.id).map((x) => vMenge(x.qty, x.unit)) : [];
  return `<h2>${esc(z.name)}</h2>
    <p>${!lm.vd ? (lm.ladeFehler ? esc(lm.ladeFehler) : 'Schaue im Vorrat nach …') : habe.length ? `Im Vorrat: ${esc(habe.join(', '))}` : 'Nichts davon im Vorrat.'}${liste.length ? `<br>Auf der Liste: ${esc(liste.join(', '))}` : ''}</p>
    <div class="zwei-felder">
      <label class="feld"><span>Menge</span><input type="text" inputmode="decimal" id="lm-menge" autocomplete="off" value="${esc(menge)}"></label>
      <label class="feld"><span>Einheit</span><input type="text" value="${esc(z.einheit)}" disabled></label>
    </div>
    <p class="fehler" role="alert" id="ek-fehler">${esc(lm.fehler || '')}</p>
    <button class="knopf breit" data-action="lm-ausfuehren" ${lm.laeuft ? 'disabled' : ''}>${lm.laeuft ? 'Wird eingetragen …' : 'Auf die Einkaufsliste'}</button>`;
}

/* ---------- Toast ---------- */
let toastTimer = null;
function toast(text) {
  const t = $('#toast');
  t.textContent = text;
  t.classList.add('zeigen');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('zeigen'), 3200);
}

/* ---------- Start ---------- */
function einladungAusLink() {
  if (!location.hash.startsWith('#verbinden=')) return;
  const code = location.hash.slice(1);
  history.replaceState(null, '', location.pathname + location.search);
  if (S.config?.fertig) {
    toast('Diese App ist schon eingerichtet. Zum Wechseln erst unter Einstellungen „Alles löschen“.');
    return;
  }
  try {
    codeLesen(code);
    UI.ob = { schritt: 'code', code: code.replace(/^verbinden=/, ''), freigabe: { zyklus: true, stimmung: true, lust: true, symptome: true, gewohnheiten: false, notizen: false } };
    navigator.clipboard?.writeText(UI.ob.code).catch(() => {});
  } catch (e) {
    toast(e.message);
  }
}

function start() {
  einladungAusLink();
  if (S.config && !S.config.fertig && !UI.ob) {
    let schritt = 'start';
    if (S.eigen && S.config.rolle === 'sie') {
      const hatPerioden = (S.eigen.perioden || []).some((p) => !p.geloescht);
      schritt = !hatPerioden ? 'periode' : S.eigen.freigabe?.geaendert ? 'sync' : 'freigabe';
    } else if (S.eigen && S.config.rolle === 'er') {
      schritt = 'sync';
    }
    UI.ob = { schritt, rolle: S.config.rolle, name: meinName(), partner: S.config.partnerName, freigabe: { zyklus: true, stimmung: true, lust: true, symptome: true, gewohnheiten: false, notizen: false, ...(S.eigen?.freigabe || {}) } };
  }
  statusSetzen(verbunden() ? 'ok' : 'aus');
  render();
  if (verbunden()) sync();
  setInterval(() => { if (!document.hidden && verbunden()) sync(); }, 60000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && verbunden()) sync(); });
  window.addEventListener('online', () => { if (verbunden()) sync(); });
  let tag = heute();
  setInterval(() => { if (heute() !== tag) { tag = heute(); render(); } }, 60000);
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('sw.js').then((reg) => {
      /* Auch beim Zurückkehren in die offene App nach einer neuen Version schauen */
      document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => {}); });
    }).catch(() => {});
  }
}

$('#sync-punkt').addEventListener('click', () => AKTION.einstellungen());
start();
