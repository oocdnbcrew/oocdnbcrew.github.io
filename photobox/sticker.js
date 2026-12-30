/* Sticker 10 x 15 cm bei 203 dpi = 800 x 1200 Punkte. Vorschau weich, Druck gerastert. */
var ST = { B: 800, H: 1200, R: 16, FH: 936, FB: 768, FY: 968 };
var LINKSEITE = 'https://oocdnbcrew.github.io/l/';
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
async function fussMalen(e) {
  var k = leinwand(ST.B, ST.H - ST.FY), c = k.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, k.width, k.height); c.fillStyle = '#000'; c.textBaseline = 'middle';
  var qr = e.qr !== false, br = qr ? 556 : 768, mitte = ST.R + br / 2, s = SCHRIFT[e.stil] || SCHRIFT.modern, z1 = (e.zeile1 || '').trim(), z2 = (e.zeile2 || '').trim();
  c.textAlign = 'center';
  if (e.logo === 'ks' || e.logo === 'ooc') {
    var l = schwarz(await bildLaden(e.logo + '.png'));
    if (e.logo === 'ks') { var hh = z2 ? 160 : 200, f = Math.min(br / l.width, hh / l.height); c.drawImage(l, mitte - l.width * f / 2, 8, l.width * f, l.height * f); if (z2) { passend(c, z2, SCHRIFT.modern.f, 34, br); c.fillText(z2, mitte, 198); } }
    else {
      c.drawImage(l, ST.R + 4, 14, 196, 196); var X = ST.R + 220, B = br - 220; c.textAlign = 'left'; var t = z1 || 'OUT OF CONTROL'; if (s.gross) t = t.toUpperCase();
      passend(c, t, s.f, 64, B); c.fillText(t, X, z2 ? 88 : 112); if (z2) { passend(c, z2, SCHRIFT.modern.f, 36, B); c.fillText(z2, X, 150); }
    }
  } else {
    if (s.gross) z1 = z1.toUpperCase();
    passend(c, z1, s.f, 92, br - 12); c.fillText(z1, mitte, z2 || e.symbol ? 82 : 112);
    if (z2) { passend(c, z2, s.gross ? SCHRIFT.modern.f : s.f, 40, br - 110); c.fillText(z2, mitte, 166); }
    if (e.symbol && e.symbol !== 'kein') { var w = z2 ? c.measureText(z2).width / 2 + 32 : 30; symbolMalen(c, e.symbol, mitte - w, 166, 30); symbolMalen(c, e.symbol, mitte + w, 166, 30); }
  }
  if (qr) qrMalen(c, e.qrZiel || LINKSEITE, 588, 14, 196, await bildLaden('ooc.png'));
  var d = c.getImageData(0, 0, k.width, k.height), a = d.data; for (var i = 0; i < a.length; i += 4) { var v = (a[i] + a[i + 1] + a[i + 2]) / 3 < 140 ? 0 : 255; a[i] = a[i + 1] = a[i + 2] = v; } c.putImageData(d, 0, 0);
  return k.toDataURL('image/png');
}
/* lage = {x,y,z}: Mitte des Ausschnitts (0..1) und Zoom >= 1 */
async function stickerMalen(img, lage, e, hell, druck) {
  var k = leinwand(ST.B, ST.H), c = k.getContext('2d', { willReadFrequently: true }), iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
  c.fillStyle = '#fff'; c.fillRect(0, 0, ST.B, ST.H); c.imageSmoothingQuality = 'high';
  var f = Math.max(ST.FB / iw, ST.FH / ih) * (lage.z || 1), sw = ST.FB / f, sh = ST.FH / f, sx = Math.min(iw - sw, Math.max(0, lage.x * iw - sw / 2)), sy = Math.min(ih - sh, Math.max(0, lage.y * ih - sh / 2));
  c.drawImage(img, sx, sy, sw, sh, ST.R, ST.R, ST.FB, ST.FH);
  var d = c.getImageData(ST.R, ST.R, ST.FB, ST.FH), a = d.data, n = ST.FB * ST.FH, g = new Float32Array(n), hi = new Uint32Array(256), i, v;
  for (i = 0; i < n; i++) { v = a[i * 4] * .299 + a[i * 4 + 1] * .587 + a[i * 4 + 2] * .114; g[i] = v; hi[v | 0]++; }
  var lo = 0, ho = 255, s = 0; while (lo < 120 && (s += hi[lo]) < n * .01) lo++; s = 0; while (ho > 135 && (s += hi[ho]) < n * .01) ho--;
  var gm = hell || .62, lut = new Float32Array(256); for (i = 0; i < 256; i++) lut[i] = 255 * (.05 + .95 * Math.pow(Math.min(1, Math.max(0, (i - lo) / (ho - lo))), gm));
  for (i = 0; i < n; i++) g[i] = lut[g[i] | 0];
  if (druck) { var W = ST.FB; for (var y = 0; y < ST.FH; y++) for (var x = 0; x < W; x++) { i = y * W + x; var o = g[i], w = o < 128 ? 0 : 255, q = o - w; g[i] = w; if (x + 1 < W) g[i + 1] += q * 7 / 16; if (y + 1 < ST.FH) { if (x) g[i + W - 1] += q * 3 / 16; g[i + W] += q * 5 / 16; if (x + 1 < W) g[i + W + 1] += q / 16; } } }
  for (i = 0; i < n; i++) { a[i * 4] = a[i * 4 + 1] = a[i * 4 + 2] = g[i]; a[i * 4 + 3] = 255; } c.putImageData(d, ST.R, ST.R);
  if (e.rahmen === 'rund') { c.fillStyle = '#fff'; c.beginPath(); c.rect(0, 0, ST.B, ST.FY - 8); c.roundRect(ST.R, ST.R, ST.FB, ST.FH, 56); c.fill('evenodd'); }
  if (e.rahmen === 'linie') { c.strokeStyle = '#fff'; c.lineWidth = 5; c.strokeRect(ST.R + 20, ST.R + 20, ST.FB - 40, ST.FH - 40); }
  c.drawImage(await bildLaden(e.fuss || await fussMalen(e)), 0, ST.FY); return k;
}
/* Foto fuer die Galerie: hoechstens 2048 px, bei OoC-Events immer mit Wasserzeichen */
async function galeriefoto(img, stempel) {
  var iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height, f = Math.min(1, 2048 / Math.max(iw, ih)), k = leinwand(Math.round(iw * f), Math.round(ih * f)), c = k.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(img, 0, 0, k.width, k.height);
  if (stempel) { var l = await bildLaden('ooc.png'), g = Math.min(k.width, k.height) * .14, r = Math.min(k.width, k.height) * .03; c.globalAlpha = .92; c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = g * .08; c.drawImage(l, k.width - g - r, k.height - g - r, g, g); }
  return k.toDataURL('image/jpeg', .86);
}
