// front.js - the public front page: hero, rows of match cards, prize pool, games, teams, live alerts, sign-in state.
let liveSeen = new Set();

const allMatches = () => { const o = []; T.forEach((t) => { if (t.status === 'Draft') return; flat(t).forEach((x) => { if (x.m[0] !== 'BYE' && x.m[1] !== 'BYE') o.push({ t, x }); }); }); return o; };

function checkLive(notify) {
  const L = allMatches().filter((o) => o.x.m[4] === 'live'), keys = L.map((o) => o.t.id + ':' + o.x.ri + ':' + o.x.j), b = $('#liveBanner');
  if (L.length) { b.innerHTML = `<i class="live-dot"></i> LIVE NOW: <b>${L[0].x.m[0]} vs ${L[0].x.m[1]}</b>${L.length > 1 ? ' (+' + (L.length - 1) + ' more)' : ''}`; b.classList.remove('hide'); } else b.classList.add('hide');
  if (notify) keys.forEach((k, i) => {
    if (liveSeen.has(k)) return;
    toast('LIVE: ' + L[i].x.m[0] + ' vs ' + L[i].x.m[1]);
    try { if (window.Notification && Notification.permission === 'granted') new Notification('LIVE NOW', { body: L[i].x.m[0] + ' vs ' + L[i].x.m[1] }); } catch (e) {}
  });
  liveSeen = new Set(keys);
  if (!$('#front').classList.contains('hide')) renderFront();
}

function mcard(o) {
  const m = o.x.m, st = m[4] === 'live' ? 'live' : m[2] != null ? 'done' : 'next';
  return `<button class="mc ${st}" data-t="${o.t.id}" type="button"><span class="mc-top mono">${o.t.name} &middot; ${o.x.rn}</span>
    <span class="mc-row"><img class="lg" src="${logoOf(m[0])}" alt=""><b>${m[0]}</b><i>${m[2] ?? '-'}</i></span>
    <span class="mc-row"><img class="lg" src="${logoOf(m[1])}" alt=""><b>${m[1]}</b><i>${m[3] ?? '-'}</i></span>
    <span class="mc-tag mono">${st === 'live' ? '<i class="live-dot"></i>LIVE' : st === 'done' ? 'FINAL SCORE' : 'UP NEXT'}</span></button>`;
}
const rowHTML = (l, empty) => (l.length ? l.map(mcard).join('') : `<p class="note">${empty}</p>`);

function renderFront() {
  const A = allMatches(), live = A.filter((o) => o.x.m[4] === 'live'), up = A.filter((o) => o.x.m[2] == null && o.x.m[4] !== 'live' && known(o.x.m));
  const done = A.filter((o) => o.x.m[2] != null).sort((a, b) => (b.x.ri - a.x.ri) || ((b.x.m[5] || 0) - (a.x.m[5] || 0)));
  const f = live[0] || up[0] || done[0], kind = live[0] ? 'live' : up[0] ? 'next' : 'result';
  $('#featured').innerHTML = f ? `<div class="feat ${kind}"><span class="mono feat-k">${kind === 'live' ? '<i class="live-dot"></i> LIVE NOW' : kind === 'next' ? 'NEXT MATCH' : 'LATEST RESULT'} &middot; ${f.t.name} &middot; ${f.x.rn}</span>
    <div class="feat-vs"><div><img class="lgx" src="${logoOf(f.x.m[0])}" alt=""><b>${f.x.m[0]}</b></div><strong class="mono">${f.x.m[2] ?? 'VS'}${f.x.m[2] != null ? ' : ' + f.x.m[3] : ''}</strong><div><img class="lgx" src="${logoOf(f.x.m[1])}" alt=""><b>${f.x.m[1]}</b></div></div>
    <div class="feat-act"><button class="pill on" data-t="${f.t.id}" type="button">${kind === 'live' ? 'Watch live' : 'Open bracket'}</button><span class="chip mono">Prize pool ${money(prizePool())}</span></div></div>` : '<p class="note">No matches yet. A host can create a tournament from the dashboard.</p>';
  $('#rowLive').innerHTML = rowHTML(live, 'No match is live right now.');
  $('#rowUp').innerHTML = rowHTML(up.slice(0, 12), 'No upcoming matches yet.');
  $('#rowTop').innerHTML = rowHTML(done.slice(0, 10), 'Finished matches will show here.');
  $('#prizeBox').innerHTML = `<div class="pool"><span class="mono">TOTAL PRIZE POOL</span><b>${money(prizePool())}</b></div><div class="prizes">${REWARDS.slice(0, 6).map((r) => `<div class="prize"><span class="mono">${r.place}</span><b>${r.amount ? money(r.amount) : r.title}</b><small>${r.type}${r.sponsor ? ' &middot; ' + r.sponsor : ''}</small></div>`).join('')}</div><button class="pill" data-go="rewards" type="button">Manage rewards (hosts)</button>`;
  $('#teamsBox').innerHTML = TEAMS.slice(0, 12).map((t) => `<figure class="tt" title="${teamTip(t.name)}"><img src="${t.logo || teamLogo(t.name)}" alt=""><figcaption>${t.name}</figcaption></figure>`).join('');
}

function renderGames() {
  $('#gamesBox').innerHTML = GAME_GROUPS.map((g) => `<h4 class="gh mono">${g.title}</h4><div class="gcards">${g.games.map(([n, h]) => `<button class="gcard" type="button" data-game="${n}" data-genre="${g.genre}" data-hue="${h}" aria-label="${n}: view tournaments"><img src="${gameArt(n, g.genre, h)}" alt=""><span class="gview">View</span></button>`).join('')}</div>`).join('');
  const ic = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const why = [[ic('<path d="M4 5h6v4H4zM4 15h6v4H4zM14 10h6v4h-6zM10 7h2v10h-2M12 12h2"/>'), 'Automatic byes and seeding', 'Paste 4-16 team names. The bracket, byes and fair seeding are done for you.'], [ic('<circle cx="12" cy="12" r="2"/><path d="M7.5 7.5a6 6 0 0 0 0 9M16.5 7.5a6 6 0 0 1 0 9"/>'), 'Live results', 'Scores update on the Live screen, with a ticker and match alerts.'], [ic('<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>'), 'Follow your team', 'Players see their next match and when to report.'], [ic('<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>'), 'Projector mode', 'A full-screen view for the event hall.'], [ic('<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>'), 'Works on phones', 'Round tabs and stacked cards, no sideways scrolling.'], [ic('<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>'), 'Safe for hosts', 'Real Google sign-in, approved host emails, and a warning before results are reset.']];
  $('#whyBox').innerHTML = why.map(([i, t, d]) => `<div class="wcard"><span class="wi">${i}</span><h4>${t}</h4><p>${d}</p></div>`).join('');
}

function openMatch(id, view) {
  const s = session();
  if (!s) { toast('Sign in to open the dashboard.'); $('#auth').scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
  cur = T.find((t) => String(t.id) === String(id)) || cur; showApp(view || 'bracket');
}

const GENRE_INFO = {
  moba: ['MOBA', 'Five-versus-five team strategy: lanes, objectives and team fights.', ['moba']],
  shooter: ['Tactical and hero shooter', 'Round-based tactical gunplay and hero abilities.', ['shooter', 'fps', 'tactical']],
  br: ['Battle royale', 'Large lobbies where squads fight to be the last team standing.', ['battle royale', 'royale', 'br ']],
  sports: ['Sports, racing and fighting', 'Fast head-to-head matches, from car football to fighting games.', ['racing', 'sports', 'fighting']]
};
function openGame(name, genre, hue) {
  const gi = GENRE_INFO[genre], low = (x) => String(x).toLowerCase();
  const keys = [low(name)].concat(gi[2]);
  const ts = T.filter((t) => t.status !== 'Draft' && keys.some((k) => low(t.game).indexOf(k) >= 0));
  const evs = EVENTS.filter((e) => keys.some((k) => low(e.game).indexOf(k) >= 0));
  $('#gm-img').src = gameArt(name, genre, hue); $('#gm-img').alt = name;
  $('#gm-genre').textContent = gi[0]; $('#gm-title').textContent = name; $('#gm-sub').textContent = gi[1];
  const s = session(), host = s && s.role === 'host';
  let h = `<p class="gm-sec">Tournaments</p>` + (ts.length ? ts.map((t) => `<div class="gm-row"><b>${t.name}</b><small>${t.teams} teams &middot; ${t.status}</small><button class="pill on" data-opent="${t.id}" type="button">Open bracket</button></div>`).join('') : `<p class="note">No tournaments for ${name} yet.</p>`);
  h += `<p class="gm-sec">Open events</p>` + (evs.length ? evs.map((e) => `<div class="gm-row"><b>${e.name}</b><small>${e.date || 'Date to be announced'} &middot; ${e.slots} slots</small><button class="pill" data-evt="1" type="button">Register a team</button></div>`).join('') : `<p class="note">No open events for ${name} yet.</p>`);
  h += `<div class="gm-act"><span class="chip">Prize pool ${money(prizePool())}</span>${host ? `<button class="pill on" data-hostgame="${name}" type="button">Host a ${name} tournament</button>` : ''}</div>`;
  $('#gm-body').innerHTML = h; $('#gameModal').classList.remove('hide'); $('#gm-x').focus();
}
const closeGame = () => $('#gameModal').classList.add('hide');

function render() {
  const s = session();
  $('#auth').classList.toggle('hide', !!s);
  $('#welcomeBox').classList.toggle('hide', !s);
  $('#logout').classList.toggle('hide', !s); $('#who').classList.toggle('hide', !s);
  $('#signBtn').classList.toggle('hide', !!s); $('#openBtn').classList.toggle('hide', !s);
  if (s) {
    const av = /^https:\/\//.test(s.photo || '') ? `<img class="av" src="${s.photo.replace(/"/g, '')}" alt="" referrerpolicy="no-referrer"> ` : '';
    $('#who').innerHTML = `${av}<b>${s.user.replace(/[<>&"]/g, '')}</b> &middot; ${s.role.toUpperCase()}`;
    $('#wb-name').textContent = 'Welcome back, ' + s.user; $('#wb-role').textContent = s.role.toUpperCase() + ' ACCOUNT';
    $$('#welcomeBox [data-go="create"]').forEach((b) => b.classList.toggle('hide', s.role !== 'host'));
  }
  renderFront();
}

function initFront() {
  initAuth(() => render());
  $('#logout').onclick = () => { signOutAll(); toast('Logged out. GG!'); render(); showFront(); };
  $('#signBtn').onclick = () => { showFront(); $('#auth').scrollIntoView({ behavior: 'smooth', block: 'center' }); };
  $('#openBtn').onclick = () => showApp('list');
  ['#discordBtn', '#discordCta', '#discordFoot'].forEach((sel) => {
    const a = $(sel); if (!a) return; a.href = DISCORD_URL;
    a.addEventListener('click', (e) => { if (DISCORD_URL.indexOf('YOUR_INVITE') >= 0) { e.preventDefault(); toast('Add your Discord invite link in js/config.js'); } });
  });
  $('#alertsBtn').onclick = () => {
    if (!window.Notification) { toast('Your browser does not support alerts.'); return; }
    Notification.requestPermission().then((p) => toast(p === 'granted' ? 'Alerts on. You will be told when a match goes live (while this page is open).' : 'Alerts are blocked in your browser settings.'));
  };
  $('#gm-x').onclick = closeGame;
  $('#gameModal').addEventListener('click', (e) => {
    if (e.target.id === 'gameModal') { closeGame(); return; }
    const o = e.target.closest('[data-opent]'); if (o) { closeGame(); openMatch(o.dataset.opent); return; }
    if (e.target.closest('[data-evt]')) { closeGame(); const s = session(); if (!s) { toast('Sign in to register a team.'); $('#auth').scrollIntoView({ behavior: 'smooth', block: 'center' }); } else showApp('teams'); return; }
    const hg = e.target.closest('[data-hostgame]'); if (hg) { closeGame(); showApp('create'); $('#c-game').value = hg.dataset.hostgame; }
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeGame(); });
  $('#front').addEventListener('click', (e) => {
    const gc = e.target.closest('[data-game]'); if (gc) { openGame(gc.dataset.game, gc.dataset.genre, +gc.dataset.hue); return; }
    const m = e.target.closest('[data-t]'); if (m) { openMatch(m.dataset.t); return; }
    const g = e.target.closest('[data-go]'); if (!g) return;
    const s = session(); if (!s) { toast('Sign in first.'); return; }
    if (g.dataset.go === 'create' && s.role !== 'host') { toast('Host accounts only.'); return; }
    showApp(g.dataset.go);
  });
  renderGames(); render(); checkLive(false);
}
