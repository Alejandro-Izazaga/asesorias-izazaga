/* =================================================================
   Asesorías Izazaga — utilidades compartidas por todas las páginas
   (WhatsApp, formato de moneda, logo-fractal, menú, botón flotante).
   Cárgalo con <script src="assets/nucleo.js"></script> antes del
   script propio de cada página.
   ================================================================= */
const WA_NUM = "525510307462";   // lada de país (52) + número, sin espacios ni signos
const wa = t => "https://wa.me/" + WA_NUM + "?text=" + encodeURIComponent(t);

const $ = s => document.querySelector(s);
const fmt = n => n.toLocaleString('es-MX', { maximumFractionDigits: 2 });
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* Años de experiencia: suman uno cada 17 de enero (inicio: 17 de enero de 2023) */
const aniosExp = () => { const n = new Date(); return n.getFullYear() - 2023 - (n < new Date(n.getFullYear(), 0, 17) ? 1 : 0); };
const EXP_TXT = '+' + aniosExp() + ' años';

/* ===== Triángulo de Sierpinski (logo + fondo del hero) ===== */
function sierp(x, y, s, d, out) {
  if (!d) { out.push([x, y, s]); return; }
  const h = s / 2;
  sierp(x, y, h, d - 1, out); sierp(x + h, y, h, d - 1, out); sierp(x + h / 2, y - h * .866025, h, d - 1, out);
}
const triPath = ([x, y, s]) => `M${x.toFixed(2)} ${y.toFixed(2)}h${s.toFixed(2)}l${(-s / 2).toFixed(2)} ${(-s * .866025).toFixed(2)}z`;
function dibujarFractal() {
  const fg = $('#fractal-g');
  if (fg) {
    const t = []; sierp(1, 87, 98, 5, t);
    fg.innerHTML = t.map((p, i) => `<path d="${triPath(p)}" style="animation-delay:${i * 6}ms"/>`).join('');
  }
  const l = []; sierp(1, 90, 98, 3, l);
  const svg = `<svg viewBox="0 0 100 92" width="100%" height="100%" fill="currentColor" aria-hidden="true"><path d="${l.map(triPath).join('')}"/></svg>`;
  document.querySelectorAll('.js-logo').forEach(e => e.innerHTML = svg);
}

/* ===== Botón flotante de WhatsApp: aparece al hacer scroll ===== */
function iniciarBotonFlotante() {
  const f = document.querySelector('.wa-float'); if (!f) return;
  const t = () => f.classList.toggle('off', window.scrollY < 500);
  t(); window.addEventListener('scroll', t, { passive: true });
}

/* ===== Menú y arranque común a toda página ===== */
function iniciarMenu() {
  const btn = $('#menu-btn'), menu = $('#menu');
  if (!btn || !menu) return;
  const set = o => { menu.classList.toggle('open', o); btn.setAttribute('aria-expanded', o); };
  btn.addEventListener('click', e => { e.stopPropagation(); set(!menu.classList.contains('open')); });
  menu.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
  document.addEventListener('click', e => { if (!menu.contains(e.target)) set(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
}

document.addEventListener('DOMContentLoaded', () => {
  iniciarBotonFlotante();
  iniciarMenu();
  dibujarFractal();
  const ae = $('#anios-exp'); if (ae) ae.textContent = EXP_TXT;
  document.querySelectorAll('[data-wa]').forEach(a => { a.href = wa(a.dataset.wa); });
});
