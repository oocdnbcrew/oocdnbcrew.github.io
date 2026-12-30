/* QR-Code (Byte-Modus, Fehlerkorrektur H, Version 1-10) und Zeichnen mit OoC-Logo in der Mitte */
(function () {
  var EC = [0, 17, 28, 22, 16, 22, 28, 26, 26, 24, 28], BL = [0, 1, 1, 2, 4, 4, 4, 5, 6, 8, 8];
  function roh(v) { var r = (16 * v + 128) * v + 64; if (v >= 2) { var n = Math.floor(v / 7) + 2; r -= (25 * n - 10) * n - 55; if (v >= 7) r -= 36; } return r; }
  function mul(x, y) { var z = 0; for (var i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11D); z ^= ((y >>> i) & 1) * x; } return z; }
  function teiler(g) { var r = []; for (var i = 0; i < g - 1; i++) r.push(0); r.push(1); var w = 1; for (i = 0; i < g; i++) { for (var j = 0; j < g; j++) { r[j] = mul(r[j], w); if (j + 1 < g) r[j] ^= r[j + 1]; } w = mul(w, 2); } return r; }
  function rest(d, t) { var r = t.map(function () { return 0; }); d.forEach(function (b) { var f = b ^ r.shift(); r.push(0); t.forEach(function (c, i) { r[i] ^= mul(c, f); }); }); return r; }
  window.qrMatrix = function (text) {
    var by = Array.from(new TextEncoder().encode(text)), v, cap;
    for (v = 1; v <= 10; v++) { cap = Math.floor(roh(v) / 8) - EC[v] * BL[v]; if (4 + (v < 10 ? 8 : 16) + by.length * 8 <= cap * 8) break; }
    if (v > 10) throw new Error('QR-Text zu lang');
    var bit = [], add = function (w, n) { for (var i = n - 1; i >= 0; i--) bit.push((w >>> i) & 1); };
    add(4, 4); add(by.length, v < 10 ? 8 : 16); by.forEach(function (b) { add(b, 8); });
    add(0, Math.min(4, cap * 8 - bit.length)); add(0, (8 - bit.length % 8) % 8);
    for (var p = 0xEC; bit.length < cap * 8; p ^= 0xEC ^ 0x11) add(p, 8);
    var da = []; for (var i = 0; i < bit.length; i += 8) da.push(parseInt(bit.slice(i, i + 8).join(''), 2));
    var ges = Math.floor(roh(v) / 8), kurz = BL[v] - ges % BL[v], kl = Math.floor(ges / BL[v]), te = teiler(EC[v]), bl = [], k = 0;
    for (i = 0; i < BL[v]; i++) { var d = da.slice(k, k + kl - EC[v] + (i < kurz ? 0 : 1)); k += d.length; var e = rest(d, te); if (i < kurz) d.push(null); bl.push(d.concat(e)); }
    var cw = []; for (i = 0; i < bl[0].length; i++) bl.forEach(function (b) { if (b[i] !== null) cw.push(b[i]); });
    var n = v * 4 + 17, m = [], f = []; for (i = 0; i < n; i++) { m.push(Array(n).fill(0)); f.push(Array(n).fill(false)); }
    var s = function (x, y, w) { if (x >= 0 && y >= 0 && x < n && y < n) { m[y][x] = w ? 1 : 0; f[y][x] = true; } };
    for (i = 0; i < n; i++) { s(6, i, i % 2 === 0); s(i, 6, i % 2 === 0); }
    [[3, 3], [n - 4, 3], [3, n - 4]].forEach(function (c) { for (var dy = -4; dy <= 4; dy++) for (var dx = -4; dx <= 4; dx++) { var q = Math.max(Math.abs(dx), Math.abs(dy)); s(c[0] + dx, c[1] + dy, q !== 2 && q !== 4); } });
    if (v > 1) {
      var na = Math.floor(v / 7) + 2, st = Math.floor((v * 8 + na * 3 + 5) / (na * 4 - 4)) * 2, ap = [6]; for (var po = n - 7; ap.length < na; po -= st) ap.splice(1, 0, po);
      ap.forEach(function (x, a) { ap.forEach(function (y, b) { if ((a === 0 && b === 0) || (a === 0 && b === na - 1) || (a === na - 1 && b === 0)) return; for (var dy = -2; dy <= 2; dy++) for (var dx = -2; dx <= 2; dx++) s(x + dx, y + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1); }); });
    }
    if (v >= 7) { var r = v; for (i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1F25); var vb = v << 12 | r; for (i = 0; i < 18; i++) { var w = (vb >>> i) & 1, a1 = n - 11 + i % 3, b1 = Math.floor(i / 3); s(a1, b1, w); s(b1, a1, w); } }
    var form = function (mk) {
      var d0 = 2 << 3 | mk, r0 = d0; for (var i = 0; i < 10; i++) r0 = (r0 << 1) ^ ((r0 >>> 9) * 0x537); var b = (d0 << 10 | r0) ^ 0x5412, g = function (i) { return (b >>> i) & 1; };
      for (i = 0; i <= 5; i++) s(8, i, g(i)); s(8, 7, g(6)); s(8, 8, g(7)); s(7, 8, g(8)); for (i = 9; i < 15; i++) s(14 - i, 8, g(i));
      for (i = 0; i < 8; i++) s(n - 1 - i, 8, g(i)); for (i = 8; i < 15; i++) s(8, n - 15 + i, g(i)); s(8, n - 8, 1);
    };
    form(0); var z = 0;
    for (var re = n - 1; re >= 1; re -= 2) { if (re === 6) re = 5; for (var ve = 0; ve < n; ve++) for (var j = 0; j < 2; j++) { var x = re - j, up = ((re + 1) & 2) === 0, y = up ? n - 1 - ve : ve; if (!f[y][x] && z < cw.length * 8) { m[y][x] = (cw[z >>> 3] >>> (7 - (z & 7))) & 1; z++; } } }
    var M = [function (x, y) { return (x + y) % 2; }, function (x, y) { return y % 2; }, function (x) { return x % 3; }, function (x, y) { return (x + y) % 3; }, function (x, y) { return (Math.floor(x / 3) + Math.floor(y / 2)) % 2; }, function (x, y) { return x * y % 2 + x * y % 3; }, function (x, y) { return (x * y % 2 + x * y % 3) % 2; }, function (x, y) { return ((x + y) % 2 + x * y % 3) % 2; }];
    var maske = function (k) { for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) if (!f[y][x] && M[k](x, y) === 0) m[y][x] ^= 1; };
    var straf = function () { var p = 0, su = 0; for (var a = 0; a < n; a++) for (var d = 0; d < 2; d++) { var l = 0, c = -1; for (var b = 0; b < n; b++) { var w = d ? m[a][b] : m[b][a]; if (w === c) { l++; if (l === 5) p += 3; else if (l > 5) p++; } else { c = w; l = 1; } if (!d) su += w; } } for (var y = 0; y < n - 1; y++) for (var x = 0; x < n - 1; x++) { var t = m[y][x]; if (t === m[y][x + 1] && t === m[y + 1][x] && t === m[y + 1][x + 1]) p += 3; } return p + Math.floor(Math.abs(su * 20 - n * n * 10) / (n * n)) * 10; };
    var best = 0, bp = 1e9; for (i = 0; i < 8; i++) { maske(i); form(i); var pp = straf(); if (pp < bp) { bp = pp; best = i; } maske(i); }
    maske(best); form(best); return m;
  };
  /* zeichnet scharf (ganze Punkte) und gibt die Kantenlaenge zurueck */
  window.qrMalen = function (c, text, x, y, g, logo, farbe) {
    var m = qrMatrix(text), n = m.length, p = Math.max(1, Math.floor(g / n)), off = Math.floor((g - p * n) / 2); x += off; y += off; var G = p * n;
    c.fillStyle = '#fff'; c.fillRect(x - p * 2, y - p * 2, G + p * 4, G + p * 4); c.fillStyle = farbe || '#000';
    m.forEach(function (r, j) { r.forEach(function (w, i) { if (w) c.fillRect(x + i * p, y + j * p, p, p); }); });
    if (logo) { var R = G * .125, X = x + G / 2, Y = y + G / 2; c.fillStyle = '#fff'; c.beginPath(); c.arc(X, Y, R + p * .8, 0, 7); c.fill(); c.fillStyle = '#000'; c.beginPath(); c.arc(X, Y, R, 0, 7); c.fill(); c.drawImage(logo, X - R * .94, Y - R * .94, R * 1.88, R * 1.88); }
    return G;
  };
})();
