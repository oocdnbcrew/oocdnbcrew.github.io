/* „So sieht es im Spiel aus“: echte Spielbilder (384x216) mit Loch, da hinein kommen genau die Pixel, die auch die Wii bekommt.
   Bilder und Stellen stammen aus den Spielen selbst (kampf/source/main.c: balken, maleBild; kart/source/main.c: WAHL, sicht). */
'use strict';
var SZ = {}, SZ_BAU = { kom: ['', null], krt: ['', null] };
var szBild = function (n) { return SZ[n] || (SZ[n] = new Promise(function (gut, weh) { var i = new Image(); i.onload = function () { gut(i); }; i.onerror = function () { SZ[n] = null; weh(new Error('Keine Verbindung. Bist du im WLAN für die Spiele?')); }; i.src = n + '.png'; })); };
/* Fertige Spieldatei, nur neu gerechnet, wenn sich die Figur geaendert hat */
async function szDatei(art, g) {
  var k = JSON.stringify(g) + GESICHT, b = SZ_BAU[art]; if (b[0] === k) return b[1];
  var d = await (art === 'kom' ? baueKampf : baueKart)(g); if (k === JSON.stringify(g) + GESICHT) SZ_BAU[art] = [k, d]; return d;
}
/* Pixelschrift der Spiele: 8x12 je Zeichen, 6 breit gesetzt */
function szText(k, s, x, y, gr, farbe, mitte, schrift) {
  if (mitte) x -= s.length * 3 * gr;
  for (var i = 0; i < s.length; i++) {
    var n = s.charCodeAt(i) - 32; if (n < 1 || n > 94) continue; var c = flaeche(8, 12), q = c.getContext('2d'), t = [n % 16 * 8, (n / 16 | 0) * 12, 8, 12, 0, 0, 8, 12];
    q.drawImage.apply(q, [schrift].concat(t)); q.globalCompositeOperation = 'multiply'; q.fillStyle = farbe; q.fillRect(0, 0, 8, 12); q.globalCompositeOperation = 'destination-in'; q.drawImage.apply(q, [schrift].concat(t));
    k.drawImage(c, x + i * 6 * gr - gr, y - gr, 8 * gr, 12 * gr);
  }
}
/* art: kampf | kart | rennen. Gibt { bild: Canvas, male(pose) } */
async function szene(art, g, name) {
  var l = await Promise.all([szBild({ kampf: 'szene1', kart: 'szene2', rennen: 'szene3' }[art]), szBild('schrift'), szDatei(art === 'kampf' ? 'kom' : 'krt', g)]), d = l[2], c = flaeche(384, 216), k = c.getContext('2d'); k.imageSmoothingEnabled = false;
  var n = String(name || '').toUpperCase().replace(/Ä/g, 'AE').replace(/Ö/g, 'OE').replace(/Ü/g, 'UE').normalize('NFD').replace(/ß/g, 'SS').replace(/[^A-Z0-9 .,!?:&'+\-\/]/g, '').replace(/ +/g, ' ').trim().slice(0, 10) || 'YOU', posen = {};
  var male = function (p) {
    k.drawImage(l[0], 0, 0);
    if (art === 'kampf') { k.drawImage(posen[p] || (posen[p] = zeigen(d, 0, 768, p % 6 * 128, (p / 6 | 0) * 112, 128, 112)), 83, 93); k.drawImage(posen.k || (posen.k = zeigen(d, 768 * 224 * 2, 48, 0, 0, 48, 48)), 4, 6, 24, 24); szText(k, n, 33, 23, 1, '#e0607e', false, l[1]); }
    else if (art === 'kart') { k.drawImage(zeigen(d, 640 * 180, 48, 0, 48, 48, 48), 180, 68, 24, 24); k.drawImage(zeigen(d, 0, 640, 576, 0, 64, 64), 48, 92, 96, 96); szText(k, n, 96, 190, 2, '#e0607e', true, l[1]); }
    else k.drawImage(zeigen(d, 0, 640, 0, 0, 64, 64), 160, 123);
  };
  male(0); return { bild: c, male: male };
}
/* Kaempfer bewegt sich wie im Spiel: stehen, ausholen, zuschlagen */
var SZ_TAKT = [[0, 420], [1, 420], [0, 420], [1, 420], [4, 260], [5, 340]];
function szLos(s, art) {
  if (art !== 'kampf' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var i = 0, da = 0, los = function () { if (s.bild.isConnected) da = 1; else if (da) return; s.male(SZ_TAKT[i][0]); setTimeout(los, SZ_TAKT[i][1]); i = (i + 1) % SZ_TAKT.length; }; los();
}
