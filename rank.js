// Rimewall ranks: for show only. Nothing in here changes a match. Progress is kept in this browser.
const Rank = (() => {
  const NAMES = ['Snow shoveler', 'Woodcutter', 'Wall hand', 'Gate watch', 'Torchbearer', 'Sentry', 'Mason', 'Bowman', 'Sergeant', 'Engineer', 'Captain', 'Wallwright', 'Frost warden', 'Siege master', 'Marshal', 'High mason', 'Lord of the gate', 'Winterbane', 'Kingsbane', 'Warden of the North'];
  const METAL = [['Iron', '#8b9499', '#16302f'], ['Bronze', '#c07f3e', '#2a1500'], ['Silver', '#d5dde1', '#1c2a30'], ['Gold', '#f2c230', '#2a1c00'], ['Ice', '#8fe6ff', '#06324a'], ['Ember', '#ff8a4f', '#3a0d00'], ['Amethyst', '#b58af0', '#210a45'], ['Emerald', '#5fd08a', '#04301a'], ['Aurora', '#ff7ad1', '#3a0530'], ['Obsidian', '#2b2f3a', '#ffd86b'], ['Crown', '#fff3b0', '#5a3d00']];
  const TOP = NAMES.length, MAXP = METAL.length - 1, need = r => 55 * (r - 1) * (r - 1); // xp for rank r: one Fair win is about four ranks at the start, twenty-five wins reach the top
  // Things worth bragging about. Each is earned once and gives 400 xp.
  const ACH = [
    ['win', 'The wall held', 'Win a match'],
    ['flawless', 'Not one life', 'Win without losing a life'],
    ['sky', 'Clear skies', 'Win without a flier getting through'],
    ['boss', 'Boss breaker', 'Win without a boss getting through'],
    ['goalie', 'Goalie', 'Win with the most saves on the team, 20 or more'],
    ['final', 'Final form', 'Own five towers in their final form at once'],
    ['strike', 'Shoulder to shoulder', 'One hundred team strikes in a match'],
    ['hard', 'Hard winter', 'Win on Hard or Brutal'],
    ['friend', 'Better together', 'Win a match with a friend'],
    ['banners', 'Every banner', 'Win with each of the five builders']];
  const KEY = 'rimewall.rank'; let st = { xp: 0, pr: 0, ach: {}, facs: [] };
  try { const q = JSON.parse(localStorage.getItem(KEY) || '{}'); st = { xp: Math.max(0, +q.xp || 0), pr: Math.min(MAXP, Math.max(0, q.pr | 0)), ach: q.ach && typeof q.ach === 'object' ? q.ach : {}, facs: Array.isArray(q.facs) ? q.facs.filter(Number.isInteger) : [] }; } catch { }
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch { } };
  const rankOf = xp => { let r = 1; while (r < TOP && xp >= need(r + 1)) r++; return r; };
  const info = (xp = st.xp, pr = st.pr) => { const r = rankOf(xp), a = need(r), b = r < TOP ? need(r + 1) : a; return { r, pr, name: NAMES[r - 1], metal: METAL[pr][0], xp, at: xp - a, of: b - a, top: r === TOP, part: r === TOP ? 1 : (xp - a) / (b - a) }; };
  const mark = () => [rankOf(st.xp), st.pr];
  // A shield in the metal of the prestige, with the rank on it. One star for each prestige.
  function badge(r, pr = 0, px = 22) {
    r = Math.min(TOP, Math.max(1, r | 0)); pr = Math.min(MAXP, Math.max(0, pr | 0)); const [, c, ink] = METAL[pr], band = Math.floor((r - 1) / 5), pips = Array.from({ length: band }, (_, i) => { const x = (12 + (i - (band - 1) / 2) * 4.4).toFixed(1); return `<path d="M${x} 4.3l1.8 2-1.8 2-1.8-2z" fill="${ink}"/>`; }).join(''); // one diamond for every five ranks
    return `<svg class="badge" width="${px}" height="${Math.round(px * 1.17)}" viewBox="0 0 24 28" aria-label="Rank ${r}${pr ? ', prestige ' + pr : ''}"><path d="M12 1L22.5 5v8.5c0 6.6-4.6 11.2-10.5 13.4C6.1 24.7 1.5 20.1 1.5 13.5V5z" fill="${c}" stroke="${ink}" stroke-width="1.6" stroke-linejoin="round"/><path d="M12 3.4L20.3 6.6v6.9c0 5.2-3.5 9-8.3 11z" fill="#ffffff" opacity=".22"/>${pips}<text x="12" y="${pr ? (band ? 17.6 : 16.5) : band ? 19.4 : 18}" text-anchor="middle" font-size="${band ? 10.5 : 12.5}" font-weight="800" font-family="Alegreya Sans,system-ui,sans-serif" fill="${ink}">${r}</text>${pr ? `<text x="12" y="23.6" text-anchor="middle" font-size="6" fill="${ink}">${pr > 3 ? '★' + pr : '★'.repeat(pr)}</text>` : ''}</svg>`;
  }
  const uri = (r, pr, px) => `url("data:image/svg+xml,${encodeURIComponent(badge(r, pr, px).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '))}")`;
  // What a finished match is worth. S is the match, seat the player's area. Nothing is given for a match the player did not build in.
  function award(S, seat) {
    const D = { easy: .6, normal: 1, hard: 1.5, brutal: 2 }[S.diff] || 1, won = !!(S.over && S.over.win), L = S.L || 40, beat = won ? L : Math.max(0, S.level - 1), mine = S.P.filter(p => Sim.runs(S, p.id, seat));
    const before = info(), id = `${S.seed}:${S.t}:${S.level}`; if (!mine.some(p => p.worth > 0) || S.o && S.o.demo || st.last === id) return { before, after: before, parts: [], fresh: [], gain: 0 };
    const parts = [[`${beat} ${beat === 1 ? 'level' : 'levels'} held`, Math.round(beat * 10 * D * 40 / L)]]; if (won) parts.push(['win', Math.round(400 * D)]);
    const kinds = Object.values(S.lost || {}).map(r => Sim.CREEPS[r.k]), owners = S.P.filter(p => Sim.owner(S, p.id) === p.id), saves = p => S.P.filter(q => Sim.owner(S, q.id) === p.id).reduce((a, q) => a + q.saves, 0), me = owners.find(p => p.id === Sim.owner(S, seat));
    if (won && !st.facs.includes(mine[0].fac)) st.facs.push(mine[0].fac);
    const got = { win: won, flawless: won && S.lives >= Sim.DIFF[S.diff].lives, sky: won && !kinds.some(k => k.air), boss: won && !kinds.some(k => k.boss), goalie: won && me && saves(me) >= 20 && owners.every(p => saves(p) <= saves(me)), final: S.towers.filter(t => t.lv >= Sim.MAXLV && Sim.runs(S, t.o, seat)).length >= 5, strike: (S.cracks || 0) >= 100, hard: won && (S.diff === 'hard' || S.diff === 'brutal'), friend: won && owners.filter(p => p.human).length >= 2, banners: st.facs.length >= Sim.FACTIONS.length };
    const fresh = ACH.filter(([k]) => got[k] && !st.ach[k]); for (const [k] of fresh) { st.ach[k] = Date.now(); parts.push([fresh.find(a => a[0] === k)[1], 400]); }
    const gain = parts.reduce((a, p) => a + p[1], 0); st.xp += gain; st.last = id; keep(); return { before, after: info(), parts, fresh, gain };
  }
  // At the top rank the ladder can be climbed again in the next metal.
  function prestige() { if (rankOf(st.xp) < TOP || st.pr >= MAXP) return false; st.pr++; st.xp = 0; keep(); return true; }
  return { ACH, NAMES, METAL, TOP, MAXP, info, mark, badge, uri, award, prestige, need, get state() { return st; } };
})();
if (typeof module !== 'undefined') module.exports = Rank;
