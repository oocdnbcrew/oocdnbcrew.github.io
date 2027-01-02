'use strict';
const $ = (s, w = document) => w.querySelector(s), $$ = (s, w = document) => [...w.querySelectorAll(s)], esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';');
const merk = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { /* privat */ } } };
const leinwand = (b, h) => { const c = document.createElement('canvas'); c.width = b; c.height = h; return c; };      // braucht auch gesicht.js
OOC_BLEIB.start('gz_t');
let token = merk.get('gz_t'), tab = 'gaeste', D = null, entwurf = null;
/* Reihenfolge und Namen wie in kampf/source/namen.h */
const CREW = ['Clipboard', 'Gaffer', 'Cable', 'Subbass', 'Beer', 'Vinyl', 'Strobe'];
const ATTACKE = [['📋', 'Guestlist Slam'], ['🩹', 'Gaffer Trap'], ['🔌', 'Cable Whip'], ['🔊', 'Sub Drop'], ['🍺', 'Beer Shower'], ['💿', 'Vinyl Boomerang'], ['⚡', 'Strobe Blast']];
const AN = [[1, 'An'], [0, 'Aus']], CPU = [[1, 'Leicht'], [2, 'Normal'], [3, 'Schwer']];
const SPIELE = {
  kampf: ['🗡️', 'Kabel Kombat', [['runde', 'Zeit pro Runde', [[30, '30 s'], [60, '60 s'], [90, '90 s']]], ['siege', 'So gewinnt man', [[1, '1 Runde (schnell)'], [2, '2 Runden']]], ['schaden', 'Treffer', [[60, 'Schwach'], [100, 'Normal'], [150, 'Stark']]], ['cpu', 'Computer-Gegner', CPU], ['gaeste', 'Gäste mitspielen lassen', AN], ['crew', 'Crew im Spiel', CREW]]],
  kart: ['🏎️', 'Kabel Kart', [['runden', 'Runden pro Rennen', [[2, '2'], [3, '3'], [4, '4'], [6, '6']]], ['strecken', 'Strecken im Pokal', ['Strecke 1', 'Strecke 2', 'Strecke 3']], ['dinge', 'Gegenstände', AN], ['cpu', 'Computer-Gegner', CPU], ['gaeste', 'Gäste mitspielen lassen', AN], ['crew', 'Crew im Spiel', CREW]]],
  zombies: ['🧟', 'Kabelsalat Zombies', [['menge', 'Anzahl Zombies', [[1, 'Wenig'], [2, 'Normal'], [3, 'Viele']]], ['tempo', 'Tempo', [[1, 'Langsam'], [2, 'Normal'], [3, 'Schnell']]], ['herzen', 'Herzen', [[3, '3'], [5, '5'], [8, '8']]], ['helfer', 'Crew hilft', AN]]]
};
const NAMEN = { kampf: 'Kombat', kart: 'Kart', zombies: 'Zombies' };

/* ---------- Verbindung ---------- */
/* Dieselbe Seite laeuft auf dem Raspberry und im Internet. Im Internet spricht sie mit dem Drive, der Raspberry holt sich dort alles ab. */
const NETZ = location.hostname.endsWith('github.io') ? 'https://script.google.com/macros/s/AKfycbyaWBpl5r15zo1fiaNOlAWwAo3I6nUwL5EoqW_i1iSXLGvbCC1D9nYrSeCem9sa3KR8vQ/exec' : window.MG_TEST || '';
let kette = Promise.resolve(), offen = 0, vorrat = null;
async function senden(fn, a) {
  let r; const ab = new AbortController(), t = setTimeout(() => ab.abort(), NETZ ? 90000 : 30000);
  try { r = await (await fetch(NETZ || '/api', { method: 'POST', headers: NETZ ? {} : { 'Content-Type': 'application/json' }, body: JSON.stringify(NETZ ? { mg: 1, fn, a, t: token } : { fn, a, token }), signal: ab.signal })).json(); } catch { throw Error(NETZ ? 'Keine Verbindung. Hast du Internet?' : gastAn ? 'Keine Verbindung. Bist du im WLAN für die Spiele?' : 'Keine Verbindung. Bist du im WLAN „Gaming“?'); } finally { clearTimeout(t); }
  if (r.login) { token = null; D = null; merk.set('gz_t', null); schliessAlle(); anmelden(); }
  if (r.fehler) throw Error(r.fehler);
  return r.ok;
}
/* Aenderungen laufen im Internet schoen der Reihe nach; der neue Stand kommt gleich mit zurueck */
async function ruf(fn, a = {}) {
  if (!NETZ || ['start', 'login', 'stand', 'tafel', 'boxkey', 'abmelden'].includes(fn)) return senden(fn, a);
  offen++; const p = kette.then(() => senden(fn, a)); kette = p.catch(() => {});
  try { const r = await p; if (r._stand) vorrat = r._stand; return r; } catch (e) { vorrat = null; throw e; } finally { offen--; }
}
let mt; function melde(t, rot) { const m = $('#mel'); m.textContent = t; m.className = 'da' + (rot ? ' rot' : ''); clearTimeout(mt); mt = setTimeout(() => { m.className = ''; }, rot ? 5000 : 2500); }
async function tu(kn, f) { if (kn?.disabled) return; const alt = kn?.innerHTML; if (kn) { kn.disabled = true; kn.textContent = '⏳'; } try { return await f(); } catch (e) { melde(e.message, true); } finally { if (kn?.isConnected) { kn.disabled = false; kn.innerHTML = alt; } } }
const frisch = async () => { if (gastAn) return gastMalen(); if (offen) return; const v = vorrat; vorrat = null; const d = v || await ruf('stand'); if (offen) return; D = d; malen(); };

/* ---------- Fenster (Zurueck-Taste am Handy schliesst) ---------- */
const stapel = []; let still = 0;
function fenster(titel, html, los) {
  const s = document.createElement('section'); s.setAttribute('role', 'dialog'); s.setAttribute('aria-label', titel);
  s.innerHTML = `<div class="w"><div class="kopf"><h1 tabindex="-1">${esc(titel)}</h1></div><div class="in">${html}</div></div>`;
  $('#fen').append(s); stapel.push(s); history.pushState({ f: stapel.length }, ''); document.body.style.overflow = 'hidden'; $('h1', s).focus({ preventScroll: true }); los?.($('.in', s)); window.OOC_LEISTE?.zeig?.(); return s;
}
const zu = () => history.back();
function weg() { stapel.pop()?.remove(); if (!stapel.length) document.body.style.overflow = ''; window.OOC_LEISTE?.zeig?.(); }
function schliessAlle() { const n = stapel.length; while (stapel.length) weg(); if (n) { still++; history.go(-n); } }
addEventListener('popstate', () => { if (still) { still--; return; } weg(); });
const frage = (titel, text, knopf, f) => fenster(titel, `<p>${esc(text)}</p><button class="kn rot" data-ja>${esc(knopf)}</button><button class="kn" data-nein>Abbrechen</button>`, w => { $('[data-nein]', w).onclick = zu; $('[data-ja]', w).onclick = e => tu(e.target, async () => { await f(); schliessAlle(); await frisch(); }); });

/* ---------- Anmeldung ---------- */
async function anmelden(crew) {
  if (NETZ) $('#app').innerHTML = `<div class="w start mitte"><img src="logo.png" alt=""><p class="hin">⏳ Lädt …</p></div>`;
  let s; try { s = await ruf('start'); } catch (e) { $('#app').innerHTML = `<div class="w start mitte"><img src="logo.png" alt=""><p>${esc(e.message)}</p><button class="kn gr">Noch einmal</button></div>`; $('#app button').onclick = anmelden; return; }
  if (!NETZ && s.gast && !crew && !s.drin) return gastSeite();
  if (s.drin) return frisch().catch(e => melde(e.message, true));
  $('#app').innerHTML = `<div class="w"><div class="kopf"><img class="lo" src="logo.png" alt=""><div class="tit"><h1>🎮 In-Motion Gaming</h1><small>Out of Control – nur für die Crew</small></div></div><form class="karte">${s.pw ? '' : '<p class="hin">Erster Start: Denk dir ein Admin-Passwort aus.</p>'}<label class="f">Passwort<input type="password" autocomplete="${s.pw ? 'current' : 'new'}-password" required></label><label class="ha"><input type="checkbox" data-bl><span>Auf diesem Gerät angemeldet bleiben</span></label><button class="kn gr">${s.pw ? 'Anmelden' : 'Passwort speichern'}</button></form>${NETZ ? '<p class="hin">Es gilt das Passwort der OoC Zentrale.</p><p class="hin"><a href="https://oocdnbcrew.github.io/hub">⌂ Zur OoC Zentrale</a></p>' : (s.gast ? '<button class="kn" type="button" data-gs>👁 Zur Gäste-Seite</button>' : '') + '<a class="kn" href="tafel.html">🏆 Bestenliste ansehen</a>'}</div>`;
  const gs = $('[data-gs]'); if (gs) gs.onclick = gastSeite;
  $('form').onsubmit = e => { e.preventDefault(); tu($('form .gr'), async () => { token = (await ruf(s.pw ? 'login' : 'erstes', { pw: $('input').value })).token; OOC_BLEIB.merken('gz_t', $('[data-bl]').checked); merk.set('gz_t', token); await frisch(); }); };
}

/* ---------- Reiter ---------- */
const gesicht = b => b ? `<img class="ges" src="${esc(b)}" alt="">` : '<span class="ges"></span>';
const TABS = [['gaeste', '🧑‍🎤', 'Gäste'], ['spiele', '🎮', 'Spiele'], ['punkte', '🏆', 'Punkte'], ['turnier', '⚔️', 'Turnier'], ['mehr', '⚙️', 'Mehr']];
function malen() {
  if (gastAn) return gastMalen();
  const offen = $$('#app details[open]').map(d => d.dataset.s), y = scrollY, F = $('#app .w:not(.start) :is(input,textarea):focus');
  if (F) return;                                                         // nicht beim Tippen dazwischenfunken
  $('#app').innerHTML = `<div class="w"><div class="kopf"><img class="lo" src="logo.png" alt="Out of Control"><h1>In-Motion Gaming</h1>${NETZ ? '' : '<button class="ik" data-gs aria-label="Gäste-Ansicht">👁</button>'}<button class="ik" data-ab>Abmelden</button></div>${netzZeile()}<div class="pkt">${Object.keys(SPIELE).map(s => `<span class="${D.wii[s] < 20 ? 'an' : ''}"><i></i>${NAMEN[s]}${D.wii[s] < 20 ? ' läuft' : ''}</span>`).join('')}</div><main>${SEITEN[tab]()}</main></div><nav>${TABS.map(t => `<button data-t="${t[0]}"${t[0] === tab ? ' aria-current="page"' : ''}><span>${t[1]}</span>${t[2]}</button>`).join('')}</nav>`;
  $('[data-ab]').onclick = e => tu(e.currentTarget, async () => { await ruf('abmelden'); token = null; D = null; merk.set('gz_t', null); await anmelden(); });
  const gs = $('[data-gs]'); if (gs) gs.onclick = gastSeite;
  $$('nav button').forEach(b => { b.onclick = () => { tab = b.dataset.t; malen(); scrollTo(0, 0); }; });
  $$('#app details').forEach(d => { d.open = offen.includes(d.dataset.s); }); scrollTo(0, y); LOS[tab]?.();
}
const wann = z => { const m = Math.round((Date.now() - z) / 60000); return m < 2 ? 'gerade eben' : m < 60 ? `vor ${m} Minuten` : m < 1440 ? `vor ${Math.round(m / 60)} Std.` : `vor ${Math.round(m / 1440)} Tagen`; };
/* Nur im Internet: hat der Raspberry schon alles? */
function netzZeile() {
  if (!NETZ) return ''; const n = D.netz;
  const [i, t, k] = !n.gesehen ? ['📦', 'Der Raspberry war noch nie im Internet.', 'Du kannst trotzdem schon alles vorbereiten.'] : n.da ? ['✅', 'Der Raspberry hat alles übernommen.', n.an ? 'Er ist gerade online.' : `Er ist gerade aus oder ohne Internet (zuletzt online ${wann(n.gesehen)}).`]
    : n.an ? ['⏳', 'Der Raspberry übernimmt gerade deine Änderungen.', 'Bitte noch nicht ausstecken.'] : ['📴', 'Der Raspberry hat noch nicht alles.', `Er ist aus oder ohne Internet (zuletzt online ${wann(n.gesehen)}). Sobald er Internet hat, holt er sich alles von selbst.`];
  return `<div class="karte" style="margin:12px 0"><b>${i} ${t}</b><p class="hin" style="margin-bottom:0">${k}</p></div>`;
}
const netzMehr = () => NETZ ? `<a class="kn" target="_blank" rel="noopener" href="${esc(D.netz.pw)}">🔑 Eigenes Passwort festlegen (Tabelle im Drive)</a><p class="hin">Ohne eigenes gilt das Passwort der OoC Zentrale.</p><details data-s="code"><summary>🔗 Raspberry verbinden</summary><div><p class="hin">Nur einmal nötig. Der Code kommt in der App auf dem Raspberry unter ⚙️ Mehr → „Internet-Seite“ hinein. Bitte nicht weitergeben.</p><button class="kn" data-co>Box-Code zeigen</button></div></details>`
  : `<button class="kn" data-pw>🔑 Passwort ändern</button><details data-s="netz"><summary>🔗 Internet-Seite <small>${!D.netz.an ? 'nicht verbunden' : D.netz.fehler ? 'wartet' : D.netz.offen ? 'überträgt' : 'alles übernommen'}</small></summary><div>${D.netz.an ? `<p>${D.netz.fehler ? '📴 ' + esc(D.netz.fehler) : D.netz.offen ? '⏳ Überträgt Änderungen' : '✅ Alles übernommen'}</p><button class="kn rot" data-tr>Verbindung trennen</button>` : '<p class="hin">Dann kannst du Gäste und Einstellungen von überall ändern. Den Code findest du auf der Internet-Seite unter ⚙️ Mehr → „Raspberry verbinden“.</p><form data-vb><label class="f">Box-Code<input type="text" autocomplete="off" required></label><button class="kn gr">Verbinden</button></form>'}</div></details>`;
const SEITEN = {
  gaeste: () => `${gastKarte()}${D.gaeste.length < D.max ? '<button class="kn gr" data-neu>📷 Neuer Gast</button>' : `<p class="war">Es passen ${D.max} Gäste ins Spiel. Lösch erst jemanden.</p>`}<div class="karte">${D.gaeste.map(g => `<div class="gz">${gesicht(g.bild)}<button class="mi" data-g="${g.id}"><b>${esc(g.name)}</b><small>${D.zugang?.wartet.includes(g.id) ? '⏳ wartet auf deine Freigabe' : (D.zugang?.selbst.includes(g.id) ? '📲 ' : '') + ATTACKE[g.atk].join(' ')}</small></button><button class="sch" role="switch" aria-checked="${g.an}" aria-label="${esc(g.name)} im Spiel" data-an="${g.id}"></button></div>`).join('') || '<p class="leer">Noch keine Gäste im Spiel.</p>'}</div><p class="hin">Neue Gäste erscheinen in der Figuren-Auswahl, sobald die laufende Runde vorbei ist.</p>`,
  spiele: () => `<form class="karte" data-text><label class="f" style="margin:0">Text auf dem Startbildschirm<input type="text" maxlength="60" value="${esc(D.text)}" placeholder="TOURNAMENT AT 22:00"></label><button class="kn">Speichern</button></form>${Object.entries(SPIELE).map(([s, [i, n, l]]) => `<details data-s="${s}"><summary>${i} ${n}</summary><div>${l.map(([k, t, w]) => `<h2>${t}</h2><div class="opt">${Array.isArray(w[0]) ? w.map(([v, b]) => `<button data-e="${s},${k},${v}" aria-pressed="${D.einst[s][k] === v}">${b}</button>`).join('') : w.map((b, q) => `<button data-e="${s},${k},${D.einst[s][k] ^ 1 << q}" aria-pressed="${!!(D.einst[s][k] >> q & 1)}">${b}</button>`).join('')}</div>`).join('')}</div></details>`).join('')}<p class="hin">Gilt ab der nächsten Runde.</p>`,
  punkte: () => `<a class="kn" href="tafel.html" target="_blank">🖥️ Bestenliste für den Bildschirm</a>${Object.keys(SPIELE).map(s => `<div class="karte"><b>${SPIELE[s].slice(0, 2).join(' ')}</b>${D.tafel[s].map((z, i) => `<div class="gz">${i + 1}. ${gesicht(z.bild)}<b style="flex:1">${esc(z.name)}</b>${z.wert}</div>`).join('') || '<p class="hin">Noch nichts gespielt.</p>'}</div>`).join('')}<details data-s="erg"><summary>Letzte Ergebnisse <small>Name ändern, löschen</small></summary><div>${D.erg.map(e => `<div class="gz"><button class="mi" data-r="${e.id}"><b>${esc(e.name)}</b><small>${NAMEN[e.spiel]} · ${e.spiel === 'kampf' ? 'Sieg' : e.punkte + ' Punkte'}</small></button>✏️</div>`).join('') || '<p class="hin">Noch nichts gespielt.</p>'}${D.erg.length ? '<button class="kn rot" data-leer>Alle Ergebnisse löschen</button>' : ''}</div></details>`,
  turnier: () => !D.turnier ? `<form class="karte" data-tu><label class="f" style="margin:0">Wer macht mit? Ein Name pro Zeile, 2 bis 16<textarea>${esc(D.gaeste.map(g => g.name).join('\n'))}</textarea></label><button class="kn gr">🎲 Auslosen</button></form>` : `<p class="hin">Tipp an, wer gewonnen hat.</p>${D.turnier.map((r, n) => `<h2>${n === D.turnier.length - 1 ? '🏆 Finale' : n === D.turnier.length - 2 ? 'Halbfinale' : 'Runde ' + (n + 1)}</h2>${r.map((s, i) => `<div class="duell">${[0, 1].map(q => `<button data-d="${n},${i},${q}" aria-pressed="${s[2] === q && !!s[q]}"${s[0] && s[1] ? '' : ' disabled'}>${s[q] ? esc(s[q]) : s[2] >= 0 ? 'Freilos' : '…'}</button>`).join('<span>–</span>')}</div>`).join('')}`).join('')}<button class="kn rot" data-tw>Turnier beenden</button>`,
  mehr: () => `<div class="karte"><b>Nach dem Event</b><p class="hin">Löscht alle Gäste, Ergebnisse und das Turnier. Die Figuren verschwinden auch aus der Konsole, sobald dort Kombat oder Kart wieder läuft.${NETZ ? ' Was der Raspberry noch nicht gemeldet hat, bleibt dort und kommt später hierher.' : ''}</p><button class="kn rot" data-vorbei>🧹 Event vorbei: alles löschen</button></div>${wlanKarte()}${netzMehr()}<details data-s="h"><summary>ℹ️ So geht es</summary><div><p class="hin">Beim Event sind Handy, Konsole und Raspberry im selben WLAN „Gaming“. Internet ist dann nicht nötig.</p><p class="hin">Vorbereiten kannst du von überall auf der Internet-Seite (OoC Zentrale → In-Motion Gaming). Der Raspberry holt sich alles, sobald er Internet hat.</p><p class="hin">Ein grüner Punkt oben heißt: Das Spiel läuft und ist verbunden. Auf dem Startbildschirm der Spiele siehst du rechts oben denselben grünen Punkt.</p><p class="hin">Geht das WLAN aus, laufen die Spiele normal weiter.</p><p class="hin">Gäste kommen in Kombat und Kart vor, nicht bei den Zombies.</p></div></details>`
};
const LOS = {
  gaeste() {
    gastKarteLos();
    const n = $('[data-neu]'); if (n) n.onclick = () => gastFenster();
    $$('[data-g]').forEach(b => { b.onclick = () => gastFenster(D.gaeste.find(g => g.id === b.dataset.g)); });
    $$('[data-an]').forEach(b => { b.onclick = () => tu(null, async () => { const an = b.getAttribute('aria-checked') !== 'true'; b.setAttribute('aria-checked', an); D.gaeste.find(g => g.id === b.dataset.an).an = an; await ruf('gastan', { id: b.dataset.an, an }).finally(frisch); }); });
  },
  spiele() {
    $('[data-text]').onsubmit = e => { e.preventDefault(); const t = $('[data-text] input'); t.blur(); tu($('[data-text] button'), async () => { await ruf('text', { text: t.value }); await frisch(); melde('Gespeichert.'); }); };
    $$('[data-e]').forEach(b => { b.onclick = () => tu(null, async () => { const [spiel, k, v] = b.dataset.e.split(','); if (!+v && ['crew', 'strecken'].includes(k)) throw Error('Mindestens eins muss an bleiben.'); if (k === 'crew' && !(v & v - 1)) throw Error('Mindestens zwei aus der Crew müssen dabei sein.'); D.einst[spiel][k] = +v; malen(); await ruf('einst', { spiel, k, v: +v }).finally(frisch); }); });
  },
  punkte() {
    const l = $('[data-leer]'); if (l) l.onclick = () => frage('Ergebnisse löschen', 'Alle Ergebnisse und die Bestenliste löschen? Das geht nicht rückgängig.', 'Löschen', () => ruf('ergleer'));
    $$('[data-r]').forEach(b => { b.onclick = () => { const e = D.erg.find(x => x.id === b.dataset.r); fenster('Ergebnis', `<form><label class="f">Name<input type="text" maxlength="10" value="${esc(e.name)}" required></label><button class="kn gr">Speichern</button></form><button class="kn rot" data-w>Ergebnis löschen</button>`, w => {
      const fertig = async () => { schliessAlle(); await frisch(); }; $('form', w).onsubmit = v => { v.preventDefault(); tu($('form .gr', w), async () => { await ruf('ergname', { id: e.id, name: $('input', w).value }); await fertig(); }); }; $('[data-w]', w).onclick = v => tu(v.target, async () => { await ruf('ergweg', { id: e.id }); await fertig(); }); }); }; });
  },
  turnier() {
    const f = $('[data-tu]'); if (f) f.onsubmit = e => { e.preventDefault(); const t = $('textarea', f); t.blur(); tu($('button', f), async () => { await ruf('turnier', { namen: t.value.split('\n') }); await frisch(); }); };
    const w = $('[data-tw]'); if (w) w.onclick = () => frage('Turnier beenden', 'Das Turnier löschen?', 'Löschen', () => ruf('turnierweg'));
    $$('[data-d]').forEach(b => { b.onclick = () => tu(null, async () => { const [r, i, s] = b.dataset.d.split(',').map(Number); await ruf('turniersieg', { r, i, s }); await frisch(); }); });
  },
  mehr() {
    wlanKarteLos();
    $('[data-vorbei]').onclick = () => frage('Event vorbei', 'Alle Gäste, Ergebnisse und das Turnier löschen? Das geht nicht rückgängig.', 'Alles löschen', () => ruf('alleweg'));
    const co = $('[data-co]'); if (co) co.onclick = e => tu(e.target, async () => { const k = (await ruf('boxkey')).key; fenster('Box-Code', `<p class="hin">Nur für den Raspberry. Bitte nicht weitergeben.</p><p style="font:700 20px/1.6 monospace;overflow-wrap:anywhere">${esc(k.match(/.{1,5}/g).join(' '))}</p><button class="kn gr" data-k>Kopieren</button>`, w => { $('[data-k]', w).onclick = () => navigator.clipboard.writeText(k).then(() => melde('Kopiert.'), () => melde('Bitte abtippen.', true)); }); });
    const vb = $('[data-vb]'); if (vb) vb.onsubmit = e => { e.preventDefault(); const i = $('input', vb); i.blur(); tu($('button', vb), async () => { await ruf('netzcode', { code: i.value }); await frisch(); melde('Verbunden ✓'); }); };
    const tr = $('[data-tr]'); if (tr) tr.onclick = () => frage('Verbindung trennen?', 'Alles auf dem Raspberry bleibt. Änderungen von der Internet-Seite kommen dann nicht mehr an.', 'Trennen', () => ruf('netzcode', { code: '' }));
    const pw = $('[data-pw]'); if (pw) pw.onclick = () => fenster('Passwort ändern', '<form><p class="hin">Alle anderen Handys müssen sich danach neu anmelden.</p><label class="f">Neues Passwort<input type="password" autocomplete="new-password" minlength="4" required></label><button class="kn gr">Speichern</button></form>', w => { $('form', w).onsubmit = e => { e.preventDefault(); tu($('form .gr', w), async () => { token = (await ruf('passwort', { pw: $('input', w).value })).token; merk.set('gz_t', token); schliessAlle(); melde('Gespeichert.'); }); }; });
  }
};

/* ---------- Gast anlegen ---------- */
const GRUPPEN = [['Gesicht', [['foto', 'Gesicht'], ['haut', 'Hautfarbe'], ['gesicht', 'Form'], ['auge', 'Augenfarbe'], ['brauen', 'Augenbrauen'], ['bart', 'Bart'], ['bartf', 'Bartfarbe', 'haar']]], ['Haare', [['frisur', 'Frisur'], ['haar', 'Haarfarbe']]], ['Brille, Hut, Schmuck', [['brille', 'Brille'], ['hut', 'Kopfbedeckung'], ['hutf', 'Hutfarbe', 'stoff'], ['schmuck', 'Ohrringe']]], ['Kleidung und Farbe', [['shirt', 'Oberteil', 'stoff'], ['logo', 'Logo auf dem Oberteil'], ['hose', 'Hose'], ['akzent', 'Farbe von Kart und Gürtel']]]];
const naechste = (f, l) => { const a = hex(f); return l.reduce((b, c) => { const d = hex(c).reduce((s, v, i) => s + (v - a[i]) ** 2, 0); return d < b[0] ? [d, c] : b; }, [1e9, l[0]])[1]; };
const wuerfel = l => l[Math.random() * l.length | 0], ersteW = l => Array.isArray(l[0]) ? l.map(x => x[0]) : l;
function probe(c, x, y, r) { const d = c.getContext('2d').getImageData(Math.max(0, x - r), Math.max(0, y - r), 2 * r + 1, 2 * r + 1).data, k = [[], [], []]; for (let i = 0; i < d.length; i += 4) if (d[i + 3]) k.forEach((l, q) => l.push(d[i + q])); return zuHex(k.map(l => l.sort((a, b) => a - b)[l.length >> 1] || 0)); }
const SICHT = [['figur', '🧍', 'Figur'], ['kampf', '⚔️', 'Kombat'], ['kart', '🏁', 'Kart'], ['rennen', '🏎️', 'Rennen']];
const ZIELE = [['augen', '👀 Gesicht sitzt schief', 'Tipp im Foto nacheinander auf beide Augen.'], ['haut', 'Hautfarbe', 'Tipp im Foto auf die Haut. Arme und Hände bekommen diese Farbe.'], ['haar', 'Haarfarbe', 'Tipp im Foto auf die Haare. Die Figur bekommt diese Farbe.'], ['shirt', 'Farbe vom Oberteil', 'Tipp im Foto auf das Oberteil. Die Figur bekommt diese Farbe.'], ['bartf', 'Bartfarbe', 'Tipp im Foto auf den Bart. Die Figur bekommt diese Farbe.'], ['hutf', 'Hutfarbe', 'Tipp im Foto auf den Hut. Die Figur bekommt diese Farbe.']];
function gastFenster(alt, selbst) {
  const g = alt ? { ...START, ...alt.figur } : entwurf?.g || { ...START, akzent: wuerfel(TEILE.akzent) };
  let atk = alt ? alt.atk : entwurf?.atk ?? Math.random() * 7 | 0, name = alt?.name || entwurf?.name || '', bild = null, ziel = '', tipp = [], sicht = 'figur', szZeit = 0, szNr = 0; GESICHT = alt ? gesichtAus(alt.bild) : entwurf?.ges || '';
  if (!alt) entwurf = { g, atk, name };
  fenster(selbst ? 'Deine Figur' : alt ? alt.name : 'Neuer Gast', `<div class="vor"></div><p class="hin">Hier ansehen, wie es im Spiel aussieht:</p><div class="sicht">${SICHT.map(([k, z, t]) => `<button data-si="${k}"><i>${z}</i><span>${t}</span></button>`).join('')}</div>
    <p class="hin">Mach ein Foto oder nimm eins aus der Galerie. Der Würfel macht eine Figur ohne Foto.</p><div class="rei"><label class="kn">📷 Foto<input type="file" accept="image/*" capture="user" hidden></label><label class="kn">🖼️ Galerie<input type="file" accept="image/*" hidden></label><button class="ik" data-zuf aria-label="Zufällige Figur" style="margin-top:10px;min-height:52px">🎲</button></div>
    <p class="hin">Nur das Gesicht kommt klein und verpixelt auf die Figur. Das Foto selbst bleibt auf diesem Handy.</p><details data-foto data-s="foto" hidden><summary>🔧 Passt etwas nicht? Hier ändern</summary><div><p><b>1. Tipp an, was nicht stimmt:</b></p><div class="opt" data-ziel>${ZIELE.map(([k, t]) => `<button data-z="${k}" aria-pressed="false">${t}</button>`).join('')}</div><p><b data-zt></b></p><div class="foto"></div></div></details>
    <label class="f">${selbst ? 'Dein Name oder Spitzname (Pflicht, höchstens 10 Zeichen)' : 'Name im Spiel (höchstens 10 Zeichen)'}<input type="text" maxlength="10" required autocomplete="off" value="${esc(name)}"></label>
    <div data-teile></div><details data-s="atk"><summary>Spezial-Attacke <small data-atkn></small></summary><div class="opt" data-atk>${ATTACKE.map((a, i) => `<button data-k="${i}">${a.join(' ')}</button>`).join('')}</div></details>
    <label class="ha"><input type="checkbox" data-ja><span>${selbst ? 'Ich bin einverstanden, dass meine Figur mit meinem Gesicht und mein Name im Spiel und auf der Bestenliste erscheinen. Out of Control speichert beides auf dem Spielgerät und im eigenen Drive, bis ich es hier lösche oder die Crew alles löscht. Unter 18: Ein Elternteil ist einverstanden.' : 'Der Gast ist einverstanden, als Figur mit seinem Gesicht im Spiel und mit Namen auf der Bestenliste zu erscheinen. Beides bleibt auf dem Raspberry und im Drive von Out of Control gespeichert, bis wir es löschen. Bei Minderjährigen: Ein Elternteil ist einverstanden.'}</span></label>
    <button class="kn gr" data-sp>✅ Ins Spiel</button>${alt && !selbst ? '<button class="kn rot" data-weg>🗑️ Gast löschen</button>' : ''}`, w => {
    const zielText = () => { $('[data-zt]', w).textContent = ziel ? '2. ' + ZIELE.find(z => z[0] === ziel)[2] : '2. Dann im Foto auf die richtige Stelle tippen.'; $$('[data-z]', w).forEach(x => { x.setAttribute('aria-pressed', x.dataset.z === ziel); x.hidden = x.dataset.z === 'bartf' && g.bart === 'kein' || x.dataset.z === 'hutf' && g.hut === 'keiner'; }); };
    const spielbild = async () => {
      const nr = ++szNr, v = $('.vor', w); v.classList.add('baut');
      try { const s = await szene(sicht, g, name); if (nr !== szNr || !v.isConnected) return; v.replaceChildren(s.bild); szLos(s, sicht); } catch (e) { if (nr === szNr) melde(e.message, true); } finally { if (nr === szNr) v.classList.remove('baut'); }
    };
    const zeig = () => {
      $$('[data-si]', w).forEach(b => b.setAttribute('aria-pressed', b.dataset.si === sicht)); clearTimeout(szZeit); szNr++; zielText();
      if (sicht === 'figur') { $('.vor', w).classList.remove('baut'); $('.vor', w).innerHTML = `<svg viewBox="40 10 250 300">${figurSvg(g, 0, false)}</svg><svg viewBox="0 -20 450 470"><g fill="none">${kopfSvg(g, 4)}</g></svg>`; } else { $('.vor', w).classList.add('baut'); szZeit = setTimeout(spielbild, 250); }
      $('[data-atkn]', w).textContent = ATTACKE[atk][1]; $$('[data-k]', w).forEach(b => b.setAttribute('aria-pressed', +b.dataset.k === atk));
    };
    $$('[data-si]', w).forEach(b => { b.onclick = () => { sicht = b.dataset.si; zeig(); }; });
    const teile = () => {
      const auf = $$('[data-teile] details[open]', w).map(d => d.dataset.s);
      $('[data-teile]', w).innerHTML = GRUPPEN.map(([t, l]) => `<details data-s="${t}"${auf.includes(t) ? ' open' : ''}><summary>${t}</summary><div>${l.filter(([k]) => GESICHT ? g.foto !== 'ja' || !['auge', 'brauen'].includes(k) : k !== 'foto').map(([k, n, von]) => { const L = k === 'logo' ? [[true, 'Mit Logo'], [false, 'Ohne']] : TEILE[von || k]; return `<h2>${n}</h2>` + (Array.isArray(L[0]) ? `<div class="opt">${L.map(([v, b]) => `<button data-o="${k}" data-v="${v}" aria-pressed="${g[k] === v}">${b}</button>`).join('')}</div>` : `<div class="farb">${(L.includes(g[k]) || !g[k] ? L : [g[k], ...L]).map(f => `<button data-o="${k}" data-v="${f}" style="background:${f}" aria-label="${n} ${f}" aria-pressed="${g[k] === f}"></button>`).join('')}</div>`); }).join('')}</div></details>`).join('');
      $$('[data-o]', w).forEach(b => { b.onclick = () => { const v = b.dataset.v; g[b.dataset.o] = b.dataset.o === 'logo' ? v === 'true' : v; teile(); zeig(); }; });
    };
    $$('[data-k]', w).forEach(b => { b.onclick = () => { atk = +b.dataset.k; if (!alt) entwurf.atk = atk; zeig(); }; });
    $('input[type=text]', w).oninput = e => { name = e.target.value; if (!alt) entwurf.name = name; if (sicht === 'kampf' || sicht === 'kart') zeig(); };
    $('[data-zuf]', w).onclick = () => { for (const k of ['haut', 'haar', 'frisur', 'bart', 'brille', 'hut', 'gesicht', 'schmuck', 'brauen', 'auge', 'hose', 'akzent']) g[k] = wuerfel(ersteW(TEILE[k])); g.foto = 'nein'; g.shirt = wuerfel(TEILE.stoff); g.hutf = wuerfel(TEILE.stoff); g.bartf = ''; teile(); zeig(); };
    $$('[data-z]', w).forEach(b => { b.onclick = () => { ziel = b.dataset.z; tipp = []; zielText(); }; });
    $$('input[type=file]', w).forEach(inp => { inp.onchange = () => tu(null, async () => {
      const f = inp.files[0]; inp.value = ''; if (!f) return; const u = URL.createObjectURL(f), im = new Image(); im.src = u;
      try { await im.decode(); } catch { throw Error('Dieses Bild kann das Handy nicht öffnen.'); } finally { URL.revokeObjectURL(u); }
      const k = Math.min(1, 900 / Math.max(im.naturalWidth, im.naturalHeight)); bild = leinwand(Math.round(im.naturalWidth * k), Math.round(im.naturalHeight * k)); bild.getContext('2d', { willReadFrequently: true }).drawImage(im, 0, 0, bild.width, bild.height);
      $('.foto', w).replaceChildren(bild); $('[data-foto]', w).hidden = false; ziel = ''; zielText();
      const nimm = (l, r) => {
        const f = gesichtBacken(bild, l, r), h = haareRaten(f); GESICHT = f.bild; if (!alt) entwurf.ges = GESICHT;
        Object.assign(g, { foto: 'ja', haut: f.haut, bart: 'kein', bartf: '', brille: 'keine', hut: 'keiner' }); if (h) { g.haar = h.farbe; if (h.frisur) g.frisur = h.frisur; }
        const o = f.farbe(0, 2.9); if (o) g.shirt = zuHex(o); teile(); $('[data-teile] details[data-s=Haare]', w).open = true; zeig(); melde('Gesicht übernommen. Jetzt die Frisur wählen.');
      };
      const augen = () => { tipp = []; ziel = 'augen'; zielText(); $('[data-foto]', w).open = true; };
      tipp = []; bild.onclick = e => {
        const r = bild.getBoundingClientRect(), x = (e.clientX - r.left) * bild.width / r.width, y = (e.clientY - r.top) * bild.height / r.height;
        if (!ziel) return melde('Tipp zuerst oben an, was nicht stimmt.'); if (ziel !== 'augen') { g[ziel] = probe(bild, Math.round(x), Math.round(y), 5); teile(); zeig(); melde('Farbe übernommen.'); return; }
        tipp.push([x, y]); if (tipp.length < 2) return melde('Jetzt das andere Auge antippen.');
        const [a, b] = tipp.sort((p, q) => p[0] - q[0]); tipp = []; if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 12) return melde('Das war zweimal dasselbe Auge. Bitte noch einmal.', true); nimm(a, b);
      };
      melde('Gesicht wird gesucht …'); let p = null; try { p = (await gesichterFinden(bild)).sort((a, b) => b.d - a.d)[0]; } catch { /* dann von Hand */ }
      if (!p) { augen(); melde('Kein Gesicht gefunden. Tipp im Foto auf beide Augen.', true); return; }
      const B = bild.width, d = p.d * B / 2, x = Math.cos(p.a) * d, y = Math.sin(p.a) * d; nimm([p.x * B - x, p.y * B - y], [p.x * B + x, p.y * B + y]);
    }); });
    $('[data-sp]', w).onclick = e => tu(e.target, async () => {
      if (!name.trim()) { $('input[type=text]', w).focus(); throw Error('Bitte einen Namen eintragen.'); } if (!$('[data-ja]', w).checked) throw Error(selbst ? 'Bitte erst das Häkchen setzen.' : 'Bitte erst bestätigen, dass der Gast einverstanden ist.');
      melde('Figur wird gebaut …'); await new Promise(r => setTimeout(r, 30));
      const kom = await szDatei('kom', g), krt = await szDatei('krt', g), b64 = d => { let s = ''; for (let i = 0; i < d.length; i += 8192) s += String.fromCharCode(...d.subarray(i, i + 8192)); return btoa(s); };
      const a = { id: alt?.id || '', name, atk, farbe: g.akzent, figur: g, bild: gesichtRein(zeigen(kom, 768 * 224 * 2, 48, 0, 0, 48, 48).toDataURL('image/png'), g.foto === 'ja' ? GESICHT : ''), ja: true, kom: b64(kom), krt: b64(krt) };
      if (selbst) G = await gastRuf('meinespeichern', a); else await ruf('gast', a);
      const sz = await Promise.all([szene('kampf', g, name), szene('kart', g, name), szene('rennen', g, name)]).catch(() => null);
      if (!alt) entwurf = null; bild = null; schliessAlle(); await frisch();
      setTimeout(() => fenster('Fertig!', '<div class="fertig"><p>So sieht die Figur im Spiel aus:</p><div data-b></div><button class="kn gr" data-ok>OK</button></div>', v => { $('[data-b]', v).append(...(sz ? sz.map(x => x.bild) : [zeigen(kom, 0, 768, 0, 0, 128, 112)])); if (sz) szLos(sz[0], 'kampf'); $('[data-ok]', v).onclick = zu; }), 60);
    });
    const wg = $('[data-weg]', w); if (wg) wg.onclick = () => frage('Gast löschen', `${alt.name} mit Figur und Ergebnissen löschen? Das geht nicht rückgängig.`, 'Löschen', () => ruf('gastweg', { id: alt.id }));
    logoLaden().then(zeig).catch(() => {}); teile(); zeig();
  });
}
setInterval(() => { if (token && D && !gastAn && !offen && !stapel.length && !document.hidden) ruf('stand').then(d => { if (!offen && !stapel.length && JSON.stringify(d) !== JSON.stringify(D)) { D = d; malen(); } }).catch(() => {}); }, NETZ ? 8000 : 5000);
window.OOC_LEISTE = { an: !!NETZ, admin: () => !!(token && D && !gastAn), offen: () => stapel.length, zu };
addEventListener('DOMContentLoaded', () => anmelden());
