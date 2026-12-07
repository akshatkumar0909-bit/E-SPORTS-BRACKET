// Run with:  node tests/bracket.test.js
// Loads js/bracket.js in an isolated context (no browser needed) and checks the PRD bracket rules.
const fs = require('fs'), vm = require('vm'), assert = require('assert');
const ctx = { $: () => ({ dataset: { role: 'host' } }), save() {}, console };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(__dirname + '/../js/bracket.js', 'utf8') + ';this.gen=gen;this.saveResult=saveResult;this.reset=reset;this.fmt=fmt;', ctx);
const { gen, saveResult, reset, fmt } = ctx;
let pass = 0;
const test = (name, fn) => { fn(); pass++; console.log('  ok  ' + name); };
const names = (n) => Array.from({ length: n }, (_, i) => 'T' + (i + 1));
const mk = (n, bestOf) => { const g = gen(names(n)); return { name: 'Cup', status: 'Live', bestOf: bestOf || '1/3', teams: n, rounds: g.rounds }; };

console.log('Bracket generation (FR-03, BR-02, BR-03)');
for (const n of [4, 5, 6, 7, 8, 9, 12, 13, 16]) {
  test(`${n} teams: size, byes, rounds, every team once`, () => {
    const g = gen(names(n)); let size = 2; while (size < n) size *= 2;
    assert.strictEqual(g.size, size); assert.strictEqual(g.byes, size - n);
    assert.strictEqual(g.rounds.length, Math.log2(size));
    const r1 = g.rounds[0][1].flatMap((m) => [m[0], m[1]]).filter((x) => x !== 'BYE');
    assert.deepStrictEqual(Array.from(r1).sort(), names(n).sort());
    assert.strictEqual(g.rounds[0][1].filter((m) => m[1] !== 'BYE').length, size / 2 - g.byes);
  });
}
test('12 teams: seeds 1-4 get byes and wait in round 2', () => {
  const g = gen(names(12)), r1 = g.rounds[0][1];
  ['T1', 'T2', 'T3', 'T4'].forEach((t) => assert.ok(r1.some((m) => m[0] === t && m[1] === 'BYE')));
  const r2 = g.rounds[1][1].flatMap((m) => [m[0], m[1]]);
  ['T1', 'T2', 'T3', 'T4'].forEach((t) => assert.ok(r2.includes(t)));
});
test('16 teams: standard pairs 1v16, 8v9, 4v13, 5v12, 2v15, 7v10, 3v14, 6v11', () => {
  const pairs = Array.from(gen(names(16)).rounds[0][1].map((m) => m[0] + 'v' + m[1]));
  assert.deepStrictEqual(pairs, ['T1vT16', 'T8vT9', 'T4vT13', 'T5vT12', 'T2vT15', 'T7vT10', 'T3vT14', 'T6vT11']);
});
test('seeds 1 and 2 are in opposite halves (can only meet in the final)', () => {
  const r1 = gen(names(16)).rounds[0][1], idx = (t) => r1.findIndex((m) => m[0] === t || m[1] === t);
  assert.ok(idx('T1') < 4 && idx('T2') >= 4);
});

console.log('Score rules (FR-08, BR-05)');
test('no draws', () => { const t = mk(8); assert.match(saveResult(t, 0, 0, 5, 5), /No draws/); });
test('Bo1 accepts any clear winner', () => { const t = mk(8); assert.strictEqual(saveResult(t, 0, 0, 13, 9), null); });
test('Bo3 final must be 2-0 or 2-1', () => {
  const t = mk(4); assert.strictEqual(fmt(t, 1), 3); assert.strictEqual(fmt(t, 0), 1);
  assert.match(saveResult(t, 1, 0, 3, 1), /2-0 or 2-1/); assert.match(saveResult(t, 1, 0, 1, 1), /No draws/);
});
test('negative or missing scores rejected', () => { const t = mk(8); assert.ok(saveResult(t, 0, 0, -1, 3)); assert.ok(saveResult(t, 0, 0, NaN, 3)); });

console.log('Advancing and editing (FR-09, FR-10, FR-11, BR-04, BR-07, BR-08)');
test('winner moves into the next round', () => {
  const t = mk(8); saveResult(t, 0, 0, 13, 9); assert.strictEqual(t.rounds[1][1][0][0], t.rounds[0][1][0][0]);
  saveResult(t, 0, 1, 7, 13); assert.strictEqual(t.rounds[1][1][0][1], t.rounds[0][1][1][1]);
});
test('editing a winner resets later matches it reached and counts them', () => {
  const t = mk(8); saveResult(t, 0, 0, 13, 1); saveResult(t, 0, 1, 13, 1); saveResult(t, 1, 0, 13, 2);
  assert.strictEqual(t.rounds[2][1][0][0], 'T1');
  const clone = JSON.parse(JSON.stringify(t)); assert.strictEqual(reset(clone, 0, 0), 1);
  saveResult(t, 0, 0, 2, 13);
  assert.strictEqual(t.rounds[1][1][0][2], null);           // quarter/semi match wiped
  assert.strictEqual(t.rounds[2][1][0][0], 'TBD');          // team removed from the final slot
  assert.strictEqual(t.rounds[1][1][0][0], t.rounds[0][1][0][1]); // new winner moved in
});
test('same winner, new score: nothing is reset', () => {
  const t = mk(8); saveResult(t, 0, 0, 13, 1); saveResult(t, 0, 1, 13, 1); saveResult(t, 1, 0, 13, 2);
  saveResult(t, 0, 0, 13, 5); assert.strictEqual(t.rounds[1][1][0][2], 13);
});
test('saving the final completes the tournament', () => {
  const t = mk(4); saveResult(t, 0, 0, 13, 1); saveResult(t, 0, 1, 13, 1);
  assert.strictEqual(saveResult(t, 1, 0, 2, 1), null); assert.strictEqual(t.status, 'Completed');
});
test('viewers cannot save results (FR-16)', () => {
  const c2 = { $: () => ({ dataset: { role: 'viewer' } }), save() {} }; vm.createContext(c2);
  vm.runInContext(fs.readFileSync(__dirname + '/../js/bracket.js', 'utf8') + ';this.gen=gen;this.saveResult=saveResult;', c2);
  const g = c2.gen(names(8)); assert.match(c2.saveResult({ rounds: g.rounds }, 0, 0, 13, 1), /Host accounts only/);
});
console.log(`\n${pass} tests passed`);
