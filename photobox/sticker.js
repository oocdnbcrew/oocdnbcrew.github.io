/* Sticker 10 x 15 cm bei 203 dpi = 800 x 1200 Punkte. Vorschau weich, Druck gerastert. */
var ST = { B: 800, H: 1200, R: 16, FH: 936, FB: 768, FY: 968 };
var LINKSEITE = 'https://oocdnbcrew.github.io/l/', VOTESEITE = 'https://oocdnbcrew.github.io/v/?p=';
var SCHRIFT = {
  elegant: { f: 'italic 700 %px Georgia,"Noto Serif","Times New Roman",serif', k: 1 },
  modern: { f: '800 %px "Segoe UI",Roboto,-apple-system,Helvetica,Arial,sans-serif', k: 1 },
  fett: { f: '900 %px "Arial Black","Roboto Black",Roboto,Impact,sans-serif', k: 1, gross: true }
};
var BILD = {};
function bildLaden(url) {
  return BILD[url] || (BILD[url] = new Promise(function (ok, no) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { delete BILD[url]; no(new Error('Bild')); }; i.src = url; }));
}
function leinwand(b, h) { var c = document.createElement('canvas'); c.width = b; c.height = h; return c; }
function schwarz(img) { var c = leinwand(img.naturalWidth, img.naturalHeight), x = c.getContext('2d'); x.drawImage(img, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height); return c; }
function passend(c, text, font, max, breite) { var g = max; do { c.font = font.replace('%', g); if (c.measureText(text).width <= breite) break; g -= 2; } while (g > 16); return g; }
function symbolMalen(c, art, x, y, g) {
  c.save(); c.translate(x, y); c.scale(g / 20, g / 20); c.beginPath();
  if (art === 'herz') { c.moveTo(0, 8); c.bezierCurveTo(-14, -2, -8, -12, 0, -5); c.bezierCurveTo(8, -12, 14, -2, 0, 8); }
  else if (art === 'stern') { for (var i = 0; i < 10; i++) { var r = i % 2 ? 4.2 : 10, a = -Math.PI / 2 + i * Math.PI / 5; c.lineTo(r * Math.cos(a), r * Math.sin(a)); } }
  else if (art === 'note') { c.ellipse(-3, 6, 4.4, 3.4, -.3, 0, 7); c.rect(.2, -10, 1.8, 16); c.moveTo(2, -10); c.lineTo(9, -5); c.lineTo(9, -1); c.lineTo(2, -5); }
  c.closePath(); c.fillStyle = '#000'; c.fill(); c.restore();
}
/* Fussleiste einmal beim Speichern malen: dadurch sieht jeder Ausdruck gleich aus, egal welches Handy */
function datAn(e) { return e.dat === undefined ? e.typ === 'ooc' : !!e.dat; }
var LOGOS = { ks: 1, cb: 1, oa: 1, vn: 1, ril: 1 };
/* Galerie-Hinweis ganz unten rechts, nur OoC-Events (Verleih: keine Werbung, private Fotos). Datum steht links daneben. */
function direktAn(e) { return e.typ !== 'ooc' || e.direkt !== false; } /* false: Fotos warten erst auf Freigabe, also keinen Galerie-Hinweis drucken */
function hinweisAn(e) { return e.typ === 'ooc' && (direktAn(e) || !!e.vote); } /* e.vote: Foto macht beim Fotocontest mit */
function hinweisMalen(c, e) { var b = 768 - (datAn(e) ? 150 : 0), t = e.vote ? 'VOTE FOR ME! Scan the code – photo contest' : 'Want this pic in colour and best quality? ' + (e.qr !== false ? 'Scan the code for our photo gallery!' : 'Find it in our online photo gallery!'); c.fillStyle = '#000'; c.textAlign = 'right'; c.textBaseline = 'alphabetic'; var f = '600 %px "Segoe UI",Roboto,-apple-system,Helvetica,Arial,sans-serif', g = e.vote ? 29 : 21; if (e.vote) f = f.replace('600', '800'); do { c.font = f.replace('%', g); g -= .5; } while (c.measureText(t).width > b && g > 14); c.fillText(t, ST.R + 766, ST.H - 13); }
async function fussMalen(e) {
  var k = leinwand(ST.B, ST.H - ST.FY), c = k.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, k.width, k.height); c.fillStyle = '#000'; c.textBaseline = 'middle';
  var qr = e.typ !== 'verleih' && (e.qr !== false || !!e.vote), br = qr ? 556 : 768, mitte = ST.R + br / 2, s = SCHRIFT[e.stil] || SCHRIFT.modern, z1 = (e.zeile1 || (e.typ === 'verleih' ? e.name : '') || '').trim(), z2 = (e.zeile2 || '').trim();
  c.textAlign = 'center';
  if (LOGOS[e.logo] || e.logo === 'ooc') {
    var l = schwarz(await bildLaden(e.logo + '.png'));
    if (LOGOS[e.logo]) { var hh = z2 ? (hinweisAn(e) ? 148 : 160) : hinweisAn(e) ? 180 : datAn(e) && e.logo !== 'oa' ? 178 : 204, f = Math.min(br / l.width, hh / l.height); c.drawImage(l, mitte - l.width * f / 2, 6, l.width * f, l.height * f); if (z2) { passend(c, z2, SCHRIFT.modern.f, 34, br); c.fillText(z2, mitte, hinweisAn(e) ? 174 : 184); } }
    else {
      var lg = datAn(e) || hinweisAn(e) ? 180 : 196; c.drawImage(l, ST.R + 4, 8, lg, lg); var X = ST.R + 220, B = br - 220; c.textAlign = 'left'; var t = z1 || 'OUT OF CONTROL'; if (s.gross) t = t.toUpperCase();
      passend(c, t, s.f, 64, B); c.fillText(t, X, z2 ? 88 : 112); if (z2) { passend(c, z2, SCHRIFT.modern.f, 36, B); c.fillText(z2, X, 150); }
    }
  } else {
    if (s.gross) z1 = z1.toUpperCase();
    passend(c, z1, s.f, 92, br - 12); c.fillText(z1, mitte, z2 || e.symbol ? 82 : 112);
    if (z2) { passend(c, z2, s.gross ? SCHRIFT.modern.f : s.f, 40, br - 110); c.fillText(z2, mitte, 166); }
    if (e.symbol && e.symbol !== 'kein') { var w = z2 ? c.measureText(z2).width / 2 + 32 : 30; symbolMalen(c, e.symbol, mitte - w, 166, 30); symbolMalen(c, e.symbol, mitte + w, 166, 30); }
  }
  if (qr) qrMalen(c, e.vote ? VOTESEITE + e.vote : e.qrZiel || LINKSEITE, hinweisAn(e) ? 592 : 588, hinweisAn(e) ? 0 : 14, hinweisAn(e) ? 192 : 196, await bildLaden('ooc.png'));
  var d = c.getImageData(0, 0, k.width, k.height), a = d.data; for (var i = 0; i < a.length; i += 4) { var v = (a[i] + a[i + 1] + a[i + 2]) / 3 < 140 ? 0 : 255; a[i] = a[i + 1] = a[i + 2] = v; } c.putImageData(d, 0, 0);
  return k.toDataURL('image/png');
}
function ausschnitt(iw, ih, lage) { var f = Math.max(ST.FB / iw, ST.FH / ih) * (lage.z || 1), sw = ST.FB / f, sh = ST.FH / f; return { x: Math.min(iw - sw, Math.max(0, lage.x * iw - sw / 2)), y: Math.min(ih - sh, Math.max(0, lage.y * ih - sh / 2)), b: sw, h: sh, f: f }; }
/* weichzeichnen: drei schnelle Mittelwert-Durchgaenge in beide Richtungen, Rand wird verlaengert */
function weich(q, W, H, r) {
  var a = Float32Array.from(q), b = new Float32Array(a.length), n = 2 * r + 1;
  var zug = function (v, z, start, schritt, len) { var s = 0, k; for (k = -r; k <= r; k++) s += v[start + schritt * Math.min(len - 1, Math.max(0, k))]; for (k = 0; k < len; k++) { z[start + schritt * k] = s / n; s += v[start + schritt * Math.min(len - 1, k + r + 1)] - v[start + schritt * Math.max(0, k - r)]; } };
  for (var d = 0; d < 3; d++) { for (var y = 0; y < H; y++) zug(a, b, y * W, 1, W); for (var x = 0; x < W; x++) zug(b, a, x, W, H); }
  return a;
}
/* lage = {x,y,z}: Mitte des Ausschnitts (0..1) und Zoom >= 1; hl/ko = Helligkeit/Kontrast vom Gast (-1..1, 0 = wie von der Box vorgegeben) */
async function stickerMalen(img, lage, e, hell, druck) {
  var k = leinwand(ST.B, ST.H), c = k.getContext('2d', { willReadFrequently: true }), iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
  c.fillStyle = '#fff'; c.fillRect(0, 0, ST.B, ST.H); c.imageSmoothingQuality = 'high';
  var au = ausschnitt(iw, ih, lage);
  c.drawImage(img, au.x, au.y, au.b, au.h, ST.R, ST.R, ST.FB, ST.FH);
  var d = c.getImageData(ST.R, ST.R, ST.FB, ST.FH), a = d.data, n = ST.FB * ST.FH, g = new Float32Array(n), hi = new Uint32Array(256), i, v;
  for (i = 0; i < n; i++) { v = a[i * 4] * .299 + a[i * 4 + 1] * .587 + a[i * 4 + 2] * .114; g[i] = v; hi[v | 0]++; }
  var lo = 0, ho = 255, s = 0; while (lo < 120 && (s += hi[lo]) < n * .01) lo++; s = 0; while (ho > 135 && (s += hi[ho]) < n * .01) ho--;
  /* Abstimmung B3 (Probedruck 01.01.2027): mehr Tiefe durch oertlichen Kontrast, dann Helligkeit, dann Kanten schaerfen */
  var gm = (hell || .62) * Math.pow(2, -1.1 * (lage.hl || 0)), kf = Math.pow(2, 1.1 * (lage.ko || 0)); for (i = 0; i < n; i++) g[i] = Math.min(1, Math.max(0, (g[i] - lo) / (ho - lo)));
  var m = weich(g, ST.FB, ST.FH, 80); for (i = 0; i < n; i++) g[i] = .05 + .95 * Math.pow(Math.min(1, Math.max(0, g[i] + .55 * (g[i] - m[i]))), gm);
  if (kf !== 1) for (i = 0; i < n; i++) g[i] = Math.min(1, Math.max(0, .5 + (g[i] - .5) * kf));
  var f1 = weich(g, ST.FB, ST.FH, 1), f3 = weich(g, ST.FB, ST.FH, 3); for (i = 0; i < n; i++) g[i] = 255 * Math.min(1, Math.max(0, g[i] + .9 * (g[i] - f1[i]) + .45 * (g[i] - f3[i])));
  if (druck) { var W = ST.FB; for (var y = 0; y < ST.FH; y++) { var z = y & 1 ? -1 : 1; for (var j0 = 0; j0 < W; j0++) { var x = z > 0 ? j0 : W - 1 - j0, vor = x + z, hin = x - z; i = y * W + x; var o = g[i], w = o < 128 ? 0 : 255, q = o - w; g[i] = w; if (vor >= 0 && vor < W) g[i + z] += q * 7 / 16; if (y + 1 < ST.FH) { if (hin >= 0 && hin < W) g[i + W - z] += q * 3 / 16; g[i + W] += q * 5 / 16; if (vor >= 0 && vor < W) g[i + W + z] += q / 16; } } } }
  for (i = 0; i < n; i++) { a[i * 4] = a[i * 4 + 1] = a[i * 4 + 2] = g[i]; a[i * 4 + 3] = 255; } c.putImageData(d, ST.R, ST.R);
  if (e.rahmen === 'rund') { c.fillStyle = '#fff'; c.beginPath(); c.rect(0, 0, ST.B, ST.FY - 8); c.roundRect(ST.R, ST.R, ST.FB, ST.FH, 56); c.fill('evenodd'); }
  if (e.rahmen === 'linie') { c.strokeStyle = '#fff'; c.lineWidth = 5; c.strokeRect(ST.R + 20, ST.R + 20, ST.FB - 40, ST.FH - 40); }
  c.drawImage(await bildLaden((e.typ !== 'ooc' && e.fuss) || await fussMalen(e)), 0, ST.FY); /* OoC immer frisch: gespeicherte Fussleisten kennen den Hinweis nicht */
  if (datAn(e)) { var j = new Date(), zz = function (n) { return String(n).padStart(2, '0'); }; c.fillStyle = '#000'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.font = '700 23px "Segoe UI",Roboto,-apple-system,Helvetica,Arial,sans-serif'; c.fillText(zz(j.getDate()) + '.' + zz(j.getMonth() + 1) + '.' + j.getFullYear(), ST.R + 2, ST.H - 14); }
  if (hinweisAn(e)) hinweisMalen(c, e);
  return k;
}
/* Foto fuer die Galerie: hoechstens 3000 px und unter 4,5 MB (mehr nimmt die KI-Kontrolle nicht).
   Wasserzeichen nach den Galerie-Regeln (wie galerie_fuellen.py): Kabelsalat-Events Kabelsalat-Schriftzug 22 %, sonst OoC-Logo 12 %,
   Rand 3 %, Deckkraft 92 %. Ist unten rechts sicher schon ein Logo, kommt kein zweites; im Zweifel wird gestempelt. e = Event oder null (Verleih: ohne). */
var wzLaden = null;
function schonLogo(img) { wzLaden = wzLaden || new Promise(function (ok, no) { var s = document.createElement('script'); s.src = 'wz.js?v=2'; s.onload = ok; s.onerror = no; document.head.append(s); }); return wzLaden.then(function () { return wzHat(img); }).catch(function () { wzLaden = null; return false; }); }
async function galeriefoto(img, e) {
  var iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height, f = Math.min(1, 3000 / Math.max(iw, ih)), k = leinwand(Math.round(iw * f), Math.round(ih * f)), c = k.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(img, 0, 0, k.width, k.height);
  if (e && !(await schonLogo(img))) { var ks = /kabelsalat/i.test(e.album || e.name || ''), l = await bildLaden(ks ? 'ks.png' : 'ooc.png'), m = Math.min(k.width, k.height), b = Math.round(m * (ks ? .22 : .12)), h = Math.round(b * l.naturalHeight / l.naturalWidth), r = Math.round(m * .03); c.globalAlpha = .92; c.drawImage(l, k.width - b - r, k.height - h - r, b, h); c.globalAlpha = 1; }
  for (var q = .92; ; q -= .08) { var u = k.toDataURL('image/jpeg', q); if (u.length < 4500000 || q < .4) return u; }
}
