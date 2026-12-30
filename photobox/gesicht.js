/* Gesichter finden, komplett auf dem Handy (kein Foto verlaesst dafuer das Geraet, geht auch ohne Internet).
   Ergebnis: Liste {x,y,d,a} – Mitte zwischen den Augen und Augenabstand geteilt durch die Bildbreite, a = Neigung in rad. */
function kaskadeBauen(k) {
  if (k.fertig) return k; var kn = [], bl = [], st = [];
  k.s.forEach(function (s) { var tr = []; s[1].forEach(function (w) { var n0 = kn.length, b0 = bl.length; w[1].forEach(function (v) { bl.push(v); }); w[0].forEach(function (n) { kn.push({ l: n[0], r: n[1], t: n[3], f: k.f[n[2]] }); }); tr.push([n0, b0]); }); st.push([s[0] - 1e-5, tr]); });
  k.kn = kn; k.bl = bl; k.st = st; k.fertig = true; return k;
}
/* g = Graustufen b*h; liefert Fenster [x,y,groesse] in Pixeln des uebergebenen Bilds */
function suchen(k, g, b, h, min, max, faktor) {
  kaskadeBauen(k); var aus = [];
  for (var s = Math.max(1, min / k.b); k.b * s <= Math.min(b, h, max); s *= faktor) {
    var B = Math.floor(b / s), H = Math.floor(h / s), W = B + 1, I = new Float64Array(W * (H + 1)), Q = new Float64Array(W * (H + 1)), x, y, i;
    for (y = 0; y < H; y++) { var su = 0, sq = 0, fy = Math.min(h - 1.001, y * s), y0 = fy | 0, wy = fy - y0; for (x = 0; x < B; x++) { var fx = Math.min(b - 1.001, x * s), x0 = fx | 0, wx = fx - x0, p = y0 * b + x0, v = (g[p] * (1 - wx) + g[p + 1] * wx) * (1 - wy) + (g[p + b] * (1 - wx) + g[p + b + 1] * wx) * wy; su += v; sq += v * v; i = (y + 1) * W + x + 1; I[i] = I[i - W] + su; Q[i] = Q[i - W] + sq; } }
    /* Rechtecke als feste Abstaende fuer diese Bildbreite */
    k.kn.forEach(function (n) { if (n.w === W) return; n.w = W; n.o = []; for (var j = 0; j < n.f.length; j += 5) { var X = n.f[j], Y = n.f[j + 1], A = n.f[j + 2], C = n.f[j + 3]; n.o.push(Y * W + X, Y * W + X + A, (Y + C) * W + X, (Y + C) * W + X + A, n.f[j + 4]); } });
    var schritt = s > 2 ? 1 : 2, bw = k.b - 2, bh = k.h - 2, fl = bw * bh;
    for (y = 0; y + k.h <= H; y += schritt) for (x = 0; x + k.b <= B; x += schritt) {
      var o = y * W + x, n1 = o + W + 1, n2 = n1 + bw, n3 = n1 + bh * W, n4 = n3 + bw, m = I[n1] - I[n2] - I[n3] + I[n4], nf = fl * (Q[n1] - Q[n2] - Q[n3] + Q[n4]) - m * m; if (nf < fl * fl * 16) continue; nf = 1 / Math.sqrt(nf);
      var ok = true; for (var a = 0; a < k.st.length && ok; a++) { var S = k.st[a], sum = 0; for (var c = 0; c < S[1].length; c++) { var T = S[1][c], idx = 0; do { var nd = k.kn[T[0] + idx], r = nd.o, val = 0; for (var q = 0; q < r.length; q += 5) val += (I[o + r[q]] - I[o + r[q + 1]] - I[o + r[q + 2]] + I[o + r[q + 3]]) * r[q + 4]; idx = val * nf < nd.t ? nd.l : nd.r; } while (idx > 0); sum += k.bl[T[1] - idx]; } if (sum < S[0]) ok = false; }
      if (ok) aus.push([x * s, y * s, k.b * s]);
    }
  }
  return aus;
}
function buendeln(l, noetig) {
  var gr = []; l.forEach(function (r) { var g = gr.find(function (q) { return Math.abs(q[0] / q[3] - r[0]) < r[2] * .3 && Math.abs(q[1] / q[3] - r[1]) < r[2] * .3 && q[2] / q[3] < r[2] * 1.6 && q[2] / q[3] > r[2] / 1.6; }); if (g) { g[0] += r[0]; g[1] += r[1]; g[2] += r[2]; g[3]++; } else gr.push([r[0], r[1], r[2], 1]); });
  return gr.filter(function (g) { return g[3] >= noetig; }).map(function (g) { return { x: g[0] / g[3], y: g[1] / g[3], g: g[2] / g[3], n: g[3] }; });
}
async function gesichterFinden(img) {
  var iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height, f = 560 / Math.max(iw, ih), b = Math.round(iw * f), h = Math.round(ih * f), funde = [];
  for (var win of [0, -22, 22]) {
    var w = win * Math.PI / 180, co = Math.cos(w), si = Math.sin(w), R = win ? Math.ceil(b * Math.abs(co) + h * Math.abs(si)) : b, H = win ? Math.ceil(b * Math.abs(si) + h * Math.abs(co)) : h, k = leinwand(R, H), c = k.getContext('2d', { willReadFrequently: true });
    c.translate(R / 2, H / 2); c.rotate(w); c.drawImage(img, -b / 2, -h / 2, b, h);
    var d = c.getImageData(0, 0, R, H).data, g = new Float32Array(R * H); for (var i = 0; i < g.length; i++) g[i] = d[i * 4] * .299 + d[i * 4 + 1] * .587 + d[i * 4 + 2] * .114;
    buendeln(suchen(KASKADE.gesicht, g, R, H, 22, 560, 1.13), 3).forEach(function (r) {
      /* Augen in der oberen Haelfte suchen; sonst uebliche Lage im Gesicht annehmen */
      var S = 90, t = new Float32Array(S * S), q = r.g / S; for (var y = 0; y < S; y++) for (var x = 0; x < S; x++) { var px = Math.min(R - 1, Math.max(0, r.x + x * q | 0)), py = Math.min(H - 1, Math.max(0, r.y + y * q | 0)); t[y * S + x] = g[py * R + px]; }
      var au = buendeln(suchen(KASKADE.auge, t, S, S, 20, 42, 1.12), 2).map(function (e) { return { x: (e.x + e.g / 2) / S, y: (e.y + e.g / 2) / S, n: e.n }; }).filter(function (e) { return e.y > .22 && e.y < .54; });
      var best = function (l) { return l.sort(function (p, o) { return o.n - p.n; })[0]; }, li = best(au.filter(function (e) { return e.x > .14 && e.x < .46; })), re = best(au.filter(function (e) { return e.x > .54 && e.x < .86; })), paar = li && re && Math.abs(li.y - re.y) < .14 && re.x - li.x > .28 && re.x - li.x < .56;
      if (!paar) { li = { x: .31, y: .385 }; re = { x: .69, y: .385 }; }
      var mx = r.x + (li.x + re.x) / 2 * r.g - R / 2, my = r.y + (li.y + re.y) / 2 * r.g - H / 2;
      funde.push({ x: (mx * co + my * si + b / 2) / b, y: (-mx * si + my * co + h / 2) / b, d: Math.hypot(re.x - li.x, re.y - li.y) * r.g / b, a: Math.atan2(re.y - li.y, re.x - li.x) - w, n: r.n + (paar ? 6 : 0) });
    });
    await new Promise(function (r) { setTimeout(r, 0); });
  }
  funde.sort(function (p, q) { return q.n - p.n; }); var aus = []; funde.forEach(function (p) { if (!aus.some(function (q) { return Math.hypot(p.x - q.x, p.y - q.y) < 1.6 * Math.max(p.d, q.d); })) aus.push(p); });
  /* winzige Zufallstreffer neben deutlich groesseren Gesichtern weglassen */
  var gr = Math.max.apply(null, aus.map(function (p) { return p.d; }).concat(0)); var gut = aus.filter(function (p) { return p.d > gr * .22 && p.n >= 6; }); return (gut.length ? gut : aus.slice(0, 1)).slice(0, 25);
}
