'use strict';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';');
const SPIELE = [['kampf', 'Kabel Kombat', 'wins'], ['kart', 'Kabel Kart', 'pts'], ['zombies', 'Zombies', 'pts']];
let D = null, seite = 0, alt = '';
function malen() {
  if (!D) return;
  const baum = D.turnier && seite % 2, sieger = baum && D.turnier.at(-1)[0];
  const h = baum ? D.turnier.map((r, n) => `<section class="tu"><h2>${n === D.turnier.length - 1 ? 'Final' : n === D.turnier.length - 2 ? 'Semi-finals' : 'Round ' + (n + 1)}</h2><div class="alle">${r.map(s => `<div class="sp">${[0, 1].map(i => `<div class="${s[2] < 0 ? '' : s[2] === i ? 'wei' : 'aus'}">${s[i] ? esc(s[i]) : s[2] >= 0 ? '(free pass)' : '…'}</div>`).join('')}</div>`).join('')}</div></section>`).join('')
    : SPIELE.map(([k, n, e]) => `<section><h2>${n}</h2><ol>${D.liste[k].map((z, i) => `<li><em>${i + 1}</em>${/^data:image\/png;base64,/.test(z.bild) ? `<img src="${esc(z.bild)}" alt="">` : '<u></u>'}<span>${esc(z.name)}</span>${z.wert} ${z.wert === 1 && e === 'wins' ? 'win' : e}</li>`).join('') || '<li><span>Be the first!</span></li>'}</ol></section>`).join('');
  const l = baum && sieger[2] >= 0 ? '🏆 Winner: ' + sieger[sieger[2]] : D.text;
  if (h + l !== alt) { alt = h + l; document.querySelector('#t').innerHTML = h; document.querySelector('#l').textContent = l; }
}
/* Im Internet nur fuer angemeldete Geraete (Namen von Gaesten), im WLAN „Gaming“ fuer alle */
const NETZ = location.hostname.endsWith('github.io') ? 'https://script.google.com/macros/s/AKfycbyaWBpl5r15zo1fiaNOlAWwAo3I6nUwL5EoqW_i1iSXLGvbCC1D9nYrSeCem9sa3KR8vQ/exec' : window.MG_TEST || '';
async function holen() {
  if (NETZ && document.hidden) return;
  try {
    let token = ''; try { token = localStorage.getItem('gz_t') || ''; } catch { /* privat */ }
    const r = await (await fetch(NETZ || '/api', { method: 'POST', headers: NETZ ? {} : { 'Content-Type': 'application/json' }, body: JSON.stringify(NETZ ? { mg: 1, fn: 'tafel', a: {}, t: token } : { fn: 'tafel' }) })).json();
    if (r.login) { location.href = './'; return; }
    D = r.ok || D; malen();
  } catch { /* gleich noch einmal */ }
}
holen(); setInterval(holen, NETZ ? 10000 : 4000); setInterval(() => { seite++; malen(); }, 15000);
