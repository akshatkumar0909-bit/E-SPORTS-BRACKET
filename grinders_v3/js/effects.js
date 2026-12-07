// effects.js - winner / loser effects: victory burst, glowing path, follow-the-path, champion moment.
// All animations are skipped when the user has "reduce motion" turned on.

const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// 1) Victory burst + 2) glowing trail into the next round (called after a result is saved)
function celebrate(r, j, wi) {
  const box = document.querySelector(`#br .mb[data-r='${r}'][data-j='${j}']`);
  if (!box) return;
  const row = box.querySelectorAll('.tm')[wi], last = r === cur.rounds.length - 1;
  if (!reduceMotion()) {
    box.classList.add('burst'); setTimeout(() => box.classList.remove('burst'), 1100);
    drawTrail(box, r, j);
  }
  if (last && row) setTimeout(() => champion(row.dataset.team, cur), reduceMotion() ? 0 : 900);
}

function drawTrail(box, r, j) {
  const next = document.querySelector(`#br .mb[data-r='${r + 1}'][data-j='${j >> 1}']`), host = $('#br');
  if (!next || !next.offsetParent || !box.offsetParent) return;
  const h = host.getBoundingClientRect(), a = box.getBoundingClientRect(), b = next.getBoundingClientRect();
  const x1 = a.right - h.left + host.scrollLeft, y1 = a.top + a.height / 2 - h.top + host.scrollTop;
  const x2 = b.left - h.left + host.scrollLeft, y2 = b.top + b.height / 2 - h.top + host.scrollTop;
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'trail'); svg.style.width = host.scrollWidth + 'px'; svg.style.height = host.scrollHeight + 'px';
  svg.innerHTML = `<path pathLength='1' d='M${x1} ${y1} H${(x1 + x2) / 2} V${y2} H${x2}'/>`;
  host.appendChild(svg);
  setTimeout(() => { next.classList.add('land'); setTimeout(() => next.classList.remove('land'), 900); }, 650);
  setTimeout(() => svg.remove(), 1500);
}

// 3) Follow the path: hover a team and all of its matches light up, the rest dims
function bindPath() {
  $('#br').querySelectorAll('.tm[data-team]').forEach((el) => {
    const n = el.dataset.team; if (n === 'TBD' || n === 'BYE') return;
    el.addEventListener('mouseenter', () => pathOn(n)); el.addEventListener('mouseleave', pathOff);
  });
}
function pathOn(n) {
  const br = $('#br'); br.classList.add('haspath');
  br.querySelectorAll('.mb').forEach((m) => { if ([...m.querySelectorAll('.tm')].some((t) => t.dataset.team === n)) m.classList.add('pth'); });
}
function pathOff() { const br = $('#br'); br.classList.remove('haspath'); br.querySelectorAll('.pth').forEach((m) => m.classList.remove('pth')); }

// 4) Champion moment: spotlight, falling crown, confetti
let confettiId = 0;
function confetti(on) {
  const cv = $('#confetti'), ctx = cv.getContext('2d'); cancelAnimationFrame(confettiId);
  if (!on) { ctx.clearRect(0, 0, cv.width, cv.height); return; }
  cv.width = innerWidth; cv.height = innerHeight;
  const cols = ['#ccff00', '#00f0ff', '#ffffff', '#ffd700'];
  const ps = Array.from({ length: 140 }, () => ({ x: Math.random() * cv.width, y: -Math.random() * cv.height, s: 4 + Math.random() * 6, v: 2 + Math.random() * 3, r: Math.random() * 6, vr: (Math.random() - .5) * .2, c: cols[Math.random() * 4 | 0] }));
  (function loop() {
    ctx.clearRect(0, 0, cv.width, cv.height);
    ps.forEach((p) => { p.y += p.v; p.r += p.vr; p.x += Math.sin(p.r); if (p.y > cv.height) p.y = -10; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c; ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * .6); ctx.restore(); });
    confettiId = requestAnimationFrame(loop);
  })();
}
function champion(name, t) {
  $('#co-team').textContent = name; $('#co-sub').textContent = t.name + (prizeLine() ? ' \u00b7 ' + prizeLine() : '');
  $('#champOverlay').classList.remove('hide'); $('#co-x').focus();
  confetti(!reduceMotion());
}
function closeChampion() { $('#champOverlay').classList.add('hide'); confetti(false); }
function initEffects() {   // called from app.js once $ and the page are ready
  $('#co-x').onclick = closeChampion;
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeChampion(); });
}
