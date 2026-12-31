'use strict';
/* Levels: hand-made first three, then built from 5x5 pieces so every seed gives a different, always solvable map.
   cells: 0 floor, 1 tall (blocks walking and sight), 2 low (blocks walking only), 3 hiding spot, 4 pool/pit (blocks walking only) */
const PIECES = [
  '...../.##../.##../....o/.....', '...../.#.#./...../.#.#./.....', '..#../..#../...../o.##./.....', '...../.WWW./.W.../.W.b./.....', '...../.WWW./...../.WWW./.....', '...../.oo../...#./.b.#./.....',
  '.W.../.W.#./.W.../.WWW./.....', '...../##.##/...../.x.b./.....', '...../.www./.www./...../..#..', '...../.#.../.##../..#../.....', 'WW.WW/W...W/...../W...W/WW.WW', '...../..#../.###./..#../.....',
  '...../.b.#./.b.#./.b.../.....', '...../.#x#./...../.o.o./.....', '...../.WW../....W/.WW.W/.....', '...../...../.ooo./...b./.....', '#..../#.##./....#/.##.#/.....', '...../.ww#./.ww#./....b/.....', '...../.###./...../.b.x./.....', '..W../..W../.WWW./...../b...b',
  '...../.WWWW/...../WWWW./.....', '...../.#.b./.#.../...#./.b.#.', 'WW.../...##/.b.##/WW.../...x.', '...../.o#o./.#b#./.o.o./.....'
];
const HAND = {
  1: { map: ['.........', '.........', '..##.##..', '.........', '.........', '.##...##.', '.........', '....#....', '.b..#..b.', '.........', '.........'], start: [4, 10], foes: [['guard', 4, 6, 0], ['guard', 2, 3, 0, [[2, 3], [6, 3]]], ['guard', 4, 0, 0, [[4, 0], [8, 0], [0, 0]]]] },
  2: { map: ['.........', '.WWW.##..', '.W.......', '.W.b..##.', '.........', '##.##....', '......b..', '..##.....', '.....##..', '.b.......', '....o....', '.........'], start: [4, 11], foes: [['guard', 3, 8, 0, [[3, 8], [8, 8]]], ['guard', 7, 4, 0, [[7, 4], [1, 4]]], ['guard', 4, 2, 0, [[4, 2], [8, 2], [8, 0], [0, 0]]], ['guard', 0, 7, 0, [[0, 7], [0, 4]]]] },
  3: { map: ['...........', '.##..W..##.', '.##..W..##.', '.....W.....', '...........', '.b.WWWWW.b.', '...........', '.##.....##.', '....ooo....', '.#.......#.', '.#..b.x..#.', '...........', '...........'], start: [5, 12], foes: [['guard', 3, 9, 0, [[3, 9], [7, 9]]], ['dog', 5, 7, 0, [[2, 6], [8, 6]]], ['guard', 1, 4, 0, [[1, 4], [9, 4]]], ['guard', 4, 1, 0, [[3, 0], [3, 3]]], ['guard', 7, 3, 0, [[7, 3], [7, 0], [10, 0]]], ['guard', 9, 6, 0, [[9, 6], [9, 9]]], ['rifle', 5, 6, 0, [[5, 6], [1, 6]]]] }
};
const Level = {
  /* every world has its own way of building a map. g: size step 0..3 */
  maps: {
    grid(w, h, c) { return Array.from({ length: h }, () => Array(w).fill(c || '.')); },
    rect(m, x, y, w, h, c) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (m[j] && m[j][i] !== undefined) m[j][i] = c; },
    // long container lanes, broken by gaps; conveyor belts run down some of them
    docks(R, ri, pick, L, g) {
      const lanes = 3 + (g > 1 ? 1 : 0), w = lanes * 3 + 1, h = 12 + g * 3, m = this.grid(w, h); let last = -1;
      for (let k = 0; k < lanes; k++) { const x = 1 + k * 3; let y = ri(0, 1); while (y < h - 2) { const n = pick([2, 4, 4, 6]); if (R() < .82) { this.rect(m, x, y, R() < .72 ? 1 : 2, Math.min(n, h - 2 - y), '#'); } else { this.rect(m, x, y, 2, 1, 'o'); if (R() < .5) m[Math.min(h - 3, y + 2)][x] = pick(['x', 'b']); } y += n + ri(1, 2); } }
      const lx = ri(0, lanes) * 3; if (L > 1) { const y0 = ri(1, 3), n = ri(5, h - 5), d = R() < .5 ? 'v' : '^'; for (let y = y0; y < Math.min(h - 2, y0 + n); y++) if (m[y][lx] === '.') m[y][lx] = d; }
      for (let i = 0; i < 2 + g; i++) { const x = ri(0, w - 1), y = ri(1, h - 4); if (m[y][x] === '.') m[y][x] = pick(['b', 'b', 'x']); } return m;
    },
    // separate roofs over a drop, joined by narrow bridges and jump pads
    city(R, ri, pick, L, g) {
      const cw = 2 + (g > 1 ? 1 : 0), ch = 2 + (g > 0 ? 1 : 0), S = 5, w = cw * S + cw - 1, h = ch * S + ch - 1, m = this.grid(w, h, 'w'), F = ['...../.#.#./...../.o.#./.....', '...../.##../...../..##./.....', '#..../..o../.#.#./...../....#', '...../.WWW./.W.b./...../..o..', '.b.../...#./.#.#./.#.../.....', '...../.o.o./..#../.o.x./.....', '...../..##./.b.../.##../.....'];
      for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) { let p = pick(F).split('/').map(r => r.split('')); if (R() < .5) p = p.map(r => r.reverse()); if (R() < .5) p.reverse(); const ox = i * (S + 1), oy = j * (S + 1); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) m[oy + y][ox + x] = p[y][x]; }
      for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) { const ox = i * (S + 1), oy = j * (S + 1); if (i < cw - 1) { const y = oy + pick([0, 2, 4]); m[y][ox + S] = '.'; m[y][ox + S - 1] = m[y][ox + S + 1] = '.'; } if (j < ch - 1) { const x = ox + pick([0, 2, 4]); m[oy + S][x] = '.'; m[oy + S - 1][x] = m[oy + S + 1][x] = '.'; } }
      return m;
    },
    // left and right mirror each other around a stone path; ponds and wide grass
    shrine(R, ri, pick, L, g) {
      const hw = 5 + (g > 1 ? 1 : 0), w = hw * 2 + 1, h = 13 + g * 3, m = this.grid(w, h), put = (x, y, a, b, c) => { this.rect(m, x, y, a, b, c); this.rect(m, w - x - a, y, a, b, c); };
      for (let y = 1; y < h - 3;) { const k = ri(0, 4); if (k === 0) { put(1, y, 3, 2, 'b'); y += 3; } else if (k === 1) { put(1, y, 3, 1, 'W'); put(1, y + 1, 1, 2, 'W'); if (R() < .6) put(3, y + 2, 1, 1, '#'); y += 4; } else if (k === 2) { put(2, y, 2, 2, 'w'); put(0, y, 1, 1, 'o'); y += 3; } else if (k === 3) { put(1, y, 2, 1, '#'); put(4, y + 1, 1, 1, 'o'); y += 3; } else { put(0, y, hw - 2, 1, 'W'); put(hw - 1, y + 1, 1, 1, 'b'); y += 3; } }
      const c = hw, y = ri(2, 4); this.rect(m, c - 1, y, 3, 1, pick(['#', 'w', 'W'])); if (h > 14) this.rect(m, c, y + 5, 1, 2, pick(['#', 'b'])); return m;
    },
    // canyon: rocks grown at random, one walled fort in the middle of it
    desert(R, ri, pick, L, g) {
      const w = 11 + g * 2, h = 13 + g * 2; let m = this.grid(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (R() < .36) m[y][x] = '#';
      const n = (q, x, y) => { let c = 0; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) if ((a || b) && q[y + b] && q[y + b][x + a] === '#') c++; return c; }; for (let k = 0; k < 2; k++) m = m.map((r, y) => r.map((_, x) => n(m, x, y) > (m[y][x] === '#' ? 2 : 4) ? '#' : '.'));
      const fx = ri(1, w - 7), fy = ri(2, h - 9); this.rect(m, fx - 1, fy - 1, 8, 7, '.'); this.rect(m, fx, fy, 6, 5, 'W'); this.rect(m, fx + 1, fy + 1, 4, 3, '.'); m[fy + 4][fx + ri(1, 4)] = '.'; m[fy][fx + ri(1, 4)] = '.'; if (R() < .6) m[fy + 2][fx + (R() < .5 ? 0 : 5)] = '.'; m[fy + 2][fx + 2] = pick(['o', '#', 'x']);
      for (let i = 0; i < 5 + g; i++) { const x = ri(0, w - 1), y = ri(0, h - 3); if (m[y][x] === '.' && n(m, x, y)) m[y][x] = pick(['b', 'b', 'o', 'x']); } return m;
    },
    // buildings around a frozen lake
    arctic(R, ri, pick, L, g) {
      const w = 11 + g * 2, h = 13 + g * 2, m = this.grid(w, h), cx = w / 2, cy = h * .44, rx = w * .3, ry = h * .26, q = R() * 6; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const a = Math.atan2(y - cy, x - cx); if (Math.hypot((x + .5 - cx) / rx, (y + .5 - cy) / ry) < 1 + .22 * Math.sin(a * 3 + q)) m[y][x] = 'i'; }
      const ok = (x, y, a, b) => { for (let j = y - 1; j <= y + b; j++) for (let i = x - 1; i <= x + a; i++) if (m[j] && m[j][i] !== undefined && m[j][i] !== '.') return 0; return x >= 0 && y >= 0 && x + a <= w && y + b <= h - 2; };
      for (let t = 0; t < 90; t++) { const v = R() < .5, n = ri(2, 4), a = v ? 1 : n, b = v ? n : 1, x = ri(0, w - a), y = ri(0, h - b - 2); if (ok(x, y, a, b)) this.rect(m, x, y, a, b, pick(['#', '#', 'W'])); }
      for (let i = 0; i < 3 + g; i++) { const x = ri(1, w - 2), y = ri(1, h - 4); if (m[y][x] === 'i') m[y][x] = pick(['#', 'o', 'o']); else if (m[y][x] === '.') m[y][x] = pick(['b', 'b', 'x', 'o']); } return m;
    },
    // rooms split again and again, every wall gets a doorway; teleporters link two far rooms
    lab(R, ri, pick, L, g) {
      const w = 11 + (g > 1 ? 4 : 0), h = 14 + g * 2, m = this.grid(w, h), doors = []; const cut = (x, y, a, b) => { const v = a > b ? 1 : b > a ? 0 : R() < .5; if (v ? a < 7 : b < 7) { if (a > 2 && b > 2) { const px = x + ri(1, a - 2), py = y + ri(1, b - 2); m[py][px] = pick(['#', 'o', 'b', 'o', 'x']); if (a > 4 && R() < .6) m[py][x + ri(1, a - 2)] = pick(['o', 'b', '#']); } return; }
        if (v) { const k = x + ri(3, a - 4); this.rect(m, k, y, 1, b, 'W'); const d = y + ri(0, b - 1); doors.push([k, d]); if (b > 6) doors.push([k, y + (d - y + 4) % b]); cut(x, y, k - x, b); cut(k + 1, y, x + a - k - 1, b); } else { const k = y + ri(3, b - 4); this.rect(m, x, k, a, 1, 'W'); const d = x + ri(0, a - 1); doors.push([d, k]); if (a > 6) doors.push([x + (d - x + 5) % a, k]); cut(x, y, a, k - y); cut(x, k + 1, a, y + b - k - 1); } }; cut(0, 0, w, h);
      for (const [x, y] of doors) for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) if (m[y + b] && m[y + b][x + a] !== undefined && (a + b === 0 || m[y + b][x + a] !== 'W')) m[y + b][x + a] = '.'; return m;
    }
  },
  /* o: {level, seed, kind:'hunt'|'steal'|'vip'|'boss'|'vault', world, event} -> plain description of the map */
  make(o) {
    for (let k = 0; k < 160; k++) { const m = this._try(o, k); if (m) return m; } throw new Error('level ' + o.level);
  },
  _try(o, k) {
    const R = mulberry32((o.seed || 1) * 7919 + k * 104729 + 17), ri = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = a => a[Math.floor(R() * a.length)], L = o.level, hand = o.hand && HAND[L], W = WORLDS[o.world];
    let rows, x;
    if (hand) rows = hand.map.map(r => r.split(''));
    else if (o.kind === 'boss') { rows = Array.from({ length: 13 }, () => Array(11).fill('.')); for (const [px, py] of pick([[[2, 3], [8, 3], [2, 9], [8, 9], [5, 6]], [[2, 2], [8, 2], [2, 6], [8, 6], [2, 10], [8, 10]], [[3, 4], [7, 4], [3, 8], [7, 8]]])) rows[py][px] = '#'; rows[6][0] = rows[6][10] = 'b'; }
    else if (o.kind === 'vault') { rows = Array.from({ length: 11 }, () => Array(9).fill('.')); for (let i = 0; i < 7; i++) { rows[ri(2, 8)][ri(1, 7)] = pick(['o', '#']); } }
    else rows = this.maps[W.id](R, ri, pick, L, clamp((L > 6 ? 1 : 0) + (L > 14 ? 1 : 0) + (L > 28 ? 1 : 0), 0, 3), this);
    // border + a free strip where the player starts
    const w = rows[0].length + 2, h = rows.length + 2, C = Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => y && x && y < h - 1 && x < w - 1 ? rows[y - 1][x - 1] : 'E')), sx = hand ? hand.start[0] + 1 : w >> 1, sy = hand ? hand.start[1] + 1 : h - 2;
    if (!hand) for (let y = sy - 1; y <= sy; y++) for (let x = sx - 1; x <= sx + 1; x++) C[y][x] = '.';
    const G = new Uint8Array(w * h), code = { '.': 0, '#': 1, W: 1, E: 1, o: 2, b: 3, w: 4, x: 2, i: 0, v: 0, '^': 0 }; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) G[y * w + x] = code[C[y][x]];
    const M = { w, h, G, C, W, o, sx, sy, foes: [], cams: [], turrets: [], lasers: [], barrels: [], data: [], gems: [], chest: null, exit: null, belts: [], pads: [], ice: null, R };
    if (rows.some(r => r.includes('i'))) { M.ice = new Uint8Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (C[y][x] === 'i') M.ice[y * w + x] = 1; } for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (C[y][x] === 'v' || C[y][x] === '^') M.belts.push([x, y, C[y][x] === 'v' ? 1 : -1]);
    const D = this.flood(M, sx, sy); let open = 0; for (let i = 0; i < G.length; i++) { if (G[i] === 0 || G[i] === 3) { open++; if (D[i] < 0) return null; } } // everything must be reachable
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (C[y][x] === 'x') M.barrels.push([x, y]);
    const used = new Set([sy * w + sx]), free = (min, far) => { for (let t = 0; t < 200; t++) { const x = ri(1, w - 2), y = ri(1, h - 2), i = y * w + x; if (G[i] || used.has(i) || D[i] < min) continue; if (far && far.some(f => Math.abs(f[0] - x) + Math.abs(f[1] - y) < 4)) continue; used.add(i); return [x, y]; } for (let t = 0; t < 400; t++) { const x = ri(1, w - 2), y = ri(1, h - 2), i = y * w + x; if (!G[i] && !used.has(i) && D[i] >= Math.min(5, min)) { used.add(i); return [x, y]; } } return null; };
    // a quiet patrol: 2 to 4 stops that can be walked between
    const route = (x, y) => { const P = [[x, y]]; let c = [x, y]; for (let n = ri(1, 3), t = 0; n && t < 40; t++) { const a = ri(-6, 6), b = R() < .75 ? 0 : ri(-4, 4), s = R() < .5, nx = c[0] + (s ? a : b), ny = c[1] + (s ? b : a); if (Math.abs(nx - c[0]) + Math.abs(ny - c[1]) < 3 || nx < 1 || ny < 1 || nx > w - 2 || ny > h - 2 || G[ny * w + nx] || D[ny * w + nx] < 4) continue; P.push(c = [nx, ny]); n--; } return P; };
    const add = (t, p, still) => M.foes.push({ t, x: p[0], y: p[1], path: still ? [p] : route(p[0], p[1]), f: R() * 6.28 });
    if (hand) for (const [t, x, y, f, path] of hand.foes) M.foes.push({ t, x: x + 1, y: y + 1, f: f ? f : Math.PI, path: (path || [[x, y]]).map(p => [p[0] + 1, p[1] + 1]) });
    else if (o.kind === 'boss') { M.boss = o.boss || W.boss; }
    else if (o.kind === 'vault') { for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) if (!G[y * w + x] && R() < .6 && (x !== sx || y !== sy)) M.gems.push([x, y]); }
    else {
      const far = [], lap = Math.floor((L - 1) / 30), cnt = clamp(Math.round(4 + L * .26 + lap), 5, 14) * (o.event === 'blade' ? 1.5 : 1) | 0, can = Object.keys(FIRST).filter(k => FIRST[k] <= L || (k === W.foe && L > 3)), mix = [];
      const spice = can.filter(k => k !== 'guard' && k !== W.foe && !(k === 'wolf' && W.id !== 'arctic') && !(k === 'dog' && W.id === 'arctic') && !(k === 'raider' && W.id !== 'desert' && lap < 1) && !(k === 'arctic' && W.id !== 'arctic') && !(k === 'tech' && W.id !== 'lab') && !(k === 'crab' && W.id !== 'lab' && lap < 1));
      const fresh = Object.keys(FIRST).find(k => FIRST[k] === L && k !== 'guard'); if (fresh && (spice.includes(fresh) || fresh === W.foe)) mix.push(fresh);
      let sn = 0, hv = 0; while (mix.length < cnt) { let t = R() < .5 ? (R() < .62 ? W.foe : 'guard') : spice.length ? pick(spice) : 'guard'; if (t === 'ninja' && FIRST.ninja > L) t = 'guard'; if (!can.includes(t)) t = 'guard'; if (t === 'sniper' && ++sn > 2) t = 'guard'; if (t === 'heavy' && ++hv > 2 + L / 25) t = W.foe; if (o.event === 'pack' && mix.length % 2) t = W.id === 'arctic' ? 'wolf' : 'dog'; mix.push(t); }
      if (o.kind === 'vip') mix[mix.length - 1] = 'vip';
      for (const t of mix) { const p = free(t === 'vip' ? 12 : 7, far); if (!p) continue; far.push(p); add(t, p, t === 'sniper'); if (t === 'sniper') { let best = 0, bd = 0; for (let a = 0; a < 8; a++) { const d = this.cast(M, p[0] + .5, p[1] + .5, a * .7854, 9); if (d > bd) { bd = d; best = a; } } M.foes[M.foes.length - 1].f = best * .7854; } }
      const rim = n => { for (let t = 0; t < 120 && n; t++) { const s = R() < .5, x = s ? pick([0, w - 1]) : ri(2, w - 3), y = s ? ri(2, h - 5) : 0, ix = clamp(x, 1, w - 2), iy = clamp(y, 1, h - 2); if (G[iy * w + ix] || M.cams.some(c => Math.abs(c.x - x) + Math.abs(c.y - y) < 5)) continue; M.cams.push({ x, y, f: x === 0 ? 1.5708 : x === w - 1 ? -1.5708 : 0 }); n--; } };
      if (L >= 7) rim(L % 3 === 1 || L > 40 ? 2 : L % 2); if (L >= 14 && L % 3 !== 1) { const p = free(8, far); if (p) { G[p[1] * w + p[0]] = 2; if (this.whole(M)) { M.turrets.push({ x: p[0], y: p[1], f: R() * 6.28 }); far.push(p); } else G[p[1] * w + p[0]] = 0; } }
      if (L >= 18 && L % 2) for (let t = 0, n = 0; t < 80 && n < 2; t++) { const x = ri(2, w - 3), y = ri(2, h - 4); let a = x, b = x; if (G[y * w + x]) continue; while (!G[y * w + a - 1]) a--; while (!G[y * w + b + 1]) b++; if (b - a > 2 || G[y * w + a - 1] !== 1 || G[y * w + b + 1] !== 1) continue; if (M.lasers.some(l => Math.abs(l.y - y) < 3)) continue; M.lasers.push({ a, b, y, p: R() * 3 }); n++; }
      if (o.kind === 'steal') { const dd = []; for (let i = 0; i < 3; i++) { const p = free(6, dd); if (p) { dd.push(p); M.data.push(p); } } }
      if ((W.id === 'city' || W.id === 'lab') && L > 1) for (let i = 0; i < (L > 32 ? 2 : 1); i++) { for (let t = 0; t < 12; t++) { const a = free(2), pd = a && free(7, [a]), I = pd && [a, pd].map(q => q[1] * w + q[0]); if (!pd || M.data.some(q => [a, pd].some(e => Math.abs(q[0] - e[0]) + Math.abs(q[1] - e[1]) < 2)) || I.some(i => G[i])) continue; const K = M.pads.flat().map(q => q[1] * w + q[0]).concat(I), o0 = K.map(i => G[i]); K.forEach(i => G[i] = 2); const good = this.whole(M); K.forEach((i, j) => G[i] = o0[j]); if (good) { M.pads.push([a, pd]); break; } } }
      const c = free(8, M.pads.flat()); if (c && (L % 2 === 0 || R() < .4)) M.chest = c;
      for (let i = 0, n = ri(3, 5); i < n; i++) { const p = free(3); if (p) M.gems.push(p); }
    }
    if (o.kind === 'steal' || o.kind === 'vip') M.exit = [sx, sy];
    return M;
  },
  flood(M, sx, sy) { const D = new Int16Array(M.w * M.h).fill(-1), q = [sy * M.w + sx]; D[q[0]] = 0; for (let i = 0; i < q.length; i++) { const c = q[i]; for (const d of [1, -1, M.w, -M.w]) { const n = c + d; if (D[n] < 0 && (M.G[n] === 0 || M.G[n] === 3)) { D[n] = D[c] + 1; q.push(n); } } } return D; },
  whole(M) { const D = this.flood(M, M.sx, M.sy); for (let i = 0; i < D.length; i++) if ((M.G[i] === 0 || M.G[i] === 3) && D[i] < 0) return false; return true; },
  // grid ray in tile units; returns distance to the first tall cell
  cast(M, x, y, a, max) {
    const dx = Math.sin(a), dy = Math.cos(a), sx = dx > 0 ? 1 : -1, sy = dy > 0 ? 1 : -1, ax = Math.abs(1 / (dx || 1e-9)), ay = Math.abs(1 / (dy || 1e-9)); let cx = Math.floor(x), cy = Math.floor(y), tx = (sx > 0 ? cx + 1 - x : x - cx) * ax, ty = (sy > 0 ? cy + 1 - y : y - cy) * ay, d = 0;
    for (let i = 0; i < 40; i++) { if (tx < ty) { d = tx; tx += ax; cx += sx; } else { d = ty; ty += ay; cy += sy; } if (d >= max) return max; if (cx < 0 || cy < 0 || cx >= M.w || cy >= M.h || M.G[cy * M.w + cx] === 1) return d; } return max;
  },
  see(M, x0, y0, x1, y1) { const dx = x1 - x0, dy = y1 - y0, d = Math.hypot(dx, dy); return d < .01 || this.cast(M, x0, y0, Math.atan2(dx, dy), d) >= d - .001; },
  // can a body of radius r walk straight between two points
  walk(M, x0, y0, x1, y1, r) { const d = Math.hypot(x1 - x0, y1 - y0), n = Math.ceil(d / .2); for (let i = 0; i <= n; i++) { const t = n ? i / n : 0, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t; for (const [a, b] of [[-r, -r], [r, -r], [-r, r], [r, r]]) { const g = M.G[Math.floor(y + b) * M.w + Math.floor(x + a)]; if (g && g !== 3) return false; } } return true; },
  // jump pads and teleporters are walked around unless they are the goal
  path(M, x0, y0, x1, y1) { const G = M.G, s = Math.floor(y0) * M.w + Math.floor(x0), g = Math.floor(y1) * M.w + Math.floor(x1), K = M.pads.flat().map(q => q[1] * M.w + q[0]).filter(i => i !== s && i !== g && G[i] === 0); if (!K.length) return this.path0(M, x0, y0, x1, y1); K.forEach(i => G[i] = 2); const r = this.path0(M, x0, y0, x1, y1); K.forEach(i => G[i] = 0); return r; },
  path0(M, x0, y0, x1, y1) { // tile coordinates (floats) -> list of points; A* then straightened
    const w = M.w, ok = i => M.G[i] === 0 || M.G[i] === 3; const s = Math.floor(y0) * w + Math.floor(x0); let g = clamp(Math.floor(y1), 1, M.h - 2) * w + clamp(Math.floor(x1), 1, w - 2);
    if (!ok(g)) { let b = -1, bd = 1e9; for (let i = 0; i < M.G.length; i++) if (ok(i)) { const d = Math.hypot(i % w + .5 - x1, (i / w | 0) + .5 - y1); if (d < bd) { bd = d; b = i; } } g = b; x1 = g % w + .5; y1 = (g / w | 0) + .5; }
    if (s === g) return [[x1, y1]]; const N = M.G.length, F = this._f && this._f.length === N ? this._f : (this._f = new Float32Array(N)), P = this._p && this._p.length === N ? this._p : (this._p = new Int16Array(N)); F.fill(1e9); P.fill(-1); const gx = g % w, gy = g / w | 0, H = i => { const a = Math.abs(i % w - gx), b = Math.abs((i / w | 0) - gy); return Math.max(a, b) + .414 * Math.min(a, b); }, O = [[H(s), s]]; F[s] = 0; const done = new Uint8Array(N);
    while (O.length) { let bi = 0; for (let i = 1; i < O.length; i++) if (O[i][0] < O[bi][0]) bi = i; const c = O[bi][1]; O[bi] = O[O.length - 1]; O.pop(); if (c === g) break; if (done[c]) continue; done[c] = 1; for (const [d, k] of [[1, 1], [-1, 1], [w, 1], [-w, 1], [w + 1, 1.414], [w - 1, 1.414], [-w + 1, 1.414], [-w - 1, 1.414]]) { const n = c + d; if (!ok(n) || done[n]) continue; if (k > 1) { const v = d > 0 ? w : -w; if (!ok(c + v) || !ok(c + d - v)) continue; } const f = F[c] + k; if (f < F[n] - 1e-4) { F[n] = f; P[n] = c; O.push([f + H(n), n]); } } }
    if (P[g] < 0) return []; const R = [[x1, y1]]; for (let c = P[g]; c !== s && c >= 0; c = P[c]) R.push([c % w + .5, (c / w | 0) + .5]); R.reverse(); const out = []; let cx = x0, cy = y0; for (let i = 0; i < R.length;) { let j = i; while (j + 1 < R.length && this.walk(M, cx, cy, R[j + 1][0], R[j + 1][1], .2)) j++; out.push(R[j]); cx = R[j][0]; cy = R[j][1]; i = j + 1; } return out;
  }
};
