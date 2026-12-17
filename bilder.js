'use strict';
/* Mausi-Bilder: kleine handgezeichnete Icons im Stil des Bärchen-Logos.
   Alles wird hier als SVG gezeichnet, mit leicht zittrigen Linien (fester Zufall je Icon,
   damit jedes Icon immer gleich aussieht). Farbe kommt über currentColor aus dem CSS. */
const BILD = (() => {
  let s = 1;
  const saat = (text) => { s = 7; for (const c of text) s = (s * 31 + c.charCodeAt(0)) % 2147483647; if (s <= 0) s += 2147483646; };
  const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  const j = (a) => (rnd() - 0.5) * a;
  const r1 = (n) => Math.round(n * 10) / 10;

  // weiche Kurve durch Punkte (Catmull-Rom als Bezier)
  function glatt(p, zu) {
    if (p.length < 2) return '';
    const P = zu ? [p[p.length - 1], ...p, p[0], p[1]] : [p[0], ...p, p[p.length - 1]];
    let d = `M${r1(P[1][0])} ${r1(P[1][1])}`;
    for (let i = 1; i < P.length - 2; i++) {
      const [a, b, c, e] = [P[i - 1], P[i], P[i + 1], P[i + 2]];
      d += `C${r1(b[0] + (c[0] - a[0]) / 6)} ${r1(b[1] + (c[1] - a[1]) / 6)} ${r1(c[0] - (e[0] - b[0]) / 6)} ${r1(c[1] - (e[1] - b[1]) / 6)} ${r1(c[0])} ${r1(c[1])}`;
    }
    return d + (zu ? 'Z' : '');
  }
  // zittriger Kreis / Ellipse
  function kreis(cx, cy, rx, ry = rx, w = 0.9, n = 12) {
    const p = [], a0 = rnd() * 6.283;
    for (let i = 0; i < n; i++) {
      const a = a0 + (i / n) * 6.283;
      p.push([cx + Math.cos(a) * (rx + j(w)), cy + Math.sin(a) * (ry + j(w))]);
    }
    return glatt(p, true);
  }
  // zittrige Linie durch Punkte
  function linie(pts, w = 0.6) { return glatt(pts.map(([x, y]) => [x + j(w), y + j(w)]), false); }
  function bogen(cx, cy, rx, ry, von, bis, w = 0.5, n = 6) {
    const p = [];
    for (let i = 0; i <= n; i++) { const a = von + (bis - von) * (i / n); p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return linie(p, w);
  }
  // Bleistift-Look: jede Linie zweimal, leicht versetzt
  const strich = (d, extra = '') => `<path d="${d}" ${extra}/>`;
  const doppelt = (f) => strich(f()) + `<g class="b2">${strich(f())}</g>`;
  const fuell = (d, cls = 'bf') => `<path class="${cls}" d="${d}"/>`;
  const tropfen = (x, y, k = 1) => `M${x} ${y - 4 * k}C${x + 3 * k} ${y}${' '}${x + 3 * k} ${y + 3 * k} ${x} ${y + 3 * k}C${x - 3 * k} ${y + 3 * k} ${x - 3 * k} ${y} ${x} ${y - 4 * k}Z`;
  const herz = (x, y, k = 1) => `M${x} ${y + 3 * k}C${x - 5 * k} ${y - 0.5 * k} ${x - 3 * k} ${y - 4.5 * k} ${x} ${y - 2 * k}C${x + 3 * k} ${y - 4.5 * k} ${x + 5 * k} ${y - 0.5 * k} ${x} ${y + 3 * k}Z`;
  const stern = (x, y, k = 1) => `M${x} ${y - 3 * k}L${x + 0.8 * k} ${y - 0.8 * k}L${x + 3 * k} ${y}L${x + 0.8 * k} ${y + 0.8 * k}L${x} ${y + 3 * k}L${x - 0.8 * k} ${y + 0.8 * k}L${x - 3 * k} ${y}L${x - 0.8 * k} ${y - 0.8 * k}Z`;

  /* ---------- Bärchen-Gesicht ---------- */
  function baer(o) {
    const t = [];
    const kx = 24, ky = 27;
    // Ohren und Kopf (gefüllt, damit Linien dahinter verschwinden)
    const ohrL = kreis(13.5, 14.5, 5, 5, 0.6, 9), ohrR = kreis(34.5, 14.5, 5, 5, 0.6, 9), kopf = kreis(kx, ky, 15.5, 13.5, 1, 14);
    t.push(fuell(ohrL), fuell(ohrR), fuell(kopf));
    t.push(doppelt(() => kreis(13.5, 14.5, 5, 5, 0.6, 9)), doppelt(() => kreis(34.5, 14.5, 5, 5, 0.6, 9)), doppelt(() => kreis(kx, ky, 15.5, 13.5, 1, 14)));
    if (o.wange) t.push(`<ellipse class="wange" cx="15.5" cy="30.5" rx="2.6" ry="1.6"/><ellipse class="wange" cx="32.5" cy="30.5" rx="2.6" ry="1.6"/>`);
    // Augen
    const L = 19, R = 29, Y = 25.5;
    const aug = {
      punkt: () => `<circle class="voll" cx="${L}" cy="${Y}" r="1.5"/><circle class="voll" cx="${R}" cy="${Y}" r="1.5"/>`,
      gross: () => `<circle class="voll" cx="${L}" cy="${Y}" r="2.3"/><circle class="voll" cx="${R}" cy="${Y}" r="2.3"/><circle class="glanz" cx="${L + 0.8}" cy="${Y - 0.8}" r="0.7"/><circle class="glanz" cx="${R + 0.8}" cy="${Y - 0.8}" r="0.7"/>`,
      zu: () => strich(bogen(L, Y + 1, 2.4, 2, Math.PI * 1.1, Math.PI * 1.9, 0.2)) + strich(bogen(R, Y + 1, 2.4, 2, Math.PI * 1.1, Math.PI * 1.9, 0.2)),
      friedlich: () => strich(bogen(L, Y - 0.5, 2.4, 1.6, Math.PI * 0.1, Math.PI * 0.9, 0.2)) + strich(bogen(R, Y - 0.5, 2.4, 1.6, Math.PI * 0.1, Math.PI * 0.9, 0.2)),
      muede: () => strich(linie([[L - 2.5, Y + 0.5], [L + 2.5, Y + 0.5]], 0.2)) + strich(linie([[R - 2.5, Y + 0.5], [R + 2.5, Y + 0.5]], 0.2)) + strich(bogen(L, Y + 0.5, 2.5, 1.4, 0.1, Math.PI - 0.1, 0.1)) + strich(bogen(R, Y + 0.5, 2.5, 1.4, 0.1, Math.PI - 0.1, 0.1)),
      herz: () => `<path class="rotfuell" d="${herz(L, Y, 0.75)}"/><path class="rotfuell" d="${herz(R, Y, 0.75)}"/>`,
      zwinkern: () => `<circle class="voll" cx="${L}" cy="${Y}" r="1.5"/>` + strich(bogen(R, Y + 1, 2.4, 2, Math.PI * 1.1, Math.PI * 1.9, 0.2)),
      spirale: () => [L, R].map((x) => strich(`M${x} ${Y}m-0.4 0a0.6 0.6 0 1 1 1 .3a1.4 1.4 0 1 1-2.2-1.2a2.2 2.2 0 1 1 3.6 2`)).join(''),
      oben: () => `<circle class="voll" cx="${L + 0.6}" cy="${Y - 1.2}" r="1.5"/><circle class="voll" cx="${R + 0.6}" cy="${Y - 1.2}" r="1.5"/>`,
      unten: () => `<circle class="voll" cx="${L - 0.5}" cy="${Y + 1}" r="1.4"/><circle class="voll" cx="${R - 0.5}" cy="${Y + 1}" r="1.4"/>`,
      gemischt: () => `<circle class="voll" cx="${L}" cy="${Y}" r="1.5"/>` + strich(bogen(R, Y + 1, 2.4, 2, Math.PI * 1.1, Math.PI * 1.9, 0.2)),
    }[o.augen || 'punkt']();
    t.push(aug);
    // Brauen
    if (o.brauen === 'traurig') t.push(strich(linie([[L - 2.8, Y - 3.2], [L + 2, Y - 4.6]], 0.2)), strich(linie([[R - 2, Y - 4.6], [R + 2.8, Y - 3.2]], 0.2)));
    if (o.brauen === 'boese') t.push(strich(linie([[L - 2.8, Y - 4.8], [L + 2.2, Y - 3]], 0.2)), strich(linie([[R - 2.2, Y - 3], [R + 2.8, Y - 4.8]], 0.2)));
    if (o.brauen === 'hoch') t.push(strich(bogen(L, Y - 3.6, 2.4, 1.2, Math.PI * 1.15, Math.PI * 1.85, 0.1)), strich(bogen(R, Y - 3.6, 2.4, 1.2, Math.PI * 1.15, Math.PI * 1.85, 0.1)));
    // Schnauze
    t.push(`<ellipse class="nase" cx="24" cy="29.2" rx="1.6" ry="1.1"/>`);
    const M = 32.6;
    const mund = {
      laecheln: () => strich(bogen(24, M - 1.6, 3.2, 2.2, 0.35, Math.PI - 0.35, 0.15)),
      klein: () => strich(bogen(24, M - 1.2, 1.9, 1.3, 0.4, Math.PI - 0.4, 0.1)),
      grinsen: () => `<path class="mund" d="M20 ${M - 0.8}Q24 ${M + 4.6} 28 ${M - 0.8}Z"/>`,
      neutral: () => strich(linie([[21.5, M], [26.5, M]], 0.2)),
      traurig: () => strich(bogen(24, M + 2.2, 2.8, 1.9, Math.PI + 0.45, 2 * Math.PI - 0.45, 0.1)),
      wellig: () => strich(linie([[20.6, M], [22.3, M - 0.9], [24, M], [25.7, M - 0.9], [27.4, M]], 0.1)),
      o: () => strich(kreis(24, M, 1.4, 1.7, 0.15, 7)),
      zaehne: () => `<rect class="mund" x="20.5" y="${M - 1.6}" width="7" height="3.2" rx="1.2"/>` + strich(`M22.8 ${M - 1.6}v3.2M25.2 ${M - 1.6}v3.2`),
      zunge: () => strich(bogen(24, M - 1.6, 3.2, 2.2, 0.35, Math.PI - 0.35, 0.1)) + `<path class="rotfuell" d="M23 ${M + 0.4}q1 2.6 2 0z"/>`,
    }[o.mund || 'neutral']();
    t.push(mund);
    for (const x of o.extra || []) t.push(BAER_EXTRA[x]());
    return t.join('');
  }
  const BAER_EXTRA = {
    funken: () => `<path class="voll" d="${stern(8, 9, 1.1)}"/><path class="voll" d="${stern(41, 7, 0.8)}"/><path class="voll" d="${stern(43, 22, 0.7)}"/>`,
    traene: () => `<path class="blaufuell" d="${tropfen(31, 30.5, 0.65)}"/>`,
    dampf: () => strich(linie([[6, 12], [8, 9], [6, 6], [8, 3]], 0.3)) + strich(linie([[42, 12], [40, 9], [42, 6], [40, 3]], 0.3)),
    schweiss: () => `<path class="blaufuell" d="${tropfen(39.5, 17, 0.7)}"/>`,
    herzen: () => `<path class="rotfuell" d="${herz(41, 9, 0.8)}"/><path class="rotfuell" d="${herz(45, 16, 0.55)}"/>`,
    herzchen: () => `<path class="rotfuell" d="${herz(41, 10, 0.8)}"/>`,
    krone: () => strich(linie([[17, 9.5], [17, 4.5], [20.5, 7.5], [24, 3.5], [27.5, 7.5], [31, 4.5], [31, 9.5], [17, 9.5]], 0.2)),
    zzz: () => `<text x="36" y="11" class="schrift">z</text><text x="40.5" y="6.5" class="schrift klein">z</text>`,
    frage: () => `<text x="38" y="12" class="schrift">?</text>`,
    birne: () => strich(kreis(40.5, 8, 3.6, 3.6, 0.2, 9)) + strich('M39 12.3h3M39.3 14h2.4') + strich('M44.5 4l1.3-1.3M46 8.5h1.6M36.5 4l-1.3-1.3'),
    haken: () => strich(linie([[36, 8], [39, 11.5], [45.5, 3.5]], 0.15), 'class="dick"'),
    nebel: () => strich(linie([[10, 9], [14, 7.5], [18, 9], [22, 7.5], [26, 9], [30, 7.5], [34, 9], [38, 7.5]], 0.2)) + strich(linie([[13, 4.5], [17, 3], [21, 4.5], [25, 3], [29, 4.5], [33, 3], [36, 4.5]], 0.2)),
    gedanken: () => `<circle class="voll" cx="37" cy="13" r="1"/><circle class="voll" cx="40" cy="9.5" r="1.4"/>` + strich(kreis(43.5, 5, 3, 2.4, 0.2, 8)),
    wirbel: () => strich(linie([[14, 8], [19, 3], [24, 8], [29, 3], [34, 8]], 0.4)) + strich(linie([[17, 9], [22, 4.5], [27, 9], [32, 4.5]], 0.4)),
    pfeile: () => strich('M40 13V4m-2.5 2.5L40 4l2.5 2.5') + strich('M44.5 4v9m-2.5-2.5 2.5 2.5 2.5-2.5'),
    akku: () => strich(`M37 5h8a1 1 0 0 1 1 1v3.5a1 1 0 0 1-1 1h-8a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z`) + strich('M46.2 6.7v2.2') + `<rect class="rotfuell" x="37.2" y="6.2" width="1.6" height="3.1" rx="0.4"/>`,
    zittern: () => strich('M5 22l2-1M4.5 27h2.4M5 32l2 1') + strich('M43 22l-2-1M43.5 27h-2.4M43 32l-2 1'),
    blase: () => strich(kreis(24, 25, 22, 21, 0.6, 16), 'class="duenn"'),
    umarmung: () => `<path class="rotfuell" d="${herz(24, 41, 1.1)}"/>` + strich(linie([[13, 37], [18, 41.5], [21, 41.5]], 0.2)) + strich(linie([[35, 37], [30, 41.5], [27, 41.5]], 0.2)),
    ziel: () => strich(kreis(41, 8, 4, 4, 0.2, 9)) + strich(kreis(41, 8, 1.8, 1.8, 0.1, 7)) + `<circle class="voll" cx="41" cy="8" r="0.6"/>`,
    wolke: () => strich(linie([[35, 9], [35.5, 6.5], [38, 5.5], [39.5, 3.2], [43, 3.2], [44.5, 5.5], [46.5, 6.3], [46.5, 9], [35, 9]], 0.15)) + strich('M37.5 11.5l-.6 1.6M41 11.5l-.6 1.6M44.5 11.5l-.6 1.6'),
    blitzchen: () => `<path class="voll" d="M41 2l-4 7h3l-1.5 6 5-8h-3.2Z"/>`,
    mond: () => strich('M44 4a5 5 0 1 0 2.6 8.6A4 4 0 0 1 44 4Z'),
    uebel: () => strich(kreis(9, 9, 2.6, 2.6, 0.1, 7)) + strich('M9 9m-1 0a1 1 0 1 1 1 1'),
  };

  /* Zwei kleine Bären (Gesellig, Streit) */
  function zweiBaeren(streit) {
    const kopf = (cx, k) => {
      const t = [];
      t.push(fuell(kreis(cx - 6.5 * k, 19, 3.2 * k, 3.2 * k, 0.4, 8)), fuell(kreis(cx + 6.5 * k, 19, 3.2 * k, 3.2 * k, 0.4, 8)), fuell(kreis(cx, 27, 9.5 * k, 8.5 * k, 0.6, 12)));
      t.push(doppelt(() => kreis(cx - 6.5 * k, 19, 3.2 * k, 3.2 * k, 0.4, 8)), doppelt(() => kreis(cx + 6.5 * k, 19, 3.2 * k, 3.2 * k, 0.4, 8)), doppelt(() => kreis(cx, 27, 9.5 * k, 8.5 * k, 0.6, 12)));
      t.push(`<circle class="voll" cx="${cx - 3}" cy="26" r="1.1"/><circle class="voll" cx="${cx + 3}" cy="26" r="1.1"/>`);
      if (streit) t.push(strich(linie([[cx - 2.4, 31.5], [cx + 2.4, 31.5]], 0.1)), strich(linie([[cx - 4.6, 23], [cx - 1.6, 24.2]], 0.1)), strich(linie([[cx + 1.6, 24.2], [cx + 4.6, 23]], 0.1)));
      else t.push(strich(bogen(cx, 29.6, 2.2, 1.6, 0.4, Math.PI - 0.4, 0.1)));
      return t.join('');
    };
    return kopf(13.5, 1) + kopf(34.5, 1) + (streit ? strich(linie([[21.5, 8], [24.5, 12], [22.5, 14], [26, 18]], 0.1), 'class="dick"') : `<path class="rotfuell" d="${herz(24, 11, 0.8)}"/>`);
  }

  /* ---------- Körper ---------- */
  const rumpf = () => doppelt(() => linie([[14, 6], [13, 16], [11, 26], [12, 36], [17, 43]], 0.4)) + doppelt(() => linie([[34, 6], [35, 16], [37, 26], [36, 36], [31, 43]], 0.4));
  const blitz = (x, y, k = 1) => `<path class="akzent" d="M${x} ${y - 7 * k}l-4.5 ${8 * k}h${4 * k}l-2 ${7 * k}l6.5-${9 * k}h-${4 * k}Z"/>`;
  const KOERPER = {
    kraempfe: () => rumpf() + strich(linie([[16, 25], [19.5, 22], [22, 27], [25, 22], [28, 27], [32, 23]], 0.2), 'class="akzent dick"') + strich(bogen(24, 36, 2, 1.2, 0, Math.PI, 0.1)),
    kopfschmerzen: () => baer({ augen: 'zu', brauen: 'traurig', mund: 'wellig' }) + blitz(41, 9, 0.75),
    migraene: () => baer({ augen: 'zu', brauen: 'boese', mund: 'zaehne' }) + blitz(41, 9, 0.75) + strich('M3 9l3.5 2M2 17h4M43 25l3 1.5', 'class="akzent"'),
    ruecken: () => rumpf() + [12, 18, 24, 30, 36].map((y) => `<ellipse class="bf strichig" cx="24" cy="${y}" rx="2.6" ry="2"/>`).join('') + strich(linie([[29, 26], [32, 23.5], [33, 28.5], [36, 25.5]], 0.1), 'class="akzent"'),
    brust: () => fuell('M6 22 C6 33 22 34 24 24 C26 34 42 33 42 22Z') + doppelt(() => linie([[5, 22], [6, 28], [11, 32], [17, 32], [22, 28], [24, 24], [26, 28], [31, 32], [37, 32], [42, 28], [43, 22]], 0.3)) + doppelt(() => linie([[5, 22], [24, 24], [43, 22]], 0.3)) + strich(linie([[9, 22], [12, 8]], 0.2)) + strich(linie([[39, 22], [36, 8]], 0.2)) + strich('M8 38l-2 3M24 37v4M40 38l2 3', 'class="akzent"'),
    eisprung: () => fuell('M16 16 C16 30 20 36 24 36 C28 36 32 30 32 16Z') + doppelt(() => linie([[16, 15], [16.5, 26], [20, 34], [24, 36], [28, 34], [31.5, 26], [32, 15], [24, 17], [16, 15]], 0.3)) + strich(linie([[24, 36], [24, 43]], 0.2)) + doppelt(() => linie([[16, 16], [10, 12], [6, 16], [7, 22]], 0.3)) + doppelt(() => linie([[32, 16], [38, 12], [42, 16], [41, 22]], 0.3)) + fuell(kreis(8, 25, 3.2, 2.8, 0.2, 8)) + strich(kreis(8, 25, 3.2, 2.8, 0.2, 8)) + `<circle class="akzent-fuell" cx="40" cy="25" r="3.4"/>` + strich('M45 20l2-2M46 26h2.5M45 31l2 2', 'class="akzent"'),
    glieder: () => doppelt(() => linie([[10, 6], [16, 20], [14, 34], [16, 44]], 0.4)) + doppelt(() => linie([[22, 6], [27, 20], [25, 34], [27, 44]], 0.4)) + strich(kreis(20.5, 20.5, 5, 4, 0.3, 9), 'class="akzent"') + strich('M31 17h5M30.5 22.5l4.5 2M30 13l4-3', 'class="akzent"'),
    blaehbauch: () => fuell(kreis(24, 26, 15, 14, 1, 13)) + doppelt(() => kreis(24, 26, 15, 14, 1, 13)) + strich(bogen(24, 28, 2, 1.4, 0, Math.PI, 0.1)) + strich('M3.5 26h4M2 26l2-2M2 26l2 2M44.5 26h-4M46 26l-2-2M46 26l-2 2', 'class="akzent"'),
    uebelkeit: () => baer({ augen: 'spirale', mund: 'wellig', extra: ['schweiss'] }),
    verstopfung: () => rumpf() + strich(linie([[17, 28], [21, 24], [26, 24], [28, 28], [24, 31], [20, 28], [22, 24]], 0.15), 'class="akzent dick"') + strich(linie([[26, 24], [31, 22]], 0.1), 'class="akzent dick"'),
    durchfall: () => fuell('M8 14 H32 V36 H8Z') + doppelt(() => linie([[8, 14], [8, 36]], 0.3)) + doppelt(() => linie([[32, 14], [32, 30], [40, 30], [40, 42], [34, 42], [34, 36], [8, 36]], 0.3)) + fuell(kreis(20, 14, 12, 4.5, 0.4, 12)) + doppelt(() => kreis(20, 14, 12, 4.5, 0.4, 12)) + strich(kreis(20, 14, 3.5, 1.5, 0.1, 8)) + strich('M36 34v2M38 38v2', 'class="duenn"'),
    pickel: () => baer({ augen: 'punkt', mund: 'wellig' }) + `<circle class="akzent-fuell" cx="14.5" cy="31" r="1.4"/><circle class="akzent-fuell" cx="33.5" cy="31.5" r="1.2"/><circle class="akzent-fuell" cx="29" cy="20.5" r="1.1"/>`,
    heisshunger: () => fuell(kreis(24, 25, 16, 14, 0.8, 14)) + `<path class="akzent-fuell" opacity=".35" d="${kreis(24, 23, 14, 11, 0.6, 14)}"/>` + doppelt(() => kreis(24, 25, 16, 14, 0.8, 14)) + fuell(kreis(24, 24, 5, 4, 0.3, 9), 'bf') + doppelt(() => kreis(24, 24, 5, 4, 0.3, 9)) + strich('M13 17l2 1.5M33 15l-1 2M15 29l2-1M35 27l-2.4.6M24 13.5v2.2M28 33l1 2M19 34.5l-1.6 1.2', 'class="akzent dick"'),
    keinappetit: () => fuell(kreis(24, 26, 15, 15, 0.8, 13)) + doppelt(() => kreis(24, 26, 15, 15, 0.8, 13)) + strich(kreis(24, 26, 9, 9, 0.4, 10)) + strich('M4 6v13M2.5 6v5.5a1.5 1.5 0 0 0 3 0V6M44 6c-2.5 2-2.5 7 0 9v4', 'class="duenn"') + strich('M14 16l20 20', 'class="akzent dick"'),
    wasser: () => fuell(tropfen(24, 24, 3.6)) + doppelt(() => tropfen(24, 24, 3.6)) + strich('M5 24h5M5 24l2-2M5 24l2 2M43 24h-5M43 24l-2-2M43 24l-2 2', 'class="akzent"'),
    muede: () => baer({ augen: 'muede', mund: 'klein', extra: ['zzz'] }),
    schlafgut: () => strich('M30 8a11 11 0 1 0 9 17A9 9 0 0 1 30 8Z') + `<path class="voll" d="${stern(10, 10, 1.4)}"/><path class="voll" d="${stern(38, 37, 1)}"/><path class="voll" d="${stern(13, 37, 0.8)}"/>`,
    schlafschlecht: () => strich('M30 8a11 11 0 1 0 9 17A9 9 0 0 1 30 8Z') + strich(linie([[6, 40], [11, 35], [15, 40], [20, 35], [24, 40]], 0.2), 'class="akzent"') + strich('M38 8l4 4m0-4-4 4', 'class="akzent"'),
    schmier: () => `<path class="rotfuell" d="${tropfen(19, 26, 1.3)}"/><path class="rotfuell" d="${tropfen(29, 20, 0.9)}"/><path class="rotfuell" d="${tropfen(30, 33, 0.7)}"/>`,
  };
  const blutung = (n) => {
    const pos = [[[24, 26, 2.6]], [[19, 26, 2.2], [30, 26, 2.2]], [[24, 18, 2], [16, 31, 2], [32, 31, 2]], [[17, 18, 1.8], [31, 18, 1.8], [17, 33, 1.8], [31, 33, 1.8]]][n - 1];
    return pos.map(([x, y, k]) => `<path class="rotfuell" d="${tropfen(x, y, k)}"/>` + strich(tropfen(x, y, k))).join('');
  };
  const akku = (n) => doppelt(() => linie([[8, 15], [38, 15], [38, 34], [8, 34], [8, 15]], 0.35)) + strich('M41 21v7', 'class="dick"')
    + Array.from({ length: Math.min(n, 4) }, (_, i) => `<rect class="akzent-fuell" x="${11 + i * 6.5}" y="18" width="5" height="13" rx="1.2"/>`).join('')
    + (n >= 5 ? `<path class="voll" d="M27 9l-7 12h5l-2.5 9 8-13h-5Z" transform="translate(-1 6)"/>` : '')
    + (n === 0 ? strich('M13 25h20', 'class="akzent"') : '');

  /* ---------- Gewohnheiten ---------- */
  const GEW = {
    bewegung: () => doppelt(() => linie([[5, 34], [7, 24], [17, 22], [24, 28], [36, 30], [43, 34], [43, 38], [5, 38], [5, 34]], 0.4)) + strich('M11 23l1-6h7l-2 6M14 29h4M24 32h4', 'class="akzent"'),
    draussen: () => strich(kreis(31, 15, 6, 6, 0.3, 10)) + strich('M31 4v2.5M31 24v2.5M42 15h-2.5M22.5 15H20M38.8 7.2l-1.7 1.7M24.9 22.9l1.7-1.7M38.8 22.8l-1.7-1.7', 'class="akzent"') + fuell(kreis(14, 24, 7, 8, 0.5, 10)) + doppelt(() => kreis(14, 24, 7, 8, 0.5, 10)) + doppelt(() => linie([[14, 32], [14, 42]], 0.3)) + strich(linie([[4, 42], [44, 42]], 0.4)),
    wasser: () => doppelt(() => linie([[12, 8], [36, 8], [33, 42], [15, 42], [12, 8]], 0.35)) + `<path class="blaufuell" d="M13.6 20 C18 18 22 22 26 20 C29 18.6 32 19.4 34.4 20 L33 41 L15 41Z"/>` + strich(linie([[13.6, 20], [18, 18.5], [22, 21.5], [26, 19.5], [30, 19], [34.4, 20]], 0.2)),
    gemuese: () => `<path class="orange" d="M31 15 C35 19 35 22 32 25 L12 41 C10 42 8 40 9.5 38 L25 17 C27 14 29 13.5 31 15Z"/>` + doppelt(() => linie([[31, 15], [34, 19], [32, 25], [12, 41], [9.5, 38], [25, 17], [31, 15]], 0.3)) + strich('M20 26l3 2M16 32l2.6 1.8M25 21l2 1.4', 'class="duenn"') + strich('M32 15c1-4 4-7 8-8M33 16c3-2 7-2 10 0M31 14c0-4-1-7-4-9', 'class="gruen dick"'),
    frueh: () => strich('M29 5a8 8 0 1 0 7 12A6.5 6.5 0 0 1 29 5Z') + doppelt(() => linie([[4, 40], [4, 26], [4, 32], [44, 32], [44, 40]], 0.35)) + fuell(kreis(11, 28, 4, 3, 0.3, 8)) + doppelt(() => kreis(11, 28, 4, 3, 0.3, 8)) + strich(linie([[16, 26], [42, 26], [44, 32]], 0.3)),
    entspannung: () => [[-50, 1], [-20, 1.05], [0, 1.1], [20, 1.05], [50, 1]].map(([a, k]) => `<g transform="rotate(${a} 24 34)">` + fuell(`M24 34C19 28 19 18 24 12C29 18 29 28 24 34Z`) + strich(linie([[24, 34], [20.5, 26], [21, 18], [24, 12 / k + 1], [27, 18], [27.5, 26], [24, 34]], 0.25)) + '</g>').join('') + strich(linie([[8, 38], [24, 35], [40, 38]], 0.3)),
    zeit: () => doppelt(() => linie([[9, 16], [33, 16], [31, 34], [11, 34], [9, 16]], 0.35)) + strich(bogen(34, 23, 4.5, 4.5, -1.4, 1.4, 0.2)) + strich(linie([[5, 39], [37, 39]], 0.3)) + strich('M16 12c0-2 2-2 2-4M22 12c0-2 2-2 2-4', 'class="akzent"'),
    alkohol: () => doppelt(() => linie([[14, 6], [34, 6], [33, 16], [24, 22], [15, 16], [14, 6]], 0.3)) + strich(linie([[24, 22], [24, 38]], 0.2)) + strich(linie([[16, 40], [32, 40]], 0.2)) + strich('M8 8l32 32', 'class="akzent dick"'),
    koffein: () => doppelt(() => linie([[8, 16], [32, 16], [30, 36], [10, 36], [8, 16]], 0.35)) + strich(bogen(33, 24, 4.5, 4.5, -1.4, 1.4, 0.2)) + strich(linie([[4, 40], [36, 40]], 0.3)) + strich('M15 11c0-2 2-2 2-4M21 11c0-2 2-2 2-4M27 11c0-2 2-2 2-4', 'class="akzent"') + `<text x="36" y="13" class="schrift">↓</text>`,
    handy: () => doppelt(() => linie([[14, 5], [32, 5], [32, 43], [14, 43], [14, 5]], 0.3)) + strich('M21 39h4') + strich('M28 13a5 5 0 1 0 3 7.5A4 4 0 0 1 28 13Z', 'class="akzent"'),
    eigen: () => `<path class="bf" d="${stern(24, 24, 5)}"/>` + strich(stern(24, 24, 5)),
  };

  /* ---------- Register: Name -> Zeichnung ---------- */
  const GEFUEHL = {
    // gut
    Ruhig: { augen: 'friedlich', mund: 'klein' },
    Glücklich: { augen: 'zu', mund: 'grinsen', extra: ['funken'], wange: 1 },
    Zufrieden: { augen: 'punkt', mund: 'laecheln', wange: 1 },
    Dankbar: { augen: 'zu', mund: 'laecheln', extra: ['herzchen'] },
    Selbstbewusst: { augen: 'punkt', mund: 'grinsen', extra: ['krone'] },
    Verliebt: { augen: 'herz', mund: 'laecheln', extra: ['herzen'], wange: 1 },
    Motiviert: { augen: 'gross', mund: 'grinsen', extra: ['blitzchen'] },
    Verspielt: { augen: 'zwinkern', mund: 'zunge' },
    // schwer
    Gereizt: { augen: 'punkt', brauen: 'boese', mund: 'wellig', extra: ['blitzchen'] },
    Wütend: { augen: 'punkt', brauen: 'boese', mund: 'zaehne', extra: ['dampf'] },
    Traurig: { augen: 'punkt', brauen: 'traurig', mund: 'traurig', extra: ['traene'] },
    Unruhig: { augen: 'oben', mund: 'wellig', extra: ['zittern'] },
    Ängstlich: { augen: 'gross', brauen: 'traurig', mund: 'o', extra: ['schweiss'] },
    Gestresst: { augen: 'punkt', brauen: 'boese', mund: 'zaehne', extra: ['schweiss'] },
    Überfordert: { augen: 'spirale', mund: 'wellig', extra: ['wirbel'] },
    Unsicher: { augen: 'unten', brauen: 'traurig', mund: 'wellig', extra: ['frage'] },
    Schwankend: { augen: 'gemischt', mund: 'wellig', extra: ['pfeile'] },
    Einsam: { augen: 'unten', mund: 'traurig', extra: ['wolke'] },
    Antriebslos: { augen: 'muede', mund: 'neutral', extra: ['akku'] },
    Dünnhäutig: { augen: 'gross', brauen: 'traurig', mund: 'klein', extra: ['traene'] },
    // Kopf
    Konzentriert: { augen: 'punkt', brauen: 'hoch', mund: 'neutral', extra: ['ziel'] },
    Kreativ: { augen: 'oben', mund: 'laecheln', extra: ['birne'] },
    Produktiv: { augen: 'punkt', mund: 'grinsen', extra: ['haken'] },
    Vergesslich: { augen: 'oben', mund: 'o', extra: ['frage'] },
    Benebelt: { augen: 'muede', mund: 'wellig', extra: ['nebel'] },
    Grübeln: { augen: 'oben', brauen: 'hoch', mund: 'neutral', extra: ['gedanken'] },
    // Mit anderen
    'Lieber für mich': { augen: 'friedlich', mund: 'klein', extra: ['blase'] },
    Kuschelbedürftig: { augen: 'zu', mund: 'klein', extra: ['umarmung'], wange: 1 },
  };
  const STIMMUNG = [
    { augen: 'punkt', brauen: 'traurig', mund: 'traurig', extra: ['traene'] },
    { augen: 'punkt', brauen: 'traurig', mund: 'traurig' },
    { augen: 'punkt', mund: 'neutral' },
    { augen: 'punkt', mund: 'laecheln' },
    { augen: 'zu', mund: 'grinsen', extra: ['funken'], wange: 1 },
  ];
  const NAME_KOERPER = {
    Krämpfe: 'kraempfe', Kopfschmerzen: 'kopfschmerzen', Migräne: 'migraene', Rückenschmerzen: 'ruecken', Brustspannen: 'brust', Eisprungschmerz: 'eisprung',
    Gliederschmerzen: 'glieder', Blähbauch: 'blaehbauch', Übelkeit: 'uebelkeit', Verstopfung: 'verstopfung', Durchfall: 'durchfall', Pickel: 'pickel',
    Heißhunger: 'heisshunger', 'Kein Appetit': 'keinappetit', Wassereinlagerung: 'wasser', Müde: 'muede', 'Gut geschlafen': 'schlafgut', 'Schlecht geschlafen': 'schlafschlecht',
    Schmierblutung: 'schmier',
  };

  const cache = new Map();
  function svg(key, inhalt) {
    return `<svg viewBox="0 0 48 48" class="bild" aria-hidden="true" focusable="false">${inhalt}</svg>`;
  }
  function zeichne(key, f) {
    if (!cache.has(key)) { saat(key); cache.set(key, svg(key, f())); }
    return cache.get(key);
  }
  return {
    gefuehl: (name) => (GEFUEHL[name] ? zeichne('g:' + name, () => baer(GEFUEHL[name])) : name === 'Gesellig' ? zeichne('g:Gesellig', () => zweiBaeren(false)) : name === 'Streit' ? zeichne('g:Streit', () => zweiBaeren(true)) : null),
    koerper: (name) => (NAME_KOERPER[name] ? zeichne('k:' + name, KOERPER[NAME_KOERPER[name]]) : null),
    stimmung: (n) => zeichne('s:' + n, () => baer(STIMMUNG[n - 1])),
    energie: (n) => zeichne('e:' + n, () => akku(n - 1)),
    blutung: (n) => zeichne('b:' + n, () => blutung(n)),
    gewohnheit: (icon) => zeichne('h:' + icon, GEW[icon] || GEW.eigen),
    baer: (o, key) => zeichne('x:' + (key || JSON.stringify(o)), () => baer(o)),
    fuer(name) { return this.gefuehl(name) || this.koerper(name) || null; },
    gewohnheitsIcons: Object.keys(GEW),
  };
})();
