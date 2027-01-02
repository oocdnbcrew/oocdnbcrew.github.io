/* Echtes Gesicht auf der Spielfigur. Alles passiert auf dem Handy: Augen waagerecht ausrichten, Helligkeit angleichen, Rand weich in die Hautfarbe.
   GESICHT = kleines JPEG (150x190) im Mass von kopfSvg (x 100..350, y 70..386.7; Augen bei 178/212 und 272/212).
   Gespeichert wird es hinten am Auswahlbild (d.bild) und wird deshalb mit dem Gast geloescht. */
'use strict';
var GESICHT = '', MARKE = 'OOCGESICHT';
var hell3 = function (c) { return c[0] * .299 + c[1] * .587 + c[2] * .114; };
/* l, r = Augen [x,y] im Foto; gibt { bild, haut, farbe(x,y) } zurueck. x,y in Augenabstaenden ab der Mitte zwischen den Augen */
function gesichtBacken(foto, l, r) {
  var mx = (l[0] + r[0]) / 2, my = (l[1] + r[1]) / 2, d = Math.hypot(r[0] - l[0], r[1] - l[1]), a = Math.atan2(r[1] - l[1], r[0] - l[0]), B = 150, H = 190, c = flaeche(B, H), k = c.getContext('2d', { willReadFrequently: true });
  var roh = function (x, y) {
    var X = Math.round(mx + (x * Math.cos(a) - y * Math.sin(a)) * d), Y = Math.round(my + (x * Math.sin(a) + y * Math.cos(a)) * d), q = Math.max(1, Math.round(d * .09)); if (X < q || Y < q || X >= foto.width - q || Y >= foto.height - q) return null;
    var p = foto.getContext('2d').getImageData(X - q, Y - q, 2 * q + 1, 2 * q + 1).data, n = [[], [], []]; for (var i = 0; i < p.length; i += 4) for (var j = 0; j < 3; j++) n[j].push(p[i + j]); return n.map(function (v) { return v.sort(function (s, t) { return s - t; })[v.length >> 1]; });
  };
  var w = [[-.5, .5], [.5, .5], [-.42, .65], [.42, .65]].map(function (p) { return roh(p[0], p[1]); }).filter(Boolean).sort(function (p, q) { return hell3(p) - hell3(q); }), haut = w.length ? w[w.length >> 1] : [214, 170, 145];
  var he = hell3(haut), auf = Math.max(100, Math.min(200, he)) / Math.max(20, he), klar = function (v) { return Math.max(0, Math.min(255, v)); }; haut = haut.map(function (v) { return klar(v * auf); });
  k.fillStyle = zuHex(haut); k.fillRect(0, 0, B, H); k.scale(.6, .6); k.translate(125, 142); k.scale(94 / d, 94 / d); k.rotate(-a); k.translate(-mx, -my); k.imageSmoothingQuality = 'high'; k.drawImage(foto, 0, 0);
  var D = k.getImageData(0, 0, B, H), p = D.data, m = hell3(haut);
  for (var y = 0; y < H; y++) for (var x = 0; x < B; x++) {
    var i = (y * B + x) * 4, u = (x / .6 - 125) / 92, v = (y / .6 - 160) / 140, e = Math.sqrt(u * u + v * v), t = Math.max(0, Math.min(1, (1 - e) / .16)), f = [0, 1, 2].map(function (j) { return (p[i + j] * auf - m) * 1.18 + m; }), g = hell3(f); t = t * t * (3 - 2 * t);
    for (var j = 0; j < 3; j++) p[i + j] = klar((g + (f[j] - g) * 1.12) * t + haut[j] * (1 - t));
  }
  k.putImageData(D, 0, 0);
  return { bild: c.toDataURL('image/jpeg', .85), haut: zuHex(haut), farbe: function (x, y) { var q = roh(x, y); return q && q.map(function (v) { return klar(v * auf); }); } };
}
/* Haarfarbe und Haarlaenge schaetzen; null = nicht erkennbar */
function haareRaten(f) {
  var o = [[0, -1.45], [-.5, -1.35], [.5, -1.35]].map(function (p) { return f.farbe(p[0], p[1]); }).filter(Boolean).sort(function (a, b) { return hell3(a) - hell3(b); }); if (!o.length) return null;
  var h = o[o.length >> 1], ab = function (a) { return a ? Math.hypot(a[0] - h[0], a[1] - h[1], a[2] - h[2]) : 999; }, hint = [[-2.7, -.7], [2.7, -.7]].every(function (p) { return ab(f.farbe(p[0], p[1])) > 60; });
  var da = function (y) { return [-1.3, 1.3].every(function (x) { return Math.min(ab(f.farbe(x, y)), ab(f.farbe(x * 1.15, y))) < 55; }); };
  return { farbe: zuHex(h), frisur: hint && da(.9) ? da(2) ? 'lang' : 'kinn' : '' };
}
var gesichtRein = function (png, jpg) { return jpg ? 'data:image/png;base64,' + btoa(atob(png.split(',')[1]) + MARKE + atob(jpg.split(',')[1])) : png; };
var gesichtAus = function (png) { try { var s = atob(String(png).split(',')[1]), i = s.lastIndexOf(MARKE); return i < 0 ? '' : 'data:image/jpeg;base64,' + btoa(s.slice(i + MARKE.length)); } catch (e) { return ''; } };
