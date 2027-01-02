/* Einheitliche OoC-Leiste unten wie in allen Apps: „← Zurück“ und, nur nach der Anmeldung, „⌂ Zentrale“. Ohne Internet (Seite direkt vom Raspberry) nur „← Zurück“, solange ein Fenster offen ist.
   Die App sagt ueber window.OOC_LEISTE = { an, admin(), offen(), zu() }, was gerade los ist. */
'use strict';
(() => {
  const L = window.OOC_LEISTE, HUB = 'https://oocdnbcrew.github.io/hub', von = String(document.referrer || '');
  if (!L) return;
  const ausOoc = L.an && /^https:\/\/(oocdnbcrew\.github\.io|[\w.-]+\.googleusercontent\.com|script\.google\.com)(\/|$)/.test(von) && von.split('#')[0] !== location.href.split('#')[0], neuTab = L.an && history.length < 2 && (ausOoc || !!window.opener);
  const st = document.createElement('style'), H = '(52px + env(safe-area-inset-bottom))', n = document.createElement('div'); let lauf = false;
  st.textContent = `#oocNav{position:fixed;left:0;right:0;bottom:0;z-index:15;display:none;align-items:center;gap:8px;height:calc${H};padding:0 10px env(safe-area-inset-bottom);background:#0a0a0e;border-top:1px solid #2a2a33}.navAn #oocNav{display:flex}#oocNav button,#oocNav a{font:800 14px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;min-height:40px;padding:9px 14px;border-radius:99px;border:1.5px solid #ffc83d;background:#16161c;color:#fff;cursor:pointer;text-decoration:none;white-space:nowrap}#oocNav a{border-color:#4df107}
.navAn nav{bottom:calc${H};padding-bottom:4px}.navAn #app{padding-bottom:calc${H}}.navAn #app .start{min-height:calc(100dvh - 52px - env(safe-area-inset-bottom))}.navAn #fen>section{bottom:calc${H}}.navAn #mel{bottom:calc(136px + env(safe-area-inset-bottom))}`;
  n.id = 'oocNav'; n.innerHTML = `<button type="button"></button><a href="${HUB}" target="_top">⌂ Zentrale</a>`; document.head.append(st); document.body.append(n);
  const wort = () => ({ de: 'Zurück', fr: 'Retour', nl: 'Terug' })[document.documentElement.lang] || 'Back';
  n.firstChild.onclick = () => {
    if (lauf) return; lauf = true; setTimeout(() => { lauf = false; }, 350);
    if (L.offen()) return L.zu();
    if (neuTab) { window.close(); setTimeout(() => { location.href = /^https:\/\/oocdnbcrew\.github\.io\//.test(von) ? von : HUB; }, 400); } else if (ausOoc) history.back(); else location.href = HUB;
  };
  const zeig = () => { const a = L.an && L.admin(), z = L.offen() || neuTab || ausOoc || a; n.firstChild.textContent = '← ' + wort(); n.firstChild.hidden = !z; n.firstChild.style.display = z ? '' : 'none'; n.lastChild.style.display = a ? '' : 'none'; document.documentElement.classList.toggle('navAn', !!z); };
  L.zeig = zeig; zeig(); setInterval(zeig, 300);
})();
