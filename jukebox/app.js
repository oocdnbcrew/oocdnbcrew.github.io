'use strict'
const $ = (s, w = document) => w.querySelector(s), esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';')
const merk = { get: k => { try { return localStorage.getItem(k) } catch { return null } }, set: (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v) } catch {} } }
const W = {
  de: ['Wähl deine Musik!', 'Läuft gerade', 'Pause', 'Dieser Klotz ist noch leer.', 'Stell einen Klotz in die Mitte.'],
  en: ['Choose your music!', 'Now playing', 'Paused', 'This block is still empty.', 'Put a block in the middle.'],
  fr: ['Choisis ta musique !', 'En ce moment', 'Pause', 'Ce bloc est encore vide.', 'Pose un bloc au milieu.'],
  nl: ['Kies je muziek!', 'Nu te horen', 'Pauze', 'Dit blok is nog leeg.', 'Zet een blok in het midden.']
}
let sprache = W[merk.get('jb_sp')] ? merk.get('jb_sp') : W[(navigator.language || 'en').slice(0, 2)] ? navigator.language.slice(0, 2) : 'en'
OOC_BLEIB.start('jb_t')
let token = merk.get('jb_t'), ansicht = token ? 'admin' : 'gast', tab = 'jetzt', S = null, D = null, suche = '', hoch = null, gastS = null
const FARBEN = ['#4df107', '#a64dff', '#ff3d81', '#ff8a00', '#ffd400', '#00d0ff', '#3d6bff', '#ff3b30', '#00e0a0', '#f2f2f5']
const MISCH = '*'

// ---------- Verbindung ----------
// Dieselbe Seite laeuft auf der Box und im Internet. Im Internet spricht sie mit dem Drive, die Box holt sich dort alles ab.
const NETZ = location.hostname.endsWith('github.io') ? 'https://script.google.com/macros/s/AKfycbyaWBpl5r15zo1fiaNOlAWwAo3I6nUwL5EoqW_i1iSXLGvbCC1D9nYrSeCem9sa3KR8vQ/exec' : window.JB_TEST || ''
async function ruf(fn, a = {}) {
  let r
  const ab = new AbortController(), t = setTimeout(() => ab.abort(), NETZ ? 120000 : 30000)
  try { r = await (await fetch(NETZ || '/api', { method: 'POST', body: JSON.stringify(NETZ ? { jb: 1, fn, a, t: token } : { fn, a, token }), signal: ab.signal })).json() } catch { throw Error(NETZ ? 'Keine Verbindung. Hast du Internet?' : 'Keine Verbindung zur Jukebox. Bist du im WLAN der Box?') } finally { clearTimeout(t) }
  if (r.login) { token = null; merk.set('jb_t', null); ansicht = 'gast'; schliessAlle(); malen() }
  if (r.fehler) throw Error(r.fehler)
  return r.ok
}
let mt
function melde(t, rot) { const m = $('#mel'); m.textContent = t; m.className = 'da' + (rot ? ' rot' : ''); clearTimeout(mt); mt = setTimeout(() => m.className = '', rot ? 5000 : 2500) }
/** Knopf sperren und ⏳ zeigen, solange etwas laeuft */
async function tu(kn, f) {
  if (kn?.disabled) return
  const alt = kn?.innerHTML
  if (kn) { kn.disabled = true; kn.textContent = '⏳' }
  try { return await f() } catch (e) { melde(e.message, true) } finally { if (kn?.isConnected) { kn.disabled = false; kn.innerHTML = alt } }
}
const laden = async () => { D = await ruf('alles') }
const frisch = async () => { await laden(); inhalt() }

// ---------- Fenster (Zurueck-Taste am Handy schliesst) ----------
const stapel = []
let still = 0
function fenster(titel, html, los) {
  const s = document.createElement('section')
  s.setAttribute('role', 'dialog'); s.setAttribute('aria-label', titel)
  s.innerHTML = `<div class="w"><div class="kopf"><h1 tabindex="-1">${esc(titel)}</h1></div><div class="in">${html}</div></div>`
  $('#fen').append(s); stapel.push(s); history.pushState({ f: stapel.length }, '')
  document.body.style.overflow = 'hidden'
  $('h1', s).focus({ preventScroll: true }); los?.($('.in', s), s); window.OOC_LEISTE?.zeig?.()
  return s
}
const zu = () => history.back()
function weg() { stapel.pop()?.remove(); if (!stapel.length) document.body.style.overflow = ''; window.OOC_LEISTE?.zeig?.() }
function schliessAlle() { const n = stapel.length; while (stapel.length) weg(); if (n) { still++; history.go(-n) } }
addEventListener('popstate', () => { if (still) { still--; return } weg() })
const frage = (titel, text, knopf, f) => fenster(titel, `<p>${esc(text)}</p><button class="kn rot" data-ja>${esc(knopf)}</button><button class="kn" data-nein>Abbrechen</button>`, w => {
  $('[data-nein]', w).onclick = zu; $('[data-ja]', w).onclick = e => tu(e.target, async () => { await f(); schliessAlle(); await frisch() })
})

// ---------- Kleinteile ----------
const zeit = s => { s = Math.max(0, Math.round(s || 0)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') }
const gb = b => b > 1e9 ? (b / 1e9).toFixed(1).replace('.', ',') + ' GB' : Math.round(b / 1e6) + ' MB'
const plName = id => id === MISCH ? '🎲 Überraschung' : D?.pl.find(p => p.id === id)?.name || ''
const fig = p => p?.figur || figurZu(p?.name)
const mini = p => `<i class="mini">${figurSvg(p.id === MISCH ? 'frage' : fig(p), esc(p.farbe || '#a64dff'))}</i>`
const klotz = (p, an) => `<div class="klotz${an ? ' an' : ''}${p ? '' : ' leer'}" style="--pl:${esc(p?.farbe || '#a64dff')}"><div class="ring"></div><div class="figur">${p ? figurSvg(fig(p), esc(p.farbe)) : ''}</div>${p ? `<div class="fuss"><b>${esc(p.name)}</b></div>` : ''}</div>`
const songZ = s => `<b>${esc(s.titel)}</b><small>${s.stand === 'neu' ? '⏳ wird geprüft' : s.stand === 'laedt' ? '⏳ kommt noch auf die Box' : s.stand === 'fehlt' ? '⚠️ fehlt, bitte noch einmal hochladen' : s.stand === 'kaputt' ? '⚠️ nicht lesbar, bitte löschen' : esc([s.artist, zeit(s.dauer)].filter(Boolean).join(' · '))}</small>`
const wahl = (name, wert, l) => `<div class="wahl">${l.map(([v, t, k]) => `<button data-w="${name}" data-v="${v}" aria-pressed="${v === wert}"><b>${t}</b><small>${k}</small></button>`).join('')}</div>`

// ---------- Gast ----------
function gastMalen() {
  const g = gastS || {}, w = W[sprache]
  document.documentElement.lang = sprache
  const html = `<div class="w gast"><div class="kopf"><select class="ik" data-sp aria-label="Language">${Object.keys(W).map(k => `<option ${k === sprache ? 'selected' : ''} value="${k}">${k.toUpperCase()}</option>`).join('')}</select><img class="lo" src="icon.png" alt="Out of Control"><button class="ik" data-key aria-label="Admin">🔑</button></div>
  <main aria-live="polite">${g.fremd ? `<h2>${w[3]}</h2>` : g.pl && (g.laeuft || g.liegt) ? `<p class="mitte art">${g.laeuft ? w[1] : w[2]}</p>${klotz(g.pl, g.laeuft)}<div class="mitte"><div class="tit">${esc(g.titel)}</div><div class="art">${esc(g.artist)}</div></div>` : `<h2>${w[0]}</h2>${klotz(null, false)}<p class="mitte art">${w[4]}</p>`}</main></div>`
  if ($('#app').dataset.h !== html) {
    $('#app').innerHTML = $('#app').dataset.h = html
    $('[data-sp]').onchange = e => { sprache = e.target.value; merk.set('jb_sp', sprache); gastMalen() }
    $('[data-key]').onclick = anmelden
  }
}
function anmelden() {
  const neu = gastS && !gastS.eingerichtet
  fenster(neu ? 'Passwort festlegen' : 'Admin', `<form class="karte"><div class="kopf"><img class="lo" src="icon.png" alt=""><div class="tit"><b>🎵 Jukebox</b><small>Out of Control – nur für die Crew</small></div></div><label class="f">${neu ? 'Neues Admin-Passwort (mindestens 4 Zeichen)' : 'Passwort'}<input type="password" name="pw" autocomplete="${neu ? 'new' : 'current'}-password" required></label><label class="ha"><input type="checkbox" data-bl><span>Auf diesem Gerät angemeldet bleiben</span></label><button class="kn gr">${neu ? 'Speichern' : 'Anmelden'}</button></form>${NETZ ? '<p class="hin">Es gilt das Passwort der OoC Zentrale.</p><p class="hin"><a href="https://oocdnbcrew.github.io/hub">⌂ Zur OoC Zentrale</a></p>' : ''}`, w => {
    $('input', w).focus()
    $('form', w).onsubmit = e => { e.preventDefault(); tu($('.gr', w), async () => { token = (await ruf(neu ? 'erstes' : 'login', { pw: $('input', w).value })).token; OOC_BLEIB.merken('jb_t', $('[data-bl]', w).checked); merk.set('jb_t', token); ansicht = 'admin'; schliessAlle(); await adminStart() }) }
  })
}

// ---------- Admin ----------
const TABS = { jetzt: ['▶️', 'Jetzt'], kas: ['🧱', 'Klötze'], pl: ['🎶', 'Playlists'], musik: ['💿', 'Musik'], box: ['⚙️', 'Box'] }
async function adminStart() { malen(); try { S = await ruf('astand'); await laden(); malen() } catch (e) { melde(e.message, true) } }
function malen() {
  delete $('#app').dataset.h
  if (ansicht === 'gast') return gastMalen()
  document.documentElement.lang = 'de'
  $('#app').innerHTML = `<div class="w"><div class="kopf"><img class="lo" src="icon.png" alt="Out of Control"><h1>Jukebox</h1><button class="ik" data-gast aria-label="Gäste-Ansicht" title="Gäste-Ansicht">👁</button><button class="ik" data-ab>Abmelden</button></div><div id="zl"></div><div id="in"></div></div><nav>${Object.entries(TABS).map(([k, [i, t]]) => `<button data-tab="${k}" ${k === tab ? 'aria-current="page"' : ''}><span>${i}</span>${t}</button>`).join('')}</nav>`
  $('[data-gast]').onclick = () => { ansicht = 'gast'; takt() }
  $('[data-ab]').onclick = e => tu(e.currentTarget, async () => { if (!NETZ) await ruf('abmelden').catch(() => {}); token = null; merk.set('jb_t', null); ansicht = 'gast'; await takt() })
  document.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { tab = b.dataset.tab; malen(); scrollTo(0, 0) })
  inhalt()
}
function inhalt() {
  const w = $('#in'); if (!w) return
  if (!D || !S) { w.innerHTML = '<p class="hin mitte">⏳ Lädt …</p>'; return }
  w.dataset.k = ''
  boxZeile()
  ;({ jetzt: jetztMalen, kas: kasMalen, pl: plMalen, musik: musikMalen, box: boxMalen })[tab](w)
}
/** Nur im Internet: hat die Box schon alles? */
const wann = z => { const m = Math.round((Date.now() - z) / 60000); return m < 2 ? 'gerade eben' : m < 60 ? `vor ${m} Minuten` : m < 1440 ? `vor ${Math.round(m / 60)} Std.` : `vor ${Math.round(m / 1440)} Tagen` }
function boxText() {
  if (!S.gesehen) return ['📦', 'Die Box war noch nie im Internet.', 'Du kannst trotzdem schon alles vorbereiten.']
  if (S.da) return ['✅', 'Die Box hat alles übernommen.', S.an ? 'Sie ist gerade online.' : `Sie ist gerade aus oder ohne Internet (zuletzt online ${wann(S.gesehen)}).`]
  if (S.an) return ['⏳', S.fehlt ? `Die Box holt noch ${S.fehlt} ${S.fehlt === 1 ? 'Lied' : 'Lieder'}.` : 'Die Box übernimmt gerade deine Änderungen.', 'Bitte noch nicht ausstecken.']
  return ['📴', 'Die Box hat noch nicht alles.', `Sie ist aus oder ohne Internet (zuletzt online ${wann(S.gesehen)}). Sobald sie Internet hat, holt sie sich alles von selbst.`]
}
function boxZeile() { const z = $('#zl'); if (!z || !NETZ || !S) return; const [i, t, k] = boxText(), h = `<div class="karte"><b>${i} ${t}</b><p class="hin">${k}</p></div>`; if (z.dataset.h !== h) z.innerHTML = z.dataset.h = h }
function jetztNetz(w) {
  const k = JSON.stringify([S.an, S.laeuft, S.pl, S.titel, S.artist, S.neue?.uid, D.pl.length, D.kas.length]); if (w.dataset.k === k) return
  w.dataset.k = k
  w.innerHTML = `${neuKarte()}${S.an && S.pl ? `<p class="hin mitte">${S.laeuft ? 'Läuft gerade auf der Box' : 'Pause'}</p>${klotz(S.pl, S.laeuft)}<div class="mitte"><div class="tit">${esc(S.titel)}</div><div class="art">${esc(S.artist)}</div></div>` : ''}
  <div class="karte"><b>So kommt neue Musik auf die Box</b><ol><li>Unter 🎶 Playlists eine Playlist anlegen</li><li>Lieder hochladen oder ins Drive legen (💿 Musik)</li><li>Unter 🧱 Klötze sagen, welcher Klotz sie spielt</li></ol><p class="hin">Leiser, lauter, Pause und der nächste Song gehen nur direkt an der Box, in ihrem WLAN.</p></div>`
  neuBinden(w)
}
// Jetzt
function jetztMalen(w) {
  if (NETZ) return jetztNetz(w)
  const k = JSON.stringify([S.laeuft, S.pl, S.titel, S.artist, S.meldung, S.neue?.uid, S.liegt, S.ton, S.leser, S.quelle, D.kas.length, S.box.modus, S.box.max, S.spotify.geraet])
  if (w.dataset.k !== k) {
    w.dataset.k = k
    const ohne = D.pl.length === 0
    w.innerHTML = `${S.ton ? `<div class="war">🔇 ${esc(S.ton)}</div>` : ''}${S.leser ? '' : `<div class="war">📡 Kein NFC-Leser gefunden.${D.probe ? ' Im Testbetrieb kannst du unten Klötze nachstellen.' : ' Bitte Kabel prüfen.'}</div>`}
    ${neuKarte()}${S.meldung && !S.neue ? `<div class="war">${esc(S.meldung)}</div>` : ''}
    ${ohne ? `<div class="karte"><b>So geht es los</b><ol><li>Unter 💿 Musik deine Songs hochladen</li><li>Unter 🎶 Playlists eine Playlist anlegen</li><li>Klotz auflegen und Playlist antippen</li></ol></div>` : ''}
    ${klotz(S.pl, S.laeuft)}
    <div class="mitte"><div class="tit">${esc(S.titel || (S.pl ? '' : 'Stell einen Klotz in die Mitte'))}</div><div class="art">${esc(S.artist)}${S.quelle === 'spotify' ? ' · Spotify' : ''}</div></div>
    <div class="bal"><i id="fort"></i></div>
    <div class="rei"><button class="kn gr" data-pp ${S.pl ? '' : 'disabled'}>${S.laeuft ? '⏸ Pause' : '▶ Abspielen'}</button><button class="kn" data-nx ${S.pl ? '' : 'disabled'}>⏭ Nächster</button></div>
    <label class="f">🔊 Lautstärke <b id="lz"></b><input type="range" id="laut" min="0" max="${S.box.max}"></label>
    <p class="hin mitte" id="ms"></p>
    ${D.probe ? `<details ${merk.get('jb_probe') === '0' ? '' : 'open'} id="probe"><summary>🧪 Klötze nachstellen</summary><div><p class="hin">Nur im Testbetrieb: Antippen heißt auflegen, nochmal antippen heißt wegnehmen.</p>${[...D.kas, { uid: '04AA' + String(D.kas.length + 1).padStart(4, '0') + 'EE', name: 'Unbekannter Klotz' }].map(x => `<button class="z" data-sim="${esc(x.uid)}" aria-pressed="false"><i class="hak"></i><span><b>${esc(x.name)}</b><small>${esc(plName(x.pl) || 'ohne Playlist')}</small></span></button>`).join('')}</div></details>` : ''}`
    neuBinden(w)
    $('[data-pp]', w).onclick = e => tu(e.currentTarget, async () => { await ruf(S.laeuft ? 'pause' : 'weiter'); await takt() })
    $('[data-nx]', w).onclick = e => tu(e.currentTarget, async () => { await ruf('naechster'); await takt() })
    const l = $('#laut', w); l.value = S.box.laut
    l.oninput = () => { $('#lz').textContent = l.value; l.halt = Date.now(); clearTimeout(l.t); l.t = setTimeout(() => ruf('laut', { v: +l.value }).catch(e => melde(e.message, true)), 80) }
    w.querySelectorAll('[data-sim]').forEach(b => b.onclick = async () => { try { await ruf('sim', { uid: S.uid === b.dataset.sim ? '' : b.dataset.sim }); await takt() } catch (e) { melde(e.message, true) } })
    $('#probe', w)?.addEventListener('toggle', e => merk.set('jb_probe', e.target.open ? null : '0'))
  }
  $('#fort').style.width = S.dauer ? Math.min(100, S.pos / S.dauer * 100) + '%' : 0
  const l = $('#laut'); if (Date.now() - (l.halt || 0) > 1500) l.value = S.box.laut
  $('#lz').textContent = l.value
  $('#ms').textContent = S.ms != null ? `⚡ Startzeit beim letzten Auflegen: ${(S.ms / 1000).toFixed(2).replace('.', ',')} Sekunden` : ''
  w.querySelectorAll('[data-sim]').forEach(b => { const a = S.uid === b.dataset.sim; b.setAttribute('aria-pressed', a); $('.hak', b).textContent = a ? '✓' : '' })
}
const neuKarte = () => S.neue ? `<div class="karte neu"><b>🧱 Neuer Klotz erkannt!</b><p class="hin">Welche Musik soll er spielen?</p><button class="kn gr" data-neu>Klotz einrichten</button></div>` : ''
const neuBinden = w => { const b = $('[data-neu]', w); if (b) b.onclick = () => kasFenster({ uid: S.neue.uid, name: '', pl: '' }, true) }
// Kassetten
function kasMalen(w) {
  w.innerHTML = `${neuKarte()}<p class="hin">Neuer Klotz? ${NETZ ? 'Einmal auf die Jukebox stellen. Sobald sie Internet hat, erscheint er hier.' : 'Einfach auf die Jukebox stellen, er erscheint dann hier.'}</p>${D.kas.map(k => `<button class="z" data-k="${esc(k.uid)}" style="--pl:${esc(D.pl.find(p => p.id === k.pl)?.farbe || '#a64dff')}">${mini(k.pl === MISCH ? { id: MISCH } : D.pl.find(p => p.id === k.pl) || { name: k.name, farbe: '#555566' })}<span><b>${esc(k.name)}</b><small>${k.pl ? '→ ' + esc(plName(k.pl)) : '⚠️ noch keine Playlist'}</small></span>${S.uid === k.uid ? '<b>liegt auf</b>' : '›'}</button>`).join('') || '<p class="mitte hin">Noch keine Klötze.</p>'}`
  neuBinden(w)
  w.querySelectorAll('[data-k]').forEach(b => b.onclick = () => kasFenster(D.kas.find(k => k.uid === b.dataset.k)))
}
function kasFenster(k, neu) {
  let pl = k.pl
  fenster(neu ? 'Neuer Klotz' : 'Klotz ändern', `<label class="f">Was steht auf dem Klotz?<input type="text" id="kn" maxlength="40" value="${esc(k.name)}" placeholder="wird sonst wie die Playlist genannt"></label><label class="f">Diese Musik spielt er</label><button class="kn" data-np>＋ Neue Playlist für diesen Klotz</button>
  ${[...D.pl, { id: MISCH, name: '🎲 Überraschung', farbe: '#a64dff' }].map(p => `<button class="z" data-p="${esc(p.id)}" aria-pressed="${p.id === pl}" style="--pl:${esc(p.farbe)}"><i class="hak">${p.id === pl ? '✓' : ''}</i>${mini(p)}<span><b>${esc(p.name)}</b><small>${p.songs ? p.songs.length + ' Songs' + (p.spotify ? ' + Spotify' : '') : 'irgendeine Playlist'}</small></span></button>`).join('')}
  <button class="kn gr" data-sp style="position:sticky;bottom:10px">Speichern</button>${neu ? '' : '<button class="kn rot" data-weg>Klotz entfernen</button>'}`, w => {
    w.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { pl = b.dataset.p; w.querySelectorAll('[data-p]').forEach(x => { x.setAttribute('aria-pressed', x === b); $('.hak', x).textContent = x === b ? '✓' : '' }) })
    $('[data-np]', w).onclick = () => plDaten(null, async (id, name) => { await ruf('kas', { uid: k.uid, name: $('#kn', w).value.trim() || name, pl: id }) }, $('#kn', w).value.trim())
    $('[data-sp]', w).onclick = e => tu(e.target, async () => {
      if (!pl) throw Error('Bitte eine Playlist antippen.')
      await ruf('kas', { uid: k.uid, name: $('#kn', w).value.trim() || plName(pl).replace('🎲 ', ''), pl }); schliessAlle(); melde('Gespeichert ✓'); await takt(); await frisch()
    })
    const d = $('[data-weg]', w); if (d) d.onclick = () => frage('Klotz entfernen?', `„${k.name}“ spielt dann nichts mehr. Die Playlist bleibt. Beim nächsten Auflegen kannst du ihn neu einrichten.`, 'Entfernen', () => ruf('kasweg', { uid: k.uid }))
  })
}
// Playlists
function plMalen(w) {
  w.innerHTML = `<button class="kn" data-neupl>＋ Neue Playlist</button>${D.pl.map(p => `<button class="z" data-p="${esc(p.id)}" style="--pl:${esc(p.farbe)}">${mini(p)}<span><b>${esc(p.name)}</b><small>${p.songs.length} Songs${p.zufall ? ' · gemischt' : ''}${p.spotify ? ' · Spotify' : ''} · ${D.kas.filter(k => k.pl === p.id).length} Klötze</small></span>›</button>`).join('') || '<p class="mitte hin">Noch keine Playlists.</p>'}`
  $('[data-neupl]', w).onclick = () => plDaten()
  w.querySelectorAll('[data-p]').forEach(b => b.onclick = () => plFenster(b.dataset.p))
}
function plDaten(p, nach, vorschlag) {
  let farbe = p?.farbe || FARBEN[D.pl.length % FARBEN.length], zufall = p ? !!p.zufall : true, figur = p?.figur || '', spname = p?.spname || ''
  fenster(p ? 'Playlist bearbeiten' : 'Neue Playlist', `<label class="f">Name<input type="text" id="pn" maxlength="40" value="${esc(p?.name || vorschlag)}" placeholder="z. B. Psytrance"></label><label class="f">Farbe</label><div class="farb">${FARBEN.map(f => `<button data-f="${f}" style="background:${f}" aria-label="Farbe ${f}" aria-pressed="${f === farbe}"></button>`).join('')}</div>
  <label class="f">Figur</label><div class="figs">${Object.entries(FIGUREN).map(([k, [t]]) => `<button data-fi="${k}" aria-label="${t}" aria-pressed="${k === fig(p)}">${figurSvg(k, farbe)}</button>`).join('')}</div><label class="f">Reihenfolge</label>${wahl('zufall', zufall ? '1' : '0', [['1', '🔀 Gemischt', 'jedes Mal ein anderes Lied, alle kommen dran'], ['0', '🔢 Der Reihe nach', 'wie in der Liste']])}
  ${S.spotify.verbunden || p?.spotify ? `<label class="f">Spotify-Playlist (nur für „Mit Internet“)<input type="text" id="psp" value="${esc(p?.spotify)}" placeholder="Link einfügen"></label><button class="kn" data-spl>Aus meinem Spotify wählen</button>` : ''}
  <button class="kn gr" data-sp>Speichern</button>${p ? '<button class="kn rot" data-weg>Playlist löschen</button>' : ''}`, w => {
    const figs = () => w.querySelectorAll('[data-fi]').forEach(x => { x.setAttribute('aria-pressed', x.dataset.fi === (figur || figurZu($('#pn', w).value))); x.innerHTML = figurSvg(x.dataset.fi, farbe) })
    w.querySelectorAll('[data-fi]').forEach(b => b.onclick = () => { figur = b.dataset.fi; figs() }); $('#pn', w).oninput = figs; figs()
    w.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { farbe = b.dataset.f; figs(); w.querySelectorAll('[data-f]').forEach(x => x.setAttribute('aria-pressed', x === b)) })
    w.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { zufall = b.dataset.v === '1'; w.querySelectorAll('[data-w]').forEach(x => x.setAttribute('aria-pressed', x === b)) })
    const l = $('[data-spl]', w); if (l) l.onclick = e => tu(e.target, async () => {
      const r = (await ruf('sp_listen')).liste
      fenster('Spotify-Playlist wählen', r.map((x, i) => `<button class="z" data-i="${i}"><span><b>${esc(x.name)}</b></span>›</button>`).join('') || '<p class="hin">Keine Playlists gefunden.</p>', v => v.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { const x = r[b.dataset.i]; $('#psp', w).value = x.uri; spname = x.name; if (!$('#pn', w).value) $('#pn', w).value = x.name; zu() }))
    })
    $('[data-sp]', w).onclick = e => tu(e.target, async () => { const r = await ruf('pl', { id: p?.id, name: $('#pn', w).value, farbe, figur, zufall, spotify: $('#psp', w)?.value || '', spname }); await nach?.(r.id, $('#pn', w).value.trim()); schliessAlle(); if (nach) S = await ruf('astand'); await frisch(); plFenster(r.id) })
    const d = $('[data-weg]', w); if (d) d.onclick = () => frage('Playlist löschen?', `„${p.name}“ wird gelöscht. Die Songs bleiben in der Musik, die Klötze müssen neu eingerichtet werden.`, 'Löschen', () => ruf('plweg', { id: p.id }))
  })
}
function plFenster(id) {
  const p = D.pl.find(x => x.id === id); if (!p) return
  fenster(p.name, '', (w, s) => {
    const neu = () => {
      const q = D.pl.find(x => x.id === id), songs = q.songs.map(i => D.songs.find(x => x.id === i)).filter(Boolean)
      w.innerHTML = `<div class="rei">${NETZ ? '' : '<button class="kn gr" data-sp>▶ Abspielen</button>'}<button class="kn" data-be>✏️ Bearbeiten</button></div><div class="rei"><button class="kn" data-pl>＋ Songs wählen</button><button class="kn" data-ho>⬆ Hochladen</button></div><p class="hin">${songs.length} Songs · ${zeit(songs.reduce((a, x) => a + (x.dauer || 0), 0))} Minuten</p>${songs.map((x, i) => `<div class="z"><span>${songZ(x)}</span>${q.zufall ? '' : `<button class="ik" data-auf="${i}" aria-label="Nach oben" ${i ? '' : 'disabled'}>↑</button>`}<button class="ik" data-raus="${i}" aria-label="Aus der Playlist nehmen">✕</button></div>`).join('')}`
      if (!NETZ) $('[data-sp]', w).onclick = e => tu(e.target, async () => { await ruf('spiel', { pl: id }); melde('▶ ' + q.name); takt() })
      $('[data-be]', w).onclick = () => plDaten(q)
      $('[data-pl]', w).onclick = () => songWahl(q, neu)
      $('[data-ho]', w).onclick = () => hochladen(id, neu)
      const setz = async l => { q.songs = l; neu(); try { await ruf('plsongs', { id, songs: l }) } catch (e) { melde(e.message, true); await laden(); neu() } inhalt() }
      w.querySelectorAll('[data-raus]').forEach(b => b.onclick = () => setz(songs.map(x => x.id).filter((_, i) => i != b.dataset.raus)))
      w.querySelectorAll('[data-auf]').forEach(b => b.onclick = () => { const l = songs.map(x => x.id), i = +b.dataset.auf;[l[i - 1], l[i]] = [l[i], l[i - 1]]; setz(l) })
    }
    s.neu = neu; neu()
  })
}
function songWahl(p, danach) {
  const an = new Set(), da = new Set(p.songs), l = D.songs.filter(s => !da.has(s.id) && s.stand !== 'kaputt')
  fenster('Songs wählen', `<input type="search" placeholder="Suchen" aria-label="Suchen"><div class="li"></div><button class="kn gr" data-ok style="position:sticky;bottom:10px">Hinzufügen</button>`, w => {
    const li = () => {
      const f = $('input', w).value.toLowerCase(), t = l.filter(s => (s.titel + ' ' + s.artist).toLowerCase().includes(f))
      $('.li', w).innerHTML = t.slice(0, 300).map(s => `<button class="z" data-s="${s.id}" aria-pressed="${an.has(s.id)}"><i class="hak">${an.has(s.id) ? '✓' : ''}</i><span>${songZ(s)}</span></button>`).join('') + (t.length > 300 ? '<p class="hin">Bitte suchen, es gibt noch mehr.</p>' : '') || '<p class="hin">Keine weiteren Songs.</p>'
      w.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { const i = b.dataset.s; an.has(i) ? an.delete(i) : an.add(i); b.setAttribute('aria-pressed', an.has(i)); $('.hak', b).textContent = an.has(i) ? '✓' : ''; $('[data-ok]', w).textContent = an.size ? an.size + ' hinzufügen' : 'Hinzufügen' })
    }
    $('input', w).oninput = li; li()
    $('[data-ok]', w).onclick = e => tu(e.target, async () => { if (!an.size) throw Error('Bitte Songs antippen.'); await ruf('plplus', { id: p.id, songs: [...an] }); await laden(); zu(); danach(); inhalt() })
  })
}
const b64 = b => new Promise((ja, nein) => { const r = new FileReader(); r.onload = () => ja(r.result.slice(r.result.indexOf(',') + 1)); r.onerror = () => nein(Error('Datei nicht lesbar')); r.readAsDataURL(b) })
/** Internet: in Stuecken ins Drive. Bricht es ab, geht es beim naechsten Mal dort weiter. */
async function hochNetz(x, pl, zeig) {
  const ST = 3 * 1024 * 1024
  if (x.size > 400 * 1024 * 1024) throw Error('zu groß (höchstens 400 MB)')
  const id = [...new Uint8Array(await crypto.subtle.digest('SHA-256', await x.arrayBuffer()))].slice(0, 8).map(b => b.toString(16).padStart(2, '0')).join('')
  const r = await ruf('liedda', { id, name: x.name, bytes: x.size, pl })
  if (r.doppelt) return true
  const da = new Set(r.teile)
  for (let i = 0; i * ST < x.size; i++) {
    if (!da.has(i)) for (let v = 1; ; v++) try { await ruf('teilhoch', { ordner: r.ordner, id, i, b64: await b64(x.slice(i * ST, (i + 1) * ST)) }); break } catch (e) { if (v === 3 || !token) throw e; await new Promise(f => setTimeout(f, 2000 * v)) }
    zeig(Math.min(x.size, (i + 1) * ST))
  }
  await ruf('liedfertig', { id, name: x.name, bytes: x.size, pl })
}
// Hochladen: 3 Dateien gleichzeitig, auf der Box direkt auf die Karte
function hochladen(pl, danach) {
  fenster('Musik hochladen', `<p class="hin">MP3, M4A, FLAC, WAV, OGG oder AIFF. Doppelte erkennt die Box von selbst.</p>
  ${pl ? `<p>Kommt in die Playlist <b>${esc(plName(pl))}</b>.</p>` : ''}
  <button class="kn gr" data-da>Songs auswählen</button><button class="kn" data-or>📁 Ganzen Ordner (am Computer)</button>${pl ? '' : '<p class="hin">Ein Ordner wird automatisch zur Playlist mit demselben Namen.</p>'}
  <input type="file" multiple hidden id="fd" accept="audio/*,.mp3,.m4a,.aac,.flac,.wav,.ogg,.opus,.aif,.aiff,.wma"><input type="file" webkitdirectory hidden id="fo"><div id="ho"></div>`, w => {
    $('[data-da]', w).onclick = () => $('#fd', w).click(); $('[data-or]', w).onclick = () => $('#fo', w).click()
    const los = async (liste, ordner) => {
      const f = [...liste].filter(x => /\.(mp3|m4a|aac|flac|wav|ogg|opus|aiff?|wma)$/i.test(x.name) && !x.name.startsWith('._')).sort((a, b) => a.name.localeCompare(b.name, 'de', { numeric: true }))
      if (!f.length) return melde('Da ist keine Musikdatei dabei.', true)
      if (hoch) return melde('Es läuft noch ein Hochladen.', true)
      hoch = { n: f.length, fertig: 0, doppelt: 0, schlecht: [], b: 0, ges: f.reduce((a, x) => a + x.size, 0), teil: new Map() }
      const ziel = new Map(), h = hoch
      const zielVon = async x => {
        if (pl || !ordner) return pl || ''
        const t = x.webkitRelativePath.split('/'), n = (t.at(-2) || 'Musik').slice(0, 40)
        if (!ziel.has(n)) ziel.set(n, D.pl.find(p => p.name.toLowerCase() === n.toLowerCase())?.id || ruf('pl', { name: n, farbe: FARBEN[(D.pl.length + ziel.size) % FARBEN.length], zufall: true }).then(r => r.id))
        return ziel.get(n)
      }
      const zeig = () => {
        const e = $('#ho'); if (!e) return
        const b = h.b + [...h.teil.values()].reduce((a, x) => a + x, 0)
        e.innerHTML = `<div class="karte"><b>${h.aus ? '✓ Fertig' : '⏳ Lädt hoch …'}</b> ${h.fertig + h.schlecht.length} von ${h.n} · ${gb(b)} von ${gb(h.ges)}<div class="bal"><i style="width:${h.ges ? b / h.ges * 100 : 0}%"></i></div>${h.doppelt ? `<p class="hin">${h.doppelt} waren schon da.</p>` : ''}${h.schlecht.map(x => `<p class="hin">⚠️ ${esc(x)}</p>`).join('')}${h.aus ? '' : '<p class="hin">Bitte diese Seite offen lassen.</p>'}</div>`
      }
      const eins = x => new Promise(async r => {
        let q = ''
        try { q = await zielVon(x) } catch (e) { h.schlecht.push(x.name + ': ' + e.message); return r() }
        if (NETZ) {
          try { if (await hochNetz(x, q, n => { h.teil.set(x, n); zeig() })) h.doppelt++; h.fertig++ } catch (e) { h.schlecht.push(x.name + ': ' + e.message) }
          h.teil.delete(x); h.b += x.size; zeig(); return r()
        }
        const a = new XMLHttpRequest(); a.open('PUT', '/hoch?name=' + encodeURIComponent(x.name) + '&pl=' + q); a.setRequestHeader('X-Token', token)
        a.upload.onprogress = e => { h.teil.set(x, e.loaded); zeig() }
        a.onloadend = () => {
          h.teil.delete(x); h.b += x.size
          let d = {}; try { d = JSON.parse(a.responseText) } catch {}
          if (d.ok) { h.fertig++; if (d.ok.doppelt) h.doppelt++ } else h.schlecht.push(x.name + ': ' + (d.fehler || 'Verbindung weg'))
          zeig(); r()
        }
        a.send(x)
      })
      zeig(); const re = [...f]
      // der Reihe nach einreihen, wenn die Playlist eine Reihenfolge hat
      const gleich = pl && !D.pl.find(p => p.id === pl)?.zufall ? 1 : 3
      await Promise.all(Array.from({ length: gleich }, async () => { while (re.length) await eins(re.shift()) }))
      h.aus = true; zeig(); hoch = null
      try { S = await ruf('astand'); await laden(); danach?.(); inhalt() } catch {}
    }
    for (const [i, o] of [['#fd', false], ['#fo', true]]) $(i, w).onchange = e => { const l = [...e.target.files]; e.target.value = ''; los(l, o) }
  })
}
addEventListener('beforeunload', e => { if (hoch) e.preventDefault() })
// Musik
function musikMalen(w) {
  const t = D.songs.filter(s => (s.titel + ' ' + s.artist).toLowerCase().includes(suche.toLowerCase()))
  w.innerHTML = `<button class="kn gr" data-ho>⬆ Musik hochladen</button>${NETZ ? '<button class="kn" data-dr>📁 Lieder aus dem Drive holen</button>' : ''}<p class="hin">${D.songs.length} Songs · ${NETZ ? 'liegen im Drive und auf der Box' : `noch ${gb(D.platz.frei)} frei`}${S.neu ? ` · ⏳ ${S.neu} werden geprüft` : ''}</p><input type="search" placeholder="Suchen" aria-label="Suchen" value="${esc(suche)}"><div>${t.slice(0, 300).map(s => `<button class="z" data-s="${s.id}"><span>${songZ(s)}</span>›</button>`).join('')}${t.length > 300 ? '<p class="hin">Bitte suchen, es gibt noch mehr.</p>' : ''}</div>`
  $('[data-ho]', w).onclick = () => hochladen()
  if (NETZ) $('[data-dr]', w).onclick = driveFenster
  $('input', w).oninput = e => { suche = e.target.value; const p = e.target.selectionStart; musikMalen(w); const n = $('input', w); n.focus(); n.setSelectionRange(p, p) }
  w.querySelectorAll('[data-s]').forEach(b => b.onclick = () => {
    const s = D.songs.find(x => x.id === b.dataset.s)
    fenster('Song', `<label class="f">Titel<input type="text" id="st" maxlength="120" value="${esc(s.titel)}"></label><label class="f">Artist<input type="text" id="sa" maxlength="120" value="${esc(s.artist)}"></label><p class="hin">${gb(s.bytes)} · in: ${esc(D.pl.filter(p => p.songs.includes(s.id)).map(p => p.name).join(', ') || 'keiner Playlist')}</p><button class="kn gr" data-sp>Speichern</button><button class="kn rot" data-weg>Song löschen</button>`, v => {
      $('[data-sp]', v).onclick = e => tu(e.target, async () => { await ruf('song', { id: s.id, titel: $('#st', v).value, artist: $('#sa', v).value }); schliessAlle(); await frisch() })
      $('[data-weg]', v).onclick = () => frage('Song löschen?', `„${s.titel}“ wird von der Box und aus allen Playlists gelöscht.`, 'Löschen', () => ruf('songweg', { ids: [s.id] }))
    })
  })
}
function driveFenster() {
  fenster('Lieder aus dem Drive', `<ol><li>Im Drive den Ordner <b>„Jukebox Musik“</b> öffnen</li><li>Darin für jede Playlist einen Ordner anlegen, z. B. „Techno“, und die Lieder hineinlegen</li><li>Fertig! Ist die Box online, holt sie sich die Lieder nach etwa 10 Minuten von selbst. Schneller geht es mit „Jetzt einlesen“.</li></ol><button class="kn gr" data-le>Jetzt einlesen</button><div id="dr"></div><p class="hin">Einlesen nimmt nur neue Lieder dazu. Was du hier in der App löschst, bleibt im Drive liegen, kommt aber nicht wieder auf die Box. Ein Lied darf höchstens 45 MB haben, größere bitte direkt hochladen.</p>`, w => {
    $('[data-le]', w).onclick = e => tu(e.target, async () => {
      const r = await ruf('drivelesen'); S = await ruf('astand'); await laden(); inhalt()
      $('#dr', w).innerHTML = `<div class="karte"><b>${r.neu ? `✓ ${r.neu} neue Lieder` : r.da ? 'Keine neuen Lieder' : 'Der Ordner ist noch leer'}</b>${r.gross.map(x => `<p class="hin">⚠️ zu groß: ${esc(x)}</p>`).join('')}<a class="kn" target="_blank" rel="noopener" href="${esc(r.url)}">Ordner im Drive öffnen</a></div>`
    })
  })
}
// Box
function boxNetz(w) {
  const b = S.box
  w.innerHTML = `<div class="karte"><label class="f">Klotz wird weggenommen</label>${wahl('weg', b.weg, [['stopp', '⏸ Musik stoppt', ''], ['weiter', '▶ Läuft weiter', '']])}<label class="f">Klack-Geräusch beim Auflegen</label>${wahl('klack', b.klack ? '1' : '', [['1', 'An', ''], ['', 'Aus', '']])}<label class="f">Höchste Lautstärke <b id="mz">${b.max}</b><input type="range" id="mx" min="10" max="100" step="5" value="${b.max}"></label></div>
  <details data-d="code" ${offen('code')}><summary>🔗 Box verbinden</summary><div><p class="hin">Nur einmal nötig. Der Code kommt an der Box unter ⚙️ Box → „Internet-Seite“ hinein. Bitte nicht weitergeben.</p><div id="co"></div><button class="kn" data-co>Box-Code zeigen</button></div></details>
  <details data-d="npw" ${offen('npw')}><summary>🔑 Passwort</summary><div><p class="hin">Es gilt das Passwort der OoC Zentrale. Wenn du hier ein eigenes willst, trag es in die Tabelle ein.</p><a class="kn" target="_blank" rel="noopener" href="${esc(D.links.pw)}">Tabelle öffnen</a></div></details>
  <p class="hin">Spotify, Tonausgang und WLAN stellst du direkt an der Box ein.</p>`
  const setz = async a => { await ruf('box', a); S = await ruf('astand'); inhalt() }
  w.querySelectorAll('[data-d]').forEach(d => d.ontoggle = () => merk.set('jb_d_' + d.dataset.d, d.open ? '1' : null))
  w.querySelectorAll('[data-w]').forEach(k => k.onclick = () => tu(k, () => setz({ [k.dataset.w]: k.dataset.w === 'klack' ? !!k.dataset.v : k.dataset.v })))
  $('#mx', w).oninput = e => $('#mz').textContent = e.target.value
  $('#mx', w).onchange = e => tu(null, () => setz({ max: +e.target.value }))
  $('[data-co]', w).onclick = e => tu(e.target, async () => { $('#co', w).innerHTML = `<p style="word-break:break-all;user-select:all"><b>${esc((await ruf('boxkey')).key)}</b></p>` })
}
// ---------- QR-Schild, 15 x 10 cm (gleicher Aufbau wie bei In-Motion Gaming) ----------
async function schildMalen(s) {
  const ooc = new Image(); ooc.src = 'ooc.png'; await ooc.decode()
  const c = document.createElement('canvas'); c.width = 1800; c.height = 1200
  const x = c.getContext('2d'), e = t => t.replace(/([\\;,:"])/g, '\\$1')
  const T = (t, X, Y, g, f = 800) => { let h = g; do x.font = `${f} ${h}px system-ui,"Segoe UI",Roboto,sans-serif`; while (x.measureText(t).width > (X === 900 ? 1680 : 780) && --h > 20); x.fillText(t, X, Y) }
  x.fillStyle = '#fff'; x.fillRect(0, 0, 1800, 1200); x.fillStyle = '#000'; x.textAlign = 'center'
  T('JUKEBOX', 900, 150, 132, 900); T('Crew only: scan to run the music.', 900, 222, 52, 600)
  const teile = s.wlan ? [['1. Join the Wi-Fi', s.wlan.pw ? `WIFI:T:WPA;S:${e(s.wlan.name)};P:${e(s.wlan.pw)};;` : `WIFI:T:nopass;S:${e(s.wlan.name)};;`, 'Wi-Fi: ' + s.wlan.name, 470], ['2. Then this code', s.seite, 'Android: 3 steps on your phone first', 1330]] : [['Open the jukebox', s.seite, s.seite.replace(/^http:\/\/|\/$/g, ''), 900]]
  for (const [t, q, u, X] of teile) { qrMalen(x, q, X - 340, 340, 680, ooc); x.fillStyle = '#000'; T(t, X, 315, 64); T(u, X, 1085, 44, 600) }
  T(s.wlan ? 'Page already open? Then you don’t need code 2.' : 'OUT OF CONTROL · JUKEBOX', 900, 1165, 40); return c
}
async function schildFenster() {
  const s = await ruf('schild'), bild = (await schildMalen(s)).toDataURL('image/png')
  fenster('QR-Schild', `${s.wlan ? '' : '<div class="war">Das WLAN der Box ist noch nicht eingerichtet. Deshalb fehlt der erste Code.</div>'}<div class="bogen"><img src="${bild}" alt="QR-Schild"></div><button class="kn gr" data-dr>🖨️ Drucken</button><button class="kn" data-sp>💾 Als Bild speichern</button><p class="hin">Gedacht für 15 × 10 cm. Das WLAN-Passwort steckt im ersten Code: Häng das Schild nur dort auf, wo die Crew ist.</p>`, w => {
    $('[data-dr]', w).onclick = () => print()
    $('[data-sp]', w).onclick = () => { const a = document.createElement('a'); a.href = bild; a.download = 'Jukebox_QR-Schild.png'; a.click() }
  })
}
const offen = k => merk.get('jb_d_' + k) === '1' ? 'open' : ''
function boxMalen(w) {
  if (NETZ) return boxNetz(w)
  const b = S.box, n = S.netz, a = S.ab
  w.innerHTML = `<div class="karte"><b>Woher kommt die Musik?</b>${wahl('modus', b.modus, [['offline', '📦 Ohne Internet', 'aus der Box, startet sofort'], ['online', '🌐 Mit Internet', 'Spotify, sonst aus der Box']])}
  ${b.modus === 'online' ? S.spotify.verbunden && S.spotify.geraet ? `<p class="hin">Spielt auf: <b>${esc(S.spotify.geraet)}</b></p>` : '<div class="war">Spotify ist noch nicht eingerichtet. Bis dahin spielt die Musik aus der Box.</div>' : ''}</div>
  <details data-d="kas" ${offen('kas')}><summary>🧱 Klötze</summary><div><label class="f">Klotz wird weggenommen</label>${wahl('weg', b.weg, [['stopp', '⏸ Musik stoppt', ''], ['weiter', '▶ Läuft weiter', '']])}<label class="f">Klack-Geräusch beim Auflegen</label>${wahl('klack', b.klack ? '1' : '', [['1', 'An', ''], ['', 'Aus', '']])}</div></details>
  <details data-d="ton" ${offen('ton')}><summary>🔊 Ton</summary><div><label class="f">Höchste Lautstärke <b id="mz">${b.max}</b><input type="range" id="mx" min="10" max="100" step="5" value="${b.max}"></label><label class="f">Ausgang<select id="au"><option>⏳</option></select></label><button class="kn" data-tt>Testton</button></div></details>
  <details data-d="sp" ${offen('sp')}><summary>🟢 Spotify <small>${S.spotify.verbunden ? 'verbunden' : 'nicht verbunden'}</small></summary><div><div class="war">Spotify erlaubt das Abspielen nur privat, nicht auf Veranstaltungen. Für Events bitte „Ohne Internet“ nehmen.</div>
  ${S.spotify.verbunden ? `<p>Abspielgerät: <b>${esc(S.spotify.geraet || 'noch keins')}</b></p><button class="kn" data-ge>Abspielgerät wählen</button><button class="kn rot" data-sw>Spotify trennen</button>` : `<p class="hin">Nötig sind Spotify Premium und ein Gerät mit Spotify-App, das am Lautsprecher hängt (z. B. ein altes Handy).</p><button class="kn" data-se>Spotify einrichten</button>`}</div></details>
  ${n ? `<details data-d="netz" ${offen('netz')}><summary>🌐 Internet <small>${n.da === 'ja' ? 'verbunden' + (n.netz ? ': ' + esc(n.netz) : '') : 'nicht verbunden'}</small></summary><div>${n.stick ? '<button class="kn" data-wl>WLAN wählen</button>' : '<p class="hin">Für Internet brauchst du einen WLAN-Stick oder ein Netzwerkkabel. Das eingebaute WLAN ist für die Admin-App da.</p>'}</div></details>` : ''}
  <details data-d="ab" ${offen('ab')}><summary>🔗 Internet-Seite <small>${!a.an ? 'nicht verbunden' : a.fehler ? 'wartet' : a.offen || a.fehlt ? 'überträgt' : 'alles übernommen'}</small></summary><div>${a.an ? `<p>${a.fehler ? '📴 ' + esc(a.fehler) : a.fehlt ? `⏳ Holt noch ${a.fehlt} Lieder` : a.offen ? '⏳ Überträgt Änderungen' : '✅ Alles übernommen'}</p><button class="kn rot" data-tr>Verbindung trennen</button>` : `<p class="hin">Dann kannst du Playlists und Lieder von überall ändern. Den Code findest du auf der Internet-Seite der Jukebox unter ⚙️ Box → „Box verbinden“.</p><label class="f">Box-Code<input type="text" id="bc" autocomplete="off"></label><button class="kn gr" data-vb>Verbinden</button>`}</div></details>
  <details data-d="qr" ${offen('qr')}><summary>📲 QR-Schild</summary><div><p class="hin">Für die Crew: bringt ein Handy ins WLAN der Box und öffnet die Jukebox, auch ohne Internet.</p><button class="kn" data-qr>QR-Schild ansehen</button></div></details>
  <details data-d="bx" ${offen('bx')}><summary>📦 Gerät</summary><div><p class="hin">NFC-Leser: ${esc(S.leser || 'keiner gefunden')}<br>Speicher: ${gb(D.platz.frei)} von ${gb(D.platz.alles)} frei</p><button class="kn" data-pw>Passwort ändern</button>${n ? '<button class="kn rot" data-aus>Jukebox ausschalten</button>' : ''}</div></details>`
  const setz = async a => { await ruf('box', a); S = await ruf('astand'); inhalt() }
  w.querySelectorAll('[data-d]').forEach(d => d.ontoggle = () => { merk.set('jb_d_' + d.dataset.d, d.open ? '1' : null); if (d.dataset.d === 'ton' && d.open) ausgaenge() })
  w.querySelectorAll('[data-w]').forEach(k => k.onclick = () => tu(k, () => setz({ [k.dataset.w]: k.dataset.w === 'klack' ? !!k.dataset.v : k.dataset.v })))
  const ausgaenge = async () => { try { const l = (await ruf('ausgaenge')).liste, s = $('#au', w); s.innerHTML = l.map(x => `<option value="${esc(x.id)}" ${x.id === b.ausgang ? 'selected' : ''}>${esc(x.name)}</option>`).join(''); s.onchange = () => tu(null, () => setz({ ausgang: s.value })) } catch {} }
  if (offen('ton')) ausgaenge()
  $('#mx', w).oninput = e => $('#mz').textContent = e.target.value
  $('#mx', w).onchange = e => tu(null, () => setz({ max: +e.target.value }))
  $('[data-tt]', w).onclick = e => tu(e.target, () => ruf('testton'))
  const kl = (s, f) => { const k = $(s, w); if (k) k.onclick = f }
  kl('[data-pw]', () => fenster('Passwort ändern', `<form><label class="f">Neues Passwort (mindestens 4 Zeichen)<input type="password" autocomplete="new-password" required></label><button class="kn gr">Speichern</button></form><p class="hin">Alle anderen Handys müssen sich danach neu anmelden.</p>`, v => $('form', v).onsubmit = e => { e.preventDefault(); tu($('.gr', v), async () => { token = (await ruf('pw', { pw: $('input', v).value })).token; merk.set('jb_t', token); zu(); melde('Gespeichert ✓') }) }))
  kl('[data-qr]', e => tu(e.target, schildFenster))
  kl('[data-aus]', () => fenster('Jukebox ausschalten?', '<p>Warte danach 10 Sekunden, dann kannst du den Stecker ziehen. Zum Einschalten den Stecker wieder einstecken.</p><button class="kn rot" data-ja>Ausschalten</button>', v => $('[data-ja]', v).onclick = e => tu(e.target, async () => { await ruf('aus'); zu(); melde('Schaltet aus …') })))
  kl('[data-vb]', e => tu(e.target, async () => { await ruf('netzcode', { code: $('#bc', w).value }); S = await ruf('astand'); inhalt(); melde('Verbunden ✓') }))
  kl('[data-tr]', () => frage('Verbindung trennen?', 'Die Musik in der Box bleibt. Änderungen von der Internet-Seite kommen dann nicht mehr an.', 'Trennen', () => ruf('netzcode', { code: '' }).then(async () => { S = await ruf('astand') })))
  kl('[data-sw]', () => frage('Spotify trennen?', 'Die Musik in der Box bleibt.', 'Trennen', () => ruf('sp_weg').then(async () => { S = await ruf('astand') })))
  kl('[data-ge]', e => tu(e.target, async () => {
    const l = (await ruf('sp_geraete')).liste
    fenster('Abspielgerät', `<p class="hin">Öffne zuerst die Spotify-App auf dem Gerät am Lautsprecher, dann erscheint es hier.</p>${l.map((x, i) => `<button class="z" data-i="${i}"><span><b>${esc(x.name)}</b></span>›</button>`).join('') || '<p>Kein Gerät gefunden.</p>'}`, v => v.querySelectorAll('[data-i]').forEach(k => k.onclick = () => tu(null, async () => { await ruf('sp_geraet', l[k.dataset.i]); S = await ruf('astand'); zu(); inhalt() })))
  }))
  kl('[data-se]', spotifyEin)
  kl('[data-wl]', e => tu(e.target, async () => {
    const l = (await ruf('wlan')).liste
    fenster('WLAN wählen', l.map((x, i) => `<button class="z" data-i="${i}"><span><b>${esc(x.name)}</b><small>${x.bekannt ? 'gespeichert' : x.offen ? 'offen' : '🔒'} · ${x.signal} %</small></span>›</button>`).join('') || '<p>Kein WLAN gefunden.</p>', v => v.querySelectorAll('[data-i]').forEach(k => k.onclick = () => {
      const x = l[k.dataset.i]
      fenster(x.name, `<form>${x.offen ? '' : `<label class="f">WLAN-Passwort${x.bekannt ? ' (leer = gespeichertes)' : ''}<input type="password" autocomplete="off"></label>`}<button class="kn gr">Verbinden</button></form>`, u => $('form', u).onsubmit = e => {
        e.preventDefault(); tu($('.gr', u), async () => {
          await ruf('wlanan', { name: x.name, pw: $('input', u)?.value || '' })
          for (let i = 0; i < 90; i++) { await new Promise(r => setTimeout(r, 1000)); S = await ruf('astand'); if (!S.netz.laeuft) break }
          if (S.netz.stand !== 'ok') throw Error({ passwort: 'Das Passwort stimmt nicht.', weg: 'Das WLAN ist nicht erreichbar.', firma: 'Dieses WLAN geht mit der Box nicht.' }[S.netz.stand] || 'Das hat nicht geklappt.')
          schliessAlle(); inhalt(); melde('Verbunden ✓')
        })
      })
    }))
  }))
}
function spotifyEin() {
  fenster('Spotify einrichten', `<p class="hin">Einmalig, am besten am Computer.</p><ol><li>Auf <b>developer.spotify.com/dashboard</b> anmelden und „Create app“ wählen.</li><li>Bei „Redirect URI“ genau das eintragen:<br><b>${esc(S.spotify.ziel)}</b></li><li>„Web API“ ankreuzen, speichern und die Client ID hier einfügen.</li></ol><label class="f">Client ID<input type="text" id="ci" value="${esc(S.spotify.id)}" autocomplete="off"></label><button class="kn gr" data-a>Weiter zu Spotify</button><div id="t2" hidden><p>Nach dem Erlauben kommt eine Seite, die nicht lädt. Das ist richtig so. Kopiere die ganze Adresse oben aus dem Browser und füge sie hier ein:</p><a class="kn" id="sl" target="_blank" rel="noopener">Spotify öffnen</a><label class="f">Adresse<input type="text" id="ad" autocomplete="off"></label><button class="kn gr" data-b>Verbinden</button></div>`, w => {
    $('[data-a]', w).onclick = e => tu(e.target, async () => { $('#sl', w).href = (await ruf('sp_start', { id: $('#ci', w).value.trim() })).url; $('#t2', w).hidden = false; $('#sl', w).scrollIntoView() })
    $('[data-b]', w).onclick = e => tu(e.target, async () => { await ruf('sp_fertig', { url: $('#ad', w).value }); S = await ruf('astand'); schliessAlle(); inhalt(); melde('Spotify verbunden ✓') })
  })
}

// ---------- Takt ----------
let dran = false, aus = 0
async function takt() {
  if (dran) return
  dran = true
  try {
    if (ansicht === 'gast') { gastS = await ruf('stand'); if (ansicht === 'gast') gastMalen() } else {
      const vor = S; S = await ruf('astand')
      if (D && !$('#in')) malen()
      if (D && vor && (vor.neu !== S.neu || vor.v !== S.v || vor.ab?.fehlt !== S.ab?.fehlt)) { await laden(); stapel.forEach(f => f.neu?.()); if (tab === 'musik' || tab === 'pl' || tab === 'kas') { if (document.activeElement?.type !== 'search') inhalt() } }
      boxZeile()
      if (tab === 'jetzt' && D) jetztMalen($('#in'))
      else if (tab === 'kas' && D && (vor?.uid !== S.uid || vor?.neue?.uid !== S.neue?.uid)) inhalt()
    }
    aus = 0
  } catch (e) { if (++aus === 3) melde(e.message, true) } finally { dran = false }
}
window.OOC_LEISTE = { an: !!NETZ, admin: () => ansicht === 'admin' && !!token, offen: () => stapel.length, zu }
if (ansicht === 'admin') adminStart(); else { malen(); takt().then(() => { if (new URLSearchParams(location.search).get('adm')) anmelden() }) }
setInterval(() => { if (!document.hidden) takt() }, NETZ ? 6000 : 800)
document.addEventListener('visibilitychange', () => { if (!document.hidden) takt() })
