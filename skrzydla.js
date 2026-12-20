// SIOSTRZANE DOMY NA GRANI (apartamenty i penthouse'y), osłonięte przejścia oraz restauracja schowana w północnym zboczu.
import * as THREE from 'three';
import { P, PASY, lukP, tylP, katy, tarasZ, budXY, domUV } from './projekt.js';
import { osoba, stolik, sofa, lampa, mieki, lozko, slonce, los } from './wnetrze.js';
const T = (x, y, z) => new THREE.Matrix4().makeTranslation(x, y, z), U = P.bud.u;
const dom = (B) => B.uklad(P.bud.x, P.bud.y, U);
// układ lokalny na łuku: X wzdłuż szkła, Z na zewnątrz, początek na linii szkła
const rama = (B, p, a) => { const f = p.k > 0 ? a : Math.PI - a, c = Math.cos(f), s = Math.sin(f), [x, y] = budXY(...lukP(p, a)); B.uklad(x, y, [U[0] * c - U[1] * s, U[1] * c + U[0] * s]); };

function skorupa(B, p, n, dziel) { // podłoga, sufit, tył, boki, okap z modrzewia i gięte szkło
  dom(B); const K = katy(p, n), v3 = ([u, v], h) => [u, h, v], L = (a, z, h) => v3(lukP(p, a, z), h), Y = (a, h) => v3(tylP(p, a), h), { f, c } = p;
  K.slice(0, -1).forEach((a, i) => { const b = K[i + 1];
    B.w('podS', [Y(a, f), Y(b, f), L(b, 0, f), L(a, 0, f)]); B.w('podS', [Y(a, c), Y(b, c), L(b, 0, c), L(a, 0, c)]); B.w('drewno', [L(a, 0, c), L(b, 0, c), L(b, 1.25, c), L(a, 1.25, c)]); B.w('plazS', [Y(a, f), Y(b, f), Y(b, c), Y(a, c)]);
    B.w('szyba', [L(a, 0, f + .06), L(b, 0, f + .06), L(b, 0, c - .06), L(a, 0, c - .06)]); for (const h of [f + .05, c - .05]) B.belka('mosiadz', L(a, 0, h), L(b, 0, h), .07, .09); });
  K.forEach((a, i) => { if (i % 2 === 0) B.belka('stal', L(a, 0, f), L(a, 0, c), .045); });
  for (const s of [-1, 1]) { const a = p.a * s; B.w('kamien', [Y(a, f - .2), L(a, .9, f - .6), L(a, .9, c + .2), Y(a, c + .2)]); }
  for (const a of dziel) B.w('tynkS', [Y(a, f), L(a, -.06, f), L(a, -.06, c), Y(a, c)]);
}
// SIOSTRZANE SCHRONISKO: przysadzista bryła na żebrze; dach schodzi do skały od północy i z boków, mury pochylone, loggie głęboko w kamieniu
export function apartamenty(B) { for (const g of P.domy) dom1(B, g); dom(B); { const { a, b, h } = P.przejscie; przejscie(B, [...a, h], [...b, h]); } { const { a, b } = P.lacznik, q = (p) => [...domUV(P.domy[0], p[0], p[1]), p[2]]; przejscie(B, q(a), q(b)); } }
function dom1(B, dm) {
  B.uklad(dm.x, dm.y, dm.d); const { u0, u1, v0, v1, vk, gl, kor } = P.siostra, vc = v0 + kor, F = P.siostra.f.map((h) => h + dm.dh), [k, e, en] = ['k', 'e', 'en'].map((n) => P.siostra[n] + dm.dh), [f1, f2, f3] = F, vg = v1 - gl, n = 3, m = (u0 + u1) / 2, o = .3, U0 = u0 - o, U1 = u1 + o, VE = v1 + o, sf = (k - e) / (VE - vk), hr = 4.6, sh = (k - e) / hr, VB = v0 - .5, yB = en, sb = (k - yB) / (vk - VB);
  const cof = (y) => vk + (k - y) / sf, yf = (v) => k - (v - vk) * sf, hip = (u) => k - Math.max(U0 + hr - u, u - (U1 - hr), 0) * sh;
  // szczyty: środkowy na dwie kondygnacje, boczne niższe
  const G = [{ c: u0 + 3.35, w: 2.15, t: f2 + 1.75, g: 1.45 }, { c: m, w: 3.15, t: f2 + 2.5, g: 1.5 }, { c: u1 - 3.35, w: 2.15, t: f2 + 1.75, g: 1.45 }].map((q) => ({ ...q, rk: q.t + q.w * q.g, X: q.w + .42 })), gv = v1 + .55, gy = (q, u) => q.rk - Math.abs(u - q.c) * q.g;
  const br = [U0, U0 + hr, U1 - hr, U1]; for (const q of G) br.push(q.c - q.X, q.c, q.c + q.X); br.sort((a, b) => a - b);
  for (const [d, t] of [[0, 'dach'], [-.28, 'drewno']]) { const p = (u, y, v) => [u, y + d, v];
    for (let i = 0; i + 1 < br.length; i++) { const a = br[i], b = br[i + 1], c = (a + b) / 2, q = G.find((g) => Math.abs(c - g.c) < g.X), d0 = (u) => (q ? gy(q, u) : e), z = [[a, d0(a)], [b, d0(b)], [b, hip(b)], [a, hip(a)]]; if (b - a > .01) B.w(t, z.map(([u, y]) => p(u, y, cof(y)))); }
    const ub = (s) => (s < 0 ? U0 + hr - (k - yB) / sh : U1 - hr + (k - yB) / sh);
    B.w(t, [p(U0 + hr, k, vk), p(U1 - hr, k, vk), p(ub(1), yB, VB), p(ub(-1), yB, VB)]);
    for (const s of [-1, 1]) { const A = s < 0 ? U0 : U1, R = s < 0 ? U0 + hr : U1 - hr; B.w(t, [p(R, k, vk), p(A, e, VE), p(A, e, VB), p(ub(s), yB, VB)]); }
    for (const q of G) for (const s of [-1, 1]) { const y = gy(q, q.c + q.X); B.w(t, [p(q.c, q.rk + .02, cof(q.rk)), p(q.c, q.rk + .02, gv), p(q.c + s * q.X, y + .02, gv), p(q.c + s * q.X, y + .02, cof(y))]); } }
  B.belka('cynk', [U0 + hr, k + .05, vk], [U1 - hr, k + .05, vk], .5, .2); B.belka('drewno', [U0, e - .14, VE], [U1, e - .14, VE], .16, .3); for (const A of [U0, U1]) B.belka('drewno', [A, e - .14, VB], [A, e - .14, VE], .16, .3);
  for (const A of [[U0, U0 + hr], [U1, U1 - hr]]) B.belka('cynk', [A[0], e + .04, VE], [A[1], k + .04, vk], .26, .1);
  // mury: kamień pochylony do środka, na dole szerszy, ginie w skale
  const D = 9, r = .1, w0 = u0, w1 = u1, pl = (a, b) => B.w('kamien', [a[0], b[0], b[1], a[1]]), gora = [[w0, v0], [w0, v1], [w1, v1], [w1, v0]], S = ([u, v], h, q) => [u + (u < m ? -1 : 1) * q, h, v === v1 ? v + q : v];
  const naroz = gora.map((g) => [S(g, f1 - .02, .34), S(g, f1 - D, .34 + D * r)]); for (let i = 0; i < 3; i++) pl(naroz[i], naroz[i + 1]);
  for (const [u, s] of [[u0, -1], [u1, 1]]) { B.w('kamien', [[u + s * .34, f1 - .02, v0], [u + s * .34, f1 - .02, v1 + .34], [u, e, v1 + .02], [u, e, v0]]); B.w('tynkS', [[u - s * .6, f1, v0], [u - s * .6, f1, v1], [u - s * .6, e, v1], [u - s * .6, e, v0]]);
    for (const z of [v0 + 5.2]) { const x = u + s * .16; B.blok('beton', x - .16, x + .16, f1 + 1.0, f1 + 2.3, z - .55, z + .55); B.blok('szklo', x - .2, x + .2, f1 + 1.14, f1 + 2.16, z - .41, z + .41); B.blok('drewno', x - .22, x + .22, f1 + 1.14, f1 + 2.16, z - .03, z + .03); } }
  B.w('kamien', [[w0, f1, v0 + .3], [w1, f1, v0 + .3], [w1, e, v0 + .3], [U1 - hr + (k - yB) / sh, yB - .1, v0 + .3], [U0 + hr - (k - yB) / sh, yB - .1, v0 + .3], [w0, e, v0 + .3]]);
  // stropy
  const strop = (a, b, f, z0, z1) => { B.blok('drewno', a, b, f - .28, f - .01, z0, z1); B.w('podS', [[a, f, z0], [b, f, z0], [b, f, z1], [a, f, z1]]); };
  B.blok('kamien', w0, w1, f1 - .3, f1 - .03, v0, v1 + .3); B.w('podS', [[w0, f1, v0], [w1, f1, v0], [w1, f1, v1 + .2], [w0, f1, v1 + .2]]); strop(w0, w1, f2, v0, v1); strop(w0 + 1.9, w1 - 1.9, f3, v0 + .3, vg - .2); { const h = (G[1].rk - .25 - f3) / G[1].g; strop(m - h, m + h, f3, vg - .2, v1 + .1); }
  const szyby = (a, b, h0, h1, z, q) => { B.w('szyba', [[a, h0, z], [b, h0, z], [b, h1, z], [a, h1, z]]); for (let i = 0; i <= q; i++) { const u = a + (b - a) * i / q; B.blok('drewno', u - .06, u + .06, h0, h1, z - .09, z + .09); } for (const h of [h0 + .06, h1 - .06]) B.blok('drewno', a, b, h - .06, h + .06, z - .08, z + .08); };
  const oslona = (a, b, f, z) => { B.blok('kamien', a, b, f - .02, f + .62, z - .34, z); B.blok('beton', a, b, f + .62, f + .68, z - .38, z + .04); B.blok('drewno', a, b, f + 1.03, f + 1.11, z - .22, z - .1); B.belka('stal', [a, f + .86, z - .16], [b, f + .86, z - .16], .03); for (let i = 1; i < 4; i++) { const u = a + (b - a) * i / 4; B.belka('stal', [u, f + .66, z - .16], [u, f + 1.04, z - .16], .04); } }; // kamienna osłona od wiatru
  const okien = (a, b, h0, h1, z) => { B.blok('drewno', a, b, h0, h1, z - .05, z + .05); for (const y of [h0 + .3, (h0 + h1) / 2, h1 - .3]) B.blok('drewno', a, b, y - .07, y + .07, z + .05, z + .1); }; // przesuwna okiennica sztormowa
  const meble = (a, b, f, h, sz) => { const c = (a + b) / 2; B.blok('plazS', a, a + 1.95, f, h, vc + .1, vc + 2.15); B.blok('drewno', a + 1.95, a + 2, f, f + 2.1, vc + .9, vc + 1.7); B.blok('drewno', c - .2, c + 1.8, f, f + .34, vc + .12, vc + 2.3); lozko(B, c - .05, c + 1.65, f + .34, vc + .2, vc + 2.25, 'koc'); B.w('plazS', [[a, f, vc + .08], [b, f, vc + .08], [b, h, vc + .08], [a, h, vc + .08]]); slonce(B, 'z', c + .8, vc + .14, f + 1.2, .8, 9, .05); sofa(B, a + 1.3, f, vg - 2.3, 1.8, 1); B.w('kilim', [[a + .4, f + .035, vg - 3], [a + 3.2, f + .035, vg - 3], [a + 3.2, f + .035, vg - 1.2], [a + .4, f + .035, vg - 1.2]]); stolik(B, b - 1.6, f, vg - 1.5, false); lampa(B, b - 1.6, h, f + 2, vg - 1.5, .2); lampa(B, a + 1.3, h, f + 2.1, vg - 2.6, .16); };
  const lawka = (c, f, kto) => { const z = v1 - 1; mieki(B, 'len', c - .85, c + .85, f + .34, f + .45, z - .3, z + .25, .04); B.blok('drewno', c - .95, c + .95, f, f + .34, z - .32, z + .26); if (kto) osoba(B, kto, c - .35, f - .05, z, 0, true); };
  // parter: trzy głębokie loggie między skarpami z kamienia
  const ps = [u0, u0 + 1.15, u0 + 5.5, m - 2.55, m + 2.55, u1 - 5.5, u1 - 1.15, u1];
  for (let i = 0; i < 8; i += 2) { const a = ps[i], b = ps[i + 1], q = [[a, v1 + .34], [b, v1 + .34]]; B.w('kamien', [[a, f1 - .02, v1 + .34], [b, f1 - .02, v1 + .34], [b, e, v1 + .02], [a, e, v1 + .02]]); B.blok('kamien', a, b, f1 - .02, e, vg - .1, v1 + .02); for (const x of [a, b]) B.w('kamien', [[x, f1, v1], [x, f1, v1 + .34], [x, e, v1 + .02], [x, e, v1]]); if (i && i < 6) B.blok('tynkS', (a + b) / 2 - .12, (a + b) / 2 + .12, f1, f2 - .3, v0, vg); }
  for (let j = 0; j < 3; j++) { const a = ps[j * 2 + 1], b = ps[j * 2 + 2], c = (a + b) / 2; oslona(a, b, f1, v1 + .22); B.blok('drewno', a, b, f2 - .62, f2 - .28, v1 - .32, v1 - .02); szyby(a, b, f1 + .02, f2 - .3, vg, 4); okien(j === 1 ? a : b - 1.1, j === 1 ? a + 1.1 : b, f1 + .05, f2 - .62, v1 - .5); meble([u0 + .62, u0 + 6.4, u1 - 5.8][j] + .1, [u0 + 5.8, u1 - 6.4, u1 - .62][j] - .1, f1, f2 - .3); lawka(c + (j === 1 ? .5 : -.6), f1, ['tkB', 0, 'len'][j]); }
  // loggie w szczytach: policzki z kamienia, dach szczytu osłania każdą z góry i z boków
  G.forEach((q, j) => { const { c, w, t, rk } = q, pent = (z, h0, mat, d) => { const hw = Math.min(w, (rk - d - h0) / q.g); B.w(mat, [[c - hw, h0, z], [c + hw, h0, z], ...(hw === w ? [[c + w, t - d, z]] : []), [c, rk - d, z], ...(hw === w ? [[c - w, t - d, z]] : [])]); };
    for (const s of [-1, 1]) { const x = c + s * w; B.blok('kamien', Math.min(x, x - s * .42), Math.max(x, x - s * .42), f2 - .3, t - .2, vg - .1, v1 + .05); B.belka('drewno', [c, rk - .3, gv - .14], [c + s * (q.X), gy(q, c + q.X) - .3, gv - .14], .16, .36); }
    const a = c - w + .42, b = c + w - .42; oslona(a, b, f2, v1 + .03); pent(vg, f2, 'szyba', .34); for (const i of [-1, 0, 1]) { const u = c + i * (w - .42) / 2; B.blok('drewno', u - .06, u + .06, f2, Math.min(gy(q, u) - .36, 1e9), vg - .09, vg + .09); } B.blok('drewno', a, b, f2 + 2.25, f2 + 2.4, vg - .09, vg + .09); okien(j < 2 ? b - .95 : a, j < 2 ? b : a + .95, f2 + .05, t - .25, v1 - .45);
    const A = [u0 + 1.3, u0 + 6.4, u1 - 5.8][j], Z = [u0 + 5.8, u1 - 6.4, u1 - 1.3][j]; meble(A, Z, f2, f3 - .3); if (j < 2) B.blok('tynkS', Z + .18, Z + .42, f2, f3 - .3, v0, vg - .1); lawka(c - .3, f2, ['listki', 'tkA', 0][j]);
    const ys = rk - 1.25; if (j !== 1) { const h = 1.15 / q.g; B.belka('drewno', [c - h, ys, v1 + .3], [c + h, ys, v1 + .3], .14, .2); slonce(B, 'z', c, v1 + .3, ys + .08, .62, 7, .06); } });
  // penthouse nad środkową loggią
  { const q = G[1], h = (q.rk - .5 - f3) / q.g, ys = q.rk - 1.75, hs = 1.45 / q.g; B.blok('drewno', m - q.w + .42, m + q.w - .42, f3 - .34, f3 - .02, v1 - .2, v1 + .14); oslona(m - h + .1, m + h - .1, f3 + .02, v1 + .05); B.belka('drewno', [m - hs, ys, v1 + .34], [m + hs, ys, v1 + .34], .16, .22); slonce(B, 'z', m, v1 + .34, ys + .1, .85, 9, .07); osoba(B, 'len', m + .3, f3, v1 - .6, .2); lampa(B, m, q.rk - .5, f3 + 2.5, vg - 2, .3); sofa(B, m, f3, vk + .9, 2.6, 1); stolik(B, m - 1.4, f3, vg - 1, true); B.blok('kamien', m - 1.1, m + 1.1, f3, yB + .6, v0 + .9, v0 + 1.8); B.blok('zar', m - .5, m + .5, f3 + .4, f3 + .54, v0 + 1.82, v0 + 1.9); for (const s of [-1, 1]) { const u = m + s * 4.4; B.blok('drewno', u - .95, u + .95, f3, f3 + .34, vk - 1.6, vk + .6); lozko(B, u - .85, u + .85, f3 + .34, vk - 1.5, vk + .55, 'koc'); B.blok('tynkS', m + s * 3 - .08, m + s * 3 + .08, f3, f3 + 2.6, v0 + 2, vg - 2); } }
  // korytarz od strony skały, schody przy murze, winda w niszy wykutej za nim
  for (const [f, h, A, Z] of [[f1, f2 - .3, u0 + .6, u1 - .6], [f2, f3 - .3, u0 + .9, u1 - .9]]) { B.w('tynkS', [[A, f, vc], [Z, f, vc], [Z, h, vc], [A, h, vc]]); B.w('kilim', [[A + 1, f + .03, vc - .95], [Z - 1, f + .03, vc - .95], [Z - 1, f + .03, vc - .25], [A + 1, f + .03, vc - .25]]); for (const u of [u0 + 4.9, m - 2, u1 - 5]) B.blok('drewno', u - .45, u + .45, f, f + 2.1, vc - .05, vc - .01); for (let i = -2; i <= 2; i++) lampa(B, m + i * 3.4, h, h - .35, vc - .6, .12); for (let i = 0; i < 17; i++) B.blok('drewno', m + 1.6 + i * .28, m + 1.9 + i * .28, f + i * .188, f + (i + 1) * .188, v0 + .32, v0 + 1.35); }
  B.blok('stal', m - 1.1, m + 1.1, f1, f3 + 2.1, v0 - 1.7, v0 + .33); for (const f of F) { B.blok('mosiadz', m - .62, m + .62, f + .02, f + 2.12, v0 + .33, v0 + .36); B.blok('cynk', m - .55, m - .01, f + .04, f + 2.06, v0 + .36, v0 + .38); B.blok('cynk', m + .01, m + .55, f + .04, f + 2.06, v0 + .36, v0 + .38); }
  for (const s of [-1, 1]) { const [a, b] = [m + s * 5.5, m + s * 6.9].sort((p, q) => p - q); B.blok('plazS', a, b, f3, f3 + 2.05, vk - 1.5, vk + .9); B.blok('drewno', m + s * 5.5 - .04, m + s * 5.5 + .04, f3, f3 + 1.95, vk + .1, vk + .8); }
  // okna w połaci bocznej i jeden masywny komin
  for (const s of [-1, 1]) { const x = (y) => (s < 0 ? U0 + hr - (k - y) / sh : U1 - hr + (k - y) / sh) + s * .07, y0 = f3 + .9, y1 = y0 + 1.5; for (const z of [vk - .9, vk + .9]) { B.w('cynk', [[x(y0 - .1), y0 - .1, z - .55], [x(y0 - .1), y0 - .1, z + .55], [x(y1 + .1), y1 + .1, z + .55], [x(y1 + .1), y1 + .1, z - .55]]); B.w('szklo', [[x(y0) + s * .04, y0, z - .43], [x(y0) + s * .04, y0, z + .43], [x(y1) + s * .04, y1, z + .43], [x(y1) + s * .04, y1, z - .43]]); } }
  B.blok('kamien', m + 2.6, m + 4.2, k - 3, k + 1, vk - 1.5, vk - .3); B.blok('beton', m + 2.45, m + 4.35, k + 1, k + 1.2, vk - 1.65, vk - .15);
}
// osłonięte przejście: z przystanku windy w wieży do apartamentów; kamienne ściany, gontowy daszek, dalej tunel w skale
function przejscie(B, a, b) {
  const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), d = [dx / L, dz / L], q = [-d[1], d[0]], h = a[2], p = (s, w, y) => [a[0] + d[0] * s + q[0] * w, y + (b[2] - a[2]) * s / L, a[1] + d[1] * s + q[1] * w], W = 1.75, t = h + 2.45;
  for (const s of [-1, 1]) { B.w('kamien', [p(0, s * (W + .5), h - 8), p(L, s * (W + .5), h - 8), p(L, s * W, t), p(0, s * W, t)]); B.w('tynkS', [p(0, s * (W - .45), h), p(L, s * (W - .45), h), p(L, s * (W - .45), t), p(0, s * (W - .45), t)]);
    for (const [e, m] of [[0, 'dach'], [-.2, 'drewno']]) B.w(m, [p(-.2, 0, t + 1.75 + e), p(L, 0, t + 1.75 + e), p(L, s * (W + .35), t - .1 + e), p(-.2, s * (W + .35), t - .1 + e)]);
    for (let i = 1.6; i < L - 1; i += 2.1) { const o = s * (W + .12); B.belka('beton', p(i - .32, o, h + 1.55), p(i + .32, o, h + 1.55), .2, 1.5); B.belka('szklo', p(i - .22, o + s * .04, h + 1.55), p(i + .22, o + s * .04, h + 1.55), .2, 1.3); } }
  B.belka('cynk', p(-.2, 0, t + 1.8), p(L, 0, t + 1.8), .4, .12); B.w('podS', [p(0, -W, h), p(L, -W, h), p(L, W, h), p(0, W, h)]); B.w('kamien', [p(L, -W, h - 2), p(L, W, h - 2), p(L, W, t), p(L, 0, t + 1.7), p(L, -W, t)]); const sp = h - b[2]; if (sp > 1) { const n = Math.round(sp / .17); for (let i = 0; i < n; i++) { const s0 = 1.4 + (L - 2.8) * i / n, y = h - sp * i / n, q0 = p(s0, -.95, 0), q1 = p(s0 + (L - 2.8) / n, -.95, 0); B.belka('stopien', [q0[0], y - .1, q0[2]], [q1[0], y - .1, q1[2]], 1.5, .2); }
    B.belka('stal', p(1, 1.4, h + .9), p(L - 1, 1.4, h + .9), .08); B.belka('stal', p(1, 1.4, h + .3), p(L - 1, 1.4, h + .3), .08); const y = h - sp * .3, a0 = p(L * .22, .65, 0), a1 = p(L * .22 + 2.1, .65, 0); B.belka('cynk', [a0[0], y + .25, a0[2]], [a1[0], y + .25, a1[2]], 1.3, .1); } else osoba(B, 'len', ...p(L * .35, .2, h), 1);
}
export function restauracja(B) {
  const p = PASY[0], { f, c } = p, w = p.r * Math.sin(p.a), v3 = ([u, v], h) => [u, h, v], L = (a, z, h) => v3(lukP(p, a, z), h), t = p.tyl, m = p.u; skorupa(B, p, 30, []);
  // promieniste belki stropu i kolumny
  for (let i = -4; i <= 4; i++) { const a = p.a * i / 4.4, u = m + p.r * Math.sin(a); B.belka('drewno', [u, c - .16, t], L(a, 0, c - .16), .2, .3); if (i % 2) B.belka('drewno', [u, f, -16.5], [u, c - .3, -16.5], .26); }
  B.blok('kamien', m - 1.8, m + 1.8, f, c, t - 1.1, t - .02); B.blok('tkD', m - 1.1, m + 1.1, f + .4, f + 1.4, t - 1.16, t - 1.08); B.blok('zar', m - .8, m + .8, f + .45, f + .62, t - 1.22, t - 1.14); slonce(B, 'z', m, t - 1.16, f + 2, 1.3, 11, .08, -1);
  B.blok('drewno', m - w + 1.9, m - w + 2.6, f, f + 1.1, t - 7.5, t - 1.4); B.blok('mosiadz', m - w + 1.75, m - w + 2.75, f + 1.1, f + 1.15, t - 7.6, t - 1.3); for (let i = 0; i < 3; i++) B.blok('drewno', m - w + .1, m - w + .42, f + 1.1 + i * .55, f + 1.15 + i * .55, t - 7.5, t - 1.4); for (let i = 0; i < 48; i++) B.geo(['szklo', 'chwB', 'listki', 'tkA'][los() * 4 | 0], new THREE.CylinderGeometry(.045, .05, .32, 7), T(m - w + .27, f + 1.32 + (i % 3) * .55, t - 7.3 + los() * 5.7)); osoba(B, 'bialy', m - w + 1.2, f, t - 4.5, Math.PI / 2);
  B.w('kilim', [[m - 1.2, f + .035, t - 2.4], [m + 1.2, f + .035, t - 2.4], [m + 1.2, f + .035, t - 13], [m - 1.2, f + .035, t - 13]]);
  for (const [u, v] of STOLY) { stolik(B, m + u, f, v); if (Math.abs(u) > 5 || v < -20) lampa(B, m + u, c - .02, f + 2.25, v, .2); } for (const v of [-12.5, -18]) lampa(B, m, c - .2, f + 2.8, v, .4); osoba(B, 'bialy', m + .4, f, -15, 1);
  // przy szkle stoliki ustawione po łuku
  for (const a of LUK) { rama(B, p, a); stolik(B, 0, f, -1.6); dom(B); }
  // smukły taras w kształcie soczewki, na stalowych zastrzałach opartych o skałę
  const K = katy(p, 30); K.slice(0, -1).forEach((a, i) => { const b = K[i + 1], za = tarasZ(p, a), zb = tarasZ(p, b); B.w('drewno', [L(a, 0, f - .02), L(b, 0, f - .02), L(b, zb, f - .02), L(a, za, f - .02)]); B.w('drewno', [L(a, 0, f - .3), L(b, 0, f - .3), L(b, zb, f - .3), L(a, za, f - .3)]); B.belka('drewno', L(a, za, f - .16), L(b, zb, f - .16), .1, .3); for (const y of [.35, .7]) B.belka('stal', L(a, za, f + y), L(b, zb, f + y), .025); B.belka('drewno', L(a, za, f + 1.08), L(b, zb, f + 1.08), .09, .05); B.belka('stal', L(a, za, f), L(a, za, f + 1.08), .04); });
  for (const i of [-3, -2, -1, 0, 1, 2, 3]) { const a = p.a * i / 4.6; B.belka('stal', L(a, tarasZ(p, a) - .5, f - .3), L(a, -.6, f - 4.2), .16); }
  for (const a of LUKT) { rama(B, p, a); stolik(B, 0, f, 2.3); dom(B); } osoba(B, 'bialy', ...L(.1, 1.1, f), 2.6);
}
export const STOLY = [[-5.6, -11], [-5.6, -14.2], [-5.6, -17.4], [-3, -14.2], [-3, -17.6], [-3, -20.9], [3, -11], [3, -14.2], [3, -17.6], [3, -20.9], [5.6, -11], [5.6, -14.2], [5.6, -17.4], [8.2, -11], [8.2, -14.2], [8.2, -17.4]], LUK = [-.44, -.29, -.145, 0, .145, .29, .44], LUKT = [-.36, -.215, -.07, .075, .22, .365];
