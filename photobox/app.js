'use strict';
var APP = document.getElementById('app'), INFO = null, FENSTER = [];
var IK = {
  kamera: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.6"/></svg>',
  bild: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.8"/><path d="M4 18l5-5 4 4 3-3 4 4"/></svg>',
  drucker: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M7 9V4h10v5M7 17H4V9h16v8h-3"/><path d="M7 14h10v6H7z"/></svg>',
  schluessel: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="8" cy="15" r="4.5"/><path d="M11.5 11.5L20 3m-4 4l3 3"/></svg>'
};
var ARTEN = [['hochzeit', 'Hochzeit'], ['geburtstag', 'Geburtstag'], ['familie', 'Familienfest'], ['firma', 'Firmenfeier'], ['party', 'Party'], ['andere', 'Etwas anderes']];
var LOOKS = [['elegant', 'Elegant'], ['bunt', 'Bunt'], ['schlicht', 'Schlicht'], ['ooc', 'Clubnacht']];
var STILE = [['elegant', 'Elegant'], ['modern', 'Modern'], ['fett', 'Kräftig']], ZEICHEN = [['kein', 'Keins'], ['herz', 'Herz'], ['stern', 'Stern'], ['note', 'Note']], RAHMEN = [['glatt', 'Gerade'], ['rund', 'Rund'], ['linie', 'Linie']], LIMITS = [[1, '1'], [2, '2'], [3, '3'], [5, '5'], [10, '10'], [0, 'Ohne Limit']];
var OOC_EVENTS = [['Kabelsalat', 'ks', '', ''], ['Open Air St. Vith', 'oa', '', ''], ['Corso & Bass', 'cb', '', ''], ['Vinyl Night', 'vn', '', ''], ['Ruhr in Love', 'ril', '', ''], ['Out of Control', 'ooc', 'OUT OF CONTROL', 'Drum and Bass Crew']];

/* ---------- Helfer ---------- */
function h(tag, a) {
  var e = document.createElement(tag.split('.')[0]), k = tag.split('.').slice(1).join(' '); if (k) e.className = k;
  Object.keys(a || {}).forEach(function (n) { var v = a[n]; if (v === null || v === undefined || v === false) return; if (n === 'html') e.innerHTML = v; else if (n.slice(0, 2) === 'on') e[n] = v; else if (n === 'value' || n === 'checked') e[n] = v; else e.setAttribute(n, v === true ? '' : v); });
  for (var i = 2; i < arguments.length; i++) (Array.isArray(arguments[i]) ? arguments[i] : [arguments[i]]).forEach(function (c) { if (c !== null && c !== undefined && c !== false) e.append(c); });
  return e;
}
function knopf(text, f, art, ik) { var b = h('button.kn' + (art ? '.' + art : ''), { type: 'button', html: ik ? IK[ik] : null }, text); b.onclick = async function () { if (b.disabled) return; b.disabled = true; try { await f(b); } catch (e) { fehler(e); } b.disabled = false; }; return b; }
function toast(s, f, ms) { document.querySelectorAll('.toast').forEach(function (x) { x.remove(); }); var d = h('div.toast' + (f ? '.f' : ''), { role: 'status' }, s); document.body.append(d); setTimeout(function () { d.remove(); }, ms || (f ? 5000 : 2200)); }
var FEHLER = { netz: 'Keine Verbindung zur Fotobox. Versuch es noch mal.', bild: 'Dieses Bild lässt sich nicht öffnen. Nimm ein anderes.', limit: 'Deine Sticker sind aufgebraucht. In die Galerie kannst du weiter Fotos laden.', limit2: 'Deine Sticker sind aufgebraucht. Du kannst uns aber weiter Fotos schicken.', aus2: 'Gerade wird nicht gedruckt. Du kannst uns dein Foto trotzdem schicken.', aus: 'Gerade wird nicht gedruckt. Dein Foto kommt in die Galerie.', speicher: 'Der Speicher ist voll. Lösche ein paar Fotos.', login: 'Bitte neu anmelden.', falsch: 'Das Passwort oder der Code stimmt nicht.', code: 'Dieser Link gilt nicht mehr. Frag bei Out of Control nach einem neuen.', fertig: '', bremse: 'Zu viele Versuche. Warte eine Minute.', voll: 'Zu viele Fotos auf einmal. Warte kurz.', schon: 'Dieser Sticker wird gerade schon gedruckt.', weg: 'Dieses Foto gibt es nicht mehr.', name: 'Gib bitte einen Namen für den Fotocontest ein.', climit: 'Du hast schon genug Fotos im Fotocontest. Nimm das Häkchen beim Contest weg, dann geht es weiter.', czu: 'Der Fotocontest ist gerade geschlossen. Nimm das Häkchen beim Contest weg, dann geht es weiter.', wlanpw: 'Das WLAN-Passwort hat 8 bis 63 Zeichen, ohne Umlaute.', wlanzu: 'Der WLAN-Stick fehlt oder ist gerade beschäftigt. Versuch es gleich noch mal.' };
function fehler(e) { if (!FEHLER[e.message]) console.error(e); toast(t(FEHLER[e.message] || FEHLER.netz), true); if (e.message === 'login') { merk.setz('token', null); los(); } }
function look(l) { document.documentElement.dataset.look = l || 'ooc'; document.querySelector('meta[name=theme-color]').content = getComputedStyle(document.documentElement).getPropertyValue('--hg').trim(); }
function warte(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function sprachwahl() { return h('select.ik', { 'aria-label': 'Sprache', onchange: function () { SPR = this.value; merk.setz(SPR_ART, SPR); document.documentElement.lang = SPR; los(); } }, SPRACHEN.map(function (s) { return h('option', { value: s, selected: s === SPR }, s.toUpperCase()); })); }
function seg(liste, wert, f, klasse) { var d = h('div.' + (klasse || 'seg')); liste.forEach(function (l) { d.append(h('button', { type: 'button', 'aria-pressed': String(l[0] === wert), onclick: function () { d.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); }); this.setAttribute('aria-pressed', 'true'); f(l[0]); } }, l[2] || null, h('span', {}, t(l[1])))); }); return d; }
function feld(name, wert, f, a) { a = Object.assign({ value: wert || '', maxlength: 60 }, a || {}); var tag = a.zeilen ? 'textarea' : 'input'; delete a.zeilen; a.oninput = function () { f(this.value); }; return h('label.f', {}, h('span', {}, name), h(tag + '.ein', a)); }
function schalter(name, klein, an, f) { return h('label.sw', {}, h('div', {}, h('b', {}, name), klein && h('small', {}, klein)), h('input', { type: 'checkbox', checked: !!an, onchange: function () { f(this.checked); } })); }
function lab(s) { return h('div.lab', {}, s); }
/* Fenster: Zurueck-Taste am Handy schliesst immer das oberste */
function fenster(titel, inhalt, o) {
  o = o || {}; var w = h('div.w' + (o.breit ? '.breit' : '')), k = h('div.kopf', {}, h('b', {}, titel)), d = h('div.fen', { role: 'dialog', 'aria-label': titel, tabindex: '-1' });
  if (o.gross) { d.classList.add('gross'); d.append(k); d.append.apply(d, inhalt); } else { w.append(k); w.append.apply(w, [].concat(inhalt).filter(Boolean)); d.append(w); }
  document.body.append(d); document.body.style.overflow = 'hidden'; FENSTER.push({ d: d, zu: o.zu }); history.pushState({ f: FENSTER.length }, ''); leiste(); d.focus({ preventScroll: true }); return d;
}
function fensterZu() { return new Promise(function (ok) { if (!FENSTER.length) return ok(); addEventListener('popstate', function () { setTimeout(ok, 0); }, { once: true }); history.back(); }); }
addEventListener('popstate', function () { var f = FENSTER.pop(); if (!f) return; f.d.remove(); if (!FENSTER.length) document.body.style.overflow = ''; leiste(); if (f.zu) f.zu(); });
/* Einheitliche OoC-Leiste unten wie in allen Apps (Vorlage: ooc-huelle/_bau.py #oocNav): „← Zurück“ fuer alle, „⌂ Zentrale“ nur fuer Admins.
   ← schliesst erst das oberste Fenster, dann die Unteransicht (UNTER), sonst zurueck zur Seite davor. */
var UNTER = null, HUB = 'https://oocdnbcrew.github.io/hub', VON = String(document.referrer || ''),
  VON_OOC = /^https:\/\/(oocdnbcrew\.github\.io|[\w.-]+\.googleusercontent\.com|script\.google\.com)(\/|$)/.test(VON) && VON.split('#')[0] !== location.href.split('#')[0],
  NEU_TAB = history.length < 2 && (VON_OOC || !!window.opener), NAV = null, navLaeuft = false;
function istAdmin() { return !!(D && D.rolle === 'admin' && merk.lies('token', '')); }
function leiste(unter) {
  if (unter !== undefined) UNTER = unter;
  if (!NAV) { NAV = h('div', { id: 'oocNav' }, h('button', { type: 'button', onclick: function () { navZurueck().catch(fehler); } }), h('a', { href: HUB, target: '_top' }, '⌂ Zentrale')); document.body.append(NAV); }
  var hub = istAdmin() && (ONLINE || PROBE), z = FENSTER.length > 0 || !!UNTER || NEU_TAB || VON_OOC || hub;
  NAV.firstChild.textContent = '← ' + t('Zurück'); NAV.firstChild.hidden = !z; NAV.lastChild.hidden = !hub;
  document.documentElement.classList.toggle('navAn', z || hub);
}
async function navZurueck() {
  if (navLaeuft) return; navLaeuft = true; setTimeout(function () { navLaeuft = false; }, 350);
  if (FENSTER.length) return history.back();
  if (UNTER) return UNTER();
  if (D) await sichern();
  if (NEU_TAB) { window.close(); await warte(400); location.href = /^https:\/\/oocdnbcrew\.github\.io\//.test(VON) ? VON : HUB; return; }
  if (VON_OOC) history.back(); else location.href = HUB;
}
function frage(titel, text, ja, f, danach) { fenster(titel, [h('p', { style: 'font-size:18px' }, text), knopf(ja, async function () { await f(); await fensterZu(); if (danach) await danach(); }, 'rot'), knopf(t('Abbrechen'), fensterZu)]); }
function probeHinweis() { return PROBE && h('p.probe', {}, t('Probe: Fotos bleiben auf diesem Gerät, es wird noch nichts gedruckt.')); }
async function kopieren(s) { try { await navigator.clipboard.writeText(s); } catch (e) { var i = h('textarea', { value: s }); document.body.append(i); i.select(); document.execCommand('copy'); i.remove(); } toast('Link kopiert'); }
function laden(url, name) { var a = h('a', { href: url, download: name }); document.body.append(a); a.click(); a.remove(); }

/* ---------- Gaeste ---------- */
function kopfGast() { return h('div.kopf', {}, sprachwahl(), h('span.luft'), !(INFO && INFO.event.typ === 'verleih') && h('img.lo', { src: 'ooc.png', alt: 'Out of Control' }), h('span.luft'), INFO && INFO.ohnePw && !merk.lies('token', '') ? null : h('button.ik', { type: 'button', 'aria-label': t('Anmelden'), html: IK.schluessel, onclick: merk.lies('token', '') ? verwaltung : login })); }
async function gast() {
  var e = INFO.event; sprachModus(e.typ === 'ooc' ? 'ooc' : 'gast'); look(e.look); leiste(merk.lies('token', '') ? verwaltung : null); document.title = (e.name || 'Out of Control') + ' · ' + t('Fotobox');
  if (!e.fertig) return APP.replaceChildren(h('div.w', {}, kopfGast(), probeHinweis(), h('div.held', {}, h('h1', {}, t('Diese Fotobox wird gerade eingerichtet.')), h('p', {}, t('Schau gleich noch mal vorbei.')))));
  var wahl = function (kam) { return h('input', { type: 'file', accept: 'image/*', capture: kam ? 'environment' : null, hidden: true, onchange: async function () { var f = this.files[0]; this.value = ''; if (f) try { await bearbeiten(f); } catch (x) { fehler(x); } } }); }, k = wahl(true), b = wahl(false), rest = h('p.hin.mitte'), meine = h('div');
  APP.replaceChildren(h('div.w', {}, kopfGast(), probeHinweis(),
    h('div.held', {}, LOGOS[e.logo] && e.look === 'ooc' ? h('h1', {}, h('img.ks', { src: e.logo + '.png', alt: e.name })) : h('h1', {}, e.name), h('p', {}, e.gruss || t('Mach ein Foto und druck es als Sticker.'))),
    INFO.contest ? h('div.contest', { style: 'margin-bottom:14px' }, h('b', {}, '🏆 ' + t('Fotocontest läuft!')), h('br'), t('Mach ein Foto und setz danach das Häkchen zum Mitmachen. Die meisten Stimmen gewinnen.')) : null,
    INFO.box.pause && h('p.probe', {}, t('Der Drucker macht gerade Pause.')), k, b,
    knopf(t('Foto machen'), function () { k.click(); }, 'gr', 'kamera'), knopf(t('Aus deinen Fotos wählen'), function () { b.click(); }, '', 'bild'), rest,
    (e.galerie || INFO.galerieUrl) && knopf(t('Galerie'), galerie), meine));
  try { var r = await api('meine', { geraet: GERAET }), m = r.fotos; MEINE = m; GEDRUCKT = r.drucke; var n = uebrig(); if (e.druck && e.proGast) rest.textContent = n > 0 ? t('Noch {n} Sticker für dich', { n: n }) : t(FEHLER.limit); if (!e.druck) rest.textContent = t(FEHLER.aus); if (m.length) meine.append(h('h2', {}, t('Deine Fotos')), gitter(m, meinKnopf)); } catch (x) { }
}
var MEINE = [], GEDRUCKT = 0;
function uebrig() { var e = INFO.event; if (!e.druck) return 0; if (!e.proGast) return 99; return Math.max(0, e.proGast - GEDRUCKT); }
function meinKnopf(f) { return [INFO.event.druck && f.stand !== 'pruefung' ? h('button.ik', { type: 'button', onclick: function () { nachdrucken(f).catch(fehler); } }, t(f.sticker ? 'Nochmal drucken' : 'Drucken')) : null, h('button.ik', { type: 'button', onclick: function () { frage(t('Foto löschen'), t(INFO.event.typ === 'ooc' ? 'Dein Foto verschwindet auch aus der Galerie. Schon gedruckte Sticker zählen weiter.' : 'Dein Foto wird gelöscht. Schon gedruckte Sticker zählen weiter.'), t('Löschen'), async function () { await api('meinweg', { geraet: GERAET, id: f.id }); }, async function () { await fensterZu(); await gast(); toast('✓ ' + t('Gelöscht')); }); } }, t('Löschen'))]; }
function gitter(l, mehr) { return h('div.git', {}, l.map(function (f, i) { return h('button', { type: 'button', 'aria-label': 'Foto ' + (i + 1), onclick: function () { gross(l, i, mehr); } }, h('img', { src: f.klein || f.url, loading: 'lazy', alt: '' }), { wartet: 1, druckt: 1, pruefung: 1 }[f.stand] ? h('i', {}, t({ wartet: 'warten', druckt: 'Wird gedruckt', pruefung: 'wird geprüft' }[f.stand])) : null); })); }
function gross(l, i, mehr) {
  var im = h('img', { alt: '' }), z = h('b'), fu = h('div.fu'), x0 = 0;
  var zeig = function (n) { i = (n + l.length) % l.length; im.src = l[i].url; z.textContent = (i + 1) + ' / ' + l.length; fu.replaceChildren.apply(fu, [l.length > 1 && h('button.ik', { type: 'button', 'aria-label': 'vorheriges', onclick: function () { zeig(i - 1); } }, '‹'), h('button.ik', { type: 'button', onclick: function () { laden(l[i].laden || l[i].url, 'fotobox-' + l[i].id + '.jpg'); } }, t('Speichern'))].concat(mehr ? mehr(l[i]) : [], [l.length > 1 && h('button.ik', { type: 'button', 'aria-label': 'nächstes', onclick: function () { zeig(i + 1); } }, '›')]).filter(Boolean)); };
  im.ontouchstart = function (e) { x0 = e.touches[0].clientX; }; im.ontouchend = function (e) { var d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 50 && l.length > 1) zeig(i + (d < 0 ? 1 : -1)); };
  fenster('', [im, fu], { gross: true }).querySelector('.kopf b').replaceWith(z); zeig(i);
}
async function galerie() { if (INFO.galerieUrl) { location.href = INFO.galerieUrl; return; } var l = (await api('galerie')).fotos; fenster(t('Alle Fotos'), l.length ? gitter(l) : h('p', {}, t('Noch keine Fotos. Mach das erste!')), { breit: true }); }
async function dateiBild(f) { var u = URL.createObjectURL(f); try { var i = new Image(); i.src = u; await i.decode(); return i; } catch (e) { URL.revokeObjectURL(u); throw new Error('bild'); } }
/* ---------- Fotocontest: Kennung aus dem Bild (gleiches Foto = gleiche Kennung), steht im QR-Code „Vote for me“ ---------- */
function voteKennung(s) { var a = 2166136261, b = 5381; for (var i = 0; i < s.length; i++) { var c = s.charCodeAt(i); a = Math.imul(a ^ c, 16777619); b = Math.imul(b, 33) + c | 0; } return ((a ^ Math.imul(b, 2654435761)) >>> 0).toString(16).padStart(8, '0'); }
function contestFeld(f) {
  if (!INFO.contest) return null;
  var felder = h('div', { hidden: true }, feld(t('Dein Name'), merk.lies('cname', ''), function (v) { merk.setz('cname', v); }, { maxlength: 40, autocomplete: 'given-name' }), feld(t('Dein Instagram (freiwillig)'), merk.lies('cinsta', ''), function (v) { merk.setz('cinsta', v); }, { maxlength: 40, autocapitalize: 'none', placeholder: '@' }), h('p.hin', {}, t('Dein Name steht beim Foto. Über Instagram erreichen wir dich, wenn du gewinnst.')));
  return h('div.contest', {}, h('label.einw', {}, h('input', { type: 'checkbox', onchange: function () { felder.hidden = !this.checked; f(this.checked); } }), h('span', {}, h('b', {}, '🏆 ' + t('Beim Fotocontest mitmachen')), h('br'), t('Auf dem Sticker steht dann „Vote for me!“ und der QR-Code führt zu deinem Foto.'))), felder);
}
/* alt = eigenes, schon hochgeladenes Foto: nur noch gestalten und drucken */
async function nachdrucken(f) {
  if (f.stand === 'wartet' || f.stand === 'druckt') return toast(t(FEHLER.schon));
  if (uebrig() < 1) return toast(t(FEHLER[INFO.event.druck ? 'limit' : 'aus']), true);
  if (f.sticker) return frage(t('Nochmal drucken'), t('Derselbe Sticker kommt noch einmal aus dem Drucker.') + (INFO.event.proGast ? ' ' + t('Noch {n} Sticker für dich', { n: uebrig() }) + '.' : ''), t('Drucken'), function () { return api('nachdruck', { geraet: GERAET, id: f.id }); }, nachdruckFertig);
  await bearbeiten(await bildLaden(ONLINE ? 'data:image/jpeg;base64,' + (await api('meinbild', { geraet: GERAET, id: f.id })).b64 : f.url), f);
}
async function nachdruckFertig() { while (FENSTER.length) await fensterZu(); await gast(); toast(t('Dein Sticker wird gedruckt')); }
async function bearbeiten(datei, alt) {
  var img = alt ? datei : await dateiBild(datei), con = false, e = alt && merk.lies('votes', {})[alt.id] ? Object.assign({}, INFO.event, { vote: merk.lies('votes', {})[alt.id] }) : INFO.event, lage = { x: .5, y: .5, z: 1 }, halt = h('div.stk.zieh'), laeuft = false, noch = false, klein = img, n = uebrig();
  if (Math.max(img.naturalWidth, img.naturalHeight) > 1600) { var f = 1600 / Math.max(img.naturalWidth, img.naturalHeight); klein = leinwand(Math.round(img.naturalWidth * f), Math.round(img.naturalHeight * f)); klein.getContext('2d').drawImage(img, 0, 0, klein.width, klein.height); }
  /* Spass-Effekte: gesichter null = noch nicht gesucht. Nur der Sticker bekommt sie, die Galerie das normale Foto. */
  var an = {}, gesichter = null, gr = 1, bunt = null, hinw = h('p.hin.mitte', {}, t('Verschieben mit dem Finger')), regler = h('div.zoom', { hidden: true }, h('span', {}, t('Effekt')), h('input', { type: 'range', min: .6, max: 1.8, step: .05, value: 1, 'aria-label': t('Größe der Effekte'), oninput: function () { gr = +this.value; bunt = null; male(); } }));
  var aktiv = function () { return Object.keys(an).length > 0; }, braucht = function () { return Object.keys(an).some(function (k) { return k !== 'comic' && k !== 'negativ'; }); };
  var text = function () { regler.hidden = !braucht(); hinw.textContent = !braucht() ? t('Verschieben mit dem Finger') : gesichter && gesichter.length ? t('Gesicht vergessen? Tipp auf die Nase.') : t('Kein Gesicht gefunden. Tipp auf die Nase.'); };
  var waehlen = async function (id, gruppe) { var war = an[id]; SPASS.forEach(function (s) { if (!id || s[2] === gruppe) delete an[s[0]]; }); if (id && !war) an[id] = 1; streifen.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.s ? !!an[b.dataset.s] : !aktiv())); }); bunt = null; if (braucht() && !gesichter) { hinw.textContent = t('Suche Gesichter …'); await warte(30); var g = await gesichterHolen(klein); if (!gesichter) gesichter = g; bunt = null; } text(); male(); };
  var streifen = h('div.spass', { role: 'group', 'aria-label': t('Lustige Effekte') }, e.spass === false ? [] : [['', 'Ohne', '']].concat(SPASS).map(function (s) { return h('button', { type: 'button', 'data-s': s[0], 'aria-pressed': String(!s[0]), onclick: function () { waehlen(s[0], s[2]).catch(fehler); } }, spassKnopf(s[0]), h('span', {}, t(s[1]))); }));
  var tippen = function (x) { if (!braucht()) return; var r = halt.getBoundingClientRect(), iw = klein.naturalWidth || klein.width, ih = klein.naturalHeight || klein.height, a = ausschnitt(iw, ih, lage), px = ((x.clientX - r.left) / r.width * ST.B - ST.R) / a.f, py = ((x.clientY - r.top) / r.height * ST.H - ST.R) / a.f; if (px < 0 || py < 0 || px > a.b || py > a.h) return; px = (px + a.x) / iw; py = (py + a.y) / iw; gesichter = gesichter || [];
    var i = gesichter.findIndex(function (g) { return Math.hypot(g.x - Math.sin(g.a) * .55 * g.d - px, g.y + Math.cos(g.a) * .55 * g.d - py) < g.d * .95; }); if (i >= 0) gesichter.splice(i, 1); else { var m = gesichter.map(function (g) { return g.d; }).sort(function (p, q) { return p - q; }), d = m.length ? m[m.length >> 1] : a.b / iw * .15; gesichter.push({ x: px, y: py - .55 * d, d: d, a: 0 }); } bunt = null; text(); male(); };
  var male = async function () { if (laeuft) { noch = true; return; } laeuft = true; do { noch = false; if (aktiv() && !bunt) bunt = spassMalen(klein, an, gesichter || [], gr); halt.replaceChildren(await stickerMalen(aktiv() ? bunt : klein, lage, con ? Object.assign({}, e, { vote: '00000000' }) : e, INFO.box.hell, false)); } while (noch); laeuft = false; };
  var p = null, weg = 0; halt.onpointerdown = function (x) { halt.setPointerCapture(x.pointerId); p = [x.clientX, x.clientY]; weg = 0; }; halt.onpointerup = function (x) { if (p && weg < 9) tippen(x); p = null; }; halt.onpointercancel = function () { p = null; };
  halt.onpointermove = function (x) { if (!p) return; weg += Math.abs(x.clientX - p[0]) + Math.abs(x.clientY - p[1]); if (weg < 9) return; var b = halt.clientWidth * ST.FB / ST.B, iw = klein.naturalWidth || klein.width, ih = klein.naturalHeight || klein.height, s = Math.max(ST.FB / iw, ST.FH / ih) * lage.z, hx = ST.FB / s / iw / 2, hy = ST.FH / s / ih / 2; lage.x = Math.min(1 - hx, Math.max(hx, lage.x - (x.clientX - p[0]) / b * 2 * hx)); lage.y = Math.min(1 - hy, Math.max(hy, lage.y - (x.clientY - p[1]) / (b * ST.FH / ST.FB) * 2 * hy)); p = [x.clientX, x.clientY]; male(); };
  /* Regler fuer den Gast: nur der Sticker aendert sich, das Galeriefoto bleibt wie aufgenommen */
  var reihe = function (name, feld, min, max, null_) { return h('div.zoom', {}, h('span', {}, t(name)), h('input', { type: 'range', min: min, max: max, step: .02, value: null_, 'aria-label': t(name), oninput: function () { lage[feld] = +this.value; male(); } })); };
  var licht = h('details.licht', {}, h('summary', {}, '☀️ ' + t('Helligkeit und Kontrast')), reihe('Helligkeit', 'hl', -1, 1, 0), reihe('Kontrast', 'ko', -1, 1, 0), h('button.ik', { type: 'button', onclick: function () { lage.hl = lage.ko = 0; licht.querySelectorAll('input').forEach(function (x) { x.value = 0; }); male(); } }, t('Zurücksetzen')));
  await male();
  if (alt) return fenster(t('So kommt es aus dem Drucker'), [halt, streifen, regler, reihe('Größer', 'z', 1, 3, 1), hinw, licht, knopf(t('Drucken'), async function () { var s = (await stickerMalen(aktiv() ? spassMalen(img, an, gesichter || [], gr) : img, lage, e, INFO.box.hell, true)).toDataURL('image/png'); await api('nachdruck', { geraet: GERAET, id: alt.id, sticker: s }); await nachdruckFertig(); }, 'gr.fest', 'drucker')]);
  var cf = contestFeld(function (x) { con = x; male(); });
  fenster(t('So kommt es aus dem Drucker'), [halt, streifen, regler, reihe('Größer', 'z', 1, 3, 1), hinw, licht, cf,
    n > 0 ? knopf(t('Drucken'), function () { return senden(img, lage, true, aktiv() ? spassMalen(img, an, gesichter || [], gr) : null); }, 'gr.fest', 'drucker') : h('p.hin.mitte', {}, t(FEHLER[(e.druck ? 'limit' : 'aus') + (direktAn(e) ? '' : '2')])), knopf(t(direktAn(e) ? (n > 0 ? 'Nur in die Galerie' : 'In die Galerie') : n > 0 ? 'Ohne Druck schicken' : 'Foto schicken'), function () { return senden(img, lage, false); }, n > 0 ? '' : 'gr'),
    e.typ === 'ooc' && h('label.einw.ja', {}, h('input', { type: 'checkbox', checked: !!merk.lies('einw', 0) }), h('span', {}, t('Mein Foto darf in die Bildergalerie und auf die Kanäle von Out of Control. Es wird vorher automatisch geprüft (KI). Keine Nacktheit, keine Gewalt, nichts Illegales.')))]);
}
/* spass = Fassung mit Effekten, nur fuer den Sticker */
async function senden(img, lage, druck, spass) {
  var ein = document.querySelector('.fen .einw.ja input'); if (ein && !ein.checked) { ein.closest('label').scrollIntoView({ block: 'center' }); return toast(t('Setz bitte zuerst das Häkchen.'), true); } if (ein) merk.setz('einw', 1);
  var cb = document.querySelector('.fen .contest input[type=checkbox]'), con = cb && cb.checked ? { name: merk.lies('cname', '').trim(), insta: merk.lies('cinsta', '').trim() } : null; if (con && !con.name) { cb.closest('.contest').scrollIntoView({ block: 'center' }); return toast(t(FEHLER.name), true); }
  var e = INFO.event, st = h('div.st', { role: 'status' }, t('Dein Foto wird geschickt')), kl = h('p.hin.mitte'), stk = h('div.stk'), box = h('div.box', { 'aria-hidden': 'true' }, h('div.ge', {}, e.typ !== 'verleih' && h('img', { src: 'ooc.png', alt: '' }), e.typ !== 'verleih' && h('img', { src: 'ks.png', alt: '' })), h('div.bahn', {}, stk)), unten = h('div'), offen = true;
  if (e.typ !== 'ooc') box.querySelectorAll('.ge img')[1].remove();
  var bild = await galeriefoto(img, e.typ === 'ooc' ? e : null), sticker = null; if (con) { con.vote = voteKennung(bild); e = Object.assign({}, e, { vote: con.vote }); }
  if (druck) { stk.append(await stickerMalen(spass || img, lage, e, INFO.box.hell, false)); sticker = (await stickerMalen(spass || img, lage, e, INFO.box.hell, true)).toDataURL('image/png'); }
  if (e.typ === 'ooc') toast(t('Dein Foto wird geschickt und kurz geprüft'), false, 20000);
  var r = await api('foto', { geraet: GERAET, bild: bild, sticker: sticker, contest: con }); if (con) { var vs = merk.lies('votes', {}); vs[r.id] = con.vote; merk.setz('votes', vs); } document.querySelectorAll('.toast').forEach(function (x) { x.remove(); });
  await fensterZu();
  if (r.stand === 'pruefung') druck = false;
  fenster('', [druck ? box : h('div.stk', { style: 'aspect-ratio:auto' }, h('img', { src: bild, alt: '', style: 'height:auto' })), st, kl, unten], { zu: function () { offen = false; gast(); } });
  var ende = function (s) { st.textContent = s; kl.textContent = ''; unten.append(knopf(t('Noch ein Foto'), fensterZu, 'gr')); };
  if (!ONLINE && !PROBE && location.hostname === '10.42.0.1') unten.append(h('p.probe', {}, t('Dein Foto ist angekommen. Du kannst das WLAN der Fotobox jetzt wieder verlassen.')));
  if (r.stand === 'pruefung') { ende(t('Das schauen wir uns kurz selbst an')); kl.textContent = t('Unsere automatische Kontrolle ist sich bei diesem Foto nicht sicher. Es wird erst mal nicht gedruckt. Nimm gern ein anderes.'); return; }
  if (!druck) return ende(t(con ? (INFO.event.direkt === false ? 'Dein Foto ist für den Fotocontest angemeldet. Es ist zu sehen, sobald wir es freigegeben haben.' : 'Dein Foto ist jetzt im Fotocontest. Viel Glück!') : direktAn(e) ? 'Dein Foto ist in der Galerie.' : 'Danke! Dein Foto ist angekommen.'));
  (async function () { var letzte = ''; while (offen) { var s; try { s = await api('stand', { id: r.id }); } catch (x) { s = { stand: letzte }; } if (s.stand === 'wartet') { st.textContent = t('Gleich bist du dran'); kl.textContent = INFO.box.pause ? t('Der Drucker macht gerade Pause.') : s.platz > 1 ? t('Platz {n} in der Warteschlange', { n: s.platz }) : ''; } if (s.stand === 'druckt' && letzte !== 'druckt') { st.textContent = t('Dein Sticker wird gedruckt'); kl.textContent = ''; box.classList.add('dr'); } if (s.stand === 'fertig' || s.stand === 'weg') { if (letzte !== 'druckt') { box.classList.add('dr'); await warte(1200); } box.classList.add('fe'); ende(t('Fertig! Einfach abreißen.')); return; } letzte = s.stand; if (s.an === false && s.stand === 'wartet') kl.textContent = t('Die Box ist gerade nicht erreichbar. Dein Sticker kommt, sobald sie wieder da ist.'); await warte(ONLINE ? 2500 : 1000); } })();
}

/* ---------- Anmelden ---------- */
function login() {
  var f = h('input.ein', { type: 'password', autocomplete: 'current-password', 'aria-label': t('Passwort oder Miet-Code') }), tu = async function () { var r = await api('login', { w: f.value, geraet: GERAET }); OOC_BLEIB.merken('fb_token', bl.checked); merk.setz('token', r.token); await fensterZu(); verwaltung(); }, bl = h('input', { type: 'checkbox' });
  fenster(t('Anmelden'), [h('form', { onsubmit: function (e) { e.preventDefault(); this.querySelector('button[hidden]').click(); } }, h('label.f', {}, h('span', {}, t('Passwort oder Miet-Code')), f), h('label.einw', {}, bl, h('span', {}, t('Auf diesem Gerät angemeldet bleiben')))), knopf(t('Anmelden'), tu, 'gr'), PROBE && h('p.probe', {}, 'Probe: Ohne Passwort auf „Anmelden“ tippen öffnet den Admin.')]); f.form.append(h('button', { hidden: true, type: 'button', onclick: function () { tu().catch(fehler); } })); f.focus();
}
async function verwaltung() { try { D = await api('lesen'); } catch (e) { return fehler(e); } window.scrollTo(0, 0); if (D.rolle === 'admin') admin(); else if (D.event.fertig) mieter(); else assistent(1); }
function abmelden() { merk.setz('token', null); if (location.search) history.replaceState(null, '', location.pathname + (/[?&]probe=1/.test(location.search) ? '?probe=1' : '')); los(); }

/* ---------- Speichern ---------- */
var D = null, spZeit = 0, spOffen = null;
function setz(neu, vorschau) { Object.assign(D.event, neu); spOffen = Object.assign(spOffen || {}, neu); clearTimeout(spZeit); spZeit = setTimeout(function () { sichern().catch(fehler); }, 700); if (vorschau) VORSCHAU(); }
async function sichern() { clearTimeout(spZeit); if (!spOffen) return; var n = spOffen; spOffen = null; try { n.fuss = await fussMalen(D.event); D.event.fuss = n.fuss; await api('setzen', { event: n }); } catch (e) { spOffen = Object.assign(n, spOffen || {}); throw e; } toast('✓ ' + t('Gespeichert')); }
async function boxSetz(n) { Object.assign(D.box, n); try { await api('setzen', { box: n }); toast('✓ ' + t('Gespeichert')); } catch (e) { fehler(e); } }
var vHalt = null, vLauf = false, vNoch = false;
async function VORSCHAU() { if (!vHalt) return; if (vLauf) { vNoch = true; return; } vLauf = true; do { vNoch = false; var e = Object.assign({}, D.event, { fuss: null }); if (e.typ === 'verleih' && !e.zeile1 && !e.name) e.zeile1 = t('Euer Name'); vHalt.replaceChildren(await stickerMalen(await bildLaden(D.event.typ === 'ooc' ? 'muster.jpg' : 'muster_h.jpg'), { x: .5, y: .5, z: 1 }, e, D.box ? D.box.hell : .62, false)); } while (vNoch); vLauf = false; }
function vorschauFeld() { vHalt = h('div.stk'); VORSCHAU().catch(fehler); return vHalt; }
function stickerFelder(e) { var ks = LOGOS[e.logo]; return [ks ? null : feld(t('Große Zeile'), e.zeile1, function (v) { setz({ zeile1: v }, 1); }), feld(t('Kleine Zeile'), e.zeile2, function (v) { setz({ zeile2: v }, 1); }), ks ? null : [lab(t('Schrift')), seg(STILE, e.stil, function (v) { setz({ stil: v }, 1); })], e.logo === 'kein' || e.typ !== 'ooc' ? [lab(t('Zeichen')), seg(ZEICHEN, e.symbol, function (v) { setz({ symbol: v }, 1); })] : null, lab(t('Fotorand')), seg(RAHMEN, e.rahmen, function (v) { setz({ rahmen: v }, 1); }), h('div', { style: 'margin-top:14px' }, schalter(t('Druckdatum'), t('Klein unten links in der Ecke.'), datAn(e), function (v) { setz({ dat: v }, 1); }), schalter(t('Lustige Effekte'), t('Dicke Nase, Eierkopf und mehr. Nur auf dem Sticker, nie in der Galerie.'), e.spass !== false, function (v) { setz({ spass: v }); }))].flat().filter(Boolean); }
function regelFelder(e) { return [lab(t('Sticker pro Gast')), seg(LIMITS, e.proGast, function (v) { setz({ proGast: v }); }), h('div', { style: 'margin-top:14px' }, schalter(t('Drucken erlaubt'), t('Aus: Fotos kommen nur in die Galerie.'), e.druck, function (v) { setz({ druck: v }); }), schalter(t('Gäste sehen alle Fotos'), t('Aus: Jeder sieht nur die eigenen.'), e.galerie, function (v) { setz({ galerie: v }); }))]; }
async function testdruck() { await sichern(); var img = await bildLaden(D.event.typ === 'ooc' ? 'muster.jpg' : 'muster_h.jpg'), k = await stickerMalen(img, { x: .5, y: .5, z: 1 }, D.event, D.box ? D.box.hell : .62, true); await api('foto', { geraet: GERAET, test: true, bild: 'data:,', sticker: k.toDataURL('image/png') }); toast(t('Teststicker ist unterwegs')); }

/* ---------- Mieter ---------- */
function kopfMieter() { return h('div.kopf', {}, h('img.lo', { src: 'ooc.png', alt: 'Out of Control' }), h('b', {}, t('Eure Fotobox')), h('span.luft'), sprachwahl(), h('button.ik', { type: 'button', onclick: function () { sichern().catch(fehler); abmelden(); } }, t('Abmelden'))); }
function assistent(n) {
  var e = D.event; sprachModus('gast'); look(e.look); leiste(n > 1 ? function () { assistent(n - 1); } : e.fertig ? mieter : null); vHalt = null; window.scrollTo(0, 0); merk.setz('schritt', n);
  var kopf = h('div.sch', { role: 'img', 'aria-label': t('Schritt {n} von 5', { n: n }) }, [1, 2, 3, 4, 5].map(function (i) { return h('i' + (i <= n ? '.an' : '')); })), teil, titel;
  if (n === 1) { titel = t('Was feiert ihr?'); teil = [h('p.hin', { style: 'margin:0 0 16px' }, t('In fünf kurzen Schritten ist sie fertig. Ändern könnt ihr später alles.')), seg(ARTEN, e.art, function (v) { var l = { hochzeit: ['elegant', 'elegant', 'herz'], geburtstag: ['bunt', 'fett', 'stern'], familie: ['elegant', 'elegant', 'stern'], firma: ['schlicht', 'modern', 'kein'], party: ['ooc', 'fett', 'note'], andere: ['schlicht', 'modern', 'kein'] }[v]; setz({ art: v, look: l[0], stil: l[1], symbol: l[2] }); look(l[0]); }, 'wahl')]; }
  if (n === 2) {
    var fr = { hochzeit: ['Wer heiratet?', 'Anna & Paul'], geburtstag: ['Wer hat Geburtstag?', 'Lena wird 30'] }[e.art] || ['Wie heißt eure Feier?', 'Sommerfest']; titel = t(fr[0]);
    teil = [h('input.ein', { value: e.name, maxlength: 40, placeholder: t(fr[1]), 'aria-label': titel, oninput: function () { setz(e.zeile1 === e.name || !e.zeile1 ? { name: this.value, zeile1: this.value } : { name: this.value }); } }), feld(t('Wann?'), e.datum, function (v) { setz(!e.zeile2 || e.zeile2 === datumText(e.datum) ? { datum: v, zeile2: datumText(v) } : { datum: v }); }, { type: 'date' }), feld(t('Begrüßung für eure Gäste'), e.gruss, function (v) { setz({ gruss: v }); }, { zeilen: 1, maxlength: 120, placeholder: t('Schön, dass ihr da seid!') })];
  }
  if (n === 3) { titel = t('Wie soll eure Seite aussehen?'); teil = [seg(LOOKS.map(function (l) { return [l[0], l[1], h('span', { 'data-look': l[0] }, e.name || 'Anna & Paul')]; }), e.look, function (v) { setz({ look: v }); look(v); }, 'wahl.looks')]; }
  if (n === 4) { titel = t('Euer Sticker'); teil = [vorschauFeld()].concat(stickerFelder(e)); }
  if (n === 5) { titel = t('Regeln für eure Gäste'); teil = regelFelder(e); }
  var weiter = async function () { if (n === 2 && !e.name.trim()) return toast(t('Tragt zuerst einen Namen ein.'), true); if (n === 5) { setz({ fertig: true }); await sichern(); return mieter(); } await sichern(); assistent(n + 1); };
  APP.replaceChildren(h('div.w', {}, kopfMieter(), probeHinweis(), kopf, h('p.hin', { style: 'margin:0' }, t('Schritt {n} von 5', { n: n })), h('h2', { style: 'margin-top:6px;font-size:27px' }, titel), teil, h('div.zwei', {}, n > 1 ? knopf(t('Zurück'), function () { assistent(n - 1); }) : null, knopf(t(n === 5 ? 'Fertig' : 'Weiter'), weiter, 'gr'))));
}
function zahlen(z, extra) { return h('div.zahl', { style: extra ? '' : 'grid-template-columns:repeat(3,1fr)' }, h('div', {}, h('b', {}, z.fotos), t('Fotos')), h('div', {}, h('b', {}, z.drucke), t('gedruckt')), h('div', {}, h('b', {}, z.wartet), t('warten')), extra); }
function mieter() {
  var e = D.event; sprachModus('gast'); look(e.look); leiste(null); window.scrollTo(0, 0);
  APP.replaceChildren(h('div.w', {}, kopfMieter(), probeHinweis(), h('div.held', {}, h('h1', {}, e.name), h('p', {}, t('Eure Fotobox ist bereit'))), zahlen(D.zahl),
    knopf(t('Schild für die Box'), schild, 'gr'), knopf(t('Teststicker drucken'), testdruck, '', 'drucker'), knopf(t('So sehen es eure Gäste'), async function () { INFO = await api('info'); gast(); }), knopf(t('Einstellungen ändern'), function () { assistent(1); }), knopf(t('Alle Fotos'), fotoListe, '', 'bild'), knopf(t('Alle Fotos herunterladen'), allesLaden), h('p.hin', {}, t('Nach der Feier löscht Out of Control alle Fotos von der Box. Ladet sie vorher herunter.'))));
}
async function fotoListe() {
  var l = (await api('fotos')).fotos, innen = h('div'), male = function () { innen.replaceChildren(l.length ? gitter(l, knoepfe) : h('p', {}, t('Noch keine Fotos. Mach das erste!'))); };
  var knoepfe = function (f) { return [f.sticker && h('button.ik', { type: 'button', onclick: function () { api('nochmal', { id: f.id }).then(function () { toast(t('Wird gedruckt')); }).catch(fehler); } }, t('Noch mal drucken')), h('button.ik', { type: 'button', onclick: function () { frage(t('Löschen'), t('Wirklich löschen?'), t('Löschen'), async function () { await api('weg', { id: f.id }); l.splice(l.indexOf(f), 1); male(); }, fensterZu); } }, t('Löschen'))]; };
  male(); fenster(t('Alle Fotos'), innen, { breit: true });
}
/* ZIP ohne Kompression (JPEG ist schon klein) */
async function allesLaden() {
  if (!PROBE && !ONLINE) { var r = await api('zip'); return laden(r.url, 'fotobox.zip'); }
  var l = (await api('fotos')).fotos; if (!l.length) return toast(t('Noch keine Fotos. Mach das erste!'), true);
  var tab = [], c, teile = [], ver = [], pos = 0, enc = new TextEncoder(); for (var i = 0; i < 256; i++) { c = i; for (var j = 0; j < 8; j++) c = c & 1 ? c >>> 1 ^ 0xEDB88320 : c >>> 1; tab.push(c >>> 0); }
  for (i = 0; i < l.length; i++) {
    if (ONLINE) toast((i + 1) + ' / ' + l.length, false, 20000); var b = new Uint8Array(await (await fetch(ONLINE ? 'data:image/jpeg;base64,' + (await api('bild', { id: l[i].id })).b64 : l[i].url)).arrayBuffer()), n = enc.encode('foto-' + String(l.length - i).padStart(3, '0') + '.jpg'); c = 0xFFFFFFFF; for (j = 0; j < b.length; j++) c = c >>> 8 ^ tab[(c ^ b[j]) & 255]; c = (c ^ 0xFFFFFFFF) >>> 0;
    var g = function (zentral) { var v = new DataView(new ArrayBuffer(zentral ? 46 : 30)), o = zentral ? 2 : 0; v.setUint32(0, zentral ? 0x02014b50 : 0x04034b50, true); if (zentral) v.setUint16(4, 20, true); v.setUint16(4 + o, 20, true); v.setUint16(12 + o, 0x21, true); v.setUint32(14 + o, c, true); v.setUint32(18 + o, b.length, true); v.setUint32(22 + o, b.length, true); v.setUint16(26 + o, n.length, true); if (zentral) v.setUint32(42, pos, true); return v.buffer; };
    ver.push(g(true), n); teile.push(g(false), n, b); pos += 30 + n.length + b.length;
  }
  var gr = ver.reduce(function (s, x) { return s + x.byteLength; }, 0), v = new DataView(new ArrayBuffer(22)); v.setUint32(0, 0x06054b50, true); v.setUint16(8, l.length, true); v.setUint16(10, l.length, true); v.setUint32(12, gr, true); v.setUint32(16, pos, true);
  laden(URL.createObjectURL(new Blob(teile.concat(ver, [v.buffer]), { type: 'application/zip' })), 'fotobox.zip');
}
/* Mitte der QR-Codes: bei OoC-Events unser Logo, bei Vermietung das Zeichen des Mieters (Mike 30.12.2026) */
var MITTE = [['herz', 'Herz'], ['stern', 'Stern'], ['note', 'Note'], ['kein', 'Keins']];
function schildMitte(e) { return e.sMitte || (e.typ === 'ooc' ? 'ooc' : e.symbol || 'kein'); }
async function mitteBild(art) { if (art === 'ooc') return bildLaden('ooc.png'); if (art === 'kein') return null; var k = leinwand(400, 400); var c = k.getContext('2d'); symbolMalen(c, art, 200, art === 'herz' ? 212 : 200, 270); c.globalCompositeOperation = 'source-in'; c.fillStyle = '#fff'; c.fillRect(0, 0, 400, 400); return k; }
/* Schild auf OoC-Events immer Englisch, bei Vermietung in der Sprache des Mieters */
function tS(e, s) { return e.typ === 'ooc' && T[s] ? T[s][0] : t(s); }
var EINCODE = false; /* Schild am Box-Admin: true = ein Code uebers Internet, false = WLAN der Box + Fotoseite */
async function schildMalen(e) {
  var l = await mitteBild(schildMitte(e)), wl = !EINCODE && D.box && D.box.wlan, code = function (x) { var k = leinwand(1000, 1000), c = k.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, 1000, 1000); qrMalen(c, x, 40, 40, 920, l); return k; }, esc = function (x) { return x.replace(/([\\;,:"])/g, '\\$1'); };
  var codes = (wl ? [['1. ' + tS(e, 'WLAN der Box'), 'WIFI:T:WPA;S:' + esc(wl.name) + ';P:' + esc(wl.pw) + ';;'], ['2. ' + tS(e, 'Dann diesen Code'), GAST_ADRESSE]] : [['', EINCODE ? ONLINE_ADRESSE : GAST_ADRESSE]]).map(function (x) { return h('figure', {}, code(x[1]), x[0] && h('figcaption', {}, x[0])); }), tipp = wl && h('p.tipp', {}, tS(e, 'Android: erst die 3 Schritte am Handy, dann Code 2.'), h('br'), tS(e, 'Seite schon offen? Dann braucht ihr Code 2 nicht.'));
  return h('div.schild', { 'data-look': e.sLook || e.look }, h('h1', {}, e.sTitel || schildTitel(e)), h('div.z' + (wl ? '.zw' : ''), {}, codes, h('ol', {}, [tS(e, 'Scannen'), tS(e, 'Foto aussuchen'), tS(e, 'Drucken')].map(function (x, i) { return h('li', {}, h('i', {}, i + 1), x); }))), tipp, h('div', { style: 'text-align:center;font-weight:800;font-size:30px;overflow-wrap:anywhere' }, e.sName || e.name));
}
function schildTitel(e) { return (e.sLook || e.look) === 'ooc' ? 'Print your pic' : tS(e, 'Macht ein Foto!'); }
async function schild() {
  EINCODE = !!(D.box && D.box.inet && D.box.inet.online);
  var e = D.event, rah = h('div.schrah'), nr = 0, male = async function () { var n = ++nr, s = await schildMalen(e); if (n !== nr) return; s.style.zoom = Math.min(1, (rah.clientWidth || 794) / 794); rah.replaceChildren(s); }, neu = function (x) { setz(x); male().catch(fehler); };
  var d = fenster(t('Schild für die Box'), [rah, h('div.nd', {}, D.box && D.box.wlan && D.box.inet ? [lab('Welches Schild?'), seg([[true, 'Mit Internet: 1 Code'], [false, 'Ohne Internet: 2 Codes']], EINCODE, function (v) { EINCODE = v; male().catch(fehler); })] : null, feld(t('Überschrift'), e.sTitel, function (v) { neu({ sTitel: v }); }, { placeholder: schildTitel(e), maxlength: 40 }), feld(t('Name unten'), e.sName, function (v) { neu({ sName: v }); }, { placeholder: e.name, maxlength: 60 }),
    lab(t('Aussehen')), seg(LOOKS, e.sLook || e.look, function (v) { neu({ sLook: v }); }), lab(t('In der Mitte vom QR-Code')), seg((e.typ === 'ooc' ? [['ooc', 'Out-of-Control-Logo']] : []).concat(MITTE), schildMitte(e), function (v) { neu({ sMitte: v }); }), knopf(t('Schild drucken'), async function () { await sichern(); await male(); d.classList.add('druckt'); window.print(); }, 'gr', 'drucker'), h('p.hin', {}, 'A5'))], { breit: true }); await male();
}

/* ---------- WLAN vor Ort (nur im Admin auf der Box) ---------- */
var ONLINE_ADRESSE = 'https://oocdnbcrew.github.io/photobox/';
function inetText(i) {
  if (!i.stick) return [0, 'Der WLAN-Stick steckt nicht. Schild mit 2 Codes benutzen.'];
  if (i.da === 'anmeldung') return [0, '„' + i.netz + '“ verlangt eine Anmeldung im Browser, das kann die Box nicht. Nimm einen Handy-Hotspot oder das Schild mit 2 Codes.'];
  if (i.da !== 'ja') return [0, 'Kein Internet. Schild mit 2 Codes benutzen.'];
  var w = i.netz ? 'Internet: verbunden mit „' + i.netz + '“. ' : 'Internet: verbunden. ';
  if (!i.schluessel) return [0, w + 'Die Online-Fotobox fehlt noch (Schlüssel). Schild mit 2 Codes benutzen.'];
  return i.online ? [1, w + 'Schild mit 1 Code benutzen.'] : [0, w + 'Die Online-Fotobox antwortet gerade nicht. Schild mit 2 Codes benutzen.'];
}
function inetZeile(i) {
  var z = h('div', { role: 'status', style: 'margin-top:10px' }), male = function (x) { var r = inetText(x); D.box.inet = x; z.replaceChildren(h('span.punkt' + (r[0] ? '.an' : '')), r[1]); }; male(i); z.male = male;
  (async function () { await warte(10000); while (z.isConnected) { try { male((await api('inet')).inet); } catch (e) { } await warte(10000); } })();
  return z;
}
function wlanTeil(zeile) {
  var liste = h('div'), suchen = knopf('WLANs suchen', function () { return laden(); }), laden = async function () {
    liste.replaceChildren(h('p.hin', {}, 'Suche läuft …')); var r; try { r = await api('wlan'); } catch (e) { liste.replaceChildren(); throw e; } zeile.male(r.inet);
    var zeigen = function (n) { var an = n.name === r.inet.netz; return h('div', { style: 'display:flex;gap:8px;align-items:center;flex-wrap:wrap' }, h('span', { style: 'flex:1 1 150px;overflow-wrap:anywhere;font-weight:700' }, n.name, h('small', { style: 'display:block;font-weight:400;opacity:.75' }, an ? 'verbunden' : [n.stark === undefined ? 'gerade nicht in Reichweite' : n.stark > 65 ? 'starker Empfang' : n.stark > 40 ? 'mittlerer Empfang' : 'schwacher Empfang', n.kennt ? 'gemerkt' : n.offen ? 'ohne Passwort' : ''].filter(Boolean).join(' · '))),
      n.kennt && !an ? knopf('Vergessen', async function () { await api('wlanweg', { name: n.name }); await laden(); }, 'kl') : null, an || n.stark === undefined ? null : knopf('Verbinden', function () { return n.kennt || n.offen ? los2(n.name, '') : wlanFenster(n.name, los2); }, 'kl')); };
    liste.replaceChildren.apply(liste, r.netze.length || (r.gemerkt || []).length ? r.netze.concat((r.gemerkt || []).map(function (x) { return { name: x, kennt: true }; })).map(zeigen) : [h('p.hin', {}, r.inet.stick ? 'Kein WLAN gefunden. Ist der Hotspot an?' : 'Der WLAN-Stick steckt nicht.')]);
  }, los2 = async function (name, pw) {
    await api('wlanan', { name: name, pw: pw }); toast('Verbinde mit „' + name + '“ …', false, 60000); var s = { stand: 'laeuft' }, ende = Date.now() + 120000;
    while (s.stand === 'laeuft' && Date.now() < ende) { await warte(2000); try { s = await api('inet'); } catch (e) { } }
    if (s.stand === 'ok') { zeile.male(s.inet); toast('✓ Verbunden mit „' + name + '“'); await laden(); }
    else if (s.stand === 'passwort') { toast('Das WLAN-Passwort stimmt nicht.', true); wlanFenster(name, los2); }
    else toast(s.stand === 'firma' ? 'Dieses WLAN braucht eine besondere Anmeldung. Nimm einen Handy-Hotspot.' : s.stand === 'laeuft' ? 'Keine Antwort. Ist dein Handy im WLAN der Box?' : 'Verbinden hat nicht geklappt. Das vorherige WLAN bleibt.', true);
  };
  return [h('p.hin', {}, 'Hier holt sich die Box ihr Internet: WLAN am Veranstaltungsort oder Hotspot vom Handy. Sie merkt sich jedes WLAN. Geh dafür mit dem Handy ins WLAN „' + ((D.box.wlan || {}).name || 'Fotobox') + '“, dann bleibst du beim Umstellen verbunden.'), suchen, liste, knopf('Anderer Name (verstecktes WLAN)', function () { return wlanFenster('', los2); }, 'kl')];
}
function wlanFenster(name, los2) {
  var n = name, pw = '', f = feld('WLAN-Passwort', '', function (v) { pw = v; }, { type: 'password', maxlength: 63, autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false' });
  fenster(name || 'Verstecktes WLAN', [name ? null : feld('Name vom WLAN', '', function (v) { n = v; }, { maxlength: 32, autocapitalize: 'off' }), f,
    knopf('Verbinden', async function () { if (!n.trim()) return toast('Der Name fehlt.', true); if (name && pw.length < 8) return toast(FEHLER.wlanpw, true); await fensterZu(); await los2(n, pw); }, 'gr')].filter(Boolean));
}

/* ---------- Admin ---------- */
function klapp(id, titel, klein, inhalt) { var auf = merk.lies('auf', { event: 1 }); return h('details.kl', { open: !!auf[id], ontoggle: function () { var a = merk.lies('auf', { event: 1 }); a[id] = this.open ? 1 : 0; merk.setz('auf', a); } }, h('summary', {}, titel, h('small', {}, klein || '')), h('div', {}, inhalt)); }
function linkTeil(text, url, mitte) { var k = leinwand(660, 660), c = k.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, 660, 660); mitteBild(mitte || 'ooc').then(function (l) { qrMalen(c, url, 30, 30, 600, l); }); k.className = 'qrb'; return [lab(text), h('div.link', {}, h('input.ein', { value: url, readonly: true, 'aria-label': text, onclick: function () { this.select(); } }), knopf('Kopieren', function () { return kopieren(url); }, 'kl'), navigator.share ? knopf('Teilen', function () { return navigator.share({ title: 'Fotobox', url: url }).catch(function () { }); }, 'kl') : null), k]; }
function mietLink() { return GAST_ADRESSE + (/[?&]probe=1/.test(location.search) ? '?probe=1&' : '?') + 'feier=' + D.event.code; }
/* passendes Album: vorhandenes aus diesem Jahr, sonst neues mit Jahreszahl */
function albumVorschlag(n) { if (n === 'Kabelsalat') return n; var j = String(new Date().getFullYear()), k = function (x) { return x.toLowerCase().replace(/[^a-z0-9]+/g, ''); }, d = (D.alben || []).find(function (x) { return x.indexOf(j) >= 0 && k(x).indexOf(k(n)) >= 0; }); return d || n + ' ' + j; }
function admin() {
  var e = D.event, b = D.box, miet = e.typ === 'verleih'; sprachModus('admin'); look('ooc'); document.title = 'Fotobox · Admin';
  var logos = [['ks', 'Kabelsalat'], ['oa', 'Open Air'], ['cb', 'Corso & Bass'], ['vn', 'Vinyl Night'], ['ril', 'Ruhr in Love'], ['ooc', 'Out of Control'], ['kein', 'Nur Schrift']], neu = function () { admin(); }, inetZ = b.inet ? inetZeile(b.inet) : null;
  var eventTeil = miet ? [h('p.hin', {}, 'Gerade verliehen. Name, Look und Sticker stellt der Mieter ein. Du kannst hier trotzdem alles ändern. Fotos einer Vermietung kommen nie in eure Bildergalerie.'), feld('Name', e.name, function (v) { setz(e.zeile1 === e.name || !e.zeile1 ? { name: v, zeile1: v } : { name: v }, 1); }), lab('Look der Seite'), seg(LOOKS, e.look, function (v) { setz({ look: v }); })]
    : [lab('Welches Event?'), seg(OOC_EVENTS.map(function (x) { return [x[0], x[0]]; }), e.name, function (v) { var x = OOC_EVENTS.find(function (y) { return y[0] === v; }); setz({ contest: false, name: x[0], album: albumVorschlag(x[0]), logo: x[1], zeile1: x[2], zeile2: x[3], stil: 'fett' }); admin(); }, 'wahl'), feld('Name auf der Seite', e.name, function (v) { setz({ name: v }); }), feld('Album in der Bildergalerie', e.album || e.name, function (v) { setz({ album: v }); }, { list: 'alben' }), h('datalist', { id: 'alben' }, (D.alben || []).map(function (x) { return h('option', { value: x }); })), schalter('Fotos direkt in die Bildergalerie', 'Aus: Jedes Foto wartet erst auf deine Freigabe. Gedruckt wird trotzdem.', direktAn(e), function (v) { setz({ direkt: v }); admin(); }), h('p.hin', {}, direktAn(e) ? 'Jedes Foto wird erst von der KI geprüft. Alles in Ordnung: Es kommt in dieses Album und wird gedruckt. Sonst: kein Druck, es wartet in deiner Freigabe-Liste im Foto-Admin.' : ['Die KI prüft weiter jedes Foto, bevor es gedruckt wird. In die Bildergalerie kommt es erst, wenn du es im Foto-Admin freigibst. ', h('a', { href: 'https://oocdnbcrew.github.io/photo-admin/', target: '_top', style: 'color:var(--akz)' }, 'Foto-Admin öffnen')]), schalter('Fotocontest mit Voting', 'Gäste können ihr Foto gleich beim Contest von diesem Event anmelden. Auf dem Sticker steht dann „Vote for me!“.', e.contest === true, async function (v) { setz({ contest: v }); admin(); try { await sichern(); var n = await api('lesen'); D.contestOffen = n.contestOffen; admin(); } catch (x) { fehler(x); } }), e.contest === true && D.contestOffen === false ? h('p.probe', {}, 'Der Contest für dieses Event ist im Foto-Admin gerade geschlossen. Solange sehen Gäste den Mitmach-Knopf nicht.') : null, e.contest === true && !/kabelsalat/i.test(e.album || e.name) ? h('p.hin', {}, 'Preis, Abstimmung und Rangliste stellst du im Foto-Admin ein, bei „Gewinner per Voting“.') : null, feld('Begrüßung', e.gruss, function (v) { setz({ gruss: v }); }, { zeilen: 1, maxlength: 120, placeholder: 'Mach ein Foto und druck es als Sticker.' })];
  leiste(null);
  APP.replaceChildren(h('div.w.breit', {}, h('div.kopf', {}, h('img.lo', { src: 'ooc.png', alt: 'Out of Control' }), h('b', {}, 'Fotobox Admin'), h('span.luft'), h('button.ik', { type: 'button', 'aria-label': 'Gäste-Ansicht', title: 'Gäste-Ansicht', onclick: async function () { try { await sichern(); INFO = await api('info'); gast(); } catch (x) { fehler(x); } } }, '👁'), h('button.ik', { type: 'button', onclick: function () { sichern().catch(fehler); abmelden(); } }, 'Abmelden')), probeHinweis(),
    zahlen(D.zahl, h('div', {}, h('b', {}, b.papier), 'Etiketten')),
    h('div', { style: 'display:flex;gap:8px;flex-wrap:wrap;align-items:center' }, h('span', { style: 'flex:1 1 140px' }, h('span.punkt' + (D.an ? '.an' : '')), PROBE ? 'Drucker: Probe' : D.an ? 'Drucker bereit' : ONLINE && (!D.gesehen || Date.now() - D.gesehen > 90000) ? 'Box nicht verbunden' : 'Drucker nicht gefunden'), knopf(b.pause ? '▶ Weiter drucken' : '⏸ Drucker anhalten', async function () { await boxSetz({ pause: !b.pause }); neu(); }, 'kl'), knopf('Teststicker', testdruck, 'kl', 'drucker'), knopf('Fotos', fotoListe, 'kl', 'bild')),
    inetZ,
    D.guthabenLeer && h('p.probe', {}, 'Das Claude-Guthaben ist leer: Die KI-Kontrolle läuft nicht, darum wird gerade nichts gedruckt. Bitte aufladen.'),
    D.zahl.pruefung ? h('p.probe', {}, D.zahl.pruefung + (D.zahl.pruefung === 1 ? ' Foto wartet' : ' Fotos warten') + ' auf deine Freigabe. ', h('a', { href: 'https://oocdnbcrew.github.io/photo-admin/', style: 'color:var(--akz)' }, 'Foto-Admin öffnen')) : null,
    h('div.spalten', {}, h('div.links', {}, vorschauFeld(), h('p.hin.mitte', {}, 'So kommt der Sticker heraus')), h('div', {},
      klapp('event', 'Event', e.name || (miet ? 'noch offen' : ''), eventTeil),
      klapp('sticker', 'Sticker', miet ? '' : logos.find(function (l) { return l[0] === e.logo; })[1], [miet ? null : [lab('Unten auf dem Sticker'), seg(logos, e.logo, function (v) { setz({ logo: v }); admin(); })], stickerFelder(e), miet ? h('p.hin', {}, 'Bei Vermietung ist keine Werbung von uns auf dem Sticker, auch kein QR-Code.') : h('div', { style: 'margin-top:14px' }, schalter('QR-Code zu unserer Linkseite', 'Mit unserem Logo in der Mitte.', e.qr !== false, function (v) { setz({ qr: v }, 1); })), lab('Helligkeit der Fotos'), h('input', { type: 'range', min: .4, max: 1, step: .02, value: 1.4 - b.hell, 'aria-label': 'Helligkeit', oninput: function () { b.hell = +(1.4 - this.value).toFixed(2); VORSCHAU(); }, onchange: function () { boxSetz({ hell: b.hell }); } })].flat()),
      klapp('regeln', 'Regeln für Gäste', (e.proGast || 'ohne Limit') + (e.proGast ? ' pro Gast' : ''), regelFelder(e)),
      klapp('links', 'QR-Codes und Schild', '', [linkTeil('Für die Gäste', GAST_ADRESSE, schildMitte(e)), knopf('Schild für die Box ansehen und anpassen', schild), miet ? linkTeil('Nur für den Mieter: Fotobox einrichten', mietLink()) : null].flat()),
      klapp('verleih', 'Verleih', miet ? (e.mieter || 'läuft') + (e.fertig ? ' · eingerichtet' : ' · noch nicht eingerichtet') : 'nicht verliehen', miet ? [h('p.hin', {}, 'Miet-Code: ', h('b', { style: 'color:var(--txt);font-size:20px;letter-spacing:.08em' }, e.code)), e.bis && h('p.hin', {}, 'Rückgabe: ' + datumText(e.bis)), PROBE && h('p.probe', {}, 'Probe: Der Mieter-Link geht vorerst nur auf diesem Gerät.'), knopf('Link an den Mieter kopieren', function () { return kopieren(mietLink()); }, 'gr'), knopf('Verleih beenden und zurücksetzen', wechseln, 'rot')] : [h('p.hin', {}, 'Der Mieter bekommt einen eigenen Link. Dort stellt er Anlass, Namen, Look und Sticker selbst ein.'), knopf('Neuer Verleih', wechseln, 'gr')]),
      inetZ ? klapp('wlan', 'WLAN vor Ort', b.inet.netz || 'nicht verbunden', wlanTeil(inetZ)) : null,
      klapp('box', 'Box und Papier', PROBE ? 'Probe' : D.an ? 'verbunden' : 'nicht verbunden', [h('p.hin', {}, 'Die Box nimmt beides gleichzeitig an: Fotos über das Internet und über ihr eigenes WLAN. Umschalten ist nicht nötig. Fotos aus dem eigenen WLAN kommen nach, sobald die Box Internet hat.'), ONLINE && knopf('Schlüssel für die Box anzeigen', async function () { var k = (await api('boxkey')).key; frage('Schlüssel für die Box', k, 'Kopieren', function () { return kopieren(k); }); }), knopf('Neuer Stapel eingelegt (500)', async function () { await boxSetz({ papier: 500 }); neu(); })]),
      klapp('neu', 'Zurücksetzen', '', [h('p.hin', {}, miet ? 'Nach der Feier: löscht alle Fotos und Einstellungen und macht die Box frei.' : 'Nach dem Event: macht die Box frei für das nächste Event oder einen Verleih. Die Fotos bleiben in eurer Bildergalerie.'), miet || !ONLINE ? knopf('Alle Fotos herunterladen', allesLaden) : null, knopf('Jetzt zurücksetzen', wechseln, 'rot')])))));
}
function wechseln() {
  var bleibt = ONLINE && D.event.typ === 'ooc' && D.zahl.fotos, ziel = D.event.typ === 'ooc' ? 'verleih' : 'ooc', a = { mieter: '', bis: '' }, fel = h('div'), male = function () { fel.replaceChildren.apply(fel, ziel === 'verleih' ? [feld('Name des Mieters', a.mieter, function (v) { a.mieter = v; }), feld('Rückgabe am', a.bis, function (v) { a.bis = v; }, { type: 'date' })] : []); }; male();
  fenster('Zurücksetzen', [lab('Was kommt als Nächstes?'), seg([['ooc', 'Out-of-Control-Event'], ['verleih', 'Verleih']], ziel, function (v) { ziel = v; male(); }, 'wahl'), fel,
    h('p', { style: 'margin-top:22px' }, bleibt ? 'Die ' + D.zahl.fotos + ' Fotos von „' + D.event.name + '“ bleiben in eurer Bildergalerie. Nur die Fotobox wird leer.' : D.zahl.fotos ? (D.zahl.fotos === 1 ? 'Dabei wird 1 Foto von' : 'Dabei werden ' + D.zahl.fotos + ' Fotos von') + ' „' + (D.event.name || 'ohne Namen') + '“ endgültig gelöscht. Das lässt sich nicht rückgängig machen.' : 'Es sind keine Fotos auf der Box.'), D.zahl.fotos && !bleibt ? knopf('Fotos vorher herunterladen', allesLaden) : null,
    knopf(D.zahl.fotos && !bleibt ? 'Fotos löschen und zurücksetzen' : 'Zurücksetzen', async function () { spOffen = null; clearTimeout(spZeit); await api(ziel, a); D = await api('lesen'); D.event.fuss = await fussMalen(D.event); await api('setzen', { event: { fuss: D.event.fuss } }); var auf = merk.lies('auf', {}); auf[ziel === 'verleih' ? 'verleih' : 'event'] = 1; merk.setz('auf', auf); await fensterZu(); admin(); toast('✓ Zurückgesetzt'); }, 'rot')].filter(Boolean));
}

/* ---------- Start ---------- */
async function los() {
  document.documentElement.lang = SPR; if (!INFO) APP.replaceChildren(h('div.dreh', { role: 'status', 'aria-label': 'Lädt' }));
  try {
    var code = new URLSearchParams(location.search).get('feier');
    if (code && merk.lies('token', '') !== 'admin' && merk.lies('code', '') + merk.lies('token', '') !== code + merk.lies('token', '-')) { try { var r = await api('login', { w: code, link: true, geraet: GERAET }); merk.setz('token', r.token); merk.setz('code', code); } catch (e) { fehler(e); } }
    INFO = await api('info'); if (!INFO.event.fuss) INFO.event.fuss = await fussMalen(INFO.event);
    if (merk.lies('token', '')) return verwaltung(); gast();
    if (/[?&]adm=1/.test(location.search)) {   // ohne Passwort (Feld in der Tabelle leer) direkt in den Admin
      if (INFO.ohnePw) try { merk.setz('token', (await api('login', { w: '', geraet: GERAET })).token); return verwaltung(); } catch (e) { if (e.message !== 'falsch') throw e; }
      login();
    }
  } catch (e) { APP.replaceChildren(h('div.w', {}, kopfGast(), h('div.held', {}, h('h1', {}, 'Fotobox'), h('p', {}, t(FEHLER.netz))), knopf('↻', function () { return los(); }, 'gr'))); leiste(null); }
}
los();
