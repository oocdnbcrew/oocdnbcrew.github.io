/* Datenschicht: auf der Fotobox (Raspberry) die Schnittstelle /api, auf GitHub das Fotomanagement (Galerie, KI-Kontrolle, Druckliste).
   NETZ_AN = true seit 30.12.2026 (Fotomanagement V117). Probebetrieb nur noch mit ?probe=1. */
var NETZ_AN = true, NETZ = 'https://script.google.com/macros/s/AKfycbyaWBpl5r15zo1fiaNOlAWwAo3I6nUwL5EoqW_i1iSXLGvbCC1D9nYrSeCem9sa3KR8vQ/exec';
var LOKAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname), TESTNETZ = LOKAL && /[?&]netz=1/.test(location.search);
if (TESTNETZ) NETZ = 'http://localhost:3493/exec';
var ONLINE = TESTNETZ || (NETZ_AN && /github\.io$/.test(location.hostname) && !/[?&]probe=1/.test(location.search));
var PROBE = !ONLINE && (/github\.io$/.test(location.hostname) || /[?&]probe=1/.test(location.search));
var GAST_ADRESSE = PROBE || ONLINE ? 'https://oocdnbcrew.github.io/photobox/' : 'http://10.42.0.1/'; /* feste Adresse im Box-WLAN, egal worueber der Admin offen ist */
var merk = { lies: function (k, s) { try { var v = localStorage.getItem('fb_' + k); return v === null ? s : JSON.parse(v); } catch (e) { return s; } }, setz: function (k, v) { try { v === null ? localStorage.removeItem('fb_' + k) : localStorage.setItem('fb_' + k, JSON.stringify(v)); } catch (e) { } } };
function zufall(n, abc) { var a = new Uint8Array(n); crypto.getRandomValues(a); return Array.from(a, function (b) { return abc[b % abc.length]; }).join(''); }
var ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
OOC_BLEIB.start('fb_token');
var GERAET = merk.lies('geraet') || (function () { var g = zufall(16, ABC); merk.setz('geraet', g); return g; })();
var NEU_EVENT = { typ: 'ooc', art: 'party', name: 'Kabelsalat', album: 'Kabelsalat', zeile1: '', zeile2: '', datum: '', look: 'ooc', stil: 'fett', symbol: 'kein', logo: 'ks', rahmen: 'glatt', qr: true, gruss: '', proGast: 3, galerie: true, direkt: true, contest: false, druck: true, fertig: true };
var NEU_VERLEIH = { typ: 'verleih', art: 'hochzeit', name: '', zeile1: '', zeile2: '', datum: '', look: 'elegant', stil: 'elegant', symbol: 'herz', logo: 'kein', rahmen: 'glatt', qr: true, gruss: '', proGast: 3, galerie: true, druck: true, fertig: false };
var MIETER_DARF = ['art', 'name', 'zeile1', 'zeile2', 'datum', 'look', 'stil', 'symbol', 'rahmen', 'gruss', 'proGast', 'galerie', 'druck', 'fertig', 'fuss', 'dat', 'spass', 'sTitel', 'sName', 'sLook', 'sMitte'];

var api = PROBE ? probe : async function (fn, a) {
  var r; try { r = await fetch(ONLINE ? NETZ : 'api', { method: 'POST', headers: ONLINE ? {} : { 'Content-Type': 'application/json' }, body: JSON.stringify({ fb: 1, fn: fn, a: a || {}, t: merk.lies('token', '') }) }); } catch (e) { throw new Error('netz'); }
  var j = await r.json().catch(function () { return { fehler: 'netz' }; }); if (j.fehler) throw new Error(j.fehler); return j;
};

/* ---------- Probebetrieb ---------- */
var DB = null;
function db() { return DB || (DB = new Promise(function (ok, no) { var r = indexedDB.open('fotobox', 1); r.onupgradeneeded = function () { r.result.createObjectStore('f', { keyPath: 'id' }); }; r.onsuccess = function () { ok(r.result); }; r.onerror = function () { DB = null; no(new Error('speicher')); }; })); }
async function dbTu(art, f) { var d = await db(); return new Promise(function (ok, no) { var t = d.transaction('f', art), q = f(t.objectStore('f')); t.oncomplete = function () { ok(q && q.result); }; t.onerror = t.onabort = function () { no(new Error('speicher')); }; }); }
async function probe(fn, a) {
  a = a || {}; var e = merk.lies('event', null) || Object.assign({ id: 'start' }, NEU_EVENT), box = merk.lies('box', { netz: 'internet', hell: .62, pause: false, papier: 500 }), rolle = merk.lies('token', '');
  var alle = async function () { return (await dbTu('readonly', function (s) { return s.getAll(); })).sort(function (x, y) { return y.zeit - x.zeit; }); };
  var jetzt = Date.now(), stand = function (f) { if (!f.druck) return 'nur'; if (box.pause && !f.frei) return 'wartet'; var s = (jetzt - f.druck) / 1000; return s < 1.5 ? 'wartet' : s < 5 ? 'druckt' : 'fertig'; };
  var offen = function () { var o = Object.assign({}, e); delete o.code; delete o.mieter; delete o.bis; return o; }, darf = function (r) { if (!rolle || (r === 'admin' && rolle !== 'admin')) throw new Error('login'); };
  if (fn === 'info') return { contest: e.typ === 'ooc' && e.contest === true ? 3 : 0, event: offen(), box: { an: true, pause: box.pause, hell: box.hell, netz: box.netz } };
  if (fn === 'login') { var w = (a.w || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, ''); if (e.typ === 'verleih' && e.code && w === e.code) return { token: 'mieter', rolle: 'mieter' }; if (a.link) throw new Error('code'); return { token: 'admin', rolle: 'admin' }; }
  if (fn === 'foto') {
    var l = await alle(), schon = l.filter(function (f) { return f.geraet === GERAET && f.druck && !f.test; }).reduce(function (n, f) { return n + (f.n || 1); }, 0);
    if (a.sticker && !a.test) { if (!e.druck) throw new Error('aus'); if (e.proGast && schon >= e.proGast) throw new Error('limit'); }
    var f = { id: zufall(12, ABC), zeit: jetzt, geraet: GERAET, bild: a.bild, sticker: a.sticker || null, druck: a.sticker ? jetzt : 0, test: !!a.test };
    await dbTu('readwrite', function (s) { return s.put(f); }); if (f.druck) { box.papier = Math.max(0, box.papier - 1); merk.setz('box', box); } return { id: f.id, stand: f.druck ? 'wartet' : 'nur' };
  }
  if (fn === 'nachdruck') { var nl = (await alle()).filter(function (f) { return f.geraet === GERAET && !f.test; }), nd = nl.find(function (f) { return f.id === a.id; }); if (!nd || !(a.sticker || nd.sticker)) throw new Error('weg'); if (e.proGast && nl.reduce(function (n, f) { return n + (f.druck ? f.n || 1 : 0); }, 0) >= e.proGast) throw new Error('limit'); nd.n = nd.druck ? (nd.n || 1) + 1 : 1; nd.druck = jetzt; if (a.sticker) nd.sticker = a.sticker; await dbTu('readwrite', function (s) { return s.put(nd); }); return { id: nd.id, stand: 'wartet' }; }
  if (fn === 'stand') { var x = (await alle()).find(function (f) { return f.id === a.id; }); return { stand: x ? stand(x) : 'weg', platz: 1 }; }
  if (fn === 'meinweg') { var mw = (await alle()).find(function (f) { return f.id === a.id && f.geraet === GERAET; }); if (mw) { if (mw.druck && stand(mw) !== 'wartet') { mw.bild = mw.sticker = null; mw.weg = 1; await dbTu('readwrite', function (s) { return s.put(mw); }); } else await dbTu('readwrite', function (s) { return s.delete(a.id); }); } return { ok: 1 }; }
  if (fn === 'meine') return { drucke: (await alle()).filter(function (f) { return f.geraet === GERAET && !f.test && f.druck; }).reduce(function (n, f) { return n + (f.n || 1); }, 0), fotos: (await alle()).filter(function (f) { return f.geraet === GERAET && !f.test && !f.weg; }).map(function (f) { return { id: f.id, url: f.bild, stand: stand(f), sticker: !!f.sticker }; }) };
  if (fn === 'galerie') { if (!e.galerie) return { fotos: [] }; return { fotos: (await alle()).filter(function (f) { return !f.test && !f.weg; }).map(function (f) { return { id: f.id, url: f.bild }; }) }; }
  darf();
  if (fn === 'lesen') { var li = await alle(); return { rolle: rolle, event: rolle === 'admin' ? e : offen(), box: box, zahl: { fotos: li.filter(function (f) { return !f.test && !f.weg; }).length, drucke: li.filter(function (f) { return f.druck; }).length, wartet: li.filter(function (f) { return stand(f) === 'wartet'; }).length }, an: true }; }
  if (fn === 'setzen') { var neu = a.event || {}; Object.keys(neu).forEach(function (k) { if (rolle === 'admin' ? k !== 'id' && k !== 'code' : MIETER_DARF.indexOf(k) >= 0) e[k] = neu[k]; }); merk.setz('event', e); if (a.box && rolle === 'admin') { if (box.pause && a.box.pause === false) { for (var p of await alle()) if (p.druck && stand(p) === 'wartet') { p.druck = jetzt; await dbTu('readwrite', function (s) { return s.put(p); }); } } merk.setz('box', Object.assign(box, a.box)); } return { ok: 1 }; }
  if (fn === 'fotos') return { fotos: (await alle()).filter(function (f) { return !f.test && !f.weg; }).map(function (f) { return { id: f.id, url: f.bild, zeit: f.zeit, stand: stand(f), sticker: !!f.sticker }; }) };
  if (fn === 'weg') { await dbTu('readwrite', function (s) { return s.delete(a.id); }); return { ok: 1 }; }
  if (fn === 'nochmal') { var y = (await alle()).find(function (f) { return f.id === a.id; }); if (!y || !y.sticker) throw new Error('weg'); y.druck = jetzt; await dbTu('readwrite', function (s) { return s.put(y); }); return { ok: 1 }; }
  darf('admin');
  if (fn === 'verleih' || fn === 'ooc') { await dbTu('readwrite', function (s) { return s.clear(); }); e = fn === 'ooc' ? Object.assign({ id: zufall(8, ABC) }, NEU_EVENT) : Object.assign({ id: zufall(8, ABC), code: zufall(8, ABC), mieter: a.mieter || '', bis: a.bis || '' }, NEU_VERLEIH); merk.setz('event', e); return { event: e }; }
  throw new Error('unbekannt');
}
