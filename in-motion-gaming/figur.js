/* Zeichnet einen Gast im selben Stil wie die Crew und rechnet daraus die Pixelbilder fuer die Wii.
   Alles passiert auf dem Handy. Masse wie in zombie_shooter/spiel/grafik/koepfe.py (Kopf 450x450, Kinn ca. 225/368)
   und kampf/grafik/kaempfer.py (Koerper 360x320, 12 Posen). */
'use strict';
var DK = '#1a1218', LI = '#140d1c';
var hex = function (f) { return [1, 3, 5].map(function (i) { return parseInt(f.slice(i, i + 2), 16); }); };
var zuHex = function (a) { return '#' + a.map(function (v) { return Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0'); }).join(''); };
var mix = function (a, b, k) { a = hex(a); b = hex(b); return zuHex(a.map(function (v, i) { return v * (1 - k) + b[i] * k; })); };
var dk = function (a, k) { return mix(a, '#0d0a14', 1 - (k || .72)); };
var hell = function (f) { f = hex(f); return f[0] * .299 + f[1] * .587 + f[2] * .114; };
var st = function (w, c) { return 'stroke="' + (c || DK) + '" stroke-width="' + (w || 7) + '" stroke-linecap="round" stroke-linejoin="round"'; };
var pf = function (d, fill, w, c) { return '<path d="' + d + '" fill="' + (fill || 'none') + '" ' + (w === 0 ? '' : st(w, c)) + '/>'; };

var TEILE = {
  foto: [['ja', 'Echtes Gesicht'], ['nein', 'Gezeichnet']],
  haut: ['#f3cdb2', '#e6b496', '#cf9a7c', '#b47a55', '#8a5638', '#5d3926'],
  haar: ['#17110f', '#3b2a20', '#5f432f', '#94703f', '#d6b063', '#b5532a', '#9a9aa2', '#e8e4dc', '#e0607e', '#4d9be0', '#58b45a', '#8f5bd6'],
  stoff: ['#1c1a21', '#f0ece2', '#8a8f99', '#c33b3b', '#e2832f', '#e8c02f', '#4f9a4a', '#2f7f8f', '#3560b0', '#6a3fa0', '#d1608f', '#6a4a30'],
  hose: ['#23252c', '#2f3a52', '#5b7ba0', '#a9adb0', '#667052', '#8a6a48'],
  auge: ['#2c1a12', '#6a4a26', '#5d7f4a', '#5b86a8', '#7a8a92'],
  akzent: ['#e0607e', '#8f7bff', '#ff9d3c', '#7ddc6a', '#ffd23c', '#5fd0e8', '#ff6ad0'],
  frisur: [['glatze', 'Glatze'], ['stoppel', 'Ganz kurz'], ['kurz', 'Kurz'], ['seite', 'Seitlich'], ['hoch', 'Hochgestylt'], ['iro', 'Irokese'], ['afro', 'Afro'], ['locken', 'Locken'], ['kinn', 'Kinnlang'], ['lang', 'Lang'], ['wellen', 'Lang, wellig'], ['dutt', 'Dutt'], ['zopf', 'Zopf'], ['dreads', 'Dreads']],
  bart: [['kein', 'Keiner'], ['stoppel', 'Stoppeln'], ['schnurr', 'Schnurrbart'], ['kinn', 'Kinnbart'], ['voll', 'Vollbart'], ['lang', 'Langer Bart']],
  brille: [['keine', 'Keine'], ['rund', 'Rund'], ['eckig', 'Eckig'], ['sonne', 'Sonnenbrille']],
  hut: [['keiner', 'Keiner'], ['kappe', 'Kappe'], ['muetze', 'Mütze'], ['fischer', 'Fischerhut'], ['band', 'Stirnband']],
  gesicht: [['oval', 'Oval'], ['rund', 'Rund'], ['kantig', 'Kantig'], ['schmal', 'Schmal']],
  schmuck: [['kein', 'Keiner'], ['ringe', 'Creolen'], ['stecker', 'Ohrstecker'], ['tunnel', 'Tunnel']],
  brauen: [['fein', 'Fein'], ['normal', 'Normal'], ['dick', 'Dick']]
};
var START = { haut: '#e6b496', haar: '#3b2a20', frisur: 'kurz', bart: 'kein', bartf: '', brille: 'keine', hut: 'keiner', hutf: '#1c1a21', gesicht: 'oval', schmuck: 'kein', brauen: 'normal', auge: '#6a4a26', shirt: '#1c1a21', hose: '#2f3a52', logo: true, akzent: '#7ddc6a' };

/* ---------- Kopf ---------- */
var augeB = function (x, y, iris, f, s) {
  if (f >= 4) { var r = f === 5 ? 30 : 25, v = x < 225 ? 3 : -3; return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#f1ead2" ' + st(5) + '/><circle cx="' + (x + v) + '" cy="' + y + '" r="' + r * .38 + '" fill="' + iris + '"/><circle cx="' + (x + v) + '" cy="' + y + '" r="' + r * .19 + '" fill="' + DK + '"/>'; }
  var a = 24, h = 17;
  return pf('M' + (x - a) + ' ' + (y + 2) + 'Q' + x + ' ' + (y - h) + ' ' + (x + a) + ' ' + (y + 2) + 'Q' + x + ' ' + (y + h * .9) + ' ' + (x - a) + ' ' + (y + 2) + 'Z', '#f1ead2', 0) + '<circle cx="' + x + '" cy="' + y + '" r="8.5" fill="' + iris + '"/><circle cx="' + x + '" cy="' + y + '" r="4" fill="' + DK + '"/><circle cx="' + (x - 3) + '" cy="' + (y - 3) + '" r="2.6" fill="#fff"/>' +
    pf('M' + (x - a - 4) + ' ' + (y + 4) + 'Q' + x + ' ' + (y - h - 2) + ' ' + (x + a + 4) + ' ' + (y + 3), '', 7) + pf('M' + (x - a + 3) + ' ' + (y + 12) + 'Q' + x + ' ' + (y + 21) + ' ' + (x + a - 3) + ' ' + (y + 12), '', 3.5, dk(s, .55));
};
var mundB = function (f, s) {
  var x0 = 180, x1 = 270, y = 286, t = f >= 4 ? 60 : 26, m = 225, w = 90, li = mix(s, '#8f2f3c', .5), d = 'M' + x0 + ' ' + y + 'Q' + m + ' ' + (y + 12) + ' ' + x1 + ' ' + y + 'Q' + (m + w * .27) + ' ' + (y + t * 1.25) + ' ' + m + ' ' + (y + t * 1.25) + 'Q' + (m - w * .27) + ' ' + (y + t * 1.25) + ' ' + x0 + ' ' + y + 'Z', zt = Math.min(t * .75, 28);
  return pf(d, '#3a1119', 9, li) + pf('M' + (x0 + 7) + ' ' + (y + 4) + 'Q' + m + ' ' + (y + 14) + ' ' + (x1 - 7) + ' ' + (y + 4) + 'Q' + (m + w * .27) + ' ' + (y + zt + 7) + ' ' + m + ' ' + (y + zt + 8) + 'Q' + (m - w * .27) + ' ' + (y + zt + 7) + ' ' + (x0 + 7) + ' ' + (y + 4) + 'Z', '#efe6c6', 0) + pf(d, '', 4);
};
/* Gesichtsformen: breiteste Stelle, Kiefer, Kinn */
var FORM = {
  oval: [132, 318, 'M132 196Q128 92 225 88Q322 92 318 196Q320 262 300 306Q274 366 225 369Q176 366 150 306Q130 262 132 196Z'],
  rund: [122, 328, 'M122 200Q118 90 225 86Q332 90 328 200Q332 276 306 318Q278 368 225 370Q172 368 144 318Q118 276 122 200Z'],
  kantig: [126, 324, 'M126 190Q124 90 225 86Q326 90 324 190L320 288Q312 336 276 366Q225 380 174 366Q138 336 130 288Z'],
  schmal: [140, 310, 'M140 194Q136 92 225 86Q314 92 310 194Q310 264 290 310Q266 374 225 378Q184 374 160 310Q140 264 140 194Z']
};
function kopfSvg(g, f) {
  var s = g.haut, h = g.haar, hl = mix(h, '#ffffff', hell(h) > 150 ? .45 : .24), F = FORM[g.gesicht] || FORM.oval, L = F[0], R = F[1], up = f === 5 ? -14 : 0, o = '', hut = g.hut !== 'keiner' && g.hut !== 'band', fr = g.frisur, b = g.bartf || mix(h, '#0d0a14', .15), str = function (l, w) { return l.map(function (d) { return pf(d, '', w || 5, hl); }).join(''); };
  /* hinter dem Kopf */
  if (fr === 'lang') o += pf('M225 40Q92 44 96 190Q92 300 74 410Q110 440 168 420L172 320H278L282 420Q340 440 376 410Q358 300 354 190Q358 44 225 40Z', h, 8) + str(['M108 220Q104 320 92 402', 'M342 220Q346 320 358 402', 'M132 300Q134 360 126 412', 'M318 300Q316 360 324 412'], 7);
  if (fr === 'wellen') o += pf('M225 40Q96 46 98 190Q92 250 62 300Q26 370 60 440Q112 462 150 424Q170 380 172 330H278Q280 380 300 424Q338 462 390 440Q424 370 388 300Q358 250 352 190Q354 46 225 40Z', h, 8) + str(['M110 210Q106 270 78 324Q52 380 78 430', 'M340 210Q344 270 372 324Q398 380 372 430', 'M134 300Q132 360 106 430', 'M316 300Q318 360 344 430'], 7);
  if (fr === 'dreads') { o += pf('M225 44Q100 48 100 190L98 300H352L350 190Q350 48 225 44Z', h, 8); [70, 98, 126, 300, 328, 356].forEach(function (x, i) { o += pf('M' + (x + (x < 225 ? 26 : -2)) + ' 200Q' + (x - (x < 225 ? 6 : -30)) + ' 300 ' + (x + (x < 225 ? 0 : 24)) + ' ' + (400 + i % 2 * 24), '', 30) + pf('M' + (x + (x < 225 ? 26 : -2)) + ' 200Q' + (x - (x < 225 ? 6 : -30)) + ' 300 ' + (x + (x < 225 ? 0 : 24)) + ' ' + (400 + i % 2 * 24), '', 18, i % 2 ? h : mix(h, '#ffffff', .12)); }); }
  if (fr === 'kinn') o += pf('M225 46Q98 50 102 196Q96 260 84 326Q108 352 160 342L168 300H282L290 342Q342 352 366 326Q354 260 348 196Q352 50 225 46Z', h, 8) + str(['M114 230Q112 280 104 322', 'M336 230Q338 280 346 322'], 6);
  if (fr === 'locken') [[110, 130], [92, 190], [88, 250], [100, 306], [340, 130], [358, 190], [362, 250], [350, 306], [150, 82], [225, 62], [300, 82]].forEach(function (p) { o += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="42" fill="' + h + '" ' + st(8) + '/>'; });
  if (fr === 'afro') o += hut ? '<ellipse cx="225" cy="196" rx="172" ry="104" fill="' + h + '" ' + st(8) + '/>' : '<ellipse cx="225" cy="162" rx="184" ry="152" fill="' + h + '" ' + st(8) + '/>';
  if (fr === 'dutt' && !hut) o += '<circle cx="225" cy="30" r="36" fill="' + h + '" ' + st(8) + '/>' + str(['M206 22Q226 6 246 24']);
  if (fr === 'zopf') o += pf('M318 120Q410 120 400 230Q396 320 420 390Q372 400 352 340Q336 250 318 200Z', h, 8) + str(['M352 150Q384 190 376 250Q374 310 392 370'], 6);
  /* Ohren, Gesicht */
  [L + 4, R - 4].forEach(function (x, i) { var v = i ? 1 : -1, y = 236; o += pf('M' + x + ' ' + (y - 28) + 'Q' + (x + 22 * v) + ' ' + (y - 34) + ' ' + (x + 20 * v) + ' ' + y + 'Q' + (x + 15 * v) + ' ' + (y + 30) + ' ' + x + ' ' + (y + 26) + 'Z', dk(s, .85), 6); });
  o += pf(F[2], s, 8) + '<path d="M' + (R - 26) + ' 118Q' + (R + 2) + ' 150 ' + R + ' 200Q' + (R + 2) + ' 264 ' + (R - 18) + ' 306Q' + (R - 44) + ' 366 228 369Q' + (R - 26) + ' 320 ' + (R - 22) + ' 240Q' + (R - 18) + ' 170 ' + (R - 26) + ' 118Z" fill="' + dk(s) + '" opacity=".5"/>';
  if (g.schmuck === 'ringe') [L - 8, R + 8].forEach(function (x) { o += '<circle cx="' + x + '" cy="292" r="20" fill="none" ' + st(7, '#d9a63f') + '/>'; });
  if (g.schmuck === 'stecker') [L - 8, R + 8].forEach(function (x) { o += '<circle cx="' + x + '" cy="264" r="9" fill="#e8eef4" ' + st(4) + '/>'; });
  if (g.schmuck === 'tunnel') [L - 8, R + 8].forEach(function (x) { o += '<circle cx="' + x + '" cy="260" r="12" fill="#2a2632" ' + st(6, '#c9ccd4') + '/>'; });
  /* Bart */
  var bl = str([]), B = g.bart;
  if (B === 'stoppel') o += '<path d="M' + (L + 4) + ' 244Q' + (L + 6) + ' 300 158 326Q184 364 225 366Q266 364 292 326Q' + (R - 6) + ' 300 ' + (R - 4) + ' 244Q' + (R - 18) + ' 272 288 268Q225 258 162 268Q' + (L + 18) + ' 272 ' + (L + 4) + ' 244Z" fill="' + b + '" opacity=".38"/>';
  if (B === 'voll' || B === 'lang') o += pf('M' + (L + 2) + ' 226L' + (L + 6) + ' 296Q' + (L + 18) + ' 356 ' + (B === 'lang' ? '176 410Q225 452 274 410' : '184 386Q225 404 266 386') + 'Q' + (R - 18) + ' 356 ' + (R - 6) + ' 296L' + (R - 2) + ' 226Q' + (R - 12) + ' 264 300 272Q270 262 225 264Q180 262 150 272Q' + (L + 12) + ' 264 ' + (L + 2) + ' 226Z', b, 5) + [[166, 318, 8], [194, 348, 4], [225, 354, 0], [256, 348, -4], [284, 318, -8]].map(function (p) { return pf('M' + p[0] + ' ' + p[1] + 'l' + p[2] + ' 24', '', 4, mix(b, '#ffffff', .2)); }).join('');
  if (B === 'kinn') o += pf('M186 332Q225 318 264 332Q266 386 225 398Q184 386 186 332Z', b, 5);
  var echt = g.foto === 'ja' && GESICHT;
  if (echt) o += '<clipPath id="gf"><path d="' + F[2] + '"/></clipPath><image href="' + GESICHT + '" x="100" y="70" width="250" height="316.7" preserveAspectRatio="none" clip-path="url(#gf)"/>' + pf(F[2], '', 8);
  else o += augeB(178, 212, g.auge, f, s) + augeB(272, 212, g.auge, f, s);
  var bw = { fein: 6, normal: 9, dick: 14 }[g.brauen] || 9; if (!echt) o += pf('M146 ' + (188 + up) + 'Q176 ' + (170 + up) + ' 208 ' + (184 + up) + 'M242 ' + (184 + up) + 'Q274 ' + (170 + up) + ' 304 ' + (188 + up), '', bw, hell(h) > 190 ? dk(h, .8) : mix(h, '#0d0a14', .2));
  if (!echt) o += pf('M212 200Q216 228 202 250Q196 268 212 268Q225 276 238 268Q254 268 248 250', '', 5, dk(s, .55)) + mundB(f, s);
  if (B === 'schnurr' || B === 'kinn' || B === 'voll' || B === 'lang') o += pf('M158 290Q188 262 225 274Q262 262 292 290Q262 284 225 286Q188 284 158 290Z', b, 5);
  var vorher = o; o = '';
  /* Haare vorne. Unter einem Hut bleibt nur, was an den Seiten herausschaut */
  if (hut) { if (fr !== 'glatze') o += pf('M' + (L - 4) + ' 176Q' + (L - 2) + ' 214 ' + (L + 8) + ' 240L' + (L + 14) + ' 180ZM' + (R + 4) + ' 176Q' + (R + 2) + ' 214 ' + (R - 8) + ' 240L' + (R - 14) + ' 180Z', h, 5); }
  else if (fr === 'stoppel') o += pf('M' + (L - 4) + ' 200Q' + (L - 14) + ' 62 225 60Q' + (R + 14) + ' 62 ' + (R + 4) + ' 200L' + (R - 6) + ' 170Q' + (R - 14) + ' 116 225 112Q' + (L + 14) + ' 116 ' + (L + 6) + ' 170Z', mix(h, s, .22), 7);
  else if (fr === 'kurz') o += pf('M' + (L - 8) + ' 220Q' + (L - 24) + ' 90 148 62Q225 26 302 62Q' + (R + 24) + ' 90 ' + (R + 8) + ' 220L' + (R - 6) + ' 196Q' + (R - 4) + ' 140 290 122Q225 104 160 124Q' + (L + 4) + ' 140 ' + (L + 6) + ' 196Z', h, 8) + str(['M152 104Q184 68 236 66', 'M196 98Q236 76 290 92', 'M254 66Q304 74 322 112']);
  else if (fr === 'seite') o += pf('M' + (L - 6) + ' 214Q' + (L - 16) + ' 60 206 46Q' + (R + 24) + ' 40 ' + (R + 8) + ' 214L' + (R - 6) + ' 190Q' + (R - 2) + ' 150 ' + (R - 20) + ' 132Q246 158 166 110Q' + (L + 6) + ' 140 ' + (L + 6) + ' 190Z', h, 8) + str(['M168 104Q240 142 312 118', 'M178 78Q250 110 318 92', 'M206 58Q262 74 302 68']);
  else if (fr === 'hoch') o += pf('M' + (L - 4) + ' 208L' + (L - 8) + ' 130L132 62L166 74L186 22L220 60L262 14L276 62L324 44L' + (R + 2) + ' 104L' + (R + 4) + ' 208L' + (R - 6) + ' 180Q' + (R - 10) + ' 132 225 122Q' + (L + 10) + ' 132 ' + (L + 6) + ' 180Z', h, 8) + str(['M170 108L190 62', 'M222 104L254 48', 'M274 110L310 72']);
  else if (fr === 'iro') o += pf('M' + (L - 2) + ' 196Q' + (L - 6) + ' 96 176 92L' + (L + 24) + ' 130Q' + (L + 6) + ' 150 ' + (L + 4) + ' 190ZM' + (R + 2) + ' 196Q' + (R + 6) + ' 96 274 92L' + (R - 24) + ' 130Q' + (R - 6) + ' 150 ' + (R - 4) + ' 190Z', mix(h, s, .45), 4) + pf('M182 126Q172 60 184 2L206 30L226 -6L246 30L268 2Q278 60 268 126Q225 104 182 126Z', h, 8) + str(['M208 100L206 44', 'M242 100L246 44']);
  else if (fr === 'afro') o += pf('M' + (L - 4) + ' 196Q' + L + ' 124 176 128Q200 112 225 124Q250 112 274 128Q' + R + ' 124 ' + (R + 4) + ' 196Q' + (R + 24) + ' 70 225 60Q' + (L - 24) + ' 70 ' + (L - 4) + ' 196Z', h, 4, h) + [[110, 110], [160, 62], [225, 42], [290, 62], [340, 110], [190, 92], [262, 92], [84, 170], [366, 170]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="6" fill="' + hl + '"/>'; }).join('');
  else if (fr === 'locken') [[L + 6, 150], [164, 112], [206, 94], [248, 94], [288, 112], [R - 6, 150]].forEach(function (p) { o += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="30" fill="' + h + '" ' + st(6) + '/>' + pf('M' + (p[0] - 12) + ' ' + (p[1] + 2) + 'q12 -18 24 0', '', 5, hl); });
  else if (fr === 'dutt' || fr === 'zopf') o += pf('M' + (L - 6) + ' 212Q' + (L - 14) + ' 62 225 58Q' + (R + 14) + ' 62 ' + (R + 6) + ' 212Q' + (R - 4) + ' 128 225 104Q' + (L + 4) + ' 128 ' + (L - 6) + ' 212Z', h, 7) + str(['M152 128Q184 80 224 68', 'M298 128Q266 80 226 68', 'M190 108Q212 84 225 74']);
  else if (fr !== 'glatze') o += pf('M225 40Q' + (L - 34) + ' 56 ' + (L - 24) + ' 236Q' + (L - 18) + ' 268 ' + (L + 4) + ' 280Q' + (L + 2) + ' 186 172 138Q206 112 232 92Q286 120 ' + (R - 6) + ' 200Q' + (R + 2) + ' 250 ' + (R + 8) + ' 284Q' + (R + 30) + ' 240 ' + (R + 24) + ' 170Q' + (R + 4) + ' 46 225 40Z', h, 7) + str(['M222 62Q146 92 122 210', 'M234 64Q310 96 332 220', 'M236 82Q286 112 310 180']);
  /* am echten Gesicht kein harter schwarzer Haaransatz, sonst sieht es nach Helm aus */
  o = vorher + (echt ? o.split('stroke="' + DK + '"').join('stroke="' + dk(h, .62) + '"') : o);
  /* Brille */
  if (g.brille === 'rund') o += '<circle cx="178" cy="214" r="41" fill="#fff" fill-opacity=".12" ' + st(9, '#2a2230') + '/><circle cx="272" cy="214" r="41" fill="#fff" fill-opacity=".12" ' + st(9, '#2a2230') + '/>' + pf('M219 208Q225 200 231 208M137 206L' + (L - 2) + ' 200M313 206L' + (R + 2) + ' 200', '', 8, '#2a2230');
  if (g.brille === 'eckig' || g.brille === 'sonne') o += '<path d="M132 190Q176 182 214 192Q218 236 196 242Q158 248 144 234Q134 216 132 190ZM236 192Q274 182 318 190Q316 216 306 234Q292 248 254 242Q232 236 236 192Z" fill="' + (g.brille === 'sonne' ? '#15121c' : '#ffffff') + '" fill-opacity="' + (g.brille === 'sonne' ? '1' : '.12') + '" ' + st(11, '#14100f') + '/>' + pf('M214 200Q225 192 236 200M132 194L' + (L - 2) + ' 198M318 194L' + (R + 2) + ' 198', '', 9, '#14100f') + pf('M150 212l16 -14M256 212l16 -14', '', 5, g.brille === 'sonne' ? '#8f86b0' : '#ffffff');
  /* Kopfbedeckung */
  var c = g.hutf;
  if (g.hut === 'kappe') o += pf('M' + (L - 18) + ' 172Q' + (L - 26) + ' 62 160 46Q225 26 290 46Q' + (R + 26) + ' 62 ' + (R + 18) + ' 172Q225 146 ' + (L - 18) + ' 172Z', c, 8) + pf('M225 38V152M164 50Q142 100 140 160M286 50Q308 100 310 160', '', 4, dk(c, .7)) + '<circle cx="225" cy="36" r="8" fill="' + dk(c, .8) + '" ' + st(4) + '/>' + pf('M' + (L - 28) + ' 178Q225 140 ' + (R + 28) + ' 178Q' + (R + 32) + ' 196 ' + (R + 16) + ' 196Q225 168 ' + (L - 16) + ' 196Q' + (L - 32) + ' 196 ' + (L - 28) + ' 178Z', dk(c, .62), 7);
  if (g.hut === 'muetze') o += pf('M' + (L - 14) + ' 168Q' + (L - 20) + ' 40 225 28Q' + (R + 20) + ' 40 ' + (R + 14) + ' 168Z', c, 8) + pf('M' + (L - 20) + ' 138Q225 110 ' + (R + 20) + ' 138V180Q225 152 ' + (L - 20) + ' 180Z', dk(c, .8), 8) + [150, 175, 200, 225, 250, 275, 300].map(function (x) { return pf('M' + x + ' ' + (128 + Math.abs(x - 225) * .08) + 'v28', '', 5, dk(c, .6)); }).join('');
  if (g.hut === 'fischer') o += pf('M158 54Q225 36 292 54L' + (R - 4) + ' 142Q225 122 ' + (L + 4) + ' 142Z', c, 8) + pf('M' + (L + 2) + ' 136Q225 116 ' + (R - 2) + ' 136L' + (R + 42) + ' 192Q225 150 ' + (L - 42) + ' 192Z', dk(c, .84), 8) + pf('M' + (L - 14) + ' 172Q225 136 ' + (R + 14) + ' 172', '', 4, dk(c, .6));
  if (g.hut === 'band') o += pf('M' + (L - 6) + ' 146Q225 116 ' + (R + 6) + ' 146V178Q225 148 ' + (L - 6) + ' 178Z', c, 7);
  return o;
}

/* ---------- Koerper (kaempfer.py) ---------- */
var KS = 'stroke="' + LI + '" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"';
var POSE = [[[-.22, -.10, .26, .10], 2, [.75, 2.1], 2.75, [-.35, .75], 0, 0], [[-.24, -.08, .28, .06], 3, [.70, 2.0], 2.68, [-.30, .80], 0, 4], [[-.50, -.62, .42, .20], 5, [.75, 2.1], 2.75, [-.6, .5], 0, 0], [[.12, -.30, -.10, -.12], 5, [.80, 2.1], 2.75, [.2, .9], 0, -3],
  [[-.34, -.20, .20, .02], -8, [2.5, 3.6], 4.0, [.5, 1.3], 4, 0], [[-.60, -.46, .62, .10], 12, [1.5, 1.62], 1.45, [-.8, -.4], 4, 6], [[-.62, -.50, .66, .06], 17, [1.1, 1.0], .72, [-.9, -.6], 4, 9], [[-.32, -.14, .30, .10], -3, [1.0, 2.3], 3.15, [.9, 2.2], 0, 5],
  [[-.10, .10, .34, .40], -15, [.4, .2], .9, [-1.1, -1.5], 5, 0], null, [[-.16, -.04, .16, .04], 0, [2.6, 3.0], 3.1, [-.8, -2.2], 4, 0], [[-.40, -.24, .42, .10], 6, [-.3, .5], 2.2, [1.45, 1.6], 4, 3]];
function glied(x, y, a1, l1, a2, l2, w, c, c2) {
  var x1 = x + l1 * Math.sin(a1), y1 = y + l1 * Math.cos(a1), x2 = x1 + l2 * Math.sin(a2), y2 = y1 + l2 * Math.cos(a2), s = '';
  [[LI, 7], [null, 0]].forEach(function (e) { s += '<path d="M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2 + '" stroke="' + (e[0] || c2 || c) + '" stroke-width="' + (w + e[1] - 3) + '" stroke-linecap="round"/><path d="M' + x + ' ' + y + 'L' + x1 + ' ' + y1 + '" stroke="' + (e[0] || c) + '" stroke-width="' + (w + e[1]) + '" stroke-linecap="round"/>'; });
  return s;
}
var LOGO = '';
function figurSvg(g, p, links) {
  var ko = p === 9, P = POSE[ko ? 8 : p], b = P[0], neig = P[1], sa = P[2], sw = P[3], oa = P[4], kf = P[5], tief = P[6], s = g.haut, w = 36, c = g.akzent, t = g.shirt, tr = function (x, y, i) { return '<g transform="translate(' + x + ' ' + y + ')">' + i + '</g>'; };
  var bein = function (x, a, u) { var x1 = x + 38 * Math.sin(a), y1 = 203 + tief + 38 * Math.cos(a), x2 = x1 + 37 * Math.sin(u), y2 = y1 + 37 * Math.cos(u); return glied(x, 203 + tief, a, 38, u, 37, 21, g.hose) + tr(x2, y2, '<path d="M-9 -6H11L22 11H-11Q-12 1 -9 -6Z" fill="#e8e3d8" ' + KS + '/><path d="M-11 11H22" stroke="#8d8778" stroke-width="4"/>'); };
  var schwert = function (x, y) { return '<g transform="translate(' + x + ' ' + y + ') rotate(' + (180 - sw * 180 / Math.PI) + ')"><path d="M-7 -14V-104L0 -122L7 -104V-14Z" fill="#dfe6ee" ' + KS + '/><path d="M1 -14V-112" stroke="#9aa6b8" stroke-width="5"/><path d="M-19 -18H19V-8H-19Z" fill="' + c + '" ' + KS + '/><path d="M-5 -8H5V18H-5Z" fill="#3a2c3c" ' + KS + '/><circle cy="21" r="6" fill="' + c + '" ' + KS + '/></g>'; };
  var arm = function (x, A, vor) { var a = A[0], u = A[1], x1 = x + 29 * Math.sin(a), y1 = 133 + 29 * Math.cos(a), x2 = x1 + 31 * Math.sin(u), y2 = y1 + 31 * Math.cos(u), e1 = x + 17 * Math.sin(a), e2 = 133 + 17 * Math.cos(a); return (vor ? schwert(x2, y2) : '') + glied(x, 133, a, 29, u, 31, 16, s) + tr(x2, y2, '<circle cy="4" r="11" fill="' + s + '" ' + KS + '/>') + '<path d="M' + x + ' 133L' + e1 + ' ' + e2 + '" stroke="' + LI + '" stroke-width="25"/><path d="M' + x + ' 133L' + e1 + ' ' + e2 + '" stroke="' + t + '" stroke-width="19"/>'; };
  var o = bein(-12, b[0], b[1]) + bein(12, b[2], b[3]), k = p !== 11 ? arm(-w + 7, oa) : '';
  k += '<path d="M' + -w + ' 128Q' + (-w + 6) + ' 119 -15 116Q0 124 15 116Q' + (w - 6) + ' 119 ' + w + ' 128L' + (w - 7) + ' 210Q0 217 ' + (-w + 7) + ' 210Z" fill="' + t + '" ' + KS + '/><path d="M' + (-w + 7) + ' 196Q0 205 ' + (w - 7) + ' 196V210Q0 217 ' + (-w + 7) + ' 210Z" fill="' + c + '" ' + KS + '/>';
  if (g.logo && LOGO) { var q = (hell(t) > 140 ? '<circle cx="6" cy="157" r="22" fill="#1c1a21"/>' : '') + '<image href="' + LOGO + '" x="-15" y="136" width="42" height="42"/>'; k += links ? '<g transform="translate(12 0) scale(-1 1)">' + q + '</g>' : q; }
  if (p === 11) k += arm(w - 9, oa);
  var gr = g.foto === 'ja' && GESICHT ? .52 : .43;      /* mit echtem Gesicht etwas groesser, damit man die Person erkennt */
  var kopf = '<g transform="translate(' + (-225 * gr + neig * .9) + ' ' + (158 - 368 * gr + tief) + ') rotate(' + -neig * .35 + ' 225 368)"><g transform="scale(' + gr + ')">' + kopfSvg(g, kf) + '</g></g>', dreh = function (i) { return '<g transform="translate(0 ' + tief + ') rotate(' + neig + ' 0 208)">' + i + '</g>'; };
  var vorn = dreh(arm(w - 7, sa, 1)), hinten = p === 4 || p === 10 || p === 11, fig = o + (hinten ? vorn + dreh(k) : dreh(k)) + kopf + (hinten ? '' : vorn), bo = p === 5 ? 'M118 40Q214 70 212 146Q196 96 118 68Z' : p === 6 ? 'M40 -30Q200 0 178 196Q160 60 40 4Z' : '';
  if (bo) fig += '<path d="' + bo + '" fill="' + c + '" opacity=".85"/><path d="' + bo + '" fill="#fff" opacity=".55" transform="translate(4 6) scale(.95)"/>';
  var r = '<g fill="none" transform="translate(150 58) scale(.84)">' + fig + '</g>';
  return ko ? '<g fill="none" transform="translate(152 4) rotate(-86 150 290)">' + r + '</g>' : r;
}

/* ---------- Rastern ---------- */
var flaeche = function (b, h) { var c = document.createElement('canvas'); c.width = b; c.height = h; return c; };
function alsBild(svg, b, h, vb) { return new Promise(function (gut, weh) { var i = new Image(); i.onload = function () { svg.indexOf('<image') < 0 ? gut(i) : setTimeout(function () { gut(i); }, GESICHT ? 250 : 120); };      /* iPhone: eingebettetes Logo braucht einen Moment */ i.onerror = function () { weh(new Error('Figur konnte nicht gezeichnet werden.')); }; i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="' + b + '" height="' + h + '" viewBox="' + vb + '">' + svg + '</svg>'); }); }
async function pixelDaten(svg, b, h, vb) { var i = await alsBild(svg, b, h, vb), c = flaeche(b, h), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(i, 0, 0, b, h); return x.getImageData(0, 0, b, h); }
async function logoLaden() { if (LOGO) return; var b = await (await fetch('logo.png')).blob(); LOGO = await new Promise(function (g) { var r = new FileReader(); r.onload = function () { g(r.result); }; r.readAsDataURL(b); }); }
/* Ausschnitt auf w x h Pixel: Flaechenmittel, schaerfen, kraeftiger, harte Kante. Ergebnis (w+2)x(h+2): rgb + 0 leer / 1 Farbe / 2 Umriss */
function verpixeln(d, B, x0, y0, b, h0, w, h) {
  var n = w * h, P = new Float32Array(n * 3), A = new Float32Array(n), x, y, i, j, c;
  for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
    var u0 = x0 + Math.floor(x * b / w), u1 = x0 + Math.max(Math.floor((x + 1) * b / w), Math.floor(x * b / w) + 1), v0 = y0 + Math.floor(y * h0 / h), v1 = y0 + Math.max(Math.floor((y + 1) * h0 / h), Math.floor(y * h0 / h) + 1), r = 0, g = 0, l = 0, a = 0, z = 0;
    for (var v = v0; v < v1; v++) for (var u = u0; u < u1; u++) { j = (v * B + u) * 4; var q = d[j + 3]; r += d[j] * q; g += d[j + 1] * q; l += d[j + 2] * q; a += q; z++; }
    i = y * w + x; A[i] = a / z; if (a) { P[i * 3] = r / a; P[i * 3 + 1] = g / a; P[i * 3 + 2] = l / a; }
  }
  var W = w + 2, H = h + 2, F = new Uint8Array(W * H * 3), M = new Uint8Array(W * H);
  for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
    i = y * w + x; if (A[i] <= 120) continue; var s = [0, 0, 0], ge = 0, e = [];
    for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) { var X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= w || Y >= h || A[Y * w + X] <= 120) continue; var k = (dx ? .6 : 1) * (dy ? .6 : 1); ge += k; for (c = 0; c < 3; c++) s[c] += P[(Y * w + X) * 3 + c] * k; }
    for (c = 0; c < 3; c++) { var o = P[i * 3 + c]; e[c] = ((o + (o - s[c] / ge) * 1.3) - 110) * 1.12 + 110; }
    var gr = e[0] * .299 + e[1] * .587 + e[2] * .114, t = (y + 1) * W + x + 1; M[t] = 1; for (c = 0; c < 3; c++) F[t * 3 + c] = Math.max(0, Math.min(255, gr + (e[c] - gr) * 1.25));
  }
  for (y = 0; y < H; y++) for (x = 0; x < W; x++) { i = y * W + x; if (!M[i] && ((x && M[i - 1] === 1) || (x < W - 1 && M[i + 1] === 1) || (y && M[i - W] === 1) || (y < H - 1 && M[i + W] === 1))) M[i] = 2; }
  return { b: W, h: H, f: F, m: M };
}
/* Farben begrenzen (Mittelschnitt) und alles in eine Datei fuer die Wii packen: GZF1, Art, 256 Farben, Farbnummern */
function packen(art, bilder, blaetter, farben) {
  var zahl = new Map(); bilder.forEach(function (p) { var s = p.s; for (var i = 0; i < s.m.length; i++) if (s.m[i] === 1) { var k = (s.f[i * 3] >> 2) << 12 | (s.f[i * 3 + 1] >> 2) << 6 | s.f[i * 3 + 2] >> 2; zahl.set(k, (zahl.get(k) || 0) + 1); } });
  var kisten = [Array.from(zahl, function (e) { return [e[0] >> 12 << 2 | 2, (e[0] >> 6 & 63) << 2 | 2, (e[0] & 63) << 2 | 2, e[1], e[0]]; })];
  while (kisten.length < farben) {
    var best = -1, bw = 0, ba = 0; kisten.forEach(function (k, n) { if (k.length < 2) return; var su = k.reduce(function (a, e) { return a + e[3]; }, 0); for (var a = 0; a < 3; a++) { var mi = 255, ma = 0; k.forEach(function (e) { mi = Math.min(mi, e[a]); ma = Math.max(ma, e[a]); }); var w = (ma - mi) * Math.pow(su, .35); if (w > bw) { bw = w; best = n; ba = a; } } });
    if (best < 0) break; var k = kisten[best].sort(function (p, q) { return p[ba] - q[ba]; }), ges = k.reduce(function (a, e) { return a + e[3]; }, 0), su = 0, i = 0; while (i < k.length - 1 && su + k[i][3] <= ges / 2) su += k[i++][3]; i = Math.max(1, i); kisten.splice(best, 1, k.slice(0, i), k.slice(i));
  }
  var laenge = blaetter.reduce(function (a, b) { return a + b[0] * b[1]; }, 0), aus = new Uint8Array(8 + 1024 + laenge), nr = new Map(); aus.set([71, 90, 70, 49, art]); aus.set([20, 13, 24, 255], 8 + 4);
  kisten.forEach(function (k, n) { var s = [0, 0, 0], g = 0; k.forEach(function (e) { g += e[3]; for (var a = 0; a < 3; a++) s[a] += e[a] * e[3]; nr.set(e[4], n + 2); }); if (g) aus.set([s[0] / g, s[1] / g, s[2] / g, 255], 8 + (n + 2) * 4); });
  var ab = [], o = 8 + 1024; blaetter.forEach(function (b) { ab.push(o); o += b[0] * b[1]; });
  bilder.forEach(function (p) { var s = p.s, B = blaetter[p.blatt][0]; for (var y = 0; y < s.h; y++) for (var x = 0; x < s.b; x++) { var i = y * s.b + x; if (s.m[i]) aus[ab[p.blatt] + (p.y + y) * B + p.x + x] = s.m[i] === 2 ? 1 : nr.get((s.f[i * 3] >> 2) << 12 | (s.f[i * 3 + 1] >> 2) << 6 | s.f[i * 3 + 2] >> 2); } });
  return aus;
}
async function gesichter(g, blatt) {
  var l = []; for (var z = 0; z < 2; z++) { var d = await pixelDaten('<g fill="none">' + kopfSvg(g, z ? 4 : 0) + '</g>', 368, 368, '0 -8 450 458'); l.push({ s: verpixeln(d.data, 368, 0, 0, 368, 368, 46, 46), blatt: blatt, x: 0, y: z * 48 }); } return l;
}
async function baueKampf(g) {
  await logoLaden(); var B = [], Z = 504, Y = 440;
  for (var l = 0; l < 2; l++) { var svg = ''; for (var p = 0; p < 12; p++) svg += '<svg x="' + p % 6 * 360 + '" y="' + (p / 6 | 0) * 320 + '" width="360" height="320">' + figurSvg(g, p, !!l) + '</svg>'; var d = await pixelDaten(svg, Z * 6, Y * 2, '0 0 2160 640'); for (p = 0; p < 12; p++) B.push({ s: verpixeln(d.data, Z * 6, p % 6 * Z, (p / 6 | 0) * Y, Z, Y, 126, 110), blatt: l, x: p % 6 * 128, y: (p / 6 | 0) * 112 }); }
  return packen(1, B.concat(await gesichter(g, 2)), [[768, 224], [768, 224], [48, 96]], 110);
}

/* ---------- Kart (karts.py): Punktwolke aus 9 Richtungen ---------- */
function wolke() { var P = [], C = [], N = []; return { P: P, C: C, N: N, pkt: function (x, y, z, f, a, b, c) { P.push(x, y, z); C.push(f[0], f[1], f[2]); N.push(a, b, c); } }; }
function quader(w, c, g, f) { f = hex(f); for (var ax = 0; ax < 3; ax++) for (var s = -1; s <= 1; s += 2) for (var i = 0; i < 80; i++) for (var j = 0; j < 80; j++) { var p = [0, 0, 0], n = [0, 0, 0]; p[ax] = s; n[ax] = s; p[(ax + 1) % 3] = i / 39.5 - 1; p[(ax + 2) % 3] = j / 39.5 - 1; w.pkt(p[0] * g[0] + c[0], p[1] * g[1] + c[1], p[2] * g[2] + c[2], f, n[0], n[1], n[2]); } }
function kugel(w, c, g, f, n) { f = hex(f); n = n || 130; for (var i = 0; i < 2 * n; i++) for (var j = 0; j < n; j++) { var a = i * Math.PI / n, b = j * Math.PI / (n - 1), x = Math.sin(b) * Math.sin(a), y = Math.cos(b), z = Math.sin(b) * Math.cos(a); w.pkt(x * g[0] + c[0], y * g[1] + c[1], z * g[2] + c[2], f, x, y, z); } }
function radW(w, c, r, b, f) { f = hex(f); var gu = [38, 34, 46]; for (var i = 0; i < 180; i++) { var a = i * Math.PI / 90, s = Math.sin(a), k = Math.cos(a), t; for (t = 0; t < 30; t++) w.pkt((t / 14.5 - 1) * b + c[0], s * r + c[1], k * r + c[2], gu, 0, s, k); for (var v = -1; v <= 1; v += 2) for (t = 0; t < 45; t++) { var q = t / 44; w.pkt(v * b + c[0], s * r * q + c[1], k * r * q + c[2], q < .55 ? f : q < .65 ? [230, 230, 230] : gu, v, 0, 0); } } }
function bildW(w, im, c, g, s) { for (var y = 0; y < im.height; y++) for (var x = 0; x < im.width; x++) { var i = (y * im.width + x) * 4; if (im.data[i + 3] > 120) w.pkt(-(x / im.width * 2 - 1) * g * s + c[0], (1 - y / im.height * 2) * g + c[1], c[2], [im.data[i], im.data[i + 1], im.data[i + 2]], 0, 0, s); } }
function kopfW(w, im, g, c, m) {
  var S = 180, a = im.data, al = new Uint8Array(S * S), d = new Float32Array(S * S), i, x, y; for (i = 0; i < S * S; i++) { al[i] = a[i * 4 + 3] > 130 ? 1 : 0; d[i] = al[i] ? 999 : 0; }
  for (var r = 0; r < 60; r++) { var n2 = new Uint8Array(S * S); for (y = 0; y < S; y++) for (x = 0; x < S; x++) { i = y * S + x; if (!al[i]) continue; d[i] = r + 1; n2[i] = x && y && x < S - 1 && y < S - 1 && al[i - 1] && al[i + 1] && al[i - S] && al[i + S] ? 1 : 0; } al = n2; }
  var glatt = g.frisur === 'glatze' || g.frisur === 'iro', h = hex(glatt ? g.haut : g.haar), hut = g.hut === 'keiner' ? null : hex(g.hutf), band = g.hut === 'band';
  for (y = 1; y < S - 1; y++) for (x = 1; x < S - 1; x++) {
    i = y * S + x; if (!d[i]) continue; var t = Math.min(1, d[i] / 58), z = Math.sqrt(1 - (1 - t) * (1 - t)), X = x / 90 - 1, Y = 1 - y / 90, gx = (d[i + 1] - d[i - 1]) / 2, gy = (d[i + S] - d[i - S]) / 2, no = [-gx * (1 - t), gy * (1 - t), t + .25], l = Math.hypot(no[0], no[1], no[2]); no = no.map(function (v) { return v / l; });
    var sr = glatt ? 1 : .86 + ((x * 7 + (y / 9 | 0) * 3) % 5 > 2 ? .22 : 0), hi = h.map(function (v) { return v * sr; }); if (hut && (band ? Y > .2 && Y < .36 : Y > .12)) { hi = hut; if (!band && Y < .2) hi = hut.map(function (v) { return v * .7; }); } if (glatt && !hut && g.frisur === 'iro' && Math.abs(X) < .22 && Y > -.1) hi = hex(g.haar);
    var vo = d[i] <= 6 ? hi : [a[i * 4], a[i * 4 + 1], a[i * 4 + 2]], put = function (k, f, nz) { w.pkt(X * m + c[0], Y * m + c[1], k * m * .92 + c[2], f, no[0], no[1], no[2] * nz); };
    put(z * .62, vo, 1);
    for (var q = 0; q < 34; q++) { var k = .6 - q * 1.32 / 33, ja = k < 0 ? z >= Math.min(1, Math.abs(k) / .72) * .97 : k < .13 ? d[i] <= 2 : z < .98 && z * .62 <= k + .03 && z * .62 >= k - .03; if (ja) put(k, k <= .08 ? hi : vo, k < 0 ? -1 : 1); }
  }
}
function ansicht(w, win) {
  var G = 256, kipp = .30, c = Math.cos(win), s = Math.sin(win), ck = Math.cos(kipp), sk = Math.sin(kipp), n = w.P.length / 3, T = new Float32Array(G * G).fill(9e9), o = new Uint8ClampedArray(G * G * 4), lx = .35, ly = .85, lz = -.05, l = Math.hypot(lx, ly, lz); lx /= l; ly /= l; lz /= l;
  for (var i = 0; i < n; i++) {
    var x = w.P[3 * i], y = w.P[3 * i + 1], z = w.P[3 * i + 2], a = c * x + s * z, b = -s * x + c * z, yy = ck * y + sk * b, zz = -sk * y + ck * b, X = G / 2 + a * G * .4 | 0, Y = G * .855 - yy * G * .4 | 0, na = c * w.N[3 * i] + s * w.N[3 * i + 2], nb = -s * w.N[3 * i] + c * w.N[3 * i + 2], h = .72 + .42 * Math.max(0, Math.min(1, na * lx + w.N[3 * i + 1] * ly + nb * lz));
    for (var dy = 0; dy < 2; dy++) for (var dx = 0; dx < 2; dx++) { var u = X + dx, v = Y + dy; if (u < 0 || v < 0 || u >= G || v >= G) continue; var j = v * G + u; if (zz < T[j]) { T[j] = zz; o[j * 4] = w.C[3 * i] * h; o[j * 4 + 1] = w.C[3 * i + 1] * h; o[j * 4 + 2] = w.C[3 * i + 2] * h; o[j * 4 + 3] = 255; } }
  }
  return o;
}
async function kartModell(g, f) {
  var w = wolke(), a = g.akzent, s = g.haut, q, rest = function (von, bis) { for (var t = 0; t < 14; t++) kugel(w, von.map(function (v, i) { return v + (bis[i] - v) * t / 13; }), [.085, .085, .085], s, 20); };
  quader(w, [0, .17, 0], [.42, .07, 1], '#26222e'); quader(w, [0, .30, .72], [.30, .12, .40], a); quader(w, [0, .24, 1.14], [.52, .07, .09], '#f0ece2'); quader(w, [0, .43, .70], [.10, .02, .40], '#f0ece2');
  for (q = -1; q <= 1; q += 2) { quader(w, [q * .5, .27, -.02], [.13, .13, .40], a); radW(w, [q * .66, .24, .74], .24, .13, a); radW(w, [q * .70, .29, -.66], .30, .17, a); rest([q * .30, .86, -.12], [q * .17, .66, .36]); }
  quader(w, [0, .46, -.84], [.44, .28, .20], '#2a2632'); quader(w, [0, .75, -.84], [.46, .02, .22], a);
  var box = await pixelDaten('<circle cx="50" cy="50" r="46" fill="#c9ccd4"/><circle cx="50" cy="50" r="38" fill="#3b3844"/><circle cx="50" cy="50" r="24" fill="#5c5868"/><circle cx="50" cy="50" r="12" fill="#e8e8ee"/>', 90, 90, '0 0 100 100'); for (q = -1; q <= 1; q += 2) bildW(w, box, [q * .21, .45, -1.05], .19, -1);
  kugel(w, [0, .72, -.24], [.31, .42, .22], g.shirt); if (g.logo) { await logoLaden(); bildW(w, await pixelDaten((hell(g.shirt) > 140 ? '<circle cx="50" cy="50" r="50" fill="#1c1a21"/>' : '') + '<image href="' + LOGO + '" width="100" height="100"/>', 90, 90, '0 0 100 100'), [0, .90, -.47], .15, -1); } quader(w, [0, .62, .40], [.17, .15, .03], '#17141c');
  if (['lang', 'wellen', 'dreads'].indexOf(g.frisur) >= 0) kugel(w, [0, 1.06, -.32], [.36, .46, .15], mix(g.haar, '#000000', .05));
  kopfW(w, await pixelDaten('<svg width="450" height="450" viewBox="0 -8 450 458"><g fill="none">' + kopfSvg(g, f) + '</g></svg>', 180, 180, '0 0 450 450'), g, [0, 1.42, -.14], .56); return w;
}
async function baueKart(g) {
  var A = [], B = [], M = await kartModell(g, 0), i, pause = function () { return new Promise(function (r) { setTimeout(r, 0); }); };
  for (i = 0; i < 9; i++) { A.push(ansicht(M, Math.PI * i / 8)); await pause(); } A.push(ansicht(await kartModell(g, 4), Math.PI * 7 / 8));
  var y = 0; [64, 52, 40, 24].forEach(function (G) { A.forEach(function (a, n) { B.push({ s: verpixeln(a, 256, 0, 0, 256, 256, G - 2, G - 2), blatt: 0, x: n * G, y: y }); }); y += G; });
  return packen(2, B.concat(await gesichter(g, 1)), [[640, 180], [48, 96]], 110);
}
/* Fertige Datei wieder anzeigen (Vorschau zeigt genau das, was die Wii bekommt) */
function zeigen(datei, ab, B, x, y, b, h) { var c = flaeche(b, h), k = c.getContext('2d'), d = k.createImageData(b, h); for (var v = 0; v < h; v++) for (var u = 0; u < b; u++) { var n = datei[1032 + ab + (y + v) * B + x + u], i = (v * b + u) * 4; for (var q = 0; q < 4; q++) d.data[i + q] = datei[8 + n * 4 + q]; } k.putImageData(d, 0, 0); return c; }
