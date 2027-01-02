/* Anmeldung wie in allen OoC-Apps (dieselbe Datei in In-Motion Gaming, Jukebox und Fotobox):
   1. Auge an JEDEM Passwortfeld, auch an Feldern, die erst spaeter erscheinen.
   2. „Auf diesem Geraet angemeldet bleiben“: ohne Haekchen gilt die Anmeldung nur, bis das Fenster zu ist. */
'use strict';
(function () {
  function mach(i) {
    if (i.__auge || !i.parentNode) return; i.__auge = 1;
    var cs = getComputedStyle(i), w = document.createElement('span'), b = document.createElement('button'), fokus = document.activeElement === i;
    w.style.cssText = 'position:relative;display:block;width:100%';
    ['height', 'min-height', 'font-family', 'font-size', 'font-weight', 'color', 'background-color', 'border-top', 'border-right', 'border-bottom', 'border-left', 'border-radius', 'padding-top', 'padding-bottom', 'padding-left'].forEach(function (k) { i.style.setProperty(k, cs.getPropertyValue(k)); });
    w.style.marginTop = cs.marginTop; w.style.marginBottom = cs.marginBottom; i.style.margin = '0'; i.style.width = '100%'; i.style.paddingRight = '50px'; i.style.boxSizing = 'border-box';
    i.parentNode.insertBefore(w, i); w.appendChild(i); w.appendChild(b);
    b.type = 'button'; b.className = 'auge'; b.textContent = '👁'; b.title = 'Passwort anzeigen'; b.setAttribute('aria-label', 'Passwort anzeigen');
    b.style.cssText = 'position:absolute;right:3px;top:50%;transform:translateY(-50%);width:44px;height:44px;min-height:0;border:0;border-radius:50%;background:transparent;font-size:18px;line-height:1;cursor:pointer;opacity:.85;padding:0;margin:0;color:inherit;box-shadow:none';
    b.addEventListener('mousedown', function (e) { e.preventDefault(); });
    b.onclick = function (e) { e.preventDefault(); e.stopPropagation(); var z = i.type === 'password'; i.type = z ? 'text' : 'password'; b.textContent = z ? '🙈' : '👁'; b.title = z ? 'Passwort verbergen' : 'Passwort anzeigen'; b.setAttribute('aria-label', b.title); i.focus(); };
    if (fokus) i.focus();
  }
  function scan() { document.querySelectorAll('input[type=password]').forEach(mach); }
  scan(); new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true });
  var S = { l: function (a, k) { try { return a().getItem(k); } catch (e) { return null; } }, s: function (a, k, v) { try { v == null ? a().removeItem(k) : a().setItem(k, v); } catch (e) { /* privat */ } } }, L = function () { return localStorage; }, K = function () { return sessionStorage; };
  window.OOC_BLEIB = {
    /* beim Start, bevor die App ihren Anmelde-Schluessel liest */
    start: function (k) { if (S.l(L, k + '_kurz') && !S.l(K, k + '_sitz')) { S.s(L, k, null); S.s(L, k + '_kurz', null); } },
    merken: function (k, ja) { S.s(L, k + '_kurz', ja ? null : '1'); S.s(K, k + '_sitz', ja ? null : '1'); }
  };
})();
