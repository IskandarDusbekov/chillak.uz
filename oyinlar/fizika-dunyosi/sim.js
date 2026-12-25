/* Fizika dunyosi: simulyatsiya qatlami. Birliklar: metr, kilogramm, sekund, volt, amper.
   Jismlar qalinligi 0.1 m deb olinadi, shuning uchun zichlik kg/m2 da (suv = 100). */
const pl = planck, V = (x, y) => new pl.Vec2(x, y);
pl.Settings.maxTranslation = 45; pl.Settings.velocityThreshold = .4;
const RHO = 100, TAU = Math.PI * 2, GM = .16; // GM: tishli g'ildirak moduli
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const MAT = { // d: zichlik, f: ishqalanish, e: sakrash, E: elastiklik moduli (Pa), S: egilish mustahkamligi (Pa), J: sinish impulsi (N·s, 1 m2 uchun)
  yogoch: { n: 'Yog‘och', d: 60, f: .5, e: .12, c: '#8f6f4c', k: '#33261a', E: 4e9, S: 30e6, J: 1000, fl: 1 },
  temir: { n: 'Temir', d: 780, f: .35, e: .1, c: '#8b949c', k: '#262b30', iron: 1, E: 200e9, S: 250e6, duct: 1 },
  tosh: { n: 'Tosh', d: 250, f: .7, e: .04, c: '#77736d', k: '#2b2926', E: 30e9, S: 9e6, J: 2400 },
  shisha: { n: 'Shisha', d: 250, f: .25, e: .05, c: '#a9c6cc', k: '#54707a', E: 60e9, S: 25e6, J: 330 },
  muz: { n: 'Muz', d: 92, f: .03, e: .04, c: '#bcd6de', k: '#5c7d8a', E: 6e9, S: 1.5e6, J: 480 },
  gisht: { n: 'G‘isht', d: 180, f: .75, e: .03, c: '#8d5142', k: '#3a1f18', E: 12e9, S: 3e6, J: 1100 },
  rezina: { n: 'Rezina', d: 110, f: .95, e: .75, c: '#3a3d41', k: '#121315', E: 6e7, S: 1e12, fl: .6 },
  penoplast: { n: 'Penoplast', d: 8, f: .5, e: .2, c: '#d3d0c8', k: '#6d6a63', E: 8e6, S: .4e6, J: 90, fl: 2.5 }
};
let SND = null; const emit = (k, x, y, a = 1, b) => { if (SND) SND(k, x, y, a, b); };
/* ---------- Yer sirti ---------- */
const GP = [[-700, 62], [-640, 50], [-560, 5], [-420, 0], [-330, 7], [-240, 0], [-150, 4], [-90, 0], [34, 0], [64, 13], [71, 13], [94, 0], [100, 0], [110, -8], [128, -14], [150, -14], [166, -8], [176, 0], [182, 0], [330, 0], [470, 0], [540, 9], [600, 9], [618, 0], [640, 0], [648, -4], [674, -4], [690, 0], [700, 0], [780, 5], [850, 50], [900, 62]];
const boxed = () => G.env !== 'out', ROOM = { get x() { return G.env === 'top' ? 20 : 32; }, get h() { return G.env === 'top' ? 26 : 20; } }, LAKE = { x0: 98, x1: 178, y: -1.2, bot: -15 };
const lim = () => boxed() ? [-ROOM.x, ROOM.x] : [-9e5, 9e5];
function groundY(x) {
  if (boxed()) return 0; if (x <= GP[0][0]) return GP[0][1];
  for (let i = 1; i < GP.length; i++) if (x <= GP[i][0]) {
    const [a, b] = GP[i - 1], [c, d] = GP[i], t = (x - a) / (c - a); return b + (d - b) * t * t * (3 - 2 * t);
  }
  return GP[GP.length - 1][1];
}
const ZONES = [['Ustaxona', -30, 5, 13.5], ['Uy', 4, 5, 10], ['Qiyalik', 35, 3, 12], ['Ko‘l', 123, 0, 12], ['Raketa maydoni', 200, 6, 10], ['Laboratoriya', 266, 4, 13.5], ['To‘lqinlar', 306, 5, 14], ['Qurish maydoni', 339, 5, 13], ['Uchar mashina', 232, 4, 10], ['To‘g‘on', 640, 4, 17]];

let G; // joriy dunyo
function newWorld(env = 'room', g = 9.81) {
  const gz = env === 'top' ? g : 0; if (gz) g = 0;
  G = { env, gz, fx: [], wave: null, fires: 0, world: new pl.World({ gravity: V(0, -g) }), ents: new Map(), links: new Map(), nid: 1, t: 0, g, air: 1, wind: 0, waters: [], parts: [], sp: 0, dt: 1 / 120, brk: [], boom: [], scr: 0, n: 0 };
  const b = G.ground = G.world.createBody(); b.setUserData(b.ud = { ground: 1, F: {} });
  if (env !== 'out') { // to'rt tomoni qalin devor: hech narsa tashqariga chiqmaydi
    const { x: X, h: Hh } = ROOM, o = { friction: .7, restitution: .08 }; for (const [w, h, x, y] of [[X + 20, 10, 0, -10], [X + 20, 10, 0, Hh + 10], [10, Hh, -X - 10, Hh / 2], [10, Hh, X + 10, Hh / 2]]) b.createFixture({ shape: new pl.Box(w, h, V(x, y), 0), ...o });
  } else {
    const x0 = -680, x1 = 880, pts = []; for (let x = x0 - 8; x <= x1 + 8; x++) pts.push(V(x, groundY(x)));
    b.createFixture({ shape: new pl.Chain(pts, false), friction: .75, restitution: .06 }); b.createFixture({ shape: new pl.Edge(V(-1e6, groundY(-1e6)), V(x0 - 8, groundY(x0 - 8))), friction: .75 }); b.createFixture({ shape: new pl.Edge(V(x1 + 8, groundY(x1 + 8)), V(1e6, groundY(1e6))), friction: .75 });
    G.waters.push(mkWater(LAKE.x0, LAKE.x1, LAKE.y, LAKE.bot));
  }
  G.world.on('begin-contact', c => { c._new = 1; c._av = 0; });
  G.world.on('pre-solve', c => {
    const a = c.getFixtureA().getBody().ud, b = c.getFixtureB().getBody().ud;
    if (a.link && a.link.skip.has(c.getFixtureB().getBody()) || b.link && b.link.skip.has(c.getFixtureA().getBody()) || a.e && b.e && a.e !== b.e && mates(a.e, b.e)) c.setEnabled(false);
  });
  G.world.on('post-solve', contact);
  return G;
}
/* Har bir tegish: tayanch va ishqalanish kuchlari, taxta yuklari, sinish, ovoz */
function contact(c, imp) {
  const fa = c.getFixtureA(), fb = c.getFixtureB(), A = fa.getBody(), C = fb.getBody(), a = A.ud, b = C.ud, wm = c.getWorldManifold(null); if (!wm) return;
  const n = wm.normal, k = c.getManifold().pointCount; let s = 0, t = 0;
  for (let i = 0; i < k; i++) {
    const N = imp.normalImpulses[i] || 0, Q = imp.tangentImpulses[i] || 0, p = wm.points[i]; s += N; t += Q; if (!p) continue;
    const q = 1 / G.dt, nx = n.x * N * q, ny = n.y * N * q; if (a.beam) load1(A, p.x, p.y, -nx, -ny); if (b.beam) load1(C, p.x, p.y, nx, ny);
  }
  const q = 1 / G.dt, tx = n.y * t * q, ty = -n.x * t * q; note(a, 'tayanch', -n.x * s * q, -n.y * s * q); note(b, 'tayanch', n.x * s * q, n.y * s * q); note(a, 'ishqalanish', -tx, -ty); note(b, 'ishqalanish', tx, ty);
  for (const [u, f] of [[a, fa], [b, fb]]) if (f.getShape().getType() === 'circle' && u.e) u.roll = (u.roll || 0) + s * q * f.getShape().m_radius * .012;
  const p = wm.points[0]; if (!p) return;
  const F = s * q, hit = s - (c._av || 0) * G.dt * 1.4; c._av = (c._av || 0) + (F - (c._av || 0)) * Math.min(1, G.dt / .08); // zarba: doimiy yukdan ortiqcha impuls
  for (const [u, B2] of [[a, A], [b, C]]) {
    const e = u.e; if (!e) continue; if (e.cap && e.p.fuel > 3 && c._new && G.t > .5 && hit > 13 * massOf(whole(e)).m && !e.dead) { e.dead = 1; G.boom.push([e, p.x, p.y, Math.min(1.6e6, e.p.fuel * 6000), true]); } if (c._new && s > (e.hj || 0)) { e.hj = s; e.ht = G.t; } if (e.type === 'man') { if (u.i < 2 && s > 260) { e.limp = 2.5; } continue; }
    const m = MAT[e.p.m]; if (m && m.J && BRK.has(e.type) && B2.getType() === 'dynamic' && !(e.cool > G.t) && (!u.beam || e.p.m === 'shisha') && G.t > .4 && (hit > m.J * Math.pow(u.area || 1, .7) || c._av > m.J * 450 * Math.pow(u.area || 1, .7))) G.brk.push([e, p.x, p.y]);
  }
  const dyn = [A, C].filter(q => q.getType() === 'dynamic'), mm = Math.min(...dyn.map(q => q.getMass()));
  if (c._new) { c._new = 0; const v = s / mm; if (v > .5 && !(a.link || b.link)) { const u = a.e ? a : b, o = a.e ? b : a; emit('hit', p.x, p.y, v, [matOf(u), Math.cbrt(mm), matOf(o)]); } }
  else if (Math.abs(t) > .02 && !a.link && !b.link) { const va = A.getLinearVelocityFromWorldPoint(p), vb = C.getLinearVelocityFromWorldPoint(p), sl = Math.abs((vb.x - va.x) * n.y - (vb.y - va.y) * n.x); if (sl > .25) { G.scr = Math.max(G.scr, Math.min(1, sl / 6) * Math.min(1, s * q / 4000)); G.scx = p.x; } }
}
const BRK = new Set(['box', 'plank', 'ball', 'tri', 'frag', 'free', 'prop']);
const matOf = u => !u.e ? 'tosh' : u.e.p.m || ({ foot: 'rezina', wheel: 'rezina', man: 'rezina', boat: 'yogoch' })[u.e.type] || 'temir';
const note = (u, k, x, y) => { const F = u.F[k] || (u.F[k] = [0, 0]); F[0] += x; F[1] += y; };
const weight = () => G.g || G.gz; // og'irlik uchun g: tepadan ko'rinishda pol tomonga yo'nalgan
function setG(v) { if (G.env === 'top') G.gz = v; else { G.g = v; G.world.setGravity(V(0, -v)); } wake(); }
const wake = () => { for (let b = G.world.getBodyList(); b; b = b.getNext()) b.setAwake(true); };
/* ---------- Suv ---------- */
function mkWater(x0, x1, y, bot) { const n = Math.max(6, Math.round((x1 - x0) / .5)); return { x0, x1, y, bot, dx: (x1 - x0) / n, h: new Float32Array(n + 1), v: new Float32Array(n + 1) }; }
function surf(w, x) { const t = clamp((x - w.x0) / w.dx, 0, w.h.length - 1.001), i = t | 0; return w.y + w.h[i] + (w.h[i + 1] - w.h[i]) * (t - i); }
function waterAt(x, y) { for (const w of G.waters) if (x > w.x0 && x < w.x1 && y > w.bot - 1 && y < surf(w, x)) return w; }
function stepWater(dt) {
  for (const w of G.waters) {
    const n = w.h.length, k = 30 / (w.dx * w.dx); let s = 0;
    for (let i = 0; i < n; i++) { const l = w.h[i ? i - 1 : 0], r = w.h[i < n - 1 ? i + 1 : n - 1]; w.v[i] += (k * (l + r - 2 * w.h[i]) - 1.1 * w.v[i]) * dt; }
    for (let i = 0; i < n; i++) { w.h[i] = clamp(w.h[i] + w.v[i] * dt, -1.4, 1.4); s += w.h[i]; }
    s /= n; for (let i = 0; i < n; i++) w.h[i] -= s;
  }
}
function clipWater(P, h, m) { // P ko'pburchakning y < h + m*x qismi: yuza va markaz
  const o = [], n = P.length;
  for (let i = 0; i < n; i++) {
    const a = P[i], b = P[(i + 1) % n], da = a.y - h - m * a.x, db = b.y - h - m * b.x;
    if (da <= 0) o.push(a);
    if (da * db < 0) { const t = da / (da - db); o.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }); }
  }
  let A = 0, X = 0, Y = 0;
  for (let i = 0; i < o.length; i++) { const p = o[i], q = o[(i + 1) % o.length], c = p.x * q.y - q.x * p.y; A += c; X += (p.x + q.x) * c; Y += (p.y + q.y) * c; }
  return Math.abs(A) < 1e-7 ? null : { A: Math.abs(A / 2), x: X / (3 * A), y: Y / (3 * A) };
}
/* Kuchlarni qo'yish: vektorlarni ko'rsatish uchun turi bo'yicha yozib boriladi */
function force(b, fx, fy, p, kind) {
  b.applyForce(V(fx, fy), p || b.getWorldCenter(), true); note(b.ud, kind, fx, fy); if (p && b.ud.beam) load1(b, p.x, p.y, fx, fy);
}
function bodyPolys(b) {
  const u = b.ud; if (u.hull) return [u.hull]; if (u.polys) return u.polys;
  const r = []; for (let f = b.getFixtureList(); f; f = f.getNext()) {
    const s = f.getShape();
    if (s.getType() === 'polygon') r.push(s.m_vertices.map(v => ({ x: v.x, y: v.y })));
    else if (s.getType() === 'circle') { const c = s.m_p, q = []; for (let i = 0; i < 14; i++) q.push({ x: c.x + s.m_radius * Math.cos(i * TAU / 14), y: c.y + s.m_radius * Math.sin(i * TAU / 14) }); r.push(q); }
  }
  let R = 0; for (const p of r) for (const v of p) R = Math.max(R, Math.hypot(v.x, v.y)); u.R = R || .1;
  return u.polys = r;
}
function fluids(b, dt) {
  const u = b.ud, m = b.getMass(), v = b.getLinearVelocity(), P = bodyPolys(b), c = b.getPosition(), R = u.R || 5;
  let wet = 0; if (c.y > 1500 && G.g) force(b, 0, m * G.g * (1 - (RE / (RE + c.y)) ** 2), null, 'balandlik');
  for (const w of G.waters) {
    if (c.x + R < w.x0 || c.x - R > w.x1 || c.y - R > w.y + 1.5 || c.y < w.bot - 2) continue;
    const xl = c.x - R * .6, xr = c.x + R * .6, hl = surf(w, xl), hr = surf(w, xr), sl = clamp((hr - hl) / (xr - xl), -.6, .6), h0 = hl - sl * xl;
    for (const p of P) {
      const k = clipWater(p.map(q => b.getWorldPoint(q)), h0, sl); if (!k) continue;
      const fl = u.hull ? 1 - .85 * (u.e.flood || 0) : (u.bu || 1), a = k.A; wet += a;
      force(b, -sl * RHO * a * G.g * fl * .5, RHO * a * G.g * fl, V(k.x, k.y), 'suv');
      const pv = b.getLinearVelocityFromWorldPoint(V(k.x, k.y)), sp = Math.hypot(pv.x, pv.y), L = Math.sqrt(a);
      const cd = Math.min(RHO * (.45 * L * sp * (u.hull ? .35 : 1) + .7 * a), .4 * m / dt);
      force(b, -pv.x * cd * (u.hull ? .35 : 1), -pv.y * cd, V(k.x, k.y), 'qarshilik');
      b.applyTorque(-b.getAngularVelocity() * Math.min(RHO * a * a * .8 + a * 20, .4 * b.getInertia() / dt), true);
      if (Math.abs(v.y) > .15 && c.y + R > h0 + sl * c.x - .3) {
        const i0 = Math.max(0, Math.floor((c.x - R * .8 - w.x0) / w.dx)), i1 = Math.min(w.h.length - 1, Math.ceil((c.x + R * .8 - w.x0) / w.dx));
        for (let i = i0; i <= i1; i++) w.v[i] += clamp(v.y, -9, 9) * (Math.abs(v.y) > 2 ? 1.5 : .3) * dt * Math.min(1, a * 1.5 + .1);
      }
    }
  }
  if (wet && !u.wet && v.y < -2.5) splash(c.x, waterTop(c.x), Math.min(26, 4 + Math.abs(v.y) * R * 2), Math.abs(v.y));
  u.wet = wet;
  if (!wet && G.air) {
    const ux = v.x - G.wind, sp = Math.hypot(ux, v.y); if (sp > 6 && u.e) aero(b, u, m, dt); else
    if (sp > .3) { const rho = airRho(c.y), k = Math.min(.5 * rho * .1 * (u.cd || .9) * 2 * (u.w || R) * sp, .3 * m / dt); force(b, -ux * k, -v.y * k, null, 'qarshilik'); }
  }
}
const airRho = y => 1.225 * Math.exp(-Math.max(0, y) / 8500) * G.air, RE = 6371000;
/* Havo bosimi har bir tashqi qirraga alohida: uchli shakl kam, yassi shakl ko'p qarshilik oladi, qanot esa to'g'rilaydi */
function shield(b, u, P) { if (!u.sh || G.n - u.shn > 30) { u.shn = G.n; u.sh = P.map(p => p.map((q, i) => { const z = p[(i + 1) % p.length], L = Math.hypot(z.x - q.x, z.y - q.y) || 1e-6, nx = (z.y - q.y) / L, ny = -(z.x - q.x) / L; let k = 0; for (const t of [.2, .5, .8]) { const w = b.getWorldPoint(V(q.x + (z.x - q.x) * t + nx * .07, q.y + (z.y - q.y) * t + ny * .07)); let h = 0; G.world.queryAABB(new pl.AABB(V(w.x - .005, w.y - .005), V(w.x + .005, w.y + .005)), f => { if (!f.getBody().ud.ground && f.testPoint(w)) h = 1; return !h; }); k += h ? 0 : 1 / 3; } return k; })); } }
const gust = y => G.env === 'out' && y < 14000 ? 1.5 * Math.sin(G.t * .83 + y * .011) + 1.1 * Math.sin(G.t * 2.1 + 1.3) : 0;
function aero(b, u, m, dt) {
  const P = bodyPolys(b), c = b.getWorldCenter(), rho = airRho(c.y); if (rho < 1e-7) return; shield(b, u, P);
  const cap = .25 * m / dt; let X = 0, Y = 0, Q = 0; const wd = G.wind + gust(c.y); P.forEach((p, a) => p.forEach((q, i) => { const op = u.sh[a] && u.sh[a][i]; if (!op) return; const z = p[(i + 1) % p.length], A = b.getWorldPoint(V(q.x, q.y)), C = b.getWorldPoint(V(z.x, z.y)), ex = C.x - A.x, ey = C.y - A.y, L = Math.hypot(ex, ey); if (L < 1e-4) return; const nx = ey / L, ny = -ex / L, mx = (A.x + C.x) / 2, my = (A.y + C.y) / 2, v = b.getLinearVelocityFromWorldPoint(V(mx, my)), vx = v.x - wd, vn = vx * nx + v.y * ny, sp = Math.hypot(vx, v.y), f = .5 * rho * .1 * L * op * (vn > 0 ? 1.9 * vn * vn : -.35 * vn * vn) , fr = .5 * rho * .1 * L * op * .006 * sp, fx = -nx * (vn > 0 ? f : f * -1 * -1) - vx * fr, fy = -ny * (vn > 0 ? f : f) - v.y * fr; X += fx; Y += fy; Q += (mx - c.x) * fy - (my - c.y) * fx; }));
  const F = Math.hypot(X, Y), sp = b.getLinearVelocity().length(), k = F > cap * sp ? cap * sp / F : 1; force(b, X * k, Y * k, null, 'qarshilik'); const I = b.getInertia(), T0 = clamp(Q * k, -I * 60, I * 60); b.applyTorque(T0, false);
}
const waterTop = x => { for (const w of G.waters) if (x > w.x0 && x < w.x1) return surf(w, x); return 0; };
function part(x, y, vx, vy, life, r, kind) { if (G.parts.length < 420) G.parts.push({ x, y, vx, vy, t: 0, life, r, kind }); }
function splash(x, y, n, s) { emit('splash', x, y, s, n); for (let i = 0; i < n; i++) part(x + (Math.random() - .5), y, (Math.random() - .5) * s * .9, Math.random() * s * .9 + 1, 1.2, .05 + Math.random() * .09, 'suv'); }

/* ---------- Jismlar ---------- */
function B(e, x, y, o = {}) {
  const b = G.world.createBody({ type: o.st ? 'static' : 'dynamic', position: V(x, y), angle: o.a || 0, angularDamping: .03 });
  b.setUserData(b.ud = { e, i: e.b.length, F: {} }); e.b.push(b); return b;
}
function fx(b, shape, m, o = {}) {
  const M = MAT[m] || MAT.temir; if (M.iron && !o.noiron) b.ud.iron = 1;
  return b.createFixture(Object.assign({ shape, density: M.d, friction: M.f, restitution: M.e }, o));
}
const poly = a => new pl.Polygon(a.map(p => V(p[0], p[1])));
const pinJ = (a, b, x, y, o = {}) => G.world.createJoint(new pl.RevoluteJoint(o, a, b, V(x, y)));
const GEAR = { filterCategoryBits: 2, filterMaskBits: 0xffff & ~2 };
const T = {
  box: { n: 'Quti', p: { w: 1, h: 1, m: 'yogoch' }, make(e, x, y) { const p = e.p, b = B(e, x, y, { st: p.st, a: p.a }); fx(b, new pl.Box(p.w / 2, p.h / 2), p.m); b.ud.w = Math.max(p.w, p.h) / 2; b.ud.area = p.w * p.h; beamInit(e); } },
  plank: { n: 'Taxta', p: { w: 4, h: .12, m: 'yogoch' }, make(e, x, y) { T.box.make(e, x, y); } },
  ball: { n: 'Shar', p: { r: .5, m: 'temir' }, make(e, x, y) { const p = e.p, b = B(e, x, y, { st: p.st }); fx(b, new pl.Circle(V(0, 0), p.r), p.m); b.ud.cd = .47; b.ud.w = p.r; b.ud.area = 3 * p.r * p.r; } },
  tri: { n: 'Qiya tekislik', p: { w: 5, h: 2.4, m: 'tosh' }, make(e, x, y) { const p = e.p, b = B(e, x, y, { st: p.st, a: p.a }), s = p.fl ? -1 : 1, a = [[-p.w / 2 * s, -p.h / 2], [p.w / 2 * s, -p.h / 2], [p.w / 2 * s, p.h / 2]]; fx(b, poly(a), p.m); b.ud.area = p.w * p.h / 2; } },
  prop: { n: 'Tayanch', p: { w: .9, h: 1.6, m: 'tosh' }, make(e, x, y) { const p = e.p, b = B(e, x, y, { st: 1, a: p.a }); fx(b, poly([[-p.w / 2, -p.h / 2], [p.w / 2, -p.h / 2], [p.w * .22, p.h / 2], [-p.w * .22, p.h / 2]]), p.m); } },
  frag: { n: 'Bo‘lak', p: { v: [[-.2, -.2], [.2, -.2], [0, .2]], m: 'tosh' }, make(e, x, y) { const b = B(e, x, y); fx(b, poly(e.p.v), e.p.m); b.ud.area = areaOf(e.p.v); } },
  foot: { n: 'Koptok', p: { r: .28 }, make(e, x, y) { const b = B(e, x, y); fx(b, new pl.Circle(V(0, 0), e.p.r), 'rezina', { density: 3, restitution: .8 }); b.ud.cd = .3; b.ud.w = e.p.r; } },
  wheel: { n: 'G‘ildirak', p: { r: .6 }, make(e, x, y) { const b = B(e, x, y); fx(b, new pl.Circle(V(0, 0), e.p.r), 'rezina', { restitution: .25 }); b.ud.w = e.p.r; e.wh = { r: e.p.r, b }; } },
  gear: { n: 'Tishli g‘ildirak', p: { n: 16 }, make(e, x, y) { const r = e.p.n * GM / 2, b = B(e, x, y, { a: e.p.a }); fx(b, new pl.Circle(V(0, 0), r), 'temir', { density: 16, noiron: 1, ...GEAR }); e.gear = { n: e.p.n, r, b }; e.wh = { r, b }; } },
  cradle: { n: 'Nyuton shari', p: { k: 1 }, make(e, x, y) {
    const t = B(e, x, y + 2.6, { st: 1 }); fx(t, new pl.Box(2, .1), 'yogoch'); const r = .3;
    for (let i = 0; i < 5; i++) { const px = x + (i - 2) * (2 * r + .012), b = B(e, px, y); fx(b, new pl.Circle(V(0, 0), r), 'temir', { restitution: 1, friction: 0, filterGroupIndex: -(e.id + 10) }); b.setAngularDamping(0); G.world.createJoint(new pl.DistanceJoint({}, t, b, V(px, y + 2.6), V(px, y))); }
    for (let i = 0; i < e.p.k; i++) { const b = e.b[1 + i], px = b.getPosition().x, a = -.9; b.setTransform(V(px + 2.6 * Math.sin(a), y + 2.6 - 2.6 * Math.cos(a)), 0); }
  } },
  tank: { n: 'Suv havzasi', p: { w: 6, h: 3, lv: 2.2 }, make(e, x, y) {
    const { w, h, lv } = e.p, b = B(e, x, y, { st: 1 }), o = { restitution: .1, friction: .3 };
    fx(b, new pl.Box(w / 2 + .15, .1, V(0, -h / 2 - .1), 0), 'tosh', o); for (const s of [-1, 1]) fx(b, new pl.Box(.08, h / 2 + .1, V(s * (w / 2 + .08), 0), 0), 'tosh', o);
    const W = mkWater(x - w / 2, x + w / 2, y - h / 2 + lv, y - h / 2); G.waters.push(W); e.water = W; W.e = e;
    e.moved = () => { const q = b.getPosition(); W.x0 = q.x - w / 2; W.x1 = q.x + w / 2; W.y = q.y - h / 2 + lv; W.bot = q.y - h / 2; };
  } },
  car: { n: 'Mashina', p: { sp: 26, tq: 700 }, make(e, x, y) {
    const c = B(e, x, y); fx(c, poly([[-1.9, -.28], [1.7, -.28], [2, -.05], [2, .2], [-1.9, .2]]), 'temir', { density: 170, noiron: 1 });
    fx(c, poly([[-1.9, .2], [-1.72, .2], [-1.78, .75], [-1.95, .75]]), 'temir', { density: 40, noiron: 1 }); fx(c, poly([[1.1, .2], [2, .2], [1.75, .62], [1.2, .75]]), 'temir', { density: 40, noiron: 1 });
    c.ud.cd = .4; e.j = [];
    for (const dx of [-1.2, 1.25]) { const w = B(e, x + dx, y - .5); fx(w, new pl.Circle(V(0, 0), .44), 'rezina', { restitution: .1, friction: 1.2 }); e.j.push(G.world.createJoint(new pl.WheelJoint({ enableMotor: true, maxMotorTorque: 30, motorSpeed: 0, frequencyHz: 3.6, dampingRatio: .7 }, c, w, w.getPosition(), V(0, 1)))); }
    e.drive = 1;
  } },
  boat: { n: 'Kema', p: { th: 2600 }, make(e, x, y) {
    const b = B(e, x, y), o = { density: 105, friction: .8, restitution: .02 };
    fx(b, poly([[-3.3, -1], [3.1, -1], [3.35, -.72], [-3.42, -.72]]), 'yogoch', { ...o, density: 210 });
    fx(b, poly([[-3.42, -.75], [-3.15, -.75], [-3.65, .95], [-4, .95]]), 'yogoch', o); fx(b, poly([[3.05, -.75], [3.35, -.75], [4.7, 1.1], [4.35, 1.1]]), 'yogoch', o);
    b.ud.hull = [[-3.3, -1], [3.1, -1], [4.6, 1], [-4, 1]].map(q => ({ x: q[0], y: q[1] })); b.ud.R = 4.8; e.flood = 0; e.drive = 1;
  } },
  rocket: { n: 'Raketa', p: { fuel: 400, th: 9000, ve: 2800, gm: 6, sas: 1, ta: 0, on: 0 }, make(e, x, y) {
    const b = B(e, x, y), o = { density: 22, noiron: 1, friction: .6 };
    e.tank = fx(b, new pl.Box(.5, 1.7), 'temir', o); fx(b, poly([[-.5, 1.7], [.5, 1.7], [.2, 2.6], [-.2, 2.6]]), 'temir', o);
    fx(b, poly([[-.5, -.9], [-.5, -1.7], [-1.15, -2.1]]), 'temir', o); fx(b, poly([[.5, -1.7], [.5, -.9], [1.15, -2.1]]), 'temir', o);
    b.ud.cd = .25; b.ud.w = .5; e.drive = 1; e.noz = [0, -1.95]; e.cap = 1500; e.fuelMass = () => { e.tank.setDensity(22 + e.p.fuel / 3.4); b.resetMassData(); }; e.fuelMass();
  } },
  engine: { n: 'Dvigatel', p: { w: .8, h: .9, th: 9000, ve: 2800, gm: 8, sas: 1, hov: 0, au: 1, ta: 0, on: 0, fuel: null }, make(e, x, y) { const { w, h } = e.p, b = B(e, x, y, { a: e.p.a, st: e.p.st }), o = { density: 42 / (w * h * .62), noiron: 1, friction: .7 }; e.cap = Math.round(w * h * 170); e.p.fuel = e.p.fuel == null ? e.cap : Math.min(e.p.fuel, e.cap); e.fuelMass = () => { const d = (42 + e.p.fuel) / (w * h * .62); for (let f = b.getFixtureList(); f; f = f.getNext()) f.setDensity(d); b.resetMassData(); }; fx(b, poly([[-w * .28, h / 2], [-w * .28, h * .08], [w * .28, h * .08], [w * .28, h / 2]]), 'temir', o); fx(b, poly([[-w / 2, -h / 2], [w / 2, -h / 2], [w * .2, h * .08], [-w * .2, h * .08]]), 'temir', o); b.ud.w = w / 2; e.noz = [0, -h / 2]; e.fuelMass(); } },
  ftank: { n: 'Yoqilg‘i baki', p: { w: .9, h: 3, fuel: null }, make(e, x, y) { const { w, h } = e.p, b = B(e, x, y, { a: e.p.a, st: e.p.st }); e.cap = w * h * 100; e.p.fuel = e.p.fuel == null ? e.cap : Math.min(e.p.fuel, e.cap); const f = fx(b, new pl.Box(w / 2, h / 2), 'temir', { density: 14, noiron: 1, friction: .5 }); b.ud.w = w / 2; e.fuelMass = () => { f.setDensity(14 + e.p.fuel / (w * h)); b.resetMassData(); }; e.fuelMass(); } },
  nose: { n: 'Raketa uchi', p: { w: .9, h: 1.3 }, make(e, x, y) { const { w, h } = e.p, b = B(e, x, y, { a: e.p.a, st: e.p.st }); fx(b, poly([[-w / 2, -h / 2], [w / 2, -h / 2], [w * .43, -h * .1], [w * .27, h * .24], [w * .08, h / 2], [-w * .08, h / 2], [-w * .27, h * .24], [-w * .43, -h * .1]]), 'temir', { density: 16, noiron: 1 }); b.ud.w = w / 2; } },
  fin: { n: 'Qanot', p: { w: .8, h: 1.2, s: 1 }, make(e, x, y) { const { w, h, s: S } = e.p, b = B(e, x, y, { a: e.p.a, st: e.p.st }); fx(b, poly(S > 0 ? [[0, -h / 2 + h * .12], [w, -h / 2], [w, -h * .2], [0, h / 2]] : [[0, -h / 2 + h * .12], [0, h / 2], [-w, -h * .2], [-w, -h / 2]]), 'temir', { density: 26, noiron: 1, friction: .8 }); b.ud.w = w * .7; } },
  sep: { n: 'Ajratgich', p: { w: .9 }, make(e, x, y) { const b = B(e, x, y, { a: e.p.a, st: e.p.st }); fx(b, new pl.Box(e.p.w / 2, .08), 'temir', { density: 90, noiron: 1 }); b.ud.w = e.p.w / 2; } },
  para: { n: 'Parashyut', p: { w: .9, A: 60, op: 0, au: 1 }, make(e, x, y) { const b = B(e, x, y, { a: e.p.a, st: e.p.st }); fx(b, new pl.Box(e.p.w / 2, .18), 'temir', { density: 30, noiron: 1 }); b.ud.w = e.p.w / 2; e.inf = e.p.op ? 1 : 0; } },
  spout: { n: 'Suv manbai', p: { q: 120, on: 1, st: 1 }, make(e, x, y) { fx(B(e, x, y, { st: 1, a: e.p.a }), new pl.Box(.35, .16), 'temir', { noiron: 1 }); } },
  dam: { n: 'To‘g‘on', p: { w: 2, h: 4, m: 'tosh' }, make(e, x, y) { const { w, h, m } = e.p, b = B(e, x, y, { a: e.p.a, st: e.p.st }); fx(b, poly([[-w / 2, -h / 2], [w / 2, -h / 2], [-w / 2 + w * .25, h / 2], [-w / 2, h / 2]]), m, { friction: .95 }); b.ud.w = w / 2; b.ud.area = w * h * .6; } },
  gate: { n: 'Darvoza', p: { h: 3.4, op: 0 }, make(e, x, y) { const h = e.p.h, b = B(e, x, y, { st: 1 }); fx(b, new pl.Box(.5, .12, V(0, h * 1.5 + .3), 0), 'temir', { noiron: 1 }); fx(b, new pl.Box(.6, .06, V(0, -h / 2 + .06), 0), 'tosh'); const q = B(e, x, y, { st: 1 }); fx(q, new pl.Box(.11, h / 2), 'temir', { noiron: 1 }); e.o = e.p.op ? 1 : 0; e.moved = () => {}; } },
  mill: { n: 'Suv g‘ildiragi', p: { r: 1.5 }, make(e, x, y) { const r = e.p.r, b = B(e, x, y, { a: e.p.a }), o = { density: 45, noiron: 1, friction: .4 }; fx(b, new pl.Circle(V(0, 0), r * .42), 'yogoch', o); for (let i = 0; i < 8; i++) { const a = i * TAU / 8; fx(b, new pl.Box(r * .29, .05, V(Math.cos(a) * r * .71, Math.sin(a) * r * .71), a), 'yogoch', o); fx(b, new pl.Box(.05, .16, V(Math.cos(a) * r, Math.sin(a) * r), a), 'yogoch', o); } b.ud.w = r; e.wh = { r: r * .42, b }; } },
  man: { n: 'Stikman', p: { c: '', auto: 1 }, make(e, x, y) {
    const o = { density: 135, friction: .5, restitution: .05, filterCategoryBits: 8, filterMaskBits: 0xffff & ~8 };
    const L = [[0, .32, .11, .32], [0, .86, .17], [0, .4, .05, .16], [0, .1, .045, .16], [0, .4, .05, .16], [0, .1, .045, .16], [0, -.21, .065, .22], [0, -.65, .055, .22], [0, -.21, .065, .22], [0, -.65, .055, .22]];
    L.forEach((l, i) => { const b = B(e, x + l[0], y + l[1]); fx(b, l.length === 3 ? new pl.Circle(V(0, 0), l[2]) : new pl.Box(l[2], l[3]), 'yogoch', i > 5 ? { ...o, friction: .15 } : o); b.ud.bu = 1.42; b.ud.w = .2; });
    const J = (a, b, py, lo, hi) => pinJ(e.b[a], e.b[b], x, y + py, { lowerAngle: lo, upperAngle: hi, enableLimit: true, enableMotor: true, maxMotorTorque: 2, motorSpeed: 0 });
    e.j = [J(0, 1, .68, -.5, .5), J(0, 2, .55, -2.9, 2.9), J(2, 3, .25, -.05, 2.4), J(0, 4, .55, -2.9, 2.9), J(4, 5, .25, -.05, 2.4), J(0, 6, 0, -1.9, 1.9), J(6, 7, -.43, -2.3, .05), J(0, 8, 0, -1.9, 1.9), J(8, 9, -.43, -2.3, .05)];
    e.dir = 1; e.ph = 0; e.limp = 0; e.jt = 0; e.drive = 1; e.M = e.b.reduce((s, b) => s + b.getMass(), 0);
  } },
  bat: { n: 'Batareya', p: { V: 48 }, term: [[-.42, .5], [.42, .5]], make(e, x, y) { fx(B(e, x, y), new pl.Box(.65, .42), 'temir', { density: 160, noiron: 1 }); }, el: e => [e.p.V, .15] },
  lamp: { n: 'Lampa', p: { R: 24 }, term: [[-.3, -.42], [.3, -.42]], make(e, x, y) { const b = B(e, x, y); fx(b, new pl.Box(.34, .16, V(0, -.42), 0), 'temir', { density: 160, noiron: 1 }); fx(b, new pl.Circle(V(0, .12), .4), 'temir', { density: 12, noiron: 1 }); }, el: e => [0, e.p.R] },
  res: { n: 'Rezistor', p: { R: 10 }, term: [[-.75, 0], [.75, 0]], make(e, x, y) { fx(B(e, x, y), new pl.Box(.6, .2), 'tosh', { density: 100 }); }, el: e => [0, e.p.R] },
  sw: { n: 'Kalit', p: { on: 1 }, term: [[-.6, .05], [.6, .05]], make(e, x, y) { fx(B(e, x, y), new pl.Box(.7, .14), 'tosh', { density: 100 }); }, el: e => e.p.on ? [0, .01] : null },
  cap: { n: 'Kondensator', p: { C: 2, q: 0 }, term: [[-.5, 0], [.5, 0]], make(e, x, y) { fx(B(e, x, y), new pl.Box(.4, .45), 'tosh', { density: 100 }); }, el: e => [e.p.q / e.p.C, .2] },
  motor: { n: 'Elektr motor', p: { k: 4, n: 12 }, term: [[-.45, -.85], [.45, -.85]], make(e, x, y) {
    const r = e.p.n * GM / 2, b = B(e, x, y, { st: 1 }); fx(b, new pl.Box(.75, .4, V(0, -.95), 0), 'temir', { noiron: 1, ...GEAR });
    const g = B(e, x, y, { a: e.p.a }); fx(g, new pl.Circle(V(0, 0), r), 'temir', { density: 16, noiron: 1, ...GEAR }); pinJ(b, g, x, y); e.gear = { n: e.p.n, r, b: g }; e.wh = { r, b: g };
  }, el: e => [e.p.k * e.b[1].getAngularVelocity(), .5] },
  emag: { n: "Elektromagnit", p: { N: 60 }, term: [[-.5, .5], [.5, .5]], make(e, x, y) { fx(B(e, x, y, { st: 1 }), new pl.Box(.7, .5), 'temir', { noiron: 1 }); }, el: () => [0, 3], poles: e => { const q = clamp(-e.i * e.p.N / 160, -8, 8); return [[0, -.5, q], [0, .5, -q]]; } },
  coil: { n: 'G‘altak', p: { N: 40 }, term: [[-1, -.8], [-1, .8]], make(e, x, y) { const b = B(e, x, y, { st: 1 }); for (const s of [-1, 1]) fx(b, new pl.Box(.16, .9, V(s * .75, 0), 0), 'tosh', { friction: .02 }); }, el: e => [e.emf || 0, 2], poles: e => { const q = clamp(e.i * e.p.N / 900, -3, 3); return [[0, .8, q], [0, -.8, -q]]; } },
  magnet: { n: 'Magnit', p: { q: 1 }, make(e, x, y) { const b = B(e, x, y, { a: e.p.a, st: e.p.st }); fx(b, new pl.Box(.7, .24), 'temir', { density: 140, noiron: 1 }); }, poles: e => [[-.55, 0, e.p.q], [.55, 0, -e.p.q]] },
  mol: { n: 'Molekulalar', p: { T: 300, N: 56 }, make(e, x, y) { const b = B(e, x, y, { st: 1 }); fx(b, new pl.Box(2.1, 1.6), 'tosh'); molInit(e); } },
  piston: { n: 'Gazli porshen', p: { T: 300, n: 20, Pb: 900, lk: 0, fuel: 0 }, make(e, x, y) {
    const b = B(e, x, y, { st: 1 }), o = { friction: 0 }; fx(b, new pl.Box(1.7, .12, V(0, -.12), 0), 'temir', { ...o, noiron: 1 }); for (const s of [-1, 1]) fx(b, new pl.Box(.1, 2.4, V(s * 1.6, 2.4), 0), 'temir', { ...o, noiron: 1 });
    const q = B(e, x, y + 1.66); fx(q, new pl.Box(1.47, .16), 'temir', { friction: .6, density: 320, noiron: 1 });
    e.pj = G.world.createJoint(new pl.PrismaticJoint({ enableLimit: true, lowerTranslation: -1.4, upperTranslation: 2.7 }, b, q, q.getPosition(), V(0, 1))); e.T = e.p.T; gasInit(e, 2.6, 1.4);
  } },
  vessel: { n: 'Gaz balloni', p: { w: 1.7, h: .7, T: 300, n: 30, Pb: 2000, fuel: 0 }, make(e, x, y) { const { w, h } = e.p, b = B(e, x, y, { a: e.p.a, st: e.p.st }), c = Math.min(w, h) * .3; fx(b, poly([[-w / 2, -h / 2 + c], [-w / 2 + c, -h / 2], [w / 2 - c, -h / 2], [w / 2, -h / 2 + c], [w / 2, h / 2 - c], [w / 2 - c, h / 2], [-w / 2 + c, h / 2], [-w / 2, h / 2 - c]]), 'temir', { density: 70, noiron: 1 }); b.ud.w = w / 2; e.T = e.p.T; gasInit(e, w * .8, h * .75); } },
  pipe: { n: 'Truba', p: { w: 4, d: .7, op: 1, cap: 0 }, make(e, x, y) { const { w, d } = e.p, b = B(e, x, y, { a: e.p.a, st: e.p.st }), o = { friction: .12, density: 260, noiron: 1 }; for (const s of [-1, 1]) fx(b, new pl.Box(w / 2, .035, V(0, s * (d / 2 + .035)), 0), 'temir', o); if (e.p.cap) fx(b, new pl.Box(.035, d / 2 + .07, V(-w / 2 - .035, 0), 0), 'temir', o); b.ud.w = w / 2; } },
  gun: { n: 'Prujinali otgich', p: { w: 3.2, d: .5, k: 4000, x: .8, kg: 5, a: .6 }, make(e, x, y) {
    const { w, d } = e.p, b = B(e, x, y, { st: 1 }), o = { friction: .02, noiron: 1 }; for (const s of [-1, 1]) fx(b, new pl.Box(w / 2, .035, V(0, s * (d / 2 + .035)), 0), 'temir', o); fx(b, new pl.Box(.05, d / 2 + .07, V(-w / 2 - .05, 0), 0), 'temir', o);
    const x0 = -w / 2 + 1.3, q = B(e, x + x0, y); fx(q, new pl.Box(.05, d * .47), 'temir', { ...o, density: 3 / (.1 * d * .94) }); q.setBullet(true); e.pj = G.world.createJoint(new pl.PrismaticJoint({ enableLimit: true, lowerTranslation: -1.2, upperTranslation: 0 }, b, q, q.getPosition(), V(1, 0))); e.x0 = x0;
    if (!e.p.done) { const a = e.p.a || 0; b.setAngle(a); q.setTransform(b.getWorldPoint(V(x0, 0)), a); } e.p.done = 1; e.ck = 0; e.drive = 0;
  } },
  free: { n: 'Chizilgan jism', p: { m: 'yogoch', v: [], ps: [] }, make(e, x, y) { const b = B(e, x, y, { a: e.p.a, st: e.p.st }); let A = 0; for (const q of e.p.ps) { if (areaOf(q) < 4e-4) continue; fx(b, poly(q), e.p.m); A += areaOf(q); } b.ud.area = A; b.ud.w = Math.max(...e.p.v.map(q => Math.hypot(q[0], q[1]))) * .8; } },
  speaker: { n: 'Karnay (tovush)', p: { f: 170, on: 1, amp: 1 }, make(e, x, y) { fx(B(e, x, y, { a: e.p.a, st: e.p.st }), new pl.Box(.35, .5), 'yogoch', { density: 40 }); } },
  mic: { n: 'Mikrofon', p: {}, make(e, x, y) { fx(B(e, x, y, { st: e.p.st }), poly([[-.3, -.6], [.3, -.6], [.09, .6], [-.09, .6]]), 'temir', { density: 40, noiron: 1 }); } },
  tx: { n: 'Radio uzatgich', p: { f: 100, on: 1, amp: 1 }, make(e, x, y) { fx(B(e, x, y, { st: e.p.st }), poly([[-.45, -1.1], [.45, -1.1], [.07, 1.1], [-.07, 1.1]]), 'temir', { density: 30, noiron: 1 }); } },
  rx: { n: 'Radio qabul qilgich', p: {}, make(e, x, y) { fx(B(e, x, y, { st: e.p.st }), new pl.Box(.5, .32), 'temir', { density: 40, noiron: 1 }); } }
};
/* Molekulyar dinamika: Lennard-Jons potensiali, sigma = 0.27 m */
const SG = .27;
function molInit(e) { const n = e.p.N, a = e.mp = []; for (let i = 0; i < n; i++) a.push({ x: -5.2 + (i % 10) * 1.12 + ((i / 10 | 0) % 2) * .5, y: -4.8 + (i / 10 | 0) * .98, vx: Math.random() - .5, vy: Math.random() - .5, fx: 0, fy: 0 }); }
function molStep(e, dt) {
  const a = e.mp, n = a.length, W = 2 / SG - .45, H = 1.5 / SG - .45, Ts = .4 * e.p.T / 273;
  for (let s = 0; s < 3; s++) {
    for (const p of a) { p.vx += p.fx * dt / 2; p.vy += p.fy * dt / 2; p.x += p.vx * dt; p.y += p.vy * dt; if (Math.abs(p.x) > W) { p.x = clamp(p.x, -W, W); p.vx = -p.vx; } if (Math.abs(p.y) > H) { p.y = clamp(p.y, -H, H); p.vy = -p.vy; } p.fx = 0; p.fy = -.012 * G.g; }
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      const p = a[i], q = a[j], dx = p.x - q.x, dy = p.y - q.y, r2 = Math.max(dx * dx + dy * dy, .64); if (r2 > 7.3) continue;
      const i2 = 1 / r2, i6 = i2 * i2 * i2, f = 24 * i6 * (2 * i6 - 1) * i2; p.fx += f * dx; p.fy += f * dy; q.fx -= f * dx; q.fy -= f * dy;
    }
    let K = 0; for (const p of a) { p.vx += p.fx * dt / 2; p.vy += p.fy * dt / 2; K += p.vx * p.vx + p.vy * p.vy; }
    const c = Math.sqrt(1 + .02 * (Ts / Math.max(K / 2 / n, 1e-4) - 1)); for (const p of a) { p.vx = clamp(p.vx * c, -9, 9); p.vy = clamp(p.vy * c, -9, 9); }
  }
}
/* ---------- Yaratish, bog'lash, o'chirish ---------- */
function add(type, x, y, p = {}, id) {
  const e = { id: id || G.nid++, type, p: { ...T[type].p, ...p }, b: [], ctl: 0, i: 0, v: 0 }; G.nid = Math.max(G.nid, e.id + 1);
  T[type].make(e, x, y); if (e.p.hl) for (const b of e.b) { for (let f = b.getFixtureList(); f; f = f.getNext()) f.setDensity(f.getDensity() * .07); b.resetMassData(); } G.ver = (G.ver || 0) + 1; if (e.p.kg) { const b = e.b[0], k = e.p.kg / b.getMass(); if (b.getType() === 'dynamic' && type !== 'gun') { for (let f = b.getFixtureList(); f; f = f.getNext()) f.setDensity(f.getDensity() * k); b.resetMassData(); } } if (e.p.mu != null) for (const b of e.b) for (let f = b.getFixtureList(); f; f = f.getNext()) f.setFriction(e.p.mu); G.ents.set(e.id, e); return e;
}
const refB = r => r ? G.ents.get(r[0]).b[r[1]] : G.ground;
function link(l) {
  l.id = l.id || G.nid++; G.nid = Math.max(G.nid, l.id + 1);
  if (l.t !== 'wire') buildLink(l); G.links.set(l.id, l); G.jn = null; G.ver = (G.ver || 0) + 1; return l;
}
function buildLink(l) {
  const a = refB(l.a), b = refB(l.to), A = a.getWorldPoint(V(...l.la)), Bp = b.getWorldPoint(V(...l.lb)); l.A = a; l.B = b;
  if (l.ref == null) l.ref = b.getAngle() - a.getAngle();
  const J = j => { (l.j = l.j || []).push(G.world.createJoint(j)); }, base = { localAnchorA: V(...l.la), localAnchorB: V(...l.lb), referenceAngle: l.ref }, d = Math.hypot(A.x - Bp.x, A.y - Bp.y);
  if (l.t === 'pin') J(new pl.RevoluteJoint({ ...base, enableMotor: !!l.mt, motorSpeed: l.sp || 0, maxMotorTorque: l.tq || 0 }, a, b));
  if (l.t === 'weld') J(new pl.WeldJoint(base, a, b));
  if (l.t === 'rod') { l.L = l.L || Math.max(d, .1); J(new pl.DistanceJoint({ ...base, length: l.L, collideConnected: true }, a, b)); }
  if (l.t === 'spring') { l.L = l.L || Math.max(d, .2); l.k = l.k || 1500; }
  if (l.t === 'pulley') { const m = Math.max(A.y, Bp.y) + 4; if (!l.ga) { let gx = (A.x + Bp.x) / 2, w = clamp(Math.abs(A.x - Bp.x) / 2, .5, 40), s = A.x < Bp.x ? 1 : -1; l.ga = [gx - w * s, m]; l.gb = [gx + w * s, m]; l.LA = m - A.y; l.LB = m - Bp.y; } J(new pl.PulleyJoint({ ...base, groundAnchorA: V(...l.ga), groundAnchorB: V(...l.gb), lengthA: l.LA, lengthB: l.LB, ratio: 1, collideConnected: true }, a, b)); }
  if (l.t === 'rope') {
    l.L = l.L || Math.max(d * 1.02, .4); const n = clamp(Math.round(l.L / .34), 2, 44), s = l.L / n, ux = d > .01 ? (Bp.x - A.x) / d : 0, uy = d > .01 ? (Bp.y - A.y) / d : -1, ang = Math.atan2(uy, ux); l.b = []; l.tm = l.tm || 60; l.EA = l.EA || 500; l.s = s; l.skip = new Set([a, b]); let prev = a, pa = V(...l.la);
    for (let i = 0; i < n; i++) {
      const t = (i + .5) / n, sg = l.b0 && l.b0[i], c = G.world.createBody({ type: 'dynamic', position: sg ? V(sg[0], sg[1]) : V(A.x + ux * d * t, A.y + uy * d * t), angle: sg ? sg[2] : ang, linearDamping: .15, angularDamping: 1.5 });
      c.setUserData(c.ud = { link: l, F: {} }); c.createFixture({ shape: new pl.Box(s / 2, .045), density: 45, friction: .6, filterCategoryBits: 4, filterMaskBits: 0xffff & ~4 });
      if (l.cut !== i) J(new pl.RevoluteJoint({ localAnchorA: pa, localAnchorB: V(-s / 2, 0) }, prev, c)); prev = c; pa = V(s / 2, 0); l.b.push(c);
    }
    J(new pl.RevoluteJoint({ localAnchorA: pa, localAnchorB: V(...l.lb) }, prev, b)); l.b0 = null;
  }
}
function unlink(l) { G.jn = null; G.ver = (G.ver || 0) + 1; G.links.delete(l.id); if (l.j) l.j.forEach(j => G.world.destroyJoint(j)); if (l.b) l.b.forEach(b => G.world.destroyBody(b)); l.j = l.b = null; }
function relink(l) { const c = { ...l }; if (l.b) c.b0 = l.b.map(b => [b.getPosition().x, b.getPosition().y, b.getAngle()]); unlink(l); delete c.j; delete c.b; delete c.skip; link(c); return c; }
function remove(e) {
  for (const l of [...G.links.values()]) if (touches(l, e)) unlink(l);
  e.b.forEach(b => G.world.destroyBody(b)); if (e.water) G.waters.splice(G.waters.indexOf(e.water), 1); G.ents.delete(e.id);
}
const touches = (l, e) => (l.a && l.a[0] === e.id) || (l.to && l.to[0] === e.id);
/* l.a, l.to: [jism id, qism] yoki null (dunyo). Bog'lash uchun qulay funksiya: */
function join(t, ra, pa, rb, pb, o = {}) {
  const A = ra ? G.ents.get(ra[0]).b[ra[1]] : G.ground, C = rb ? G.ents.get(rb[0]).b[rb[1]] : G.ground, la = A.getLocalPoint(V(...pa)), lb = C.getLocalPoint(V(...pb));
  return link({ t, a: ra, to: rb, la: [la.x, la.y], lb: [lb.x, lb.y], ...o });
}
function wireUp(a, i, b, j) { return link({ t: 'wire', a: [a.id, i], to: [b.id, j] }); }
const pinW = (e, i = 0, o = {}) => { const p = e.b[i].getPosition(); return join('pin', null, [p.x, p.y], [e.id, i], [p.x, p.y], o); };
function snapGear(e) { // yaqin tishli g'ildirakka aniq tegadigan joyga suradi va tishlarini moslaydi
  const g = e.gear; if (!g) return; const p = g.b.getPosition(); let best, bd = .7;
  for (const o of G.ents.values()) if (o !== e && o.gear) { const q = o.gear.b.getPosition(), d = Math.abs(Math.hypot(p.x - q.x, p.y - q.y) - g.r - o.gear.r); if (d < bd) { bd = d; best = o.gear; } }
  if (!best) return; const q = best.b.getPosition(), f = Math.atan2(p.y - q.y, p.x - q.x), R = g.r + best.r; shift(e, q.x + R * Math.cos(f) - p.x, q.y + R * Math.sin(f) - p.y);
  const pA = TAU / best.n, pB = TAU / g.n, u = (f - best.b.getAngle()) / pA; g.b.setTransform(g.b.getPosition(), f + Math.PI - pB * (.5 - (u - Math.floor(u))));
}
function shift(e, dx, dy) { for (const b of e.b) { const p = b.getPosition(); b.setTransform(V(p.x + dx, p.y + dy), b.getAngle()); b.setAwake(true); } if (e.moved) e.moved(); }
function moveEnt(e, dx, dy) { // dunyoga mixlangan bog'lar ham birga ko'chadi
  shift(e, dx, dy);
  for (const l of [...G.links.values()]) if (l.t !== 'wire' && touches(l, e)) {
    if (!l.a) { l.la[0] += dx; l.la[1] += dy; } if (!l.to) { l.lb[0] += dx; l.lb[1] += dy; }
    if (l.t === 'pin' || l.t === 'weld') { if (l.a && l.to) { const o = l.a[0] === e.id ? l.to : l.a; if (o[0] !== e.id && G.ents.get(o[0]).b[o[1]].getType() !== 'static') continue; const A = refB(l.a), p = refB(l.to).getWorldPoint(V(...l.lb)), q = A.getLocalPoint(p); l.la = [q.x, q.y]; } relink(l); }
  }
}
function turn(e, a) { if (e.type === 'gun') { turn0(e, a); gunLoad(e); } else turn0(e, a); }
function turn0(e, a) { const c = e.b[0].getPosition().clone(), C = Math.cos(a), S = Math.sin(a); for (const b of e.b) { const p = b.getPosition(), x = p.x - c.x, y = p.y - c.y; b.setTransform(V(c.x + x * C - y * S, c.y + x * S + y * C), b.getAngle() + a); b.setAwake(true); } for (const l of [...G.links.values()]) if ((l.t === 'weld' || l.t === 'pin') && touches(l, e)) { const mv = l.to && l.to[0] === e.id, W = mv ? refB(l.a).getWorldPoint(V(...l.la)) : refB(l.to).getWorldPoint(V(...l.lb)), q = refB(mv ? l.to : l.a).getLocalPoint(W); l[mv ? 'lb' : 'la'] = [q.x, q.y]; l.ref = null; relink(l); } }

/* ---------- Bir qadam ---------- */
function terms(e) { return (T[e.type].term || []).map(t => e.b[0].getWorldPoint(V(t[0], t[1]))); }
function circuit(dt) {
  const C = [], id = new Map(); let n = 0;
  for (const e of G.ents.values()) if (T[e.type].el) { id.set(e.id, n); n += 2; C.push(e); }
  if (!n) return; const M = Array.from({ length: n }, (_, i) => { const r = new Float64Array(n + 1); r[i] = 1e-6; return r; }), W = [];
  const g2 = (a, b, g) => { M[a][a] += g; M[b][b] += g; M[a][b] -= g; M[b][a] -= g; };
  for (const e of C) { const m = T[e.type].el(e), a = id.get(e.id); e.m = m; if (m) { g2(a + 1, a, 1 / m[1]); M[a + 1][n] += m[0] / m[1]; M[a][n] -= m[0] / m[1]; } }
  for (const l of G.links.values()) if (l.t === 'wire') { const a = id.get(l.a[0]) + l.a[1], b = id.get(l.to[0]) + l.to[1]; if (a !== b) { g2(a, b, 50); W.push([l, a, b]); } }
  for (let c = 0; c < n; c++) {
    let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; [M[c], M[p]] = [M[p], M[c]];
    for (let r = c + 1; r < n; r++) { const f = M[r][c] / M[c][c]; if (f) for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]; }
  }
  const x = new Float64Array(n); for (let r = n - 1; r >= 0; r--) { let s = M[r][n]; for (let k = r + 1; k < n; k++) s -= M[r][k] * x[k]; x[r] = s / M[r][r]; }
  for (const e of C) {
    const a = id.get(e.id), m = e.m; e.v = x[a + 1] - x[a]; e.i = m ? (m[0] - e.v) / m[1] : 0; if (Math.abs(e.i) < 1e-3) e.i = 0; // e.i: musbat qutbdan chiqayotgan tok
    if (e.type === 'cap') e.p.q -= e.i * dt;
    if (e.type === 'lamp') { const P = e.i * e.i * e.p.R; e.glow = (e.glow || 0) + (clamp(P / 96, 0, 1.8) - (e.glow || 0)) * Math.min(1, dt * 14); }
    if (e.type === 'motor' && e.i) { const q = clamp(-e.p.k * e.i, -4000, 4000), g = e.b[1]; g.applyTorque(q, true); }
    if (e.type === 'bat' && Math.abs(e.i) > 150 && Math.random() < dt * 40) { const p = e.b[0].getPosition(); part(p.x, p.y + .5, (Math.random() - .5) * 5, Math.random() * 5, .4, .05, 'uchqun'); }
  }
  for (const [l, a, b] of W) { l.i = (x[a] - x[b]) * 50; l.ph = ((l.ph || 0) + clamp(l.i, -40, 40) * dt * .12) % 1; }
}
function poles() { const P = []; for (const e of G.ents.values()) { const f = T[e.type].poles; if (f) for (const q of f(e)) if (q[2]) { const w = e.b[0].getWorldPoint(V(q[0], q[1])); P.push({ x: w.x, y: w.y, q: q[2], b: e.b[0], e }); } } return P; }
function fieldAt(P, x, y, ex) { let X = 0, Y = 0; for (const p of P) { if (p.e === ex) continue; const dx = x - p.x, dy = y - p.y, r2 = dx * dx + dy * dy + .12, k = p.q / (r2 * Math.sqrt(r2)); X += dx * k; Y += dy * k; } return [X, Y]; }
function magnets(dt) {
  const P = G.poles = poles();
  for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
    const a = P[i], b = P[j]; if (a.b === b.b) continue; const dx = b.x - a.x, dy = b.y - a.y, r2 = dx * dx + dy * dy; if (r2 > 200) continue;
    const r = Math.sqrt(r2) + .01, f = 700 * a.q * b.q / (r2 + .1); if (Math.abs(f) < 1) continue; pull(b, dx / r * f, dy / r * f); pull(a, -dx / r * f, -dy / r * f);
  }
  if (P.length) for (const e of G.ents.values()) for (const b of e.b) if (b.ud.iron && b.getType() !== 'static') {
    const c = b.getWorldCenter(), m = b.getMass(); for (const p of P) { const dx = p.x - c.x, dy = p.y - c.y, d = Math.hypot(dx, dy); if (d > 9) continue; const r = Math.max(d - (b.ud.w || .4) * .8, .12), f = Math.min(420 * p.q * p.q * Math.min(1, m / 120) / (r * r * r + .06), 9000); if (f < m * .3) continue; force(b, dx / d * f, dy / d * f, null, 'magnit'); pull(p, -dx / d * f, -dy / d * f); }
  }
  for (const e of G.ents.values()) if (e.type === 'coil') { const c = e.b[0].getPosition(), a = e.b[0].getAngle(), f = fieldAt(P, c.x, c.y, e), B = -f[0] * Math.sin(a) + f[1] * Math.cos(a); e.emf = e.B == null ? 0 : (e.emf || 0) * .6 - .4 * clamp(e.p.N * .4 * (B - e.B) / dt, -160, 160); e.B = B; }
}
const pull = (p, x, y) => { if (p.b.getType() !== 'static') force(p.b, x, y, V(p.x, p.y), 'magnit'); };
function gears(dt) {
  const g = []; for (const e of G.ents.values()) if (e.gear) g.push(e.gear); const P = [];
  for (let i = 0; i < g.length; i++) for (let j = i + 1; j < g.length; j++) {
    const a = g[i], b = g[j], p = a.b.getPosition(), q = b.b.getPosition(), dx = q.x - p.x, dy = q.y - p.y; if (Math.abs(Math.hypot(dx, dy) - a.r - b.r) > .1) continue;
    const f = Math.atan2(dy, dx), u = (f - a.b.getAngle()) / (TAU / a.n), v = (f + Math.PI - b.b.getAngle()) / (TAU / b.n); let s = u + v - .5; s -= Math.round(s); P.push([a.b, a.r, b.b, b.r, clamp(s * Math.PI * GM * .1 / dt, -2, 2)]);
  }
  for (const l of G.links.values()) if (l.t === 'belt') { const a = G.ents.get(l.a[0]).wh, b = G.ents.get(l.to[0]).wh; P.push([a.b, a.r, b.b, -b.r, 0]); }
  for (let k = 0; k < 12; k++) for (const [a, ra, b, rb, bias] of P) {
    const ia = 1 / Math.max(a.getInertia(), .01), ib = 1 / Math.max(b.getInertia(), .01), wa = a.getAngularVelocity(), wb = b.getAngularVelocity(), s = (bias - wa * ra - wb * rb) / (ra * ra * ia + rb * rb * ib);
    if (Math.abs(s) < 1e-5) continue; if (!a.isAwake()) a.setAwake(true); if (!b.isAwake()) b.setAwake(true); a.setAngularVelocity(wa + s * ra * ia); b.setAngularVelocity(wb + s * rb * ib);
  }
}
/* Odamcha o'zi qaror qiladi: yuradi, to'siqdan sakraydi, jar va suv oldida qaytadi */
function ray(x0, y0, x1, y1, e) { let r = null, k = 1; G.world.rayCast(V(x0, y0), V(x1, y1), (f, p, n, q) => { const u = f.getBody().ud; if (u.link || u.e && (u.e === e || u.e.type === 'man') || q > k) return -1; r = { b: f.getBody(), y: p.y, x: p.x, n: n.clone() }; k = q; return q; }); return r; }
function think(e, dt) {
  e.tk = (e.tk || 0) - dt; const p = e.b[0].getPosition(); if (e.ctl) e.goal = null;
  if (e.goal != null && !e.ctl) { const d = e.goal - p.x; e.go = Math.abs(d) < .25 ? 0 : Math.sign(d); if (!e.go) { e.goal = null; e.tw = 3; } }
  else if (!e.p.auto) e.go = 0;
  else if (!e.ctl) { e.tw = (e.tw ?? Math.random() * 2) - dt; if (e.tw < 0) { if (e.go) { e.go = 0; e.tw = 1 + Math.random() * 3; } else { e.go = Math.random() < .5 ? -1 : 1; e.tw = 3 + Math.random() * 6; } } }
  const d = Math.sign(e.ctl || e.go || 0); if (!d || e.tk > 0 || e.air) return; e.tk = .12; const fy = p.y - 1.22;
  const lo = ray(p.x, fy + .22, p.x + d * .62, fy + .22, e), hi = lo && ray(p.x, fy + 1, p.x + d * .7, fy + 1, e);
  if (lo && Math.abs(lo.n.x) > .75) { const light = lo.b.getType() === 'dynamic' && lo.b.getMass() < 45; if (!hi && !light) e.jump = 1; else if (hi && !light && !e.ctl) { if (e.goal != null) e.goal = null; e.go = -d; e.tw = 3 + Math.random() * 4; } return; }
  if (!e.ctl) { const X = p.x + d * .9, h = ray(X, p.y, X, fy - 1.4, e), w = waterAt(X, fy - .7), L = lim(); if (!h || w && !(h.b.ud.e && h.y > surf(w, X) - 1) || X < L[0] + .5 || X > L[1] - .5) { e.goal = null; e.go = e.p.auto ? -d : 0; e.tw = 3 + Math.random() * 4; } }
}
function man(e, dt) {
  const t = e.b[0], J = e.j; e.limp = Math.max(0, e.limp - dt); e.jt = Math.max(0, e.jt - dt);
  const soft = e.p.limp || e.limp > 0 || e.held, pose = (i, a, q = 45) => { const j = J[i]; j.setMaxMotorTorque(soft ? 1.5 : q); j.setMotorSpeed(soft ? 0 : clamp((a - j.getJointAngle()) * 14, -14, 14)); };
  if (soft) { for (let i = 0; i < 9; i++) pose(i, 0); e.air = 1; return; }
  think(e, dt); const cx = e.ctl || e.go || 0, top = e.ctl ? 3.6 : 1.5; if (!t.isAwake() && !cx && !e.jump) return;
  if (cx && Math.sign(cx) !== e.dir) { e.dir = Math.sign(cx); const d = e.dir; for (const k of [6, 8]) d > 0 ? J[k].setLimits(-2.3, .05) : J[k].setLimits(-.05, 2.3); for (const k of [2, 4]) d > 0 ? J[k].setLimits(-.05, 2.4) : J[k].setLimits(-2.4, .05); }
  const a = Math.atan2(Math.sin(t.getAngle()), Math.cos(t.getAngle())), M = e.M, hip = t.getWorldPoint(V(0, -.32)), D = e.dir; let hit, fr = 1;
  if (!e.jt && Math.abs(a) < 1.2) G.world.rayCast(hip, V(hip.x, hip.y - 1.3), (f, p, n, k) => { const u = f.getBody().ud; if (u.e === e || u.link || f.isSensor() || k > fr) return -1; if (n.y < .5) return -1; hit = { b: f.getBody(), p: p.clone() }; fr = k; return k; });
  t.applyTorque(clamp(-a * 520 - t.getAngularVelocity() * 48, -420, 420), true);
  const v = t.getLinearVelocity(); let run = 0;
  if (hit && fr * 1.3 < 1.12) {
    const sv = hit.b.getLinearVelocityFromWorldPoint(hit.p), rx = v.x - sv.x, up = clamp(M * (G.g + 130 * (.9 - fr * 1.3) - 15 * (v.y - sv.y)), 0, 4.5 * M * Math.max(G.g, 3)), h = M * clamp((cx * top - rx) * 9, -9, 9);
    force(t, h, up, null, 'tayanch'); if (hit.b.getType() !== 'static') force(hit.b, -h, -up, hit.p, 'yuk'); run = Math.min(1, .35 + Math.abs(rx) / 3) * Math.min(1, Math.abs(rx) * 3); { const o = Math.floor(e.ph / Math.PI); e.ph += rx * D * dt * (3.6 - run * .8); if (Math.floor(e.ph / Math.PI) !== o && run > .3) emit('step', hit.p.x, hit.p.y, run); } e.air = 0;
    if (e.jump) { for (const b of e.b) { const w = b.getLinearVelocity(); b.setLinearVelocity(V(w.x, w.y + 5)); } if (hit.b.getType() !== 'static') hit.b.applyLinearImpulse(V(0, -M * 5), hit.p, true); e.jt = .35; }
  } else { e.air = 1; if (e.b[0].ud.wet) force(t, cx * M * 4, 0, null, 'suzish'); else if (cx) force(t, cx * M * 1.2, 0, null, 'suzish'); e.ph += dt * 5 * (e.b[0].ud.wet ? 1 : 0); }
  e.jump = 0; const s = Math.sin(e.ph), wet = e.b[0].ud.wet;
  pose(0, 0); pose(1, D * (wet ? 1.6 + s : -s * .75 * run + .1), 14); pose(3, D * (wet ? 1.6 - s : s * .75 * run - .1), 14); pose(2, D * (.25 + run * .8), 10); pose(4, D * (.25 + run * .8), 10);
  pose(5, D * s * .7 * run + (e.air && !wet ? .3 : 0)); pose(7, -D * s * .7 * run - (e.air && !wet ? .3 : 0)); pose(6, -D * Math.max(0, Math.cos(e.ph)) * 1.1 * run); pose(8, -D * Math.max(0, -Math.cos(e.ph)) * 1.1 * run);
}
function machines(e, dt) {
  const p = e.p, b = e.b[0];
  if (e.type === 'man') man(e, dt);
  else if (e.type === 'car') { for (const j of e.j) { j.setMotorSpeed(-e.ctl * p.sp); j.setMaxMotorTorque(e.ctl ? p.tq : Math.abs(b.getLinearVelocity().x) < .4 && !G.thr ? 900 : 25); } if (e.ctl) b.setAwake(true); }
  else if (e.type === 'boat') {
    const rim = [[-4, 1], [4.6, 1]].some(q => { const w = b.getWorldPoint(V(...q)); return waterAt(w.x, w.y); }); e.flood = clamp(e.flood + (rim ? .3 : -.02) * dt, 0, 1);
    if (e.ctl) { const s = b.getWorldPoint(V(-3.2, -.9)); if (waterAt(s.x, s.y)) { const f = b.getWorldVector(V(e.ctl * p.th, 0)); force(b, f.x, f.y, b.getWorldPoint(V(-1, -.5)), 'motor'); if (Math.random() < .3) part(s.x, waterTop(s.x), -e.ctl * 3 * Math.random(), 2 * Math.random(), .7, .07, 'suv'); } }
  } else if (e.type === 'rocket' || e.type === 'engine') { if (e.p.on) thrust(e, dt); else e.gim = 0;
  } else if (e.type === 'para') chute(e, dt);
  else if (e.type === 'mol') e.skip || molStep(e, Math.min(.012, dt * 1.2));
  else if (e.type === 'piston' || e.type === 'vessel') gas(e, dt);
  else if (e.type === 'gun') gun(e, dt);
  else if (e.type === 'spout') { if (p.on) { e.ac = (e.ac || 0) + p.q / FM * dt; const a = b.getAngle(), P = b.getPosition(); while (e.ac > 1) { e.ac--; const o = (Math.random() - .5) * .2, d = .42 + Math.random() * .1; fluidAdd(P.x + Math.cos(a) * d - Math.sin(a) * o, P.y + Math.sin(a) * d + Math.cos(a) * o, Math.cos(a) * 3, Math.sin(a) * 3); } } }
  else if (e.type === 'gate') { const t = p.op ? 1 : 0; e.o += clamp(t - e.o, -dt * .8, dt * .8); const P = b.getPosition(); e.b[1].setTransform(V(P.x, P.y + e.o * p.h * .97), 0); if (Math.abs(t - e.o) > 1e-6 && G.fl) G.fl.still = 0; }
}
/* ---------- Raketa: tortish, yoqilg'i, muvozanat ---------- */
function stage(e) { // ajratgichgacha bo'lgan bosqich
  if (e.sv === G.ver && e.sg) return e.sg; const S = new Set([e]), Q = [e]; while (Q.length) { const x = Q.pop(); if (x.type === 'sep') continue; for (const l of G.links.values()) { if (l.spl || !['weld', 'pin', 'rod'].includes(l.t) || !l.a || !l.to || !touches(l, x)) continue; const y = G.ents.get(l.a[0] === x.id ? l.to[0] : l.a[0]); if (y && !S.has(y)) { S.add(y); Q.push(y); } } } e.sv = G.ver; return e.sg = [...S]; }
function whole(e) { if (e.wv === G.ver && e.wg) return e.wg; e.wv = G.ver; return e.wg = asm(e); }
function massOf(S) { let m = 0, x = 0, y = 0, I = 0, vx = 0, vy = 0; for (const e of S) for (const b of e.b) { if (b.getType() === 'static') continue; const k = b.getMass(), c = b.getWorldCenter(), v = b.getLinearVelocity(); m += k; x += k * c.x; y += k * c.y; vx += k * v.x; vy += k * v.y; } m = m || 1; x /= m; y /= m; for (const e of S) for (const b of e.b) if (b.getType() !== 'static') { const c = b.getWorldCenter(); I += b.getInertia() + b.getMass() * ((c.x - x) ** 2 + (c.y - y) ** 2); } return { m, x, y, I, vx: vx / m, vy: vy / m }; }
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), isTk = e => e.type === 'ftank' || e.type === 'rocket' || e.type === 'engine';
/* Butun yig'ma uchun muvozanat: avval kuchlarni taqsimlaydi, qolganini soplo burilishi bilan to'g'rilaydi */
function engCtl(dt) {
  const done = new Set(); for (const e of G.ents.values()) {
    if (!e.noz) continue; if (!e.p.on) { e.sp = Math.max(0, (e.sp || 0) - dt * 3); e.gim = 0; e.a0 = null; continue; } if (done.has(e)) continue; const S = whole(e), L = S.filter(x => x.noz && x.p.on), M = massOf(S); L.forEach(x => done.add(x)); const lead = L.find(x => x.p.sas) || L[0], b = lead.b[0], a = b.getAngle(); if (lead.a0 == null) { for (const x of L) if (x.a0 == null) x.a0 = x.b[0].getAngle(); }
    const up = Math.abs(wrap(lead.a0)) < .8, c = lead.ctl || 0, tg = (up ? -lead.p.ta * Math.PI / 180 : lead.a0) - c * .42, w = b.getAngularVelocity(), Q = L.map(x => { const n = x.b[0].getWorldPoint(V(...x.noz)), k = x.b[0].getAngle(), ux = -Math.sin(k), uy = Math.cos(k), rx = n.x - M.x, ry = n.y - M.y, sp = Math.min(1, (x.sp || 0) + dt * 1.8); x.sp = sp; return { x, ux, uy, d: -(rx * ux + ry * uy), t: (rx * uy - ry * ux) * x.p.th * sp, T: x.p.th * sp }; }); let g = 1;
    if (lead.p.hov && G.g) { const Ty = Q.reduce((s, q) => s + q.T * q.uy, 0), vd = (lead.cv || 0) * 9; if (Ty > 0) g = clamp((G.g + clamp((vd - M.vy) * 1.6, -8, 8)) * M.m / Ty, .04, 1); if (!c) { const vx = clamp(M.vx * .035, -.35, .35); lead.tb = (lead.tb || 0) + (vx - (lead.tb || 0)) * Math.min(1, dt * 3); } else lead.tb = 0; } const tgt = tg + (lead.p.hov && up ? lead.tb || 0 : 0);
    for (const q of Q) { q.T *= g; q.t *= g; } if (lead.p.sas) { const al = clamp(-7 * wrap(a - tgt) - 4.8 * w, -6, 6); let need = M.I * al - Q.reduce((s, q) => s + q.t, 0); const op = Q.filter(q => q.t * need < 0), sum = op.reduce((s, q) => s + Math.abs(q.t), 0); if (sum > 1 && Q.length > 1) { const f = clamp(Math.abs(need) / sum, 0, .75); for (const q of op) { q.T *= 1 - f; } need -= Math.sign(need) * f * sum; } const Bk = Q.reduce((s, q) => s + q.d * q.T, 0), dl = Math.abs(Bk) > 1 ? -need / Bk : 0; for (const q of Q) q.g = clamp(dl, -q.x.p.gm * Math.PI / 180, q.x.p.gm * Math.PI / 180); } else for (const q of Q) q.g = c * q.x.p.gm * Math.PI / 180;
    for (const q of Q) { q.x.gim = (q.x.gim || 0) + (q.g - (q.x.gim || 0)) * Math.min(1, dt * 14); q.x.T1 = q.T; }
  }
}
function thrust(e, dt) {
  const p = e.p, tk = stage(e).filter(x => isTk(x) && x.p.fuel > 0), b = e.b[0]; if (!tk.length && !G.inf) { p.on = 0; e.gim = 0; return; } const a = b.getAngle(), n = b.getWorldPoint(V(...e.noz)), T1 = e.T1 || 0, q = a + (e.gim || 0), dx = Math.sin(q), dy = -Math.cos(q);
  force(b, -dx * T1, -dy * T1, n, 'motor'); if (!G.inf) { const use = T1 / p.ve * dt, ext = tk.filter(x => x.type !== 'engine'), U = ext.length ? ext : tk, tot = U.reduce((s, x) => s + x.p.fuel, 0); for (const x of U) { x.p.fuel = Math.max(0, x.p.fuel - use * x.p.fuel / tot); if (G.n % 4 === 0 || !x.p.fuel) x.fuelMass(); } if (tot - use < .02) for (const x of U) { x.p.fuel = 0; x.fuelMass(); } }
  const v = b.getLinearVelocity(), k = T1 / p.th, R = Math.min(2.2, .5 + p.w * .8), thin = airRho(n.y) < .25; e.pa = (e.pa || 0) + dt * 90 * k; while (e.pa > 1) { e.pa--; const X = n.x + (Math.random() - .5) * p.w * .3 || n.x, ex = 16 + Math.random() * 8, sw = thin ? 9 : 2.6; part(X, n.y, v.x + dx * ex + (Math.random() - .5) * sw, v.y + dy * ex + (Math.random() - .5) * sw, .25 + Math.random() * .3, .17 * R, 'olov'); if (Math.random() < .34 && airRho(n.y) > .05) part(X, n.y, v.x * .15 + dx * 7 + (Math.random() - .5) * 4, v.y * .15 + dy * 7 + (Math.random() - .5) * 4, 3.2, .42 * R, 'tutun'); }
  if (G.n % 6 === 0) { const h = ray(n.x + dx * .15, n.y + dy * .15, n.x + dx * 6, n.y + dy * 6, e); if (h) { const l = Math.hypot(h.x - n.x, h.y - n.y), s = 1 - l / 6; for (let i = 0; i < 2; i++) { const o = Math.random() < .5 ? -1 : 1; part(h.x, h.y + .1, o * (6 + Math.random() * 9) * s, Math.random() * 1.6, 1.4 + Math.random(), .35 * R, 'tutun'); } const o = h.b.ud.e; if (o && !whole(e).includes(o)) { if (h.b.getType() === 'dynamic') h.b.applyLinearImpulse(V(dx * T1 * s * .5 * dt * 6, dy * T1 * s * .5 * dt * 6), V(h.x, h.y), true); if (Math.random() < .12) ignite(o); if (o.type === 'vessel') o.T += 60; } } }
  const sp = v.length(); if (!e.son && sp > 343 && airRho(n.y) > .1) { e.son = 1; G.fx.push({ x: n.x, y: n.y, t: 0, R: 14, E: 1 }); emit('boom', n.x, n.y, .3); } if (sp < 250) e.son = 0;
}
function chute(e, dt) { const p = e.p, b = e.b[0], v = b.getLinearVelocity(), P = b.getPosition(); if (p.au && !p.op && v.y < -12 && P.y - groundY(P.x) < 700 && P.y - groundY(P.x) > 15) { p.op = 1; emit('whoosh', P.x, P.y, 1); } e.inf = clamp((e.inf || 0) + (p.op ? dt / 1.4 : -dt), 0, 1); if (!e.inf || G.env === 'top') return; const vx = v.x - G.wind, sp = Math.hypot(vx, v.y), M = massOf(whole(e)), f = Math.min(.5 * airRho(P.y) * 1.4 * p.A * e.inf * sp * sp, M.m * Math.min(sp * .3 / dt, 160)); if (sp > .3) force(b, -vx / sp * f, -v.y / sp * f, b.getWorldPoint(V(0, .18)), 'parashyut'); e.cd = [vx, v.y]; }
function splitAll(e) { // ajraladigan ulanishlarni bo'shatadi, yon tomonga itaradi
  const S = new Set(asm(e).map(x => x.id)), L = [...G.links.values()].filter(l => l.spl && l.a && S.has(l.a[0])); for (const l of L) { const A1 = G.ents.get(l.a[0]), B1 = G.ents.get(l.to[0]), p = A1.b[0].getPosition(), q = B1.b[0].getPosition(), d = Math.hypot(q.x - p.x, q.y - p.y) || 1, P = l.B.getWorldPoint(V(...l.lb)); unlink(l); if (!mates(A1, B1)) for (const [x, s] of [[A1, -1], [B1, 1]]) { const Z = asm(x), M = massOf(Z).m, J = Math.min(M * .9, 700); for (const z of Z) for (const b of z.b) if (b.getType() === 'dynamic') b.applyLinearImpulse(V((q.x - p.x) / d * s * J * b.getMass() / M, (q.y - p.y) / d * s * J * b.getMass() / M), b.getWorldCenter(), true); } emit('snap', P.x, P.y, 1); chips(P.x, P.y, 'temir', 10); } return L.length; }
function sepFire(e) { const b = e.b[0], p = b.getPosition(), a = b.getAngle(), L = [...G.links.values()].filter(l => touches(l, e)); for (const l of L) { const o = l.a && l.to ? G.ents.get(l.a[0] === e.id ? l.to[0] : l.a[0]) : null; unlink(l); if (o) { const c = o.b[0].getPosition(), s = Math.sign((c.x - p.x) * -Math.sin(a) + (c.y - p.y) * Math.cos(a)) || 1, S = asm(o), M = massOf(S).m, J = Math.min(M * 1.5, 900); if (s < 0) for (const x of S) if (x.noz) x.p.on = 0; for (const x of S) for (const q of x.b) { const k = J * q.getMass() / M; q.applyLinearImpulse(V(-Math.sin(a) * s * k, Math.cos(a) * s * k), q.getWorldCenter(), true); } } } emit('snap', p.x, p.y, 1); chips(p.x, p.y, 'temir', 14); e.done = 1; }
/* Parvoz hisobi: og'irlik va bosim markazlari, T/W, delta-v, balandlik bashorati */
function flight(e) {
  const S = whole(e), en = S.filter(x => x.noz); if (!en.length) return null; const M = massOf(S), low = [...en].sort((a, b) => a.b[0].getWorldPoint(V(...a.noz)).y - b.b[0].getWorldPoint(V(...b.noz)).y), act = en.filter(x => x.p.on), e0 = act[0] || low[0], a = e0.b[0].getAngle(), ux = -Math.sin(a), uy = Math.cos(a), st = stage(e0), run = act.length ? act : st.filter(x => x.noz), T1 = run.reduce((s, x) => s + x.p.th, 0), ve = T1 / run.reduce((s, x) => s + x.p.th / x.p.ve, 0), tk = [...new Set(run.flatMap(stage))].filter(isTk), fu = tk.reduce((s, x) => s + x.p.fuel, 0), cap = tk.reduce((s, x) => s + x.cap, 0); let A = 0, Z = 0, w0 = 1e9, w1 = -1e9, h1 = -1e9, h0 = 1e9;
  for (const x of S) for (const b of x.b) for (const P of bodyPolys(b)) { let lo = 1e9, hi = -1e9, ar = 0, cx = 0; P.forEach((q, i) => { const w = b.getWorldPoint(V(q.x, q.y)), z = b.getWorldPoint(V(P[(i + 1) % P.length].x, P[(i + 1) % P.length].y)), s = (w.x - M.x) * ux + (w.y - M.y) * uy, t = (w.x - M.x) * uy - (w.y - M.y) * ux, s2 = (z.x - M.x) * ux + (z.y - M.y) * uy, t2 = (z.x - M.x) * uy - (z.y - M.y) * ux, k = s * t2 - s2 * t; ar += k; cx += (s + s2) * k; w0 = Math.min(w0, t); w1 = Math.max(w1, t); h0 = Math.min(h0, s); h1 = Math.max(h1, s); }); if (Math.abs(ar) < 1e-6) continue; const c = cx / 3 / ar; ar = Math.abs(ar) / 2 * (x.type === 'fin' ? 2.6 : 1); A += ar; Z += ar * c; }
  const cp = A ? Z / A : 0, off = (() => { let k = 0; for (const x of run) { const n = x.b[0].getWorldPoint(V(...x.noz)); k += ((n.x - M.x) * uy - (n.y - M.y) * ux) * x.p.th; } return k / (T1 || 1); })(), W1 = Math.max(.1, w1 - w0), tip = S.some(x => x.type === 'nose' || x.type === 'rocket');
  return { S, M, a, ux, uy, T: T1, ve, fu, cap, on: act.length, twr: G.g ? T1 / M.m / G.g : 0, dv: ve * Math.log(M.m / Math.max(1, M.m - fu)), tb: fu * ve / (T1 || 1), cp, off, width: W1, len: h1 - h0, cda: S.reduce((q, x) => q + x.b.reduce((z, b) => { const u = b.ud, P = bodyPolys(b); shield(b, u, P); P.forEach((p, i) => p.forEach((k, j) => { const o = u.sh[i][j]; if (!o) return; const l = p[(j + 1) % p.length], w = b.getWorldVector(V(l.x - k.x, l.y - k.y)), L = Math.hypot(w.x, w.y) || 1e-6, c = (w.y * ux - w.x * uy) / L; z += (c > 0 ? 1.9 : .35) * Math.abs(c) ** 3 * L * o * .1; })); return z; }, 0), 0), tilt: -wrap(a) * 57.2958, alt: Math.max(0, M.y - groundY(M.x) + h0 * Math.abs(uy)) };
}
function apogee(f) { if (!G.g) return Infinity; if (f.twr <= 1) return 0; let m = f.M.m, v = 0, y = 0, fu = f.fu, t = 0; const c = f.T / f.ve; while (t < 4000) { const dt = fu > 0 ? .1 : .4, g = G.g * (RE / (RE + y)) ** 2, T1 = fu > 0 ? f.T : 0; v += ((T1 - .5 * airRho(y) * f.cda * v * Math.abs(v)) / m - g) * dt; y += v * dt; if (fu > 0) { fu -= c * dt; m -= c * dt; } t += dt; if (v < 0) break; } return t >= 4000 ? Infinity : y; }
/* Qismlarni bir-biriga aniq o'rnatish */
const KITP = new Set(['engine', 'ftank', 'nose', 'fin', 'sep', 'para']), hOf = e => e.type === 'sep' ? .16 : e.type === 'para' ? .36 : e.p.h || (e.p.r || .5) * 2, MATE = new Set([...KITP, 'box', 'plank', 'free', 'ball', 'vessel']);
function jointAt(x, y, r = .2) { for (const l of G.links.values()) if (l.t === 'weld' && l.A) { const w = l.B.getWorldPoint(V(...l.lb)); if (Math.hypot(w.x - x, w.y - y) < r) return 1; } return 0; }
function weldAt(a, b, p) { const l = attach('weld', a, p, b, p); l.tm = 3000; return l; }
function snapPart(e, R = 1.1) { // yaqin qismga tekis yopishadi, enini ham moslaydi
  if ([...G.links.values()].some(l => touches(l, e))) return e; const p = e.b[0].getPosition().clone(), h = hOf(e) / 2; let best = null, bd = R;
  for (const o of G.ents.values()) { if (o === e || !MATE.has(o.type) || o.type === 'fin') continue; const b = o.b[0], H = hOf(o) / 2, w = (o.p.w || (o.p.r || .5) * 2) / 2; const add1 = (k, x, y, ex, ey) => { const n = b.getWorldPoint(V(x, y)), t = b.getWorldPoint(V(ex, ey)), d = Math.min(Math.hypot(t.x - p.x, t.y - p.y), Math.hypot(n.x - p.x, n.y - p.y) + .15); if (d < bd && !jointAt(n.x, n.y)) { bd = d; best = { o, b, k, n, t }; } };
    if (e.type === 'fin') { if (o.type === 'nose' || o.type === 'sep' || o.type === 'para') continue; for (const s of [-1, 1]) add1('f' + s, s * w, -H + e.p.h / 2, s * (w + e.p.w * .4), -H + e.p.h / 2); } else { if (e.type !== 'engine' && o.type !== 'nose') add1('up', 0, H, 0, H + h); if (e.type !== 'nose' && o.type !== 'engine' && (e.type !== 'engine' || o.type === 'ftank')) add1('dn', 0, -H, 0, -H - h); } }
  if (!best && e.type === 'engine') return faceSnap(e, R); if (!best) return e; const { o, b, k } = best, a = b.getAngle(), w = o.p.w && o.type !== 'plank' ? o.p.w : 0; if (e.type === 'fin') { const s = +k.slice(1), low = o.b[0], mk = s1 => { const x = s1 === s ? remake(e, { s: s1 }, stateOf(e.b[0])) : add('fin', 0, 0, { ...e.p, s: s1 }), W1 = (o.p.w || (o.p.r || .5) * 2) / 2, n = low.getWorldPoint(V(s1 * W1, -hOf(o) / 2 + e.p.h / 2)); x.b[0].setTransform(n, a); weldAt(low, x.b[0], { x: n.x, y: n.y }); return x; }; const x = mk(s), n2 = low.getWorldPoint(V(-s * (o.p.w || 1) / 2, -hOf(o) / 2 + e.p.h / 2)); if (!jointAt(n2.x, n2.y)) mk(-s); return x; }
  if (w && ['ftank', 'nose', 'sep', 'para', 'engine'].includes(e.type)) { const q = e.type === 'engine' ? +(w * .9).toFixed(2) : w; if (Math.abs(q - e.p.w) > .01) e = remake(e, { w: q }); } const n = b.getWorldPoint(V(0, (k === 'up' ? 1 : -1) * (hOf(o) / 2 + hOf(e) / 2))), J = b.getWorldPoint(V(0, (k === 'up' ? 1 : -1) * hOf(o) / 2)); e.b[0].setTransform(n, a); e.b[0].setLinearVelocity(b.getLinearVelocity()); e.b[0].setAngularVelocity(0); weldAt(b, e.b[0], { x: J.x, y: J.y }); { const g = e.type === 'engine' && o.type === 'ftank' ? e : o.type === 'engine' && e.type === 'ftank' ? o : null; if (g) { g.p.fuel = 0; g.fuelMass(); } } return e;
}
function faceSnap(e, R = 1.1) { // dvigatel istalgan jismning eng yaqin yuziga tik o'rnashadi va o'sha tomonga itaradi
  const p = e.b[0].getPosition().clone(), h = e.p.h / 2; let bs = null, bd = R + h; for (const o of G.ents.values()) { if (o === e || o.noz || ['fin', 'frag', 'man', 'nose'].includes(o.type)) continue; o.b.forEach((b, bi) => { if (o.type === 'car' && bi) return; const P = bodyPolys(b), c = b.getPosition(); if (Math.hypot(c.x - p.x, c.y - p.y) > (b.ud.R || 1) + R + 1) return; for (const Q of P) { let ar = 0; Q.forEach((q, i) => { const z = Q[(i + 1) % Q.length]; ar += q.x * z.y - z.x * q.y; }); Q.forEach((q, i) => { const z = Q[(i + 1) % Q.length], A = b.getWorldPoint(V(q.x, q.y)), C = b.getWorldPoint(V(z.x, z.y)), ex = C.x - A.x, ey = C.y - A.y, L = Math.hypot(ex, ey); if (L < .15) return; const s = ar < 0 ? -1 : 1, nx = ey / L * s, ny = -ex / L * s; let t = clamp(((p.x - A.x) * ex + (p.y - A.y) * ey) / L / L, 0, 1); const m = Math.min(.5, e.p.w * .3 / L); t = clamp(t, m, 1 - m); if (Math.abs(t - .5) * L < .35) t = .5; const X = A.x + ex * t, Y = A.y + ey * t, d = Math.hypot(X - p.x, Y - p.y) + ((p.x - X) * nx + (p.y - Y) * ny < -.3 ? .4 : 0); if (d < bd) { bd = d; bs = { b, X, Y, nx, ny }; } }); } }); }
  if (!bs) return e; e.b[0].setTransform(V(bs.X + bs.nx * h, bs.Y + bs.ny * h), Math.atan2(bs.nx, -bs.ny)); e.b[0].setLinearVelocity(bs.b.getLinearVelocity()); e.b[0].setAngularVelocity(0); weldAt(bs.b, e.b[0], { x: bs.X, y: bs.Y }); return e;
}
/* Uch blokli og'ir raketa: yon tezlatgichlar ajraladi */
function heavy(x) { const c = kit(x, null, 1), W1 = whole(c), t = W1.filter(e => e.type === 'ftank').sort((a, b) => a.b[0].getPosition().y - b.b[0].getPosition().y)[0]; for (const e of W1) if (e.type === 'fin' && e.b[0].getPosition().y < 3) remove(e); const y = groundY(x) + .02; for (const s of [-1, 1]) { const X = x + s * 1.09, L = [['engine', { w: .85, th: 20000, fuel: 0 }], ['ftank', { w: .9, h: 3.4 }], ['nose', { w: .9, h: 1.1 }]]; let h = y, pv = null, tk; for (const [k, p] of L) { const e = add(k, X, 0, p), H = hOf(e); e.b[0].setTransform(V(X, h + H / 2), 0); if (pv) weldAt(pv.b[0], e.b[0], { x: X, y: h }); h += H; pv = e; if (k === 'ftank') tk = e; } const q = tk.b[0].getPosition(), f = add('fin', X + s * .45, q.y - 1.7 + .5, { s, h: 1.3, w: .8 }), k = f.b[0].getPosition(); weldAt(tk.b[0], f.b[0], { x: k.x, y: k.y }); for (const d of [-1, 1]) attach('split', t.b[0], { x: x + s * .6, y: q.y + d }, tk.b[0], { x: X - s * .45, y: q.y + d }).tm = 3000; } return c; }
function skycar(x) { const c = add('car', x, groundY(x) + .96), b = c.b[0], y = b.getPosition().y; for (const [o, a] of [[-2.32, 1], [2.4, 1]]) { const e = add('engine', x + o, y - .12, { w: .5, h: .8, th: 6000, hov: 1, ve: 3500 }); weldAt(b, e.b[0], { x: x + o * .84, y }); } return c; }
function kit(x, y0, two) { // pastdan yuqoriga yig'ilgan namuna
  const w = .9, L = two ? [['engine', { w: 1.1, th: 26000, h: 1, fuel: 0 }], ['ftank', { w: 1.2, h: 3.6 }], ['sep', { w: 1.2 }], ['engine', { w: .8, th: 9000, fuel: 0 }], ['ftank', { w, h: 2 }], ['para', { w }], ['nose', { w }]] : [['engine', { w: .8, fuel: 0 }], ['ftank', { w, h: 3 }], ['para', { w }], ['nose', { w }]]; let y = y0 ?? groundY(x) + .02, pv = null; const E = []; for (const [t, p] of L) { const e = add(t, x, 0, p), h = hOf(e); e.b[0].setTransform(V(x, y + h / 2), 0); if (pv) weldAt(pv.b[0], e.b[0], { x, y }); y += h; pv = e; E.push(e); }
  const tk = E[1], b = tk.b[0], c = b.getPosition(); for (const s of [-1, 1]) { const f = add('fin', x + s * tk.p.w / 2, c.y - tk.p.h / 2 + .25, { s, h: two ? 1.7 : 1.4, w: two ? 1 : .8 }), q = f.b[0].getPosition(); weldAt(b, f.b[0], { x: q.x, y: q.y }); E.push(f); } if (two) { const u = E[4], q = u.b[0].getPosition(); for (const s of [-1, 1]) { const f = add('fin', x + s * w / 2, q.y - u.p.h / 2 + .4, { s, h: .8, w: .42 }), k = f.b[0].getPosition(); weldAt(u.b[0], f.b[0], { x: k.x, y: k.y }); } } return E[0];
}
function step(dt) {
  G.thr = 0; for (const e of G.ents.values()) if (e.noz && e.p.on) G.thr = 1; G.dt = dt; G.t += dt; G.n++; G.scr *= .9;
  for (let b = G.world.getBodyList(); b; b = b.getNext()) { const u = b.ud; if (!u) continue; u.F0 = u.F; u.F = {}; if (u.L) u.L.length = 0; if (u.roll) { const w = b.getAngularVelocity(), I = b.getInertia(); b.setAngularVelocity(w - Math.sign(w) * Math.min(Math.abs(w), u.roll / I * dt)); u.roll = 0; } if (b.isAwake() && b.getType() === 'dynamic') { const v = b.getLinearVelocity(); u.v0 = [v.x, v.y]; fluids(b, dt); if (G.gz) { const k = b.getFixtureList(), mu = (k ? k.getShape().getType() === 'circle' && u.e && u.e.type !== 'gear' ? .035 : k.getFriction() * .6 : .4) * G.gz * dt, sp = Math.hypot(v.x, v.y), w = b.getAngularVelocity(); if (!(u.e && u.e.gear)) { const q = sp > mu ? 1 - mu / sp : 0; note(u, 'ishqalanish', sp ? -v.x / sp * b.getMass() * mu / dt * (q ? 1 : 0) : 0, sp ? -v.y / sp * b.getMass() * mu / dt * (q ? 1 : 0) : 0); b.setLinearVelocity(V(v.x * q, v.y * q)); const aw = mu * 1.5 / (u.w || .4); b.setAngularVelocity(Math.abs(w) > aw ? w - Math.sign(w) * aw : 0); } } } }
  circuit(dt); magnets(dt);
  engCtl(dt); for (const e of G.ents.values()) machines(e, dt);
  for (const l of G.links.values()) if (l.dr && l.j) { const j = l.j[0], c = l.ctl || 0; j.setMotorSpeed(-c * l.sp); j.setMaxMotorTorque(c ? l.tq : 15); if (c) l.B.setAwake(true); }
  for (const l of G.links.values()) if (l.t === 'spring') {
    const a = l.A.getWorldPoint(V(...l.la)), b = l.B.getWorldPoint(V(...l.lb)), dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || .001, va = l.A.getLinearVelocityFromWorldPoint(a), vb = l.B.getLinearVelocityFromWorldPoint(b);
    const mi = (l.A.getMass() ? 1 / l.A.getMass() : 0) + (l.B.getMass() ? 1 / l.B.getMass() : 0), k = Math.min(l.k, .2 / (dt * dt * (mi || 1))), f = k * (d - l.L) + ((vb.x - va.x) * dx + (vb.y - va.y) * dy) / d * Math.sqrt(k / (mi || 1)) * .03; l.f = f;
    if (Math.abs(f) > 1) { if (l.A.getType() !== 'static') force(l.A, dx / d * f, dy / d * f, a, 'prujina'); if (l.B.getType() !== 'static') force(l.B, -dx / d * f, -dy / d * f, b, 'prujina'); }
  }
  for (const l of [...G.links.values()]) if (l.t === 'rope' && l.cut == null) ropeForce(l, dt);
  tick2(dt); fluidStep(dt); gears(dt); G.world.step(dt, 12, 6); stepWater(dt); beams(dt); if (G.brk.length) { for (const [e, x, y, q] of G.brk.splice(0)) if (G.ents.get(e.id) === e) { if (q && e.p.m !== 'shisha' && e.b[0].ud.beam) snapBeam(e, e.b[0], e.b[0].ud.beam, 3 + (Math.random() * 11 | 0)); else shatter(e, x, y); } } if (G.n % 12 === 0) bounds();
  for (const e of G.ents.values()) if (e.type === 'cradle') for (let k = 0; k < 5; k++) for (let i = 1; i < 5; i++) { // to'liq elastik to'qnashuv: teng massalar tezlik almashadi
    const a = e.b[i], b = e.b[i + 1], p = a.getPosition(), q = b.getPosition(), v = a.getLinearVelocity(), w = b.getLinearVelocity();
    if (Math.hypot(q.x - p.x, q.y - p.y) < .604 && v.x > w.x) { const s = v.clone(), u = w.clone(); a.setLinearVelocity(u); b.setLinearVelocity(s); }
  }
  for (let b = G.world.getBodyList(); b; b = b.getNext()) { const u = b.ud; if (u && u.v0) { const v = b.getLinearVelocity(), s = .12; u.a = u.a || [0, 0]; u.a[0] += ((v.x - u.v0[0]) / dt - u.a[0]) * s; u.a[1] += ((v.y - u.v0[1]) / dt - u.a[1]) * s; if (!b.isAwake()) u.a = [0, 0]; } }
  for (let i = G.parts.length; i--;) { const p = G.parts[i]; p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.kind === 'suv' || p.kind === 'uchqun' || p.kind === 'zarra') { p.vy -= G.g * dt; if (p.kind === 'zarra' && p.y < groundY(p.x) + .03 && p.vy < 0) { p.y = groundY(p.x) + .03; p.vy *= -.2; p.vx *= .5; } } else { p.vx *= 1 - 1.5 * dt; p.vy *= 1 - 1.5 * dt; const y = groundY(p.x) + .1; if (p.y < y) { p.y = y; p.vx += (Math.random() - .5) * 14; p.vy = Math.abs(p.vy) * .2; } } if (p.t > p.life) G.parts.splice(i, 1); }
}
/* ---------- Egilish va sinish ----------
   Taxta: Eyler-Bernulli to'sini. Tegish va bog' kuchlaridan eguvchi moment M(s) topiladi,
   kuchlanish = 6M/(b h^2), egrilik = M/EI. Mustahkamlikdan oshsa sinadi, temir esa oqadi (qayrilib qoladi). */
const NS = 17;
function beamInit(e) { const b = e.b[0], p = e.p; if (b.getType() !== 'dynamic') return; const ax = p.w >= p.h ? 0 : 1, L = ax ? p.h : p.w, h = ax ? p.w : p.h; if (L / h < 4) return; const z = () => new Float64Array(NS); b.ud.beam = { ax, L, h, M: z(), w: z(), v: z(), kp: p.kp ? Float64Array.from(p.kp) : z(), g: z(), sig: 0 }; b.ud.L = []; }
function load1(b, x, y, fx, fy, t = 0) { const B = b.ud.beam, q = b.getLocalPoint(V(x, y)), f = b.getLocalVector(V(fx, fy)); b.ud.L.push(B.ax ? [q.y, -f.x, t] : [q.x, f.y, t]); }
function beams(dt) {
  for (const l of [...G.links.values()]) if (l.j) {
    l.j.forEach((j, i) => {
      const A = j.getBodyA(), C = j.getBodyB(); if (!A.ud.beam && !C.ud.beam) return; const f = j.getReactionForce(1 / dt);
      if (!A.ud.beam && !C.ud.beam) return; const pa = j.getAnchorA(), pb = j.getAnchorB(), t = l.t === 'pin' || l.t === 'weld' ? j.getReactionTorque(1 / dt) : 0;
      if (C.ud.beam) load1(C, pb.x, pb.y, f.x, f.y, t); if (A.ud.beam) { if (l.t === 'pulley') { const m = Math.hypot(f.x, f.y), dx = l.ga[0] - pa.x, dy = l.ga[1] - pa.y, d = Math.hypot(dx, dy) || 1; load1(A, pa.x, pa.y, dx / d * m, dy / d * m); } else load1(A, pa.x, pa.y, -f.x, -f.y, -t); }
    });
    if (l.t === 'weld' && G.t > .5) { const f = l.j[0].getReactionForce(1 / dt); l.T = (l.T || 0) + (Math.hypot(f.x, f.y) - (l.T || 0)) * Math.min(1, dt / .03); if (l.T > (l.tm || 80) * 1000) { const p = l.j[0].getAnchorB(); emit('snap', p.x, p.y, 1); chips(p.x, p.y, 'temir', 8); unlink(l); } }
  }
  for (const e of [...G.ents.values()]) { const b = e.b[0], B = b.ud.beam; if (B && b.isAwake()) beam(e, b, B, dt); }
}
function beam(e, b, B, dt) {
  const m = b.getMass(), L = B.L, H = L / 2, mt = MAT[e.p.m], ds = L / (NS - 1), EI = mt.E * .1 * B.h ** 3 / 12, My = mt.S * .1 * B.h ** 2 / 6; let F = 0, Q = 0;
  for (const [s, f, t] of b.ud.L) { F += f; Q += f * s + t; } const a = F / m, al = Q / (m * L * L / 12), k = Math.min(1, dt / .05), wk = 1 - .88 * (e.p.bn || 0); let top = 0, at = 8;
  for (let i = 1; i < NS - 1; i++) {
    const s = -H + i * ds; let M = 0; for (const [q, f, t] of b.ud.L) if (q < s) M += f * (s - q) - t; const A = s + H; M -= m / L * (a * A * A / 2 + al * (s * (s * s - H * H) / 2 - (s ** 3 + H ** 3) / 3)); B.M[i] += (M - B.M[i]) * k;
    const q = Math.abs(B.M[i]); if (q > top) { top = q; at = i; } if (mt.duct && q > My) B.kp[i] += Math.sign(B.M[i]) * (q - My) / EI * dt * 14;
  }
  B.sig = top / (My * wk); B.at = at;
  if (G.t > .5 && !(e.cool > G.t) && (!mt.duct && B.sig > 1 || mt.duct && Math.abs(B.kp[at]) * B.h / 2 > .3)) return snapBeam(e, b, B, at);
  const w = []; let th = 0, y = 0, S0 = 0, S1 = 0, S2 = 0; for (let i = 0; i < NS; i++) { if (i) { const c = (B.M[i] + B.M[i - 1]) / 2 / EI + (B.kp[i] + B.kp[i - 1]) / 2; y += th * ds + c * ds * ds / 2; th += c * ds; } w.push(y); const s = i - 8; S0 += y; S1 += y * s; S2 += s * s; }
  let mx = 0; for (let i = 0; i < NS; i++) { w[i] -= S0 / NS + S1 / S2 * (i - 8); mx = Math.max(mx, Math.abs(w[i])); } const sc = mx > L * .16 ? L * .16 / mx : 1; let ch = 0, big = 0; const O = 38;
  for (let i = 0; i < NS; i++) { B.v[i] += (O * O * (w[i] * sc - B.w[i]) - .9 * O * B.v[i]) * dt; B.w[i] += B.v[i] * dt; ch = Math.max(ch, Math.abs(B.w[i] - B.g[i])); big = Math.max(big, Math.abs(B.w[i])); }
  if (B.split ? ch > .0025 : big > .008) bend(e, b, B);
  if (B.sig > .82 && !mt.duct && mt.S < 1e11 && Math.random() < dt * 5) { const p = b.getPosition(); emit('creak', p.x, p.y, B.sig, e.p.m); }
}
const bp = (B, s, y) => B.ax ? [-y, s] : [s, y];
function bend(e, b, B) { // to'qnashuv shaklini ham egadi, ustidagi yuk rostdan pastga tushadi
  const ds = B.L / (NS - 1), h = B.h / 2; for (let i = 0; i < NS; i++) B.g[i] = B.w[i]; if (!B.split) { const f0 = b.getFixtureList(), mu = f0.getFriction(); for (let f = f0; f;) { const n = f.getNext(); b.destroyFixture(f); f = n; } B.split = []; for (let i = 0; i < 8; i++) B.split.push(fx(b, shp(i), e.p.m, { friction: mu })); }
  else { B.split.forEach((f, i) => { const s = f.getShape(), n = shp(i); s.m_vertices = n.m_vertices; s.m_normals = n.m_normals; s.m_centroid = n.m_centroid; s.m_count = n.m_count; }); if (b.synchronizeFixtures) b.synchronizeFixtures(); } b.ud.polys = null;
  function shp(i) { const a = i * 2, c = a + 2, s0 = -B.L / 2 + a * ds, s1 = s0 + 2 * ds; return poly([bp(B, s0, B.g[a] - h), bp(B, s1, B.g[c] - h), bp(B, s1, B.g[c] + h), bp(B, s0, B.g[a] + h)]); }
}
const stateOf = b => { const p = b.getPosition(), v = b.getLinearVelocity(); return { x: p.x, y: p.y, a: b.getAngle(), vx: v.x, vy: v.y, w: b.getAngularVelocity() }; };
function chunk(type, S, ox, oy, p) { // S holatidagi jismning (ox, oy) nuqtasidagi bo'lagi
  const C = Math.cos(S.a), Z = Math.sin(S.a), rx = ox * C - oy * Z, ry = ox * Z + oy * C, e = add(type, S.x + rx, S.y + ry, p), b = e.b[0]; b.setTransform(V(S.x + rx, S.y + ry), S.a); b.setLinearVelocity(V(S.vx - S.w * ry, S.vy + S.w * rx)); b.setAngularVelocity(S.w); e.cool = G.t + .12; return e;
}
function snapBeam(e, b, B, at) {
  const S = stateOf(b), P = { ...e.p }; delete P.kp; delete P.a; const s = clamp(-B.L / 2 + at * B.L / (NS - 1), -B.L / 2 + .12, B.L / 2 - .12), q = b.getWorldPoint(V(...bp(B, s, 0)));
  if (P.m === 'shisha') return shatter(e, q.x, q.y); emit('break', q.x, q.y, Math.min(3, B.L * B.h * 4), P.m); chips(q.x, q.y, P.m, 16);
  const L = defs(e); remove(e); const k = B.ax ? 'h' : 'w', l0 = s + B.L / 2, l1 = B.L - l0, c0 = -B.L / 2 + l0 / 2, c1 = B.L / 2 - l1 / 2;
  const n = [[c0, l0, { j0: P.j0, j1: 1 }], [c1, l1, { j0: 1, j1: P.j1 }]].map(([c, l, j]) => [c, chunk('plank', S, ...bp(B, c, 0), { ...P, [k]: l, ...j, st: 0 })]);
  for (const l of L) { const side = l.a && l.a[0] === e.id ? 'a' : 'to', lp = side === 'a' ? l.la : l.lb, u = B.ax ? lp[1] : lp[0], [c, ne] = n[u < s ? 0 : 1], o = bp(B, c, 0); l[side] = [ne.id, 0]; lp[0] -= o[0]; lp[1] -= o[1]; link(l); }
}
const areaOf = v => { let a = 0; v.forEach((p, i) => { const q = v[(i + 1) % v.length]; a += p[0] * q[1] - q[0] * p[1]; }); return Math.abs(a / 2); };
function centr(v) { let A = 0, x = 0, y = 0; v.forEach((p, i) => { const q = v[(i + 1) % v.length], c = p[0] * q[1] - q[0] * p[1]; A += c; x += (p[0] + q[0]) * c; y += (p[1] + q[1]) * c; }); return [x / 3 / A, y / 3 / A]; }
function cut(v, px, py, a) { const nx = -Math.sin(a), ny = Math.cos(a), A = [], C = []; v.forEach((p, i) => { const q = v[(i + 1) % v.length], d = (p[0] - px) * nx + (p[1] - py) * ny, f = (q[0] - px) * nx + (q[1] - py) * ny; (d >= 0 ? A : C).push(p); if (d * f < 0) { const t = d / (d - f), m = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; A.push(m); C.push(m); } }); return [A, C].filter(u => u.length > 2 && areaOf(u) > .0008); }
function shatter(e, x, y) {
  if (e.type === 'free') { const S = stateOf(e.b[0]), m = e.p.m; remove(e); emit('break', x, y, 1.5, m); chips(x, y, m, 20); for (const v of e.p.ps) { if (areaOf(v) < .01) continue; const c = centr(v); chunk('frag', S, c[0], c[1], { v: v.map(q => [rd(q[0] - c[0]), rd(q[1] - c[1])]), m }); } return; }
  const b = e.b[0], m = e.p.m, ar = b.ud.area || .1; if (!BRK.has(e.type) || ar < .05) return; const S = stateOf(b), l = b.getLocalPoint(V(x, y)), p = e.p; let P;
  if (e.type === 'ball') P = [Array.from({ length: 10 }, (_, i) => [p.r * Math.cos(i * TAU / 10), p.r * Math.sin(i * TAU / 10)])]; else if (e.type === 'frag') P = [p.v]; else if (e.type === 'tri') { const s = p.fl ? -1 : 1; P = [[[-p.w / 2 * s, -p.h / 2], [p.w / 2 * s, -p.h / 2], [p.w / 2 * s, p.h / 2]]]; } else if (e.type === 'prop') P = [[[-p.w / 2, -p.h / 2], [p.w / 2, -p.h / 2], [p.w * .22, p.h / 2], [-p.w * .22, p.h / 2]]]; else P = [[[-p.w / 2, -p.h / 2], [p.w / 2, -p.h / 2], [p.w / 2, p.h / 2], [-p.w / 2, p.h / 2]]];
  const N = Math.min({ yogoch: 4, tosh: 6, gisht: 6, muz: 8, shisha: 13, penoplast: 4 }[m] || 4, Math.ceil(ar * 40)); let base = Math.random() < .5 ? 0 : Math.PI / 2;
  for (let i = 0; i < N; i++) { P.sort((a, c) => areaOf(c) - areaOf(a)); const v = P.shift(), c = centr(v), q = i < 3 && m !== 'yogoch' ? .55 : .12, a = m === 'yogoch' ? base + (Math.random() - .5) * .3 : Math.random() * Math.PI; P.push(...cut(v, c[0] + (l.x - c[0]) * q + (Math.random() - .5) * .08, c[1] + (l.y - c[1]) * q + (Math.random() - .5) * .08, a)); }
  const L = defs(e); remove(e); emit('break', x, y, Math.min(3, ar * 2 + .4), m); chips(x, y, m, 22); const made = [];
  for (const v of P) { if (areaOf(v) < .006) continue; const c = centr(v), f = chunk('frag', S, c[0], c[1], { v: v.map(q => [rd(q[0] - c[0]), rd(q[1] - c[1])]), m }); f.c0 = c; const u = f.b[0], V0 = u.getLinearVelocity(), d = Math.hypot(c[0] - l.x, c[1] - l.y) || 1, k = m === 'shisha' ? 1.6 : .7; u.setLinearVelocity(V(V0.x * .8 + (c[0] - l.x) / d * k, V0.y * .8 + (c[1] - l.y) / d * k)); u.setAngularVelocity(S.w + (Math.random() - .5) * 3); made.push(f); }
  if (made.length) for (const q of L) if (q.t !== 'belt') { const side = q.a && q.a[0] === e.id ? 'a' : 'to', lp = side === 'a' ? q.la : q.lb, n = made.reduce((a, c) => Math.hypot(c.c0[0] - lp[0], c.c0[1] - lp[1]) < Math.hypot(a.c0[0] - lp[0], a.c0[1] - lp[1]) ? c : a); q[side] = [n.id, 0]; q[side === 'a' ? 'la' : 'lb'] = [0, 0]; delete q.ref; if (q.t === 'pin' || q.t === 'weld') continue; link(q); }
  const fr = [...G.ents.values()].filter(e => e.type === 'frag'); for (let i = 0; i < fr.length - 120; i++) remove(fr[i]);
}
function chips(x, y, m, n) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = 1 + Math.random() * 4; part(x, y, Math.cos(a) * v, Math.sin(a) * v + 1.5, .9 + Math.random() * .8, .015 + Math.random() * .03, 'zarra'); G.parts[G.parts.length - 1].m = m; } }
/* Chegaradan chiqqan yoki yer ostiga tushgan jismni qaytaradi */
function bounds() {
  const [x0, x1] = lim(); for (const e of G.ents.values()) { const b = e.b[0], p = b.getPosition(), R = Math.min(b.ud.w || .5, 1.2), room = boxed(); let x = clamp(p.x, x0 + .2, x1 - .2), y = p.y; if (!isFinite(p.x + p.y)) continue;
    if (y < groundY(x) - (room ? .02 : .1) && !(b.getType() === 'static' && e.type !== 'prop')) y = groundY(x) + R + .1; if (room && y > ROOM.h) y = ROOM.h - R - .2; if (x === p.x && y === p.y) continue; shift(e, x - p.x, y - p.y); for (const q of e.b) if (q.getType() === 'dynamic') q.setLinearVelocity(V(0, 0)); }
}
/* ---------- O'lchamni o'zgartirish, saqlash, tiklash ---------- */
const rd = v => Math.round(v * 1e4) / 1e4;
const defL = l => { const o = {}; for (const k of ['id', 't', 'a', 'to', 'la', 'lb', 'ref', 'mt', 'sp', 'tq', 'L', 'k', 'ga', 'gb', 'LA', 'LB', 'tm', 'EA', 'cut', 'ba', 'bb', 'dr', 'spl', 'nv']) if (l[k] != null) o[k] = l[k]; if (l.b) o.b0 = l.b.map(b => [b.getPosition().x, b.getPosition().y, b.getAngle()].map(rd)); return JSON.parse(JSON.stringify(o)); };
const defs = e => [...G.links.values()].filter(l => touches(l, e)).map(defL);
function remake(e, p, at) { // jismni yangi o'lcham bilan qayta quradi, bog'lari va raqami saqlanadi
  const L = defs(e), S = at || stateOf(e.b[0]), o = e.p, kx = p.w ? p.w / o.w : p.r ? p.r / o.r : 1, ky = p.h ? p.h / o.h : p.r ? p.r / o.r : 1, id = e.id, P = { ...o, ...p }; if (p.w || p.h) { delete P.kp; if (e.type === 'ftank' || e.type === 'engine') P.fuel = null; } remove(e);
  if (e.type === 'gun') { P.done = 0; P.a = S.a; } const n = add(e.type, S.x, S.y, P, id); if (n.b.length === 1) n.b[0].setTransform(V(S.x, S.y), S.a); if (n.moved) n.moved();
  const seen = new Set([n]);
  for (const l of L) { if (l.a && l.a[0] === id) { l.la[0] *= kx; l.la[1] *= ky; } if (l.to && l.to[0] === id) { l.lb[0] *= kx; l.lb[1] *= ky; } if (!l.a && (l.t === 'pin' || l.t === 'weld')) { const w = n.b[l.to[1]].getWorldPoint(V(...l.lb)); l.la = [w.x, w.y]; } if (['weld', 'pin'].includes(l.t) && l.a && l.to) { const o = G.ents.get(l.a[0] === id ? l.to[0] : l.a[0]), pa = refB(l.a).getWorldPoint(V(...l.la)), pb = refB(l.to).getWorldPoint(V(...l.lb)), k = l.a[0] === id ? 1 : -1, dx = (pa.x - pb.x) * k, dy = (pa.y - pb.y) * k; if (!seen.has(o) && Math.hypot(dx, dy) > 1e-4) for (const x of asm(o)) if (!seen.has(x)) { seen.add(x); shift(x, dx, dy); } } link(l); } return n;
}
function save() {
  return { env: G.env, inf: G.inf || 0, fl: G.fl && G.fl.n ? Array.from({ length: G.fl.n * 2 }, (_, i) => Math.round((i % 2 ? G.fl.y : G.fl.x)[i >> 1] * 100)) : 0, g: weight(), air: G.air, wind: G.wind, e: [...G.ents.values()].map(e => { const p = { ...e.p }, B = e.b[0].ud.beam; if (B && B.kp.some(v => v)) p.kp = [...B.kp].map(rd); return { i: e.id, t: e.type, p, b: e.b.map(b => { const s = stateOf(b); return [s.x, s.y, s.a, s.vx, s.vy, s.w].map(rd); }) }; }), l: [...G.links.values()].map(defL) };
}
function load(s) {
  s = JSON.parse(JSON.stringify(s)); newWorld(s.env || 'out', s.g); setG(s.g); G.inf = s.inf; G.air = s.air; G.wind = s.wind || 0; G.nid = Math.max(1, ...s.e.map(d => d.i + 1), ...s.l.map(l => l.id + 1));
  for (const d of s.e) { if (d.t === 'lever') { lever(d.b[1][0], d.b[1][1] + .6); continue; } if (!T[d.t]) continue; const e = add(d.t, d.b[0][0], d.b[0][1], d.p, d.i); d.b.forEach((q, k) => { const b = e.b[k]; if (!b) return; b.setTransform(V(q[0], q[1]), q[2]); if (b.getType() !== 'static') { b.setLinearVelocity(V(q[3], q[4])); b.setAngularVelocity(q[5]); } }); if (e.moved) e.moved(); }
  if (s.fl) for (let i = 0; i < s.fl.length; i += 2) fluidAdd(s.fl[i] / 100, s.fl[i + 1] / 100);
  for (const l of s.l) if ((!l.a || G.ents.has(l.a[0])) && (!l.to || G.ents.has(l.to[0]))) link(l);
}
/* Richak: tayanch ustida o'qqa mahkamlangan taxta */
function lever(x, y, w = 6) { const t = add('prop', x, y - .6, { h: 1.2, w: 1 }), p = add('plank', x, y + .02, { w, h: .16 }); join('pin', [t.id, 0], [x, y], [p.id, 0], [x, y]); return p; }
/* ---------- Arqon: Guk qonuni, T = EA * (d/L - 1) ---------- */
function ropeForce(l, dt) {
  const a = l.A.getWorldPoint(V(...l.la)), b = l.B.getWorldPoint(V(...l.lb)), dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || .001, ex = d / l.L - 1; let f = 0;
  if (ex > 0) { const va = l.A.getLinearVelocityFromWorldPoint(a), vb = l.B.getLinearVelocityFromWorldPoint(b), ma = l.A.getType() === 'static' ? 0 : 1 / l.A.getMass(), mb = l.B.getType() === 'static' ? 0 : 1 / l.B.getMass(), mi = ma + mb || 1, k = Math.min(l.EA * 1000 / l.L, .22 / (dt * dt * mi)); f = Math.max(0, k * (d - l.L) + ((vb.x - va.x) * dx + (vb.y - va.y) * dy) / d * Math.sqrt(k / mi) * .12); if (ma) force(l.A, dx / d * f, dy / d * f, a, 'arqon'); if (mb) force(l.B, -dx / d * f, -dy / d * f, b, 'arqon'); }
  l.T = (l.T || 0) + (f - (l.T || 0)) * Math.min(1, dt / .02); l.ex = Math.max(0, ex); const h = l.s / 2 * Math.max(1, d / l.L) * 1.01, n = l.j.length; if (Math.abs(h - (l.h || 0)) > 1e-4) { l.h = h; l.j.forEach((j, i) => { if (i < n - 1) j.m_localAnchorB.x = -h; if (i) j.m_localAnchorA.x = h; }); }
  for (const j of l.j) if (j.m_impulse) { j.m_impulse.x *= .96; j.m_impulse.y *= .96; }
  if (G.t > .4 && (l.T > l.tm * 1000 || ex > 3.5)) { const m = l.b.length >> 1, c = l.b[m].getPosition(); emit('snap', c.x, c.y, 1); chips(c.x, c.y, 'yogoch', 8); l.cut = Math.max(1, m); relink(l); }
}
/* ---------- Gaz: PV = nRT, qizish, siqish, portlash ---------- */
const RG = 8.314, P0 = 101325, GAM = 1.4;
function gasInit(e, w, h) { e.gas = Array.from({ length: 160 }, () => { const a = Math.random() * TAU; return { x: (Math.random() - .5) * w, y: Math.random() * h, c: Math.cos(a), s: Math.sin(a), k: .6 + Math.random() * .8 }; }); }
const gasN = e => clamp(Math.round(e.p.n * 2), 4, 160);
function gas(e, dt) {
  const p = e.p, b = e.b[0], q = e.b[1]; let w, h;
  if (q) { h = e.h = Math.max(.08, q.getPosition().y - b.getPosition().y - .16); w = 3; e.V = 3 * .1 * h; if (e.V0) e.T *= Math.pow(e.V0 / e.V, GAM - 1); e.V0 = e.V; if (p.lk !== e.lk0) { e.lk0 = p.lk; const t = e.pj.getJointTranslation(); p.lk ? e.pj.setLimits(t - .006, t + .006) : e.pj.setLimits(-1.4, 2.7); } } else { w = p.w * .84; h = p.h * .8; e.V = p.w * p.h * .1; }
  const hot = heatNear(b, 1.6); e.T += (p.T - e.T) * Math.min(1, dt / (hot ? 9 : 1.6)) + hot * 90 * dt; if (p.fuel && !e.bt && e.T > 760) { e.bt = 1; emit('whoosh', b.getPosition().x, b.getPosition().y, 1); }
  if (e.bt) { e.bt += dt; if (e.bt < 1.18) e.T += 13000 * dt; else if (p.T < 700) { e.bt = 0; p.fuel = 0; } }
  e.T = clamp(e.T, 20, 6000); e.P = p.n * RG * e.T / e.V; if (q) { const f = (e.P - P0 * G.air) * .3, v = q.getLinearVelocity().y; force(q, 0, clamp(f, -2e5, 2e5) - v * 1600, null, 'gaz'); }
  const k = Math.min(.14, Math.sqrt(e.T / 300) * 3.2 * dt), H0 = w / 2 - .06, n = gasN(e); for (let i = 0; i < n; i++) { const m = e.gas[i]; m.x += m.c * k * m.k; m.y += m.s * k * m.k; if (Math.abs(m.x) > H0) { m.x = clamp(m.x, -H0, H0); m.c = -Math.sign(m.x) * Math.abs(m.c); } if (m.y < .06) { m.y = .06; m.s = Math.abs(m.s); } if (m.y > h - .06) { m.y = Math.max(.06, h - .06); m.s = -Math.abs(m.s); } }
  if (e.P / 1000 > p.Pb && G.t > .3) { const c = q ? { x: b.getPosition().x, y: b.getPosition().y + h / 2 } : { ...b.getPosition() }; e.dead = 1; G.boom.push([e, c.x, c.y, (e.P - P0) * e.V / (GAM - 1), !!e.bt || e.T > 900]); }
}
function heatNear(b, R) { const p = b.getPosition(); let k = 0; if (G.fires) for (const e of G.ents.values()) if (e.p.fi) { const q = e.b[0].getPosition(), d = Math.hypot(p.x - q.x, p.y - q.y) - (e.b[0].ud.w || .4) * .7; if (d < R) k += 1 - Math.max(0, d) / R; } return Math.min(3, k); }
/* Portlash: zarba to'lqini masofaga qarab impuls beradi, sindiradi, yondiradi */
function boom(x, y, E, fire) {
  const R = clamp(2.5 + Math.cbrt(E / 1000) * 1.1, 3, 18); G.fx.push({ x, y, t: 0, R, E }); emit('boom', x, y, Math.min(1, .35 + E / 1.5e6)); const N = Math.min(150, 50 + E / 8000);
  for (let i = 0; i < N; i++) { const a = Math.random() * TAU, v = Math.random() * R * 1.6; part(x, y, Math.cos(a) * v, Math.sin(a) * v, .25 + Math.random() * .5, .25 + Math.random() * .35, fire ? 'olov' : 'tutun'); if (i % 3 === 0) part(x, y, Math.cos(a) * v * .4, Math.sin(a) * v * .4 + 1, 1.5 + Math.random() * 1.6, .5 + Math.random() * .5, 'tutun'); if (i % 4 === 0) part(x, y, Math.cos(a) * v * 1.6, Math.sin(a) * v * 1.6, .8, .05, 'uchqun'); }
  const K = 1.5 * Math.sqrt(E); for (let b = G.world.getBodyList(); b; b = b.getNext()) {
    if (b.getType() !== 'dynamic') continue; const c = b.getWorldCenter(), dx = c.x - x, dy = c.y - y, d = Math.hypot(dx, dy) || .01; if (d > R) continue; const sh = ray(x, y, c.x, c.y, null), s = sh && sh.b !== b && sh.b.getMass() > b.getMass() ? .35 : 1, z = Math.min(1.6, (b.ud.w || .1) * 2), J = Math.min(K * z / (d + .5) * (1 - d / R) * s, b.getMass() * 45);
    b.applyLinearImpulse(V(dx / d * J, dy / d * J + J * .15), V(c.x + (Math.random() - .5) * z * .3, c.y + (Math.random() - .5) * z * .3), true); const e = b.ud.e; if (!e) continue; if (e.type === 'man') e.limp = 4; const m = MAT[e.p.m]; e.hj = J; e.ht = G.t;
    if (m && m.J && BRK.has(e.type) && J > m.J * Math.pow(b.ud.area || .2, .7) * .55) G.brk.push([e, c.x - dx / d * .1, c.y - dy / d * .1, b.ud.beam ? 1 : 0]); else if (fire && m && m.fl && d < R * .4) ignite(e);
  }
}
/* ---------- Yonish ---------- */
function ignite(e) { const m = MAT[e.p.m]; if (!m || !m.fl || e.p.fi || !G.air || e.b[0].ud.wet) return 0; e.p.fi = 1; e.p.bn = e.p.bn || 0; e.b[0].setAwake(true); return 1; }
function burn(dt) {
  G.fires = 0; const L = [...G.ents.values()].filter(e => e.p.fi); G.fires = L.length; if (!L.length) return;
  for (const e of L) {
    const b = e.b[0], m = MAT[e.p.m], A = b.ud.area || .1, p = b.getPosition(); if (!G.air || b.ud.wet > .01) { e.p.fi = 0; for (let i = 0; i < 12; i++) part(p.x, p.y, Math.random() - .5, 1 + Math.random(), 1.6, .3, 'tutun'); continue; }
    e.p.bn = (e.p.bn || 0) + dt * m.fl * Math.min(2, G.air) / (12 + A * 22); const P = bodyPolys(b);
    e.fa = (e.fa || 0) + dt * Math.min(70, 16 + A * 60) * Math.min(1, 14 / L.length + .15); while (e.fa > 1) { e.fa--; const v = P[Math.random() * P.length | 0], i = Math.random() * v.length | 0, k = Math.random(), u = v[i], w = v[(i + 1) % v.length], q = b.getWorldPoint(V((u.x + (w.x - u.x) * k) * .9, (u.y + (w.y - u.y) * k) * .9)); part(q.x, q.y, (Math.random() - .5) * .5 + G.wind * .1, 1 + Math.random() * 1.6, .35 + Math.random() * .5, .13 + Math.random() * .16, 'olov'); if (Math.random() < .13) part(q.x, q.y + .5, (Math.random() - .5) * .4 + G.wind * .15, 1.3, 2.4, .3, 'tutun'); }
    if (Math.random() < dt * 2.2 * Math.sqrt(m.fl)) for (const o of G.ents.values()) if (o !== e && !o.p.fi && MAT[o.p.m] && MAT[o.p.m].fl) { const q = o.b[0].getPosition(), dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) - (b.ud.w || .3) * .75 - (o.b[0].ud.w || .3) * .75; if (d < .25 + Math.max(0, dy) * .25 && Math.random() < .4) ignite(o); }
    if (e.p.bn >= 1) { chips(p.x, p.y, 'rezina', 14); for (let i = 0; i < 6; i++) part(p.x, p.y, Math.random() - .5, .8, 2, .35, 'tutun'); remove(e); }
  }
}
/* ---------- Prujinali otgich: F = kx, E = kx^2/2 ---------- */
function gunLoad(e) { const b = e.b[0], q = e.b[1], x = -e.p.x, a = b.getAngle(), old = G.ents.get(e.p.ball), r = e.p.d / 2 - .02; q.setTransform(b.getWorldPoint(V(e.x0 + x, 0)), a); q.setLinearVelocity(V(0, 0)); e.pj.setLimits(x - .001, x + .012); e.ck = 1; let o = old; if (o) { const l = b.getLocalPoint(o.b[0].getPosition()); if (Math.abs(l.x) > e.p.w / 2 || Math.abs(l.y) > e.p.d) o = null; else if (Math.abs(o.p.kg - e.p.kg) > .01 || Math.abs(o.p.r - r) > .002) { remove(o); o = null; } } if (!o) { o = add('ball', 0, 0, { r: +r.toFixed(3), m: 'temir', kg: e.p.kg, mu: .02 }); e.p.ball = o.id; o.b[0].setBullet(true); } o.b[0].setTransform(b.getWorldPoint(V(e.x0 + x + .06 + r, 0)), a); o.b[0].setLinearVelocity(V(0, 0)); o.b[0].setAwake(true); }
function gunFire(e) { if (!e.ck) return gunLoad(e); e.ck = 0; e.pj.setLimits(-e.p.x, 0); e.b[1].setAwake(true); e.mv = 0; e.fT = G.t; const p = e.b[0].getWorldPoint(V(e.p.w / 2, 0)); emit('spring', p.x, p.y, 1); }
function gun(e, dt) {
  if (e.ck === 0 && e.fT == null) gunLoad(e); const b = e.b[0], q = e.b[1], s = e.s = e.pj.getJointTranslation(), ax = b.getWorldVector(V(1, 0)); if (e.ck) { const o = G.ents.get(e.p.ball); if (o && G.g) { const l = b.getLocalPoint(o.b[0].getPosition()); if (Math.abs(l.y) > e.p.d) e.p.ball = 0; } return; }
  if (s < 0) { const f = -e.p.k * s; force(q, ax.x * f, ax.y * f, null, 'prujina'); } const o = G.ents.get(e.p.ball); if (o && G.t - e.fT < .5) { const v = o.b[0].getLinearVelocity(); e.mv = Math.max(e.mv || 0, Math.hypot(v.x, v.y)); }
}
/* ---------- To'lqinlar: tovush va radio (to'lqin tenglamasi, 2D to'r) ---------- */
const WN = 360, WM = 220, WD = .1, WS = 6; // ko'rinadigan tezlik 6 m/s: haqiqiysi formulalarda
const isSrc = e => e.type === 'speaker' || e.type === 'tx';
function cOf(e) { if (e.type === 'tx' || e.type === 'rx') return 299792458; const p = e.b[0].getPosition(); return waterAt(p.x, p.y) ? 1480 : G.air ? 343 : 0; }
const lamOf = e => cOf(e) / (e.type === 'tx' ? e.p.f * 1e6 : e.p.f);
function wave(dt) {
  const src = [...G.ents.values()].filter(e => isSrc(e) && (e.p.on || e.pu > 0)); let w = G.wave; if (!src.length && !(w && w.live > 0)) { G.wave = null; return; }
  if (src.length) { const p = src[0].b[0].getPosition(), kind = src[0].type; if (!w || w.kind !== kind || Math.abs(p.x - w.cx) > 9 || Math.abs(p.y - w.cy) > 7) w = G.wave = { kind, cx: p.x, cy: p.y, x0: p.x - WN * WD / 2, y0: p.y - WM * WD * (G.env === 'top' ? .5 : .35), u: new Float32Array(WN * WM), p: new Float32Array(WN * WM), c: new Float32Array(WN * WM).fill(.25), sp: null, acc: 0, n: 0, live: 6 }; w.live = 6; } else w.live -= dt;
  if (!w.sp) { w.sp = new Float32Array(WN * WM); for (let j = 0; j < WM; j++) for (let i = 0; i < WN; i++) { const d = Math.min(i, j, WN - 1 - i, WM - 1 - j); w.sp[j * WN + i] = d < 22 ? 1 - .16 * ((22 - d) / 22) ** 2 : .9995; } }
  if (w.n % 8 === 0) waveMask(w); w.acc += dt * WS / (WD * .5); let k = 0; while (w.acc > 1 && k++ < 6) {
    w.acc--; w.n++; const { u, p, c, sp } = w; for (let j = 1; j < WM - 1; j++) { const o = j * WN; for (let i = o + 1; i < o + WN - 1; i++) p[i] = c[i] ? (2 * u[i] - p[i] * 1 + c[i] * (u[i - 1] + u[i + 1] + u[i - WN] + u[i + WN] - 4 * u[i])) * sp[i] : 0; } w.u = p; w.p = u;
    for (const e of src) { if (e.type !== w.kind) continue; const l = lamOf(e); if (!isFinite(l) || !l) continue; const q = e.b[0].getWorldPoint(V(e.type === 'speaker' ? .55 : 0, e.type === 'tx' ? 1.25 : 0)), i = Math.round((q.x - w.x0) / WD), j = Math.round((q.y - w.y0) / WD); if (i < 2 || j < 2 || i > WN - 3 || j > WM - 3) continue; e.wp = (e.wp || 0) + TAU * WD * .5 / Math.max(l, .45); let a = e.p.on ? Math.sin(e.wp) * .5 : 0; if (e.pu > 0) { e.pu -= WD * .5; a += Math.sin(Math.min(1, 1 - e.pu / .9) * Math.PI * 2) * 1.6; } w.u[j * WN + i] += a * e.p.amp; }
    for (const e of G.ents.values()) if (e.type === 'mic' && w.kind === 'speaker' || e.type === 'rx' && w.kind === 'tx') { const q = e.b[0].getWorldPoint(V(0, e.type === 'mic' ? .75 : .5)), i = Math.round((q.x - w.x0) / WD), j = Math.round((q.y - w.y0) / WD), v = i > 0 && j > 0 && i < WN && j < WM ? w.u[j * WN + i] : 0; (e.sig = e.sig || []).push(v); if (e.sig.length > 240) e.sig.shift(); }
  }
}
function waveMask(w) { // jismlar tovushni qaytaradi; radio temirdan qaytadi, boshqasidan sekinlashib o'tadi
  w.c.fill(.25); if (w.kind === 'speaker' && !G.air) w.c.fill(0); if (G.env !== 'top') for (let i = 0; i < WN; i++) { const n = Math.ceil((groundY(w.x0 + i * WD) - w.y0) / WD); for (let j = 0; j < Math.min(WM, n); j++) w.c[j * WN + i] = 0; } if (boxed()) for (let j = 0; j < WM; j++) for (let i = 0; i < WN; i++) { const x = w.x0 + i * WD, y = w.y0 + j * WD; if (Math.abs(x) > ROOM.x || y > ROOM.h || y < 0) w.c[j * WN + i] = 0; }
  for (const e of G.ents.values()) { if (isSrc(e) || e.type === 'mic' || e.type === 'rx') continue; const m = e.p.m, v = w.kind === 'tx' ? m && !MAT[m].iron ? .11 : 0 : 0; for (const b of e.b) for (const P of bodyPolys(b)) { const Q = P.map(q => b.getWorldPoint(V(q.x, q.y))); let a = 1e9, c = -1e9, d = 1e9, f = -1e9; for (const q of Q) { a = Math.min(a, q.x); c = Math.max(c, q.x); d = Math.min(d, q.y); f = Math.max(f, q.y); } const i0 = Math.max(0, Math.floor((a - w.x0) / WD)), i1 = Math.min(WN - 1, Math.ceil((c - w.x0) / WD)), j0 = Math.max(0, Math.floor((d - w.y0) / WD)), j1 = Math.min(WM - 1, Math.ceil((f - w.y0) / WD)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = w.x0 + i * WD, y = w.y0 + j * WD; let ok = 1; for (let k = 0; k < Q.length && ok; k++) { const A = Q[k], C = Q[(k + 1) % Q.length]; if ((C.x - A.x) * (y - A.y) - (C.y - A.y) * (x - A.x) < -.05) ok = 0; } if (ok) w.c[j * WN + i] = v; } } }
}
/* ---------- Qo'zg'almas qurilmalar havoda qolmaydi: tayanchgacha tushadi (qulflangani bundan mustasno) ---------- */
const FOOT = { prop: e => e.p.h / 2, tank: e => e.p.h / 2 + .2, mol: () => 1.6, piston: () => .24, motor: () => 1.35, coil: () => .9, emag: () => .5, cradle: () => .5, gate: e => e.p.h / 2 };
function settle(dt) {
  if (!G.g) return; for (const e of G.ents.values()) { const F = FOOT[e.type]; if (!F || e.p.st || e.hold) continue; const b = e.b[0], p = b.getPosition(), base = (e.type === 'cradle' ? p.y - 2.6 : p.y) - F(e); let y = -1e9; for (const o of [-.35, 0, .35]) { const x = p.x + o * (e.p.w || .8), h = ray(x, base + .25, x, base - 60, e); if (h) y = Math.max(y, h.y); } const g = base - y; if (g > .004 && y > -1e8) { e.fv = (e.fv || 0) + G.g * dt; moveEnt(e, 0, -Math.min(g, e.fv * dt)); } else { if (e.fv > 1) emit('hit', p.x, base, Math.min(9, e.fv), ['tosh', 5, 'tosh']); e.fv = 0; } }
}
function tick2(dt) {
  settle(dt); burn(dt); wave(dt); for (const e of G.ents.values()) if (e.hj && G.t - e.ht > 3) e.hj = 0;
  if (G.boom.length) for (const [e, x, y, E, f] of G.boom.splice(0)) { if (!G.ents.has(e.id)) continue; const S = stateOf(e.b[0]); remove(e); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, v = Array.from({ length: 4 }, (_, k) => { const q = k * TAU / 4 + Math.random() * .6, r = .1 + Math.random() * .14; return [r * Math.cos(q), r * Math.sin(q)]; }); if (areaOf(v) > .008) chunk('frag', { ...S, x, y, a: 0 }, Math.cos(a) * .5, Math.sin(a) * .4, { v: v.map(q => q.map(rd)), m: 'temir' }); } boom(x, y, E, f); }
  for (const f of G.fx) f.t += dt; G.fx = G.fx.filter(f => f.t < 1.2);
}
/* ---------- Erkin chizish: chiziqdan jism ---------- */
function simplify(P, e) { if (P.length < 3) return P; let m = 0, k = 0; const a = P[0], b = P[P.length - 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let i = 1; i < P.length - 1; i++) { const d = L < 1e-6 ? Math.hypot(P[i][0] - a[0], P[i][1] - a[1]) : Math.abs((b[0] - a[0]) * (P[i][1] - a[1]) - (b[1] - a[1]) * (P[i][0] - a[0])) / L; if (d > m) { m = d; k = i; } } return m > e ? [...simplify(P.slice(0, k + 1), e).slice(0, -1), ...simplify(P.slice(k), e)] : [a, b]; }
function earclip(v) { const X = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); let P = v.slice(), A = 0; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; A += p[0] * q[1] - q[0] * p[1]; }); if (A < 0) P.reverse(); const T3 = []; let g = 0; while (P.length > 3 && g++ < 400) { let f = 0; for (let i = 0; i < P.length; i++) { const a = P[(i + P.length - 1) % P.length], b = P[i], c = P[(i + 1) % P.length]; if (X(a, b, c) <= 1e-9) continue; if (P.some(p => p !== a && p !== b && p !== c && X(a, b, p) >= 0 && X(b, c, p) >= 0 && X(c, a, p) >= 0)) continue; T3.push([a, b, c]); P.splice(i, 1); f = 1; break; } if (!f) break; } if (P.length === 3) T3.push(P); return T3; }
function sketch(P, m, o = {}) { // o.th: chiviq qalinligi, o.raw: shaklni tekislamaslik
  const a = P[0], b = P[P.length - 1], th = o.th || .14; let L = 0; for (let i = 1; i < P.length; i++) L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (L < .3) return null; const gap = Math.hypot(a[0] - b[0], a[1] - b[1]);
  const fin = (v, ps) => { let S = 0, X = 0, Y = 0; ps = ps.filter(q => areaOf(q) > 4e-4); for (const q of ps) { const s = areaOf(q), c = centr(q); S += s; X += s * c[0]; Y += s * c[1]; } if (!ps.length) return null; X /= S; Y /= S; const f = q => q.map(p => [rd(p[0] - X), rd(p[1] - Y)]); return add('free', X, Y, { m, v: f(v), ps: ps.map(f) }); };
  if (gap < Math.max(.3, L * .13) && P.length > 5) {
    let v = simplify(P, Math.max(.015, L * .005)); if (v.length > 3 && Math.hypot(v[0][0] - v[v.length - 1][0], v[0][1] - v[v.length - 1][1]) < Math.max(.12, L * .06)) v.pop();
    if (v.length > 2 && areaOf(v) > .02) {
      const c = centr(v), D1 = P.map(p => Math.hypot(p[0] - c[0], p[1] - c[1])), r = D1.reduce((s, q) => s + q, 0) / D1.length, dv = Math.sqrt(D1.reduce((s, q) => s + (q - r) ** 2, 0) / D1.length) / r;
      if (!o.raw && dv < .1) return add('ball', c[0], c[1], { r: +Math.max(.08, r).toFixed(2), m });
      if (!o.raw) { let bst = null; for (let k = 0; k < 45; k++) { const t = k * Math.PI / 90, C = Math.cos(t), S = Math.sin(t); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const p of v) { const x = p[0] * C + p[1] * S, y = -p[0] * S + p[1] * C; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } const A = (x1 - x0) * (y1 - y0); if (!bst || A < bst.A) bst = { A, t, w: x1 - x0, h: y1 - y0, x: (x0 + x1) / 2, y: (y0 + y1) / 2 }; } if (areaOf(v) / bst.A > .86) { let t = bst.t, { w, h } = bst; const n = Math.round(t / (Math.PI / 2)) * Math.PI / 2; if (Math.abs(t - n) < .14) t = n; const C = Math.cos(bst.t), S = Math.sin(bst.t); return add('box', bst.x * C - bst.y * S, bst.x * S + bst.y * C, { w: +w.toFixed(2), h: +h.toFixed(2), a: t, m }); } }
      const ps = earclip(v); if (ps.length && Math.abs(ps.reduce((s, q) => s + areaOf(q), 0) - areaOf(v)) < areaOf(v) * .1) { const e = fin(v, ps); if (e) return e; }
    }
  }
  if (!o.raw) { let mx = 0; for (const p of P) mx = Math.max(mx, Math.abs((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) / (gap || 1)); if (gap > L * .8 && mx < gap * .07) { let t = Math.atan2(b[1] - a[1], b[0] - a[0]); const n = Math.round(t / (Math.PI / 4)) * Math.PI / 4; if (Math.abs(t - n) < .06) t = n; return add('plank', (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, { w: +Math.max(gap, th * 1.2).toFixed(2), h: th, a: t, m }); } }
  let c = simplify(P, .03), q = .03; while (c.length > 36 && q < 2) c = simplify(P, q *= 1.4); const h = th / 2, U = [], D2 = [], ps = [];
  for (let i = 0; i < c.length; i++) { const p = c[Math.max(0, i - 1)], n = c[Math.min(c.length - 1, i + 1)], l = Math.hypot(n[0] - p[0], n[1] - p[1]) || 1, nx = -(n[1] - p[1]) / l * h, ny = (n[0] - p[0]) / l * h; U.push([c[i][0] + nx, c[i][1] + ny]); D2.push([c[i][0] - nx, c[i][1] - ny]); } for (let i = 1; i < c.length; i++) ps.push([D2[i - 1], D2[i], U[i], U[i - 1]]); return fin([...D2, ...U.reverse()], ps);
}
/* ---------- Ulash: istalgan jismni istalganiga ---------- */
const WHL = new Set(['wheel', 'ball', 'foot', 'gear']), isWh = b => WHL.has(b.ud.e.type) || b.ud.e.type === 'car' && b.ud.i > 0, rf = b => b ? [b.ud.e.id, b.ud.i] : null;
function attach(kind, b1, p1, b2, p2) { const spl = kind === 'split'; if (spl) kind = 'weld'; // kind: weld | hinge | motor; b = null bo'lsa devor yoki yer
  if (!b2 || kind !== 'weld' && b1 && isWh(b1) && !isWh(b2)) { [b1, b2] = [b2, b1]; [p1, p2] = [p2, p1]; } const d = Math.hypot(p1.x - p2.x, p1.y - p2.y), g = b => b || G.ground; let at = kind === 'weld' ? { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 } : isWh(b2) ? b2.getPosition().clone() : p2; const o = {};
  if (kind === 'motor') { const M = [b1, b2].reduce((s, b) => s + (b ? asm(b.ud.e).reduce((q, x) => q + x.b.reduce((u, z) => u + z.getMass(), 0), 0) : 0), 0); Object.assign(o, { mt: 1, dr: 1, sp: 14, tq: clamp(Math.round(M * 4 / 100) * 100, 1000, 40000) }); } if (kind === 'weld') o.tm = 400; if (spl) o.spl = 1; if (d > .12) { const a = g(b1).getLocalPoint(V(p1.x, p1.y)), e = kind === 'weld' ? p2 : at, b = g(b2).getLocalPoint(V(e.x, e.y)); o.ba = [a.x, a.y]; o.bb = [b.x, b.y]; }
  const l = join(kind === 'weld' ? 'weld' : 'pin', rf(b1), [at.x, at.y], rf(b2), [at.x, at.y], o); for (const b of [b1, b2]) if (b) b.setAwake(true); return l;
}
/* Chizilgan jism tegib turgan hamma narsaga yopishadi; doira ostidagi jismga g'ildirak bo'lib o'rnashadi */
function stick(e, P, o = {}) {
  const b = e.b[0], H = new Map(), c = b.getPosition(), own = q => q.ud.e === e, hit = (x, y, w) => G.world.queryAABB(new pl.AABB(V(x - .01, y - .01), V(x + .01, y + .01)), f => { const q = f.getBody(), u = q.ud; if (!u.e || own(q) || o.only && !o.only.has(u.e) || u.e.type === 'frag' || !f.testPoint(V(x, y))) return true; const k = u.e.id; let h = H.get(k); if (!h) H.set(k, h = new Map()); const z = h.get(q) || { n: 0, x: 0, y: 0 }; z.n += w; z.x += x * w; z.y += y * w; h.set(q, z); return true; }), out = [];
  const Q = [...P]; for (let i = 1; i < P.length; i++) { const n = Math.ceil(Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]) / .08); for (let k = 1; k < n; k++) Q.push([P[i - 1][0] + (P[i][0] - P[i - 1][0]) * k / n, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * k / n]); }
  if (e.type === 'ball' && o.wheel !== false) { hit(c.x, c.y, 1); const z = [...H.values()].map(h => [...h.keys()][0]).filter(q => !isWh(q)).sort((a, d) => d.ud.e.id - a.ud.e.id)[0]; if (z) { out.push(attach('motor', z, { x: c.x, y: c.y }, b, { x: c.x, y: c.y })); return out; } H.clear(); }
  for (const p of Q) for (const [x, y] of [[0, 0], [.07, 0], [-.07, 0], [0, .07], [0, -.07]]) hit(p[0] + x, p[1] + y, 1); if (e.type !== 'ball') for (let f = b.getFixtureList(); f; f = f.getNext()) { const s = f.getShape(); if (s.m_centroid) { const w = b.getWorldPoint(s.m_centroid); hit(w.x, w.y, 2); } }
  for (const h of [...H.values()].slice(0, 8)) { const [q, z] = [...h].sort((x, y) => (isWh(x[0]) - isWh(y[0])) || y[1].n - x[1].n)[0], p = { x: z.x / z.n, y: z.y / z.n }; out.push(isWh(q) && q.ud.e.type !== 'ball' ? attach('hinge', b, q.getPosition(), q, q.getPosition()) : attach('weld', q, p, b, p)); } return out;
}
/* Bir-biriga ulangan jismlar to'plami */
function asm(e, all) { const S = new Set([e]), Q = [e]; while (Q.length) { const x = Q.pop(); for (const l of G.links.values()) { if (l.t === 'wire' || !all && !['weld', 'pin', 'rod'].includes(l.t) || !touches(l, x) || !l.a || !l.to) continue; const y = G.ents.get(l.a[0] === x.id ? l.to[0] : l.a[0]); if (y && !S.has(y)) { S.add(y); Q.push(y); } } } return [...S]; }
function groups() { // payvandlangan qismlar o'zaro to'qnashmaydi
  const M = G.jn = new Map(), P = new Set(), f = x => { while (M.has(x) && M.get(x) !== x) x = M.get(x); return x; }; for (const l of G.links.values()) if (l.t === 'weld' && l.a && l.to) { const a = f(l.a[0]), b = f(l.to[0]); if (a !== b) M.set(a, b); } for (const l of G.links.values()) if (l.t === 'pin' && l.a && l.to) { const a = f(l.a[0]), b = f(l.to[0]); if (a !== b) { P.add(a + '|' + b); P.add(b + '|' + a); } } G.jf = f; G.jp = P;
}
function mates(a, b) { if (a === b) return false; if (!G.jn) groups(); const x = G.jf(a.id), y = G.jf(b.id); return x === y || G.jp.has(x + '|' + y); }
function moveAll(e, dx, dy) {
  const S = asm(e), I = new Set(S.map(x => x.id)); for (const x of S) shift(x, dx, dy); for (const l of [...G.links.values()]) { if (l.t === 'wire') continue; const a = l.a && I.has(l.a[0]), b = l.to && I.has(l.to[0]); if (!a && !b || a && b) continue; if (!l.a) { l.la[0] += dx; l.la[1] += dy; } if (!l.to) { l.lb[0] += dx; l.lb[1] += dy; } if (l.t === 'pin' || l.t === 'weld' || l.t === 'rod') relink(l); }
}
function copyAll(e, dx, dy) { const S = asm(e, 1), M = new Map(); for (const x of S) { const p = x.b[0].getPosition(), P = JSON.parse(JSON.stringify(x.p)); delete P.ball; const n = add(x.type, p.x + dx, p.y + dy, P); x.b.forEach((q, i) => { const r = q.getPosition(); n.b[i].setTransform(V(r.x + dx, r.y + dy), q.getAngle()); }); if (n.moved) n.moved(); M.set(x.id, n); } for (const l of [...G.links.values()]) { if (l.t === 'pulley' || !(l.a ? M.has(l.a[0]) : 1) || !(l.to ? M.has(l.to[0]) : 1) || !(l.a && M.has(l.a[0]) || l.to && M.has(l.to[0]))) continue; const o = defL(l); delete o.id; if (o.a) o.a[0] = M.get(o.a[0]).id; else { o.la[0] += dx; o.la[1] += dy; } if (o.to) o.to[0] = M.get(o.to[0]).id; else { o.lb[0] += dx; o.lb[1] += dy; } if (o.b0) o.b0 = o.b0.map(q => [q[0] + dx, q[1] + dy, q[2]]); link(o); } return M.get(e.id); }
/* Uy: poydevor, g'isht devor, derazalar, beton plita, yog'och tom */
function house(x, y0) {
  const L = [], g = y0 ?? groundY(x), A = (t, X, Y, p) => { const e = add(t, x + X, g + Y, { dz: 2.6, ...p }); L.push(e); return e; }; let y = 0; A('box', 0, .15, { w: 6.4, h: .3, m: 'tosh', mu: .9 }); y = .3;
  for (let f = 0; f < 2; f++) { for (let r = 0; r < 5; r++) for (const s of [-1, 0, 1]) A('box', s * 2.7, y + .25 + r * .5, { w: .42, h: .498, m: s && r === 2 ? 'shisha' : 'gisht', mu: .85 }); y += 2.5; A('plank', 0, y + .11, { w: 6.2, h: .22, m: 'tosh', mu: .85 }); y += .22; }
  const h = 1.7, w = 3, a = Math.atan2(h, w), l = Math.hypot(w, h), t = A('plank', 0, y + .08, { w: 6.1, h: .16, mu: .8 }), p = [-1, 1].map(s => A('plank', s * w / 2, y + .16 + h / 2, { w: l, h: .12, a: -s * a })); join('pin', [t.id, 0], [x - w + .02, g + y + .14], [p[0].id, 0], [x - w + .02, g + y + .14]); join('pin', [t.id, 0], [x + w - .02, g + y + .14], [p[1].id, 0], [x + w - .02, g + y + .14]); join('pin', [p[0].id, 0], [x, g + y + .16 + h], [p[1].id, 0], [x, g + y + .16 + h]); return L;
}
/* ---------- Boshlang'ich dunyolar ---------- */
function on(t, x, h, p) { return add(t, x, groundY(x) + h, p); }
function gearShop(X) {
  const bat = on('bat', X - 9, .42), sw = on('sw', X - 7, .14), m = on('motor', X - 4, 1.35), la = on('lamp', X - 1.5, .58); wireUp(bat, 1, sw, 0); wireUp(sw, 1, m, 1); wireUp(m, 0, bat, 0); wireUp(sw, 1, la, 0); wireUp(la, 1, bat, 0);
  const mp = m.b[0].getPosition(); let px = mp.x, py = mp.y, pr = 12 * GM / 2; for (const [n, a] of [[30, .9], [16, .15], [24, -.5]]) { const r = n * GM / 2; px += (pr + r) * Math.cos(a); py += (pr + r) * Math.sin(a); const g = add('gear', px, py, { n }); snapGear(g); pinW(g); pr = r; }
}
function demoRoom() {
  newWorld('room'); gearShop(-20);
  on('prop', -10, .8); on('prop', -6, .8); on('plank', -8, 1.665, { w: 4.8, h: .12 }); on('box', -8, 2.13, { w: .8, h: .8, m: 'temir' }); on('box', -11.6, .35, { w: .7, h: .7, m: 'temir' });
  on('prop', -2.5, .8); on('prop', 1.5, .8); on('plank', -.5, 1.625, { w: 4.8, h: .04, m: 'temir' }); on('box', -.5, 2, { w: .7, h: .7, m: 'temir' });
  const g = on('gun', 6.4, 1.5, { a: .5 }); for (let r = 0; r < 5; r++) for (let c = 0; c < 2; c++) on('box', 15.5 + c * .62, .25 + r * .5, { w: .6, h: .498, m: r % 2 ? 'gisht' : 'yogoch' });
  const a = on('ball', 20, 5, { r: .4 }); join('rope', null, [20, 13], [a.id, 0], [20, 5.35]); const b = on('box', 22.6, 6, { w: .6, h: .6, m: 'tosh' }); join('rope', null, [22.6, 13], [b.id, 0], [22.6, 6.3], { EA: 3, tm: 9, L: 5 });
  on('piston', 26.5, .24, { T: 300 }); on('vessel', 30, .36);
}
function demoTop() { // stol ustidan ko'rinish: og'irlik polga, sirpanish polda ishqalanadi
  newWorld('top'); let k = 0; for (let c = 0; c < 4; c++) for (let r = 0; r <= c; r++) add('ball', 6 + c * .92, 13 + (r - c / 2) * 1.04, { r: .5, m: k++ % 2 ? 'temir' : 'tosh', kg: 20 }); add('ball', -6, 13, { r: .5, m: 'temir', kg: 20 });
  const a = add('gear', -12, 19, { n: 24 }), b = add('gear', -8.8, 19, { n: 16 }); snapGear(b); pinW(a); pinW(b); add('magnet', -3, 21); add('magnet', .5, 21); for (let i = 0; i < 4; i++) add('box', 11, 4 + i * 1.1, { m: 'yogoch' }); const s = add('box', -10, 6, { m: 'yogoch' }); join('spring', null, [-15, 6], [s.id, 0], [-10.4, 6], { k: 600 }); add('box', 0, 5, { m: 'muz', w: 1.4 });
}
function demo() {
  newWorld('out'); const A = add; gearShop(-30); lever(-20, 1.2); on('box', -17.6, 1.9, { w: .8, h: .8 });
  const b1 = on('box', -12, .5, { m: 'tosh' }), b2 = on('box', -8, 3, { w: 1.2, h: 1.2 }); join('pulley', [b1.id, 0], [-12, 1], [b2.id, 0], [-8, 3.6], { ga: [-12, 8], gb: [-8, 8], LA: 7, LB: 4.4 });
  house(2);
  const wb = on('ball', 12, 3, { r: .6 }); join('rope', null, [12, 11], [wb.id, 0], [12, 3.5], { tm: 120 }); on('cradle', 19, .5);
  on('car', 30, 1); on('ball', 67, 1, { r: .9, m: 'tosh' }); on('box', 69.5, .5, { m: 'muz' });
  A('boat', 118, -.9); A('box', 126, 1, { w: 1.4, h: 1.4 }); A('ball', 131, 2, { r: .7, m: 'temir' }); A('box', 134, 1, { m: 'muz', w: 2, h: 1 }); A('foot', 137, 3);
  kit(205); kit(199.5, null, 1); heavy(193);
  skycar(229); { const q = on('box', 236, .5, { m: 'temir' }), z = q.b[0].getPosition(); q.b[0].setTransform(V(236, groundY(236) + 1.42), 0); const e = add('engine', 236, z.y + 1, {}); e.b[0].setTransform(V(236, groundY(236) + .47), 0); weldAt(q.b[0], e.b[0], { x: 236, y: groundY(236) + .92 }); }
  { on('spout', 612, 2.2, { q: 60 }); const g = on('gate', 637.4, 1.7, { h: 3.4 }); for (let i = 0; i < 1050; i++) fluidAdd(620.2 + (i % 100) * .168, .1 + (i / 100 | 0) * .168); const wy = groundY(644.6) + 1.63, w = add('mill', 644.6, wy, { r: 1.5 }); pinW(w); const k = add('motor', 650.5, -2.65, { n: 10, k: 14 }), l = add('lamp', 654, -3.4); wireUp(k, 0, l, 0); wireUp(k, 1, l, 1); join('belt', [w.id, 0], [644.6, wy], [k.id, 1], [650.5, -2.65]); on('box', 660, .5, { m: 'yogoch' }); on('box', 664, .5, { m: 'penoplast' }); }
  on('mol', 252, 1.7, { T: 300 }); on('piston', 259, .24); on('vessel', 247, .4, { fuel: 1 });
  const cl = on('coil', 266, 1.4), l2 = on('lamp', 263.4, .58); wireUp(cl, 0, l2, 0); wireUp(cl, 1, l2, 1); const mg = on('magnet', 266, 5.4, { a: Math.PI / 2 }); join('spring', null, [266, 10], [mg.id, 0], [266, 5.95], { k: 700, L: 7 });
  const em = on('emag', 274, 2.7, { st: 1 }), b3 = on('bat', 271, .42), s3 = on('sw', 272.8, .14, { on: 0 }); wireUp(b3, 1, s3, 0); wireUp(s3, 1, em, 1); wireUp(em, 0, b3, 0); on('ball', 274, .3, { r: .28 }); on('ball', 274.8, .3, { r: .22 });
  on('magnet', 280, .3); on('magnet', 283, .3); on('tank', 289, 1.75); on('box', 288, 4, { m: 'penoplast' }); on('speaker', 298, .5, { on: 0 }); on('mic', 306, .6); on('tx', 314, 1.1, { on: 0 }); on('rx', 322, .32); on('ball', 290.5, 4, { m: 'tosh', r: .4 });
  { // namuna: mashinaga ulangan raketa va chizilgan arava
    const x = 341, c = on('car', x, .96), k = on('rocket', x - .3, 2.75, { th: 4500, sas: 0, gm: 0, fuel: 200 }); turn0(k, -Math.PI / 2); for (const o of [-1.1, .9]) { const P = [[x + o, 1.05], [x + o, 2.35]]; stick(sketch(P, 'temir', { th: .08 }), P); }
    const y = 333.5, B1 = sketch([[y - 1.8, .75], [y + 1.7, .75], [y + 2.1, 1.1], [y + .9, 1.25], [y + .4, 1.9], [y - .9, 1.9], [y - 1.3, 1.2], [y - 1.9, 1.15], [y - 1.8, .77]], 'yogoch', { raw: 1 }); for (const o of [-1.1, 1.2]) { const P = Array.from({ length: 25 }, (_, i) => [y + o + .5 * Math.cos(i * TAU / 24), .62 + .5 * Math.sin(i * TAU / 24)]); P[0][0] += .001; const w = sketch(P, 'rezina'); w.b[0].setTransform(V(y + o, .8), 0); stick(w, P); shift(w, 0, 0); }
  }
}
