# Baut alle Seiten der OoC-Hülle (oocdnbcrew.github.io). Ausführen: python _bau.py  – danach git commit + push.
# Jede Seite = Rahmen um eine Google-Web-App (ohne Google-Hinweisbalken). Feste Parameter + alles aus der Adresse wird durchgereicht.
import io, os
D = os.path.dirname(os.path.abspath(__file__)) + '/'
EXEC = {
  'L': 'https://script.google.com/macros/s/AKfycbx552LcTqfXFuHeSxBn1WwPfJy15F6I3NYEInOVAgFdlubQTM0dIbcf8TqJg6ZKuXwdig/exec',
  'K': 'https://script.google.com/macros/s/AKfycbwK4-FEERWvd1Cl60Jf-xxvhFnpdp99utJSITKwSqn7WCsE-QO1Qe26vRXTneKgNMM_/exec',
  'F': 'https://script.google.com/macros/s/AKfycbyaWBpl5r15zo1fiaNOlAWwAo3I6nUwL5EoqW_i1iSXLGvbCC1D9nYrSeCem9sa3KR8vQ/exec',
}
# Pfad -> (App, feste Parameter, Titel). '' = Startseite.
SEITEN = {
  '':                    ('L', '', 'Out of Control'),
  'l':                   ('L', '', 'Out of Control'),
  'k':                   ('K', '', 'OoC Getränke'),
  'f':                   ('F', '', 'Out of Control – Photos'),
  'dnb-crew-all-infos':  ('L', '', 'Out of Control'),
  'links-qr':            ('L', 'src=qr', 'Out of Control'),
  'links-admin':         ('L', 'admin=1', 'OoC Infomanagement'),
  'hub':                 ('L', 'hub=1', 'OoC Zentrale'),
  'kassenbuch':          ('L', 'kb=1', 'OoC Kassenbuch'),
  'artist-archive':      ('L', 'artists=1', 'OoC Artist-Archiv'),
  'artist-graphics':     ('L', 'grafik=1', 'Out of Control – Artist-Archiv'),   # Mike 27.12.: Grafiker (Passwort graf_pw, ohne Gagen/Kontakte)
  'artist-upload':       ('L', 'djs=1&k=rbt2ds7ctp', 'Out of Control – Artist Upload'),
  'gig-calendar':        ('L', 'gigs=1', 'OoC Gig-Kalender'),
  'gig-calendar-crew':   ('L', 'gigcrew=1&k=fkmwpj4r4r', 'OoC Gig-Kalender'),
  'gigs':                ('L', 'termine=1', 'Out of Control – Gigs'),   # Mike 26.11.: öffentlich, nur Datum + Ort
  'todo':                ('L', 'todo=1', 'OoC To-Do'),
  'kabelsalat-food':     ('L', 'essen=1&k=hn2gcchvxp', 'Kabelsalat – Essen'),   # Mike 07.12.: Crew + Volunteers ohne Passwort (Code = ess_code)
  'kabelsalat-food-admin': ('L', 'essen=1', 'Kabelsalat – Essen (Admin)'),   # Mike 07.12.: Eltern, Passwort ess_pw
  'kabelsalat-sponsors': ('L', 'sponsoren=1', 'Kabelsalat – Sponsoren'),   # Mike 30.12.: nur Crew, Passwort sp_pw
  'east-belgium-events': ('L', 'regio=1&k=nss5gvmcre', 'Events Ostbelgien'),   # Mike 26.11.: gemeinsamer Kalender, kein Passwort (Code = evo_code)   # Mike 26.11.: To-Do-Liste (Passwort todo_pw)
  'press-kit':           ('L', 'press=1', 'Out of Control – Press'),
  'micronox':            ('L', 'press=1&dj=Micronox&src=presskit', 'Micronox – Press'),
  'promo-material':      ('L', 'promo=1', 'OoC Promo-Material'),
  'promo-for-artists':   ('L', 'promo=1&k=ts978u79b7', 'Out of Control – Promo'),
  'promoters-worldwide': ('L', 'vs=1', 'OoC Veranstalter'),
  'volunteers':          ('L', 'helfer=alle', 'Out of Control – Volunteers'),
  'volunteers-admin':    ('L', 'vol=1', 'OoC Volunteers'),
  'blacklist':           ('L', 'hv=1', 'OoC Hausverbot'),
  'eingang':             ('L', 'eg=1', 'OoC Eingang'),   # Mike 19.11.: Gästeliste abhaken + Hausverbot (Code kommt per ?k=)
  'volunteer-events':    ('L', 'helfer=gruppe-andere', 'Out of Control – Volunteers'),
  'volunteer-kabelsalat':('L', 'helfer=gruppe-kabelsalat', 'Kabelsalat – Volunteers'),
  'volunteer-openair':   ('L', 'helfer=gruppe-openair', 'Out of Control – Volunteers'),
  'volunteer-vinyl-night':('L', 'helfer=gruppe-vinyl', 'Vinyl Night – Volunteers'),
  'volunteer-ruhr-in-love':('L', 'helfer=gruppe-ruhr', 'Ruhr in Love – Volunteers'),
  'dj-ruhr-in-love':('L', 'helfer=dj-ruhr', 'Ruhr in Love – DJ-Gästeliste'),
  'volunteer-corso-bass':('L', 'helfer=gruppe-cb', 'Corso & Bass – Volunteers'),
  'posters':             ('L', 'helfer=gruppe-plakate', 'Out of Control – Posters'),
  'drinks-manager':      ('K', '', 'OoC Getränke'),
  'drinks-bar-1':        ('K', 'theke=Theke%201', 'Theke 1'),
  'drinks-bar-2':        ('K', 'theke=Theke%202', 'Theke 2'),
  'drinks-bar-3':        ('K', 'theke=Theke%203', 'Theke 3'),
  'photo-upload':        ('F', '', 'Out of Control – Share your photos'),
  'picture-gallery':     ('F', 'galerie=1', 'Out of Control – Gallery'),
  'v':                   ('F', 'contest=1', 'Out of Control – Photo contest'),   # QR-Code „Vote for me“ auf Fotobox-Stickern: /v/?p=<Kennung>
  'photo-admin':         ('F', 'admin=1', 'Foto-Admin'),
}
# 20.11.2026 (Mike): Bildschirm bleibt an (kein Standby) bei Eingang, Theken und Nachfüller/Getränke-Admin.
# Muss in der OBERSTEN Seite passieren – im Google-Rahmen blockiert der Browser die Bildschirmsperre.
WACH = {'eingang', 'drinks-manager', 'drinks-bar-1', 'drinks-bar-2', 'drinks-bar-3', 'k'}
WACH_JS = '''
  // Bildschirm anlassen (Screen Wake Lock): beim Laden, nach jedem Zurückkommen auf die Seite und alle 15 s neu versuchen
  var WL = null;
  function wachHalten() {
    try { if ('wakeLock' in navigator && !WL && document.visibilityState === 'visible')
      navigator.wakeLock.request('screen').then(function (l) { WL = l; l.addEventListener('release', function () { WL = null; }); }).catch(function () {}); } catch (e) {}
  }
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') wachHalten(); });
  window.addEventListener('focus', wachHalten); window.addEventListener('pointerdown', wachHalten, true);
  wachHalten(); setInterval(wachHalten, 15000);
  // 20.11.2026 (Mike): Vollbild automatisch. Browser erlauben Vollbild nur nach einem Tipp – und Firefox zählt Tipps im
  // Google-Rahmen nicht. Darum fängt eine unsichtbare Schicht in DIESER Seite den ersten Tipp ab, schaltet Vollbild an
  // und verschwindet. Verlässt jemand das Vollbild (Esc), macht der nächste Tipp es wieder an. iPhone kann kein Vollbild → keine Schicht.
  (function () {
    var d = document, el = d.documentElement, f = el.requestFullscreen || el.webkitRequestFullscreen;
    if (!f) return;
    // 20.11. abends (Mike): am Handy hat die Schicht das Wischen/Scrollen geschluckt → nur an Geräten OHNE Touch (PC mit Maus).
    // Am Handy schaltet die App selbst beim ersten Tipp ins Vollbild (Chrome Android lässt das aus dem Google-Rahmen zu).
    if (navigator.maxTouchPoints > 0 || 'ontouchstart' in window) return;
    var s = d.createElement('div');
    s.style.cssText = 'position:fixed;inset:0;z-index:9;background:transparent;cursor:pointer';
    function ist() { return d.fullscreenElement || d.webkitFullscreenElement; }
    function an() {
      if (s.parentNode) s.parentNode.removeChild(s);
      if (ist()) return;
      try { var p = f.call(el, { navigationUI: 'hide' }); if (p && p.catch) p.catch(function () {}); } catch (e) {}
    }
    function zeig() { if (!aus && !ist() && !s.parentNode) d.body.appendChild(s); }
    s.addEventListener('click', an); s.addEventListener('pointerup', an); s.addEventListener('wheel', an);
    // Finger statt Maus (auch Handys, die sich als PC ausgeben): Schicht SOFORT weg, nie Wischen/Scrollen blockieren
    function finger(e) { if (e.type === 'touchstart' || (e.pointerType && e.pointerType !== 'mouse')) { aus = true; if (s.parentNode) s.parentNode.removeChild(s); } }
    var aus = false;
    s.addEventListener('touchstart', finger, { passive: true }); s.addEventListener('pointerdown', finger);
    d.addEventListener('keydown', function () { if (s.parentNode) an(); });
    d.addEventListener('fullscreenchange', function () { if (!ist()) setTimeout(zeig, 1500); });
    d.addEventListener('webkitfullscreenchange', function () { if (!ist()) setTimeout(zeig, 1500); });
    zeig();
  })();
'''
SEITE = '''<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#000000">
<meta name="robots" content="noindex">
<link rel="preconnect" href="https://script.google.com">
<link rel="preconnect" href="https://script.googleusercontent.com">
<link rel="dns-prefetch" href="https://lh3.googleusercontent.com">
<title>%(titel)s</title>
<meta property="og:title" content="%(titel)s">
<meta property="og:image" content="https://oocdnbcrew.github.io/icon.jpg">
<link rel="icon" href="/icon.jpg">
<link rel="apple-touch-icon" href="/icon.jpg">
<style>
  html, body { margin: 0; height: 100%%; background: #000; overflow: hidden; }
  iframe { position: fixed; inset: 0; width: 100%%; height: 100%%; border: 0; display: block; background: #000; }
</style>
</head>
<body>
<!-- Out of Control: Rahmen um die Google-Web-App (ohne Google-Hinweisbalken). Inhalt + Daten kommen weiter von Google. -->
<iframe id="app" title="%(titel)s" allow="clipboard-read; clipboard-write; camera; microphone; fullscreen; web-share" allowfullscreen></iframe>
<script>
  var fest = '%(fest)s';
  var q = location.search.replace(/^\\?/, '').replace(/(^|&)h=1(?=&|$)/g, '').replace(/^&/, '');
  var alle = [fest, q, 'h=1'].filter(function (x) { return x; }).join('&');
  document.getElementById('app').src = '%(exec)s?' + alle + location.hash;
  // 10.12.2026 Tempo (Mike: Hänger): Google lässt manchmal den ersten Aufruf unterwegs hängen (kommt beim Server nie an).
  // Ist die App nach 12 s nicht geladen, Aufruf neu starten (höchstens 2x) – meist ist sie dann in 2 s da.
  (function () {
    var fr = document.getElementById('app'), da = false, n = 0;
    fr.addEventListener('load', function () { da = true; });
    function pruef() { if (da || n >= 2) return; n++; fr.src = '%(exec)s?' + alle + '&_w=' + n + location.hash; setTimeout(pruef, 12000); }
    setTimeout(pruef, 12000);
  })();
  // 18.11.2026: Runterziehen in der App -> Nachricht -> ganze Seite neu laden (wie Chrome-Aktualisieren)
  window.addEventListener('message', function (e) {
    var o = String(e.origin || '');
    if (o.slice(-22) !== '.googleusercontent.com' && o !== 'https://script.google.com') return;
    if (e.data && e.data.ooc === 'neuladen') location.reload();
    // 08.12.2026 (Mike): App meldet, dass unter „← Zurück“ gerade ein Knopf eines Vollbild-Fensters liegt → Knopf ausblenden
    // 20.12.2026: „zurWeg“ wird nicht mehr gebraucht – die Leiste hat einen eigenen Streifen und verdeckt nichts
    // 19.11.2026: App bittet nach einem Tipp um Vollbild (Adressleiste weg) – z. B. Eingang an der Kasse
    if (e.data && e.data.ooc === 'vollbild' && !document.fullscreenElement) {
      var d = document.documentElement, f = d.requestFullscreen || d.webkitRequestFullscreen;
      if (f) try { var p = f.call(d, { navigationUI: 'hide' }); if (p && p.catch) p.catch(function () {}); } catch (er) {}
    }
    // 22.11.2026 (Mike): Downloads aus dem Google-Rahmen blockiert das Handy still. Die App fragt „ping“, die Hülle
    // antwortet „pong“; danach schickt die App Dateien/Druckseiten HIERHER und die Hülle speichert/teilt/druckt sie.
    if (e.data && e.data.ooc === 'ping' && e.source) e.source.postMessage({ ooc: 'pong', v: 2 }, e.origin);   // v2 (22.11.): Hülle kann PDFs selbst erzeugen
    if (e.data && e.data.ooc === 'datei' && e.data.blob) oocDatei(e.data.blob, String(e.data.name || 'Datei'));
    if (e.data && e.data.ooc === 'drucken' && e.data.html) oocDruck(String(e.data.html), String(e.data.name || 'Druck'));
    if (e.data && e.data.ooc === 'pdf' && e.data.html) oocPdf(String(e.data.html), String(e.data.name || 'Statistik'));
  });
  var OOC_T = (function () {
    var l = String(navigator.language || 'de').slice(0, 2).toLowerCase();
    var T = {
      de: ['📤 Teilen / Drucken', '⬇ Speichern', '👁 Öffnen', '✕ Schließen', '🖨 Drucken / als PDF speichern', 'Tipp: Im Druckfenster „Als PDF speichern“ wählen.'],
      en: ['📤 Share / Print', '⬇ Save', '👁 Open', '✕ Close', '🖨 Print / save as PDF', 'Tip: choose “Save as PDF” in the print window.'],
      fr: ['📤 Partager / Imprimer', '⬇ Enregistrer', '👁 Ouvrir', '✕ Fermer', '🖨 Imprimer / enregistrer en PDF', 'Astuce : choisir « Enregistrer en PDF » dans la fenêtre d’impression.'],
      nl: ['📤 Delen / Afdrukken', '⬇ Opslaan', '👁 Openen', '✕ Sluiten', '🖨 Afdrukken / opslaan als pdf', 'Tip: kies „Opslaan als pdf” in het afdrukvenster.']
    };
    return T[l] || T.de;
  })();
  // 23.11.2026 (Mike): Am Handy schaltet die App beim ersten Tipp IHREN Rahmen ins Vollbild – dann zeigt das Handy NUR diesen
  // Rahmen, die Fenster der Hülle (PDF/Speichern/Teilen) blieben unsichtbar („es passiert nichts“). Darum: Vollbild des Rahmens
  // beenden, solange ein Hülle-Fenster offen ist; beim nächsten Tipp im Fenster schaltet die HÜLLE selbst Vollbild an (Fenster bleibt sichtbar).
  var OOC_VB = false;
  function oocVbRaus() {
    var d = document, fe = d.fullscreenElement || d.webkitFullscreenElement;
    if (!fe || fe === d.documentElement) return;
    OOC_VB = true;
    try { var p = (d.exitFullscreen || d.webkitExitFullscreen).call(d); if (p && p.catch) p.catch(function () {}); } catch (e) {}
  }
  function oocVbWieder() {
    if (!OOC_VB) return; var d = document, el = d.documentElement;
    if (d.fullscreenElement || d.webkitFullscreenElement) { OOC_VB = false; return; }
    var f = el.requestFullscreen || el.webkitRequestFullscreen; if (!f) return;
    try { var p = f.call(el, { navigationUI: 'hide' }); if (p && p.then) p.then(function () { OOC_VB = false; }, function () {}); } catch (e) {}
  }
  function oocFenster(titel, hinweis) {
    oocVbRaus();
    var alt = document.getElementById('oocDatei'); if (alt) alt.parentNode.removeChild(alt);
    var d = document.createElement('div'); d.id = 'oocDatei';
    d.style.cssText = 'position:fixed;inset:0;z-index:99;background:rgba(0,0,0,.72);display:flex;align-items:flex-end;justify-content:center;font-family:system-ui,sans-serif';
    var b = document.createElement('div');
    b.style.cssText = 'width:100%%;max-width:520px;box-sizing:border-box;background:#141414;color:#fff;border:1.5px solid #fff;border-radius:18px 18px 0 0;padding:16px 16px calc(16px + env(safe-area-inset-bottom));display:grid;gap:8px';
    var t = document.createElement('div'); t.style.cssText = 'font-size:17px;font-weight:800;word-break:break-word;margin-bottom:4px'; t.textContent = titel; b.appendChild(t);
    if (hinweis) { var h = document.createElement('div'); h.style.cssText = 'font-size:13px;color:#bbb;margin:-4px 0 4px'; h.textContent = hinweis; b.appendChild(h); }
    d.appendChild(b); d.addEventListener('click', function (e) { oocVbWieder(); if (e.target === d) zu(); });
    function zu() { if (d.parentNode) d.parentNode.removeChild(d); }
    document.body.appendChild(d);
    return {
      knopf: function (text, haupt, fn) {
        var k = document.createElement('button'); k.type = 'button'; k.textContent = text;
        k.style.cssText = 'font:inherit;font-size:16px;font-weight:800;padding:14px;border-radius:14px;cursor:pointer;' + (haupt ? 'background:#fff;color:#000;border:0' : 'background:#000;color:#fff;border:1.5px solid #fff');
        k.addEventListener('click', fn); b.appendChild(k); return k;
      },
      zu: zu
    };
  }
  function oocDatei(bl, name) {
    var typ = bl.type || '', f = null, url = URL.createObjectURL(bl);
    try { f = new File([bl], name, { type: typ }); } catch (e) {}
    var teilen = !!(f && navigator.canShare && navigator.canShare({ files: [f] }));
    var w = oocFenster('📄 ' + name);
    if (teilen) w.knopf(OOC_T[0], true, function () { navigator.share({ files: [f], title: name }).catch(function () {}); });
    w.knopf(OOC_T[1], !teilen, function () { var a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { a.parentNode.removeChild(a); }, 1000); });
    if (/pdf|image|text/.test(typ)) w.knopf(OOC_T[2], false, function () { window.open(url, '_blank'); });
    w.knopf(OOC_T[3], false, function () { w.zu(); setTimeout(function () { URL.revokeObjectURL(url); }, 60000); });
  }
  function oocDruck(html, name) {
    var w = oocFenster('🖨 ' + name, OOC_T[5]);
    w.knopf(OOC_T[4], true, function () {
      var f = window.open('', '_blank');
      if (f) { f.document.open(); f.document.write(html); f.document.close(); setTimeout(function () { try { f.focus(); f.print(); } catch (e) {} }, 400); return; }
      // Ersatz ohne neues Fenster: unsichtbarer Rahmen in DIESER Seite drucken
      var r = document.createElement('iframe'); r.style.cssText = 'position:fixed;width:0;height:0;border:0;right:0;bottom:0';
      document.body.appendChild(r); r.contentDocument.open(); r.contentDocument.write(html); r.contentDocument.close();
      setTimeout(function () { try { r.contentWindow.focus(); r.contentWindow.print(); } catch (e) {} }, 400);
    });
    w.knopf(OOC_T[3], false, function () { w.zu(); });
  }
  // 22.11.2026 abends (Mike): Statistik-PDF wird HIER (normale Seite, kein Google-Rahmen) erzeugt – im Google-Rahmen blieb
  // „PDF wird erstellt …“ hängen. html2canvas + jsPDF (cdnjs) → echte PDF-Datei → oocDatei (Teilen / Speichern / Öffnen).
  function oocJs(url) { return new Promise(function (ok, feh) { var s = document.createElement('script'); s.src = url; s.onload = ok; s.onerror = feh; document.head.appendChild(s); }); }
  function oocPdf(html, name) {
    var w = oocFenster('⏳ ' + name, 'PDF wird erstellt …'), fertig = false;
    w.knopf(OOC_T[3], false, function () { fertig = true; clearTimeout(uhr); weg(); w.zu(); });   // 08.12. (Mike): überall zurück können → ✕ Schließen
    var f = document.createElement('iframe'); f.style.cssText = 'position:fixed;left:0;top:0;width:750px;height:1200px;border:0;opacity:0;pointer-events:none;z-index:-1';
    document.body.appendChild(f);
    function weg() { if (f.parentNode) f.parentNode.removeChild(f); }
    var uhr = setTimeout(function () { if (fertig) return; fertig = true; weg(); w.zu(); oocDruck(html, name); }, 45000);
    var libs = window.html2canvas && window.jspdf ? Promise.resolve() : Promise.all([
      oocJs('https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js'),
      oocJs('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js')]);
    libs.then(function () {
      // 22.11. (Mike, Handy): Firefox/Chrome vergrößern im unsichtbaren Rahmen die Schrift („Font-Inflation“) → Balken schmal, Wörter
      // auseinander. Feste Breite + Schriftvergrößerung AUS, dann sieht die PDF am Handy genauso aus wie am PC.
      var fix = '<meta name="viewport" content="width=750, initial-scale=1"><style>html,body,*{-webkit-text-size-adjust:none!important;-moz-text-size-adjust:none!important;text-size-adjust:none!important}</style>';
      html = /<head[^>]*>/i.test(html) ? html.replace(/<head[^>]*>/i, function (m) { return m + fix; }) : fix + html;
      var d = f.contentWindow.document; d.open(); d.write(html); d.close();
      return new Promise(function (r) { setTimeout(r, 400); });
    }).then(function () {
      var b = f.contentWindow.document.body; f.style.height = (b.scrollHeight + 40) + 'px';
      return html2canvas(b, { scale: 2, backgroundColor: '#ffffff', width: 750, windowWidth: 750, logging: false });
    }).then(function (cv) {
      var pdf = new jspdf.jsPDF({ unit: 'mm', format: 'a4' }), bw = 190, rand = 10, seiteH = 277, pxMm = cv.width / bw, st = Math.floor(seiteH * pxMm), y = 0, erste = true;
      while (y < cv.height) {
        var h = Math.min(st, cv.height - y), c = document.createElement('canvas'); c.width = cv.width; c.height = h;
        var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, h); x.drawImage(cv, 0, y, cv.width, h, 0, 0, cv.width, h);
        if (!erste) pdf.addPage(); erste = false;
        pdf.addImage(c.toDataURL('image/jpeg', 0.92), 'JPEG', rand, rand, bw, h / pxMm); y += h;
      }
      if (fertig) return; fertig = true; clearTimeout(uhr); weg(); w.zu();
      oocDatei(pdf.output('blob'), name.replace(/[\/:*?"<>|]+/g, '-').trim() + '.pdf');
    }).catch(function () { if (fertig) return; fertig = true; clearTimeout(uhr); weg(); w.zu(); oocDruck(html, name); });
  }
  // 20.12.2026 (Mike): EINE einheitliche Leiste unten auf ALLEN OoC-Seiten: „← Zurück“ (+ „⌂ Zentrale“ nur für Admins).
  // Eigener Streifen – die App wird um seine Höhe kürzer, damit nie etwas verdeckt wird. ← schließt erst das oberste Fenster der App
  // (App-Brücke, linkseite/werkzeuge/navleiste_einbauen.py), sonst zurück zur Seite davor bzw. schließt den neuen Tab.
  (function () {
    var r = String(document.referrer || '');
    var vonOoc = /^https:\/\/(oocdnbcrew\.github\.io|[\w.-]+\.googleusercontent\.com|script\.google\.com)(\/|$)/.test(r) && r.split('#')[0] !== location.href.split('#')[0];
    var neuTab = history.length < 2 && (vonOoc || !!window.opener);   // aus einer OoC-App in neuem Tab geöffnet → ← schließt den Tab
    var l = String(navigator.language || 'de').slice(0, 2).toLowerCase();
    try { l = (localStorage.getItem('ooc_lang') || l).slice(0, 2); } catch (e) {}
    var tx = { de: 'Zurück', en: 'Back', fr: 'Retour', nl: 'Terug' }[l] || 'Back';
    var tipp = { de: 'Tab oben schließen', en: 'Close this tab', fr: 'Fermez cet onglet', nl: 'Sluit dit tabblad' }[l] || 'Close this tab';
    var istHub = /^\/hub\/?$/.test(location.pathname), S = { offen: false, admin: false }, warte = null;
    var st = document.createElement('style');
    st.textContent = '#oocNav{position:fixed;left:0;right:0;bottom:0;z-index:50;display:none;align-items:center;gap:8px;box-sizing:border-box;height:calc(52px + env(safe-area-inset-bottom));padding:0 10px env(safe-area-inset-bottom);background:#0a0a0e;border-top:1px solid #2a2a33}' +
      'html.oocNavAn #oocNav{display:flex}html.oocNavAn #app{height:calc(100%% - 52px - env(safe-area-inset-bottom))}' +
      '#oocNav button,#oocNav a{font:800 14px system-ui,-apple-system,Segoe UI,Roboto,sans-serif;padding:9px 14px;border-radius:99px;border:1.5px solid #ffc83d;background:#16161c;color:#fff;cursor:pointer;text-decoration:none;white-space:nowrap}' +
      '#oocNav a{border-color:#4DF107}#oocNav [hidden]{display:none!important}';
    document.head.appendChild(st);
    var nav = document.createElement('div'); nav.id = 'oocNav';
    nav.innerHTML = '<button type="button" id="oocZur"></button><a id="oocHub" href="https://oocdnbcrew.github.io/hub" target="_top" data-notr>⌂ Zentrale</a>';
    document.body.appendChild(nav);
    var k = document.getElementById('oocZur'), hub = document.getElementById('oocHub');
    k.textContent = '← ' + tx; k.title = tx;
    function zeige() {
      var z = S.offen || neuTab || (vonOoc && history.length >= 2), h = S.admin && !istHub;
      k.hidden = !z; hub.hidden = !h;
      document.documentElement.classList.toggle('oocNavAn', z || h);
    }
    function anApp(m) { var f = document.getElementById('app'); (function an(w) { try { w.postMessage(m, '*'); } catch (e) {} try { for (var i = 0; i < w.frames.length; i++) an(w.frames[i]); } catch (e) {} })(f.contentWindow); }
    function verlassen(tiefe) {
      if (neuTab) {
        try { window.close(); } catch (e) {}
        setTimeout(function () { if (window.closed) return; if (/^https:\/\/oocdnbcrew\.github\.io\//.test(r)) location.href = r; else k.textContent = '✕ ' + tipp; }, 400);
        return;
      }
      if (vonOoc) try { history.go(-((+tiefe || 0) + 1)); } catch (e) { history.back(); }
    }
    k.addEventListener('click', function () {
      if (warte) return;
      warte = setTimeout(function () { warte = null; verlassen(0); }, 600);   // App antwortet nicht → Seite verlassen
      anApp({ ooc: 'zur' });
    });
    window.addEventListener('message', function (e) {
      var o = String(e.origin || ''); if (o.slice(-22) !== '.googleusercontent.com' && o !== 'https://script.google.com') return;
      var d = e.data || {};
      if (d.ooc === 'navStand') { if (!S.hallo) { S.hallo = true; anApp({ ooc: 'navHallo' }); } S.offen = !!d.offen; S.admin = !!d.admin; zeige(); }
      if (d.ooc === 'zurErg' && warte) { clearTimeout(warte); warte = null; if (!d.ok) verlassen(d.tiefe); }
    });
    zeige();
  })();%(wach)s
</script>
</body>
</html>
'''
for pfad, (app, fest, titel) in SEITEN.items():
    ordner = D + pfad + ('/' if pfad else '')
    os.makedirs(ordner, exist_ok=True)
    io.open(ordner + 'index.html', 'w', encoding='utf-8', newline='\n').write(SEITE % {'titel': titel, 'fest': fest, 'exec': EXEC[app], 'wach': WACH_JS if pfad in WACH else ''})
io.open(D + '404.html', 'w', encoding='utf-8', newline='\n').write(
  '<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>Out of Control</title>'
  '<meta http-equiv="refresh" content="0; url=/"></head><body style="background:#000"></body></html>\n')
print(len(SEITEN), 'Seiten gebaut')
