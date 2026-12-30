/* Spass-Effekte NUR fuer den Ausdruck (Mike 30.12.2026): die Galerie bekommt immer das normale Foto.
   gesichter = [{x,y,d,a}] wie in gesicht.js. Gezeichnet wird je Gesicht mit Augenabstand = 1, Ursprung zwischen den Augen. */
var SPASS = [['clown', 'Clownsnase', 'n'], ['dick', 'Dicke Nase', 'n'], ['kuller', 'Kulleraugen', 'a'], ['riesig', 'Riesenaugen', 'a'], ['brille', 'Sonnenbrille', 'a'], ['bart', 'Schnurrbart', 'b'], ['hut', 'Partyhut', 'k'], ['krone', 'Krone', 'k'], ['hase', 'Hasenohren', 'k'], ['katze', 'Katze', 'k'], ['teufel', 'Teufel', 'k'], ['welle', 'Zerrspiegel', 's']];
/* Lupe: vergroessert alles rund um einen Punkt */
function beule(c, mx, my, r, k) {
  var x0 = Math.max(0, Math.floor(mx - r)), y0 = Math.max(0, Math.floor(my - r)), b = Math.min(c.canvas.width, Math.ceil(mx + r)) - x0, h = Math.min(c.canvas.height, Math.ceil(my + r)) - y0; if (b < 3 || h < 3) return;
  var q = c.getImageData(x0, y0, b, h), z = c.createImageData(b, h), s = q.data, d = z.data;
  for (var y = 0; y < h; y++) for (var x = 0; x < b; x++) { var dx = x + x0 - mx, dy = y + y0 - my, t = (dx * dx + dy * dy) / (r * r), f = t < 1 ? 1 - k * (1 - t) * (1 - t) : 1; punkt(s, b, h, mx + dx * f - x0, my + dy * f - y0, d, (y * b + x) * 4); }
  c.putImageData(z, x0, y0);
}
function punkt(s, b, h, x, y, d, o) { x = Math.min(b - 1.001, Math.max(0, x)); y = Math.min(h - 1.001, Math.max(0, y)); var X = x | 0, Y = y | 0, u = x - X, v = y - Y, i = (Y * b + X) * 4, j = i + b * 4; for (var k = 0; k < 3; k++) d[o + k] = (s[i + k] * (1 - u) + s[i + 4 + k] * u) * (1 - v) + (s[j + k] * (1 - u) + s[j + 4 + k] * u) * v; d[o + 3] = 255; }
function spiegel(c) { var b = c.canvas.width, h = c.canvas.height, q = c.getImageData(0, 0, b, h), z = c.createImageData(b, h), A = b * .055, B = h * .035; for (var y = 0; y < h; y++) { var sx = Math.sin(y / h * 13) * A; for (var x = 0; x < b; x++) punkt(q.data, b, h, x + sx, y + Math.sin(x / b * 9) * B, z.data, (y * b + x) * 4); } c.putImageData(z, 0, 0); }
function form(c, f, farbe, strich) { c.beginPath(); f(c); c.closePath(); if (farbe) { c.fillStyle = farbe; c.fill(); } if (strich) { c.lineWidth = strich; c.strokeStyle = '#111'; c.lineJoin = 'round'; c.stroke(); } }
function kreis(c, x, y, r, farbe, strich) { form(c, function () { c.arc(x, y, r, 0, 7); }, farbe, strich); }
var MALER = {
  clown: function (c) { kreis(c, 0, .62, .36, '#d3122a', .05); form(c, function () { c.ellipse(-.12, .48, .1, .07, -.6, 0, 7); }, '#fff'); },
  kuller: function (c, i) { [-1, 1].forEach(function (s, n) { var w = (i * 2.4 + n * 2.1) + .7; kreis(c, s * .5, 0, .38, '#fff', .06); kreis(c, s * .5 + Math.cos(w) * .15, Math.sin(w) * .15, .19, '#111'); kreis(c, s * .5 + Math.cos(w) * .15 - .06, Math.sin(w) * .15 - .07, .055, '#fff'); }); },
  brille: function (c) {
    c.lineCap = 'round'; c.lineWidth = .11; c.strokeStyle = '#0b0b0d'; c.beginPath(); c.moveTo(-1.18, -.16); c.lineTo(1.18, -.16); c.stroke();
    [-1, 1].forEach(function (s) { form(c, function () { c.moveTo(s * .1, -.24); c.lineTo(s * 1.02, -.24); c.quadraticCurveTo(s * 1.06, .4, s * .58, .4); c.quadraticCurveTo(s * .14, .38, s * .1, -.24); }, '#0b0b0d', .05); });
    c.fillStyle = 'rgba(255,255,255,.75)'; [-.86, .26].forEach(function (x) { c.beginPath(); c.moveTo(x, -.14); c.lineTo(x + .2, -.14); c.lineTo(x + .06, .16); c.lineTo(x - .02, .12); c.fill(); });
  },
  bart: function (c) { form(c, function () { c.moveTo(0, .86); c.bezierCurveTo(.16, .74, .44, .78, .6, .98); c.bezierCurveTo(.76, 1.12, .94, 1.06, 1, .84); c.bezierCurveTo(1.12, 1.3, .7, 1.4, .42, 1.24); c.bezierCurveTo(.22, 1.18, .08, 1.12, 0, 1.02); c.bezierCurveTo(-.08, 1.12, -.22, 1.18, -.42, 1.24); c.bezierCurveTo(-.7, 1.4, -1.12, 1.3, -1, .84); c.bezierCurveTo(-.94, 1.06, -.76, 1.12, -.6, .98); c.bezierCurveTo(-.44, .78, -.16, .74, 0, .86); }, '#17110d', .03); },
  hut: function (c) {
    c.save(); c.translate(.1, -1.02); c.rotate(.1); var k = function () { c.moveTo(-.88, 0); c.quadraticCurveTo(0, .26, .88, 0); c.lineTo(0, -2.1); }; form(c, k, '#fff', .07); c.save(); c.beginPath(); k(); c.clip(); c.lineWidth = .24; c.strokeStyle = '#7a1fd0'; for (var i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-1.2, -.05 - i * .5); c.lineTo(1.2, .5 - i * .5 - .9); c.stroke(); } c.restore(); form(c, k, null, .07);
    for (i = 0; i < 9; i++) kreis(c, Math.cos(i * .7) * .16, -2.12 + Math.sin(i * .7) * .16, .13, '#ffe04a'); kreis(c, 0, -2.12, .2, '#ffe04a'); c.restore();
  },
  krone: function (c) { c.save(); c.translate(0, -1.02); form(c, function () { c.moveTo(-1.02, .12); c.lineTo(-1.16, -.95); c.lineTo(-.58, -.42); c.lineTo(0, -1.2); c.lineTo(.58, -.42); c.lineTo(1.16, -.95); c.lineTo(1.02, .12); c.quadraticCurveTo(0, .34, -1.02, .12); }, '#ffd23e', .07); [[-1.16, -.98], [0, -1.24], [1.16, -.98]].forEach(function (p) { kreis(c, p[0], p[1], .13, '#fff', .05); }); [[-.6, -.06], [0, 0], [.6, -.06]].forEach(function (p) { kreis(c, p[0], p[1], .12, '#c01030', .04); }); c.restore(); },
  hase: function (c) { [-1, 1].forEach(function (s) { c.save(); c.translate(s * .5, -1.1); c.rotate(s * .16); if (s > 0) c.rotate(.12); form(c, function () { c.ellipse(0, -.95, .36, 1.12, 0, 0, 7); }, '#fff', .07); form(c, function () { c.ellipse(0, -.88, .17, .8, 0, 0, 7); }, '#e88aa8'); c.restore(); }); form(c, function () { c.ellipse(0, .58, .17, .12, 0, 0, 7); }, '#e2557f', .04); [-1, 1].forEach(function (s) { form(c, function () { c.rect(s < 0 ? -.17 : .01, 1.06, .16, .27); }, '#fff', .035); }); },
  katze: function (c) { [-1, 1].forEach(function (s) { form(c, function () { c.moveTo(s * .3, -1.2); c.lineTo(s * 1.18, -2.05); c.lineTo(s * 1.24, -.72); }, '#1a1a1e', .08); form(c, function () { c.moveTo(s * .56, -1.2); c.lineTo(s * 1.05, -1.72); c.lineTo(s * 1.08, -.92); }, '#e88aa8'); }); form(c, function () { c.moveTo(-.2, .5); c.lineTo(.2, .5); c.quadraticCurveTo(.14, .72, 0, .74); c.quadraticCurveTo(-.14, .72, -.2, .5); }, '#111'); c.lineCap = 'round'; [['#fff', .1], ['#111', .05]].forEach(function (l) { c.strokeStyle = l[0]; c.lineWidth = l[1]; [-1, 1].forEach(function (s) { [-.12, 0, .12].forEach(function (y, i) { c.beginPath(); c.moveTo(s * .42, .78 + y); c.quadraticCurveTo(s * .9, .7 + y * 2, s * 1.42, .74 + (i - 1) * .3); c.stroke(); }); }); }); },
  teufel: function (c) { [-1, 1].forEach(function (s) { form(c, function () { c.moveTo(s * .38, -1.06); c.quadraticCurveTo(s * .62, -1.7, s * 1.06, -2.02); c.quadraticCurveTo(s * 1.22, -1.3, s * .96, -.78); }, '#c40f22', .08); }); form(c, function () { c.moveTo(-.16, 1.52); c.lineTo(.16, 1.52); c.quadraticCurveTo(.12, 1.9, 0, 2.15); c.quadraticCurveTo(-.12, 1.9, -.16, 1.52); }, '#17110d', .03); }
};
/* an = {clown:1,…}, gr = Groesse der Effekte. Reihenfolge: erst verzerren, dann malen. */
function spassMalen(img, an, gesichter, gr) {
  var iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height, f = Math.min(1, 2400 / Math.max(iw, ih)), k = leinwand(Math.round(iw * f), Math.round(ih * f)), c = k.getContext('2d', { willReadFrequently: true }), B = k.width; c.imageSmoothingQuality = 'high'; c.drawImage(img, 0, 0, k.width, k.height); gr = gr || 1;
  if (an.dick || an.riesig) gesichter.forEach(function (g) { var d = g.d * B, co = Math.cos(g.a) * d, si = Math.sin(g.a) * d, o = function (x, y, r, s) { beule(c, g.x * B + x * co - y * si, g.y * B + x * si + y * co, r * d * gr, s); }; if (an.riesig) { o(-.5, 0, .52, .56); o(.5, 0, .52, .56); } if (an.dick) o(0, .55, .8, .62); });
  if (an.welle) spiegel(c);
  gesichter.forEach(function (g, i) { SPASS.slice().reverse().forEach(function (s) { if (!an[s[0]] || !MALER[s[0]]) return; c.save(); c.translate(g.x * B, g.y * B); c.rotate(g.a); c.scale(g.d * B, g.d * B); var m = { clown: .62, bart: 1, hut: -1, krone: -1, hase: -.9, teufel: -.7 }[s[0]] || 0; c.translate(0, m); c.scale(gr, gr); c.translate(0, -m); MALER[s[0]](c, i); c.restore(); }); });
  return k;
}
/* kleines Bild fuer den Auswahlknopf */
function spassKnopf(art) {
  var k = leinwand(132, 132), c = k.getContext('2d', { willReadFrequently: true }), g = { x: .5, y: .54, d: .27, a: 0 }; c.fillStyle = '#23232e'; c.fillRect(0, 0, 132, 132); c.save(); c.translate(66, 71); c.scale(35.6, 35.6);
  kreis(c, 0, .35, 1.42, '#ffd84d', .06); if (art !== 'brille' && art !== 'kuller') [-.5, .5].forEach(function (x) { kreis(c, x, 0, .15, '#222'); }); if (art !== 'clown') { kreis(c, 0, .55, .13, '#e9a92c', .03); } c.lineWidth = .1; c.strokeStyle = '#222'; c.lineCap = 'round'; c.beginPath(); c.arc(0, .72, .62, .45, 2.69); c.stroke(); c.restore();
  var an = {}; if (art) an[art] = 1; var r = spassMalen(k, an, art ? [g] : [], 1); r.className = 'sp'; return r;
}
var gesichtLaden = null;
function gesichterHolen(img) { gesichtLaden = gesichtLaden || Promise.all(['gesicht_daten.js?v=2', 'gesicht.js?v=2'].map(function (u) { return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = no; document.head.append(s); }); })); return gesichtLaden.then(function () { return gesichterFinden(img); }, function () { gesichtLaden = null; return []; }); }
