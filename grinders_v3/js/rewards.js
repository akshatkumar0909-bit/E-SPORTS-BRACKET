// rewards.js - prizes (the host adds them, everyone sees them). Saved in localStorage ('eb_rewards').
const lsGet = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch (e) { return d; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

let REWARDS = lsGet('eb_rewards', null) || [
  { id: 'r1', place: '1st Place', type: 'Cash', amount: 25000, title: 'Champions prize', sponsor: 'GRINDERS' },
  { id: 'r2', place: '2nd Place', type: 'Cash', amount: 15000, title: 'Runner-up prize', sponsor: 'GRINDERS' },
  { id: 'r3', place: '3rd Place', type: 'Cash', amount: 10000, title: 'Third place prize', sponsor: 'GRINDERS' },
  { id: 'r4', place: 'MVP', type: 'Merch', amount: 0, title: 'Gaming headset', sponsor: 'Partner' }
];
const money = (n) => '\u20b9' + Number(n).toLocaleString('en-IN');
const prizePool = () => REWARDS.reduce((s, r) => s + (Number(r.amount) || 0), 0);
const prizeLine = () => { const r = REWARDS[0]; return r ? 'Prize: ' + (r.amount ? money(r.amount) : r.title) : ''; };
const rwOpts = (a) => a.map((x) => `<option>${x}</option>`).join('');

function renderRewards() {
  const host = $('body').dataset.role === 'host';
  $('#pool').textContent = money(prizePool());
  let h = '';
  if (host) h += `<div class="panel pad"><h3 class="lh">Add a reward</h3><div class="rwform">
    <select id="rw-place" aria-label="Position">${rwOpts(['1st Place', '2nd Place', '3rd Place', '4th Place', 'MVP', 'Best Newcomer', 'Participation'])}</select>
    <select id="rw-type" aria-label="Type">${rwOpts(['Cash', 'Trophy', 'Merch', 'Certificate', 'Other'])}</select>
    <input id="rw-amount" type="number" min="0" max="10000000" placeholder="Amount in rupees (0 if not cash)" aria-label="Amount">
    <input id="rw-title" maxlength="40" placeholder="Reward title (e.g. Gaming headset)" aria-label="Title">
    <input id="rw-sponsor" maxlength="30" placeholder="Sponsor (optional)" aria-label="Sponsor">
    <button class="btn" id="rw-add" type="button">Add reward</button></div><p class="err" id="rw-err"></p></div>`;
  h += `<div class="prizes big">${REWARDS.map((r) => `<div class="prize"><span class="mono">${r.place}</span><b>${r.amount ? money(r.amount) : r.title}</b><small>${r.title} &middot; ${r.type}${r.sponsor ? ' &middot; ' + r.sponsor : ''}</small>${host ? `<button class="pill danger" data-rd="${r.id}" type="button">Delete</button>` : ''}</div>`).join('') || '<p class="note">No rewards yet.</p>'}</div>`;
  $('#rw-body').innerHTML = h;
  if (host) {
    $('#rw-add').onclick = () => {
      if ($('body').dataset.role !== 'host') return;
      const title = clean($('#rw-title').value), amt = parseInt($('#rw-amount').value || '0', 10), errs = [];
      if (title.length < 2) errs.push('Enter a reward title (2-40 characters).');
      if (!Number.isInteger(amt) || amt < 0 || amt > 10000000) errs.push('Amount must be 0 to 10,000,000.');
      $('#rw-err').innerHTML = errs.join('<br>'); if (errs.length) return;
      REWARDS.push({ id: 'r' + Date.now(), place: $('#rw-place').value, type: $('#rw-type').value, amount: amt, title, sponsor: clean($('#rw-sponsor').value) });
      lsSet('eb_rewards', REWARDS); toast('Reward added'); renderRewards(); if (window.renderFront) renderFront();
    };
    $$('[data-rd]').forEach((b) => b.onclick = () => {
      if (!confirm('Delete this reward?')) return;
      REWARDS = REWARDS.filter((r) => r.id !== b.dataset.rd); lsSet('eb_rewards', REWARDS); renderRewards(); if (window.renderFront) renderFront();
    });
  }
}
