// teams.js - team registration (logo + players), open events, host approval, and the player bracket.
let TEAMS = lsGet('eb_teams', null) || [
  { id: 's1', name: 'Team Nova', captain: 'NovaX', players: ['NovaX', 'Lyra', 'Kairo', 'Zen', 'Rhea'], sub: 'Ash' },
  { id: 's2', name: 'Byte Wolves', captain: 'Fenrir', players: ['Fenrir', 'Kilo', 'Jinx', 'Rook', 'Vega'], sub: '' },
  { id: 's3', name: 'Iron Owls', captain: 'Hoot', players: ['Hoot', 'Talon', 'Ember', 'Quill', 'Sable'], sub: '' },
  { id: 's4', name: 'Apex Squad', captain: 'Vortex', players: ['Vortex', 'Blaze', 'Nyx', 'Orion', 'Pike'], sub: 'Moss' },
  { id: 's5', name: 'Delta Five', captain: 'Dax', players: ['Dax', 'Mira', 'Cobalt', 'Wren', 'Trace'], sub: '' },
  { id: 's6', name: 'Storm Unit', captain: 'Bolt', players: ['Bolt', 'Gale', 'Rune', 'Flint', 'Sage'], sub: '' }
];
let EVENTS = lsGet('eb_events', null) || [{ id: 'e1', name: 'GRINDERS Open Cup', game: 'Valorant', slots: 16, date: '2026-12-20', regs: [] }];
const saveTeams = () => lsSet('eb_teams', TEAMS), saveEvents = () => lsSet('eb_events', EVENTS);
const findTeam = (n) => TEAMS.find((t) => t.name.toLowerCase() === String(n).toLowerCase());
const myTeam = () => { const s = session(); return s ? TEAMS.find((t) => t.uid === s.uid) : null; };
const logoOf = (n) => { const t = findTeam(n); return (t && t.logo) || teamLogo(n); };
const logoImg = (n) => (n === 'TBD' || n === 'BYE' ? '' : `<img class='lg' src='${logoOf(n)}' alt=''>`);
const teamTip = (n) => { const t = findTeam(n); return t ? ('Captain ' + t.captain + '. Players: ' + t.players.join(', ') + (t.sub ? '. Sub: ' + t.sub : '')).replace(/"/g, '') : ''; };

let teamTab = 'my', draftLogo = null;
function renderTeams() {
  const tabs = [['my', 'My Team'], ['all', 'All Teams'], ['events', 'Events'], ['bracket', 'My Bracket']];
  $('#tm-tabs').innerHTML = tabs.map(([k, l]) => `<button class="pill${k === teamTab ? ' on' : ''}" data-tt="${k}" type="button">${l}</button>`).join('');
  $$('#tm-tabs [data-tt]').forEach((b) => b.onclick = () => { teamTab = b.dataset.tt; renderTeams(); });
  ({ my: tabMy, all: tabAll, events: tabEvents, bracket: tabBracket })[teamTab]();
}

function tabMy() {
  const role = $('body').dataset.role, t = myTeam(), box = $('#tm-body');
  if (role === 'viewer') { box.innerHTML = '<div class="panel pad">Viewers can browse teams. Sign in as a <b>Player</b> to register your own team.</div>'; return; }
  draftLogo = (t && t.logo) || null;
  const p = (t && t.players) || [];
  box.innerHTML = `<div class="panel pad tmform">
    <div class="lgbox"><img id="tm-prev" src="${draftLogo || teamLogo((t && t.name) || 'Team')}" alt="Team logo preview"><label class="pill on filebtn">Upload logo<input id="tm-logo" type="file" accept="image/*" hidden></label></div>
    <label for="tm-name">Team name</label><input id="tm-name" maxlength="24" value="${t ? t.name : ''}">
    <label for="tm-cap">Captain</label><input id="tm-cap" maxlength="24" value="${t ? t.captain : ''}">
    ${[0, 1, 2, 3, 4].map((i) => `<label for="tm-p${i}">Player ${i + 1}</label><input id="tm-p${i}" maxlength="24" value="${p[i] || ''}">`).join('')}
    <label for="tm-sub">Substitute (optional)</label><input id="tm-sub" maxlength="24" value="${(t && t.sub) || ''}">
    <p class="err" id="tm-err" aria-live="polite"></p>
    <button class="btn" id="tm-save" type="button">${t ? 'Update team' : 'Register team'}</button>${t ? '<button class="btn ghost danger" id="tm-del" type="button">Delete team</button>' : ''}</div>`;
  $('#tm-logo').onchange = (e) => {
    const f = e.target.files[0]; if (!f) return;
    if (f.size > 3e6) { $('#tm-err').textContent = 'Logo must be under 3 MB.'; return; }
    const r = new FileReader();
    r.onload = () => { const im = new Image(); im.onload = () => {
      const c = document.createElement('canvas'); c.width = c.height = 96; const s = Math.min(im.width, im.height);
      c.getContext('2d').drawImage(im, (im.width - s) / 2, (im.height - s) / 2, s, s, 0, 0, 96, 96);
      draftLogo = c.toDataURL('image/jpeg', .82); $('#tm-prev').src = draftLogo; }; im.src = r.result; };
    r.readAsDataURL(f);
  };
  $('#tm-save').onclick = () => {
    const s = session(), name = clean($('#tm-name').value), cap = clean($('#tm-cap').value), sub = clean($('#tm-sub').value);
    const pl = [0, 1, 2, 3, 4].map((i) => clean($('#tm-p' + i).value)).filter(Boolean), errs = [];
    if (name.length < 2 || name.length > 24) errs.push('Team name must be 2-24 characters.');
    if (TEAMS.some((x) => x.name.toLowerCase() === name.toLowerCase() && x.uid !== s.uid)) errs.push('That team name is already taken.');
    if (!cap) errs.push('Add a captain.');
    if (pl.length < 2) errs.push('Add at least 2 players.');
    $('#tm-err').innerHTML = errs.join('<br>'); if (errs.length) return;
    const obj = { id: t ? t.id : 'tm' + Date.now(), uid: s.uid, name, captain: cap, players: pl, sub, logo: draftLogo };
    if (t) TEAMS[TEAMS.indexOf(t)] = obj; else TEAMS.push(obj);
    saveTeams(); toast('Team saved: ' + name); renderTeams(); if (window.renderFront) renderFront();
  };
  if (t) $('#tm-del').onclick = () => {
    if (!confirm('Delete your team?')) return;
    TEAMS = TEAMS.filter((x) => x !== t); EVENTS.forEach((e) => { e.regs = e.regs.filter((r) => r.teamId !== t.id); });
    saveTeams(); saveEvents(); renderTeams(); if (window.renderFront) renderFront();
  };
}

function tabAll() {
  $('#tm-body').innerHTML = `<div class="tgrid">${TEAMS.map((t) => `<div class="tcard"><img class="lgx" src="${t.logo || teamLogo(t.name)}" alt=""><div><h3>${t.name}</h3><p class="mono">CAPTAIN ${t.captain}</p><p>${t.players.join(' &middot; ')}${t.sub ? ' &middot; sub: ' + t.sub : ''}</p></div></div>`).join('')}</div>`;
}

function tabEvents() {
  const host = $('body').dataset.role === 'host', mt = myTeam(), box = $('#tm-body');
  let h = '';
  if (host) h += `<div class="panel pad"><h3 class="lh">New event (open for team registration)</h3><div class="evform"><input id="ev-name" placeholder="Event name" maxlength="40" aria-label="Event name"><input id="ev-game" placeholder="Game" maxlength="30" aria-label="Game"><input id="ev-slots" type="number" min="4" max="16" value="16" aria-label="Slots"><input id="ev-date" type="date" aria-label="Date"><button class="btn" id="ev-add" type="button">Add event</button></div><p class="err" id="ev-err"></p></div>`;
  h += EVENTS.map((ev) => {
    const ok = ev.regs.filter((r) => r.status === 'approved').length, mine = mt && ev.regs.find((r) => r.teamId === mt.id);
    let body = '';
    if (host) body = ev.regs.map((r) => { const t = TEAMS.find((x) => x.id === r.teamId); if (!t) return ''; return `<div class="reg"><img class="lg" src="${t.logo || teamLogo(t.name)}" alt=""><b>${t.name}</b><span class="mono st-${r.status}">${r.status.toUpperCase()}</span>${r.status === 'pending' ? `<button class="pill on" data-ap="${ev.id}|${t.id}|approved" type="button">Approve</button><button class="pill danger" data-ap="${ev.id}|${t.id}|rejected" type="button">Reject</button>` : ''}</div>`; }).join('') || '<p class="note">No registrations yet.</p>';
    else body = mine ? `<p class="mono st-${mine.status}">Your team: ${mine.status.toUpperCase()}</p>` : (mt ? `<button class="pill on" data-join="${ev.id}" type="button">Join with ${mt.name}</button>` : '<p class="note">Register your team (My Team tab) to join.</p>');
    return `<div class="panel pad evcard"><div class="head"><div><h3>${ev.name}</h3><p class="mono note">${ev.game} &middot; ${ev.date || 'date TBA'} &middot; ${ok}/${ev.slots} approved</p></div>${host ? `<div class="acts"><button class="btn ghost" data-mk="${ev.id}" type="button">Create bracket from approved (${ok})</button><button class="pill danger" data-evd="${ev.id}" type="button">Delete</button></div>` : ''}</div>${body}</div>`;
  }).join('') || '<p class="note">No events yet.</p>';
  box.innerHTML = h;
  if (host) $('#ev-add').onclick = () => {
    const name = clean($('#ev-name').value), slots = parseInt($('#ev-slots').value, 10), errs = [];
    if (name.length < 2) errs.push('Enter an event name.'); if (!(slots >= 4 && slots <= 16)) errs.push('Slots must be 4 to 16.');
    $('#ev-err').innerHTML = errs.join('<br>'); if (errs.length) return;
    EVENTS.push({ id: 'e' + Date.now(), name, game: clean($('#ev-game').value) || 'Open game', slots, date: $('#ev-date').value, regs: [] });
    saveEvents(); tabEvents();
  };
  box.onclick = (e) => {
    const b = e.target.closest('button'); if (!b) return; const role = $('body').dataset.role;
    if (b.dataset.join && mt) { const ev = EVENTS.find((x) => x.id === b.dataset.join); if (ev && !ev.regs.some((r) => r.teamId === mt.id)) { ev.regs.push({ teamId: mt.id, status: 'pending' }); saveEvents(); toast('Join request sent. Waiting for the host.'); tabEvents(); } }
    if (role !== 'host') return;
    if (b.dataset.ap) { const [eid, tid, st] = b.dataset.ap.split('|'), ev = EVENTS.find((x) => x.id === eid), r = ev && ev.regs.find((x) => x.teamId === tid);
      if (r) { if (st === 'approved' && ev.regs.filter((x) => x.status === 'approved').length >= ev.slots) { toast('This event is full.'); return; } r.status = st; saveEvents(); tabEvents(); } }
    if (b.dataset.evd && confirm('Delete this event?')) { EVENTS = EVENTS.filter((x) => x.id !== b.dataset.evd); saveEvents(); tabEvents(); }
    if (b.dataset.mk) { const ev = EVENTS.find((x) => x.id === b.dataset.mk), names = ev.regs.filter((r) => r.status === 'approved').map((r) => (TEAMS.find((t) => t.id === r.teamId) || {}).name).filter(Boolean);
      if (names.length < 4) { toast('Approve at least 4 teams first.'); return; }
      $('#c-teams').value = names.join('\n'); $('#c-name').value = ev.name; $('#c-game').value = ev.game; go('create'); toast('Teams filled in. Press Generate bracket.'); }
  };
}

function tabBracket() {
  const mt = myTeam(), box = $('#tm-body');
  if (!mt) { box.innerHTML = '<div class="panel pad">Register your team first (My Team tab).</div>'; return; }
  const ts = T.filter((t) => t.status !== 'Draft' && t.rounds.length && flat(t).some((x) => x.m[0] === mt.name || x.m[1] === mt.name));
  if (!ts.length) { box.innerHTML = `<div class="panel pad"><b>${mt.name}</b> is not in a bracket yet. Join an open event in the Events tab; the host builds the bracket from approved teams.</div>`; return; }
  const t = ts[ts.length - 1], prev = cur; cur = t;
  box.innerHTML = `<div class="head"><div><h3>${t.name}</h3><p class="mono note">${mt.name}: your path is highlighted</p></div></div><div class="panel bracket pbr haspath" id="pbr">${colsHTML(t.rounds, 0).join('')}</div>`;
  cur = prev;
  $$('#pbr .mb').forEach((m) => { if ([...m.querySelectorAll('.tm')].some((x) => x.dataset.team === mt.name)) m.classList.add('pth'); });
}
