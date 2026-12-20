// WNĘTRZA: hala ze ścianką, barem, jadalnią i recepcją, pod tarasem spa, a na zewnątrz schody od szlaku.
// Układ lokalny jak w budynku: X = u (wzdłuż grani), Z = v (w dół stoku), Y = m n.p.m.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { P, dach, schodyBieg, lukPkt } from './projekt.js';
const T = (x, y, z) => new THREE.Matrix4().makeTranslation(x, y, z);
let z0 = 41; export const los = () => (z0 = (z0 * 16807) % 2147483647) / 2147483647;

// bryła z zaokrąglonymi krawędziami: poduszki, materace, obicia
export const mieki = (B, m, x0, x1, y0, y1, z0, z1, r = .06) => B.geo(m, new RoundedBoxGeometry(x1 - x0, y1 - y0, z1 - z0, 2, Math.min(r, (y1 - y0) / 2.01, (x1 - x0) / 2.01, (z1 - z0) / 2.01)), T((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2));
const WL = ['tkD', 'skorz', 'drewno', 'len'];
// człowiek 1,75 m, twarzą w stronę +Z obróconą o kąt; siedzi = siedzisko 47 cm nad podłogą
export function osoba(B, m, x, y, z, kat = 0, siedzi = false, spodnie = 'tkD') {
  const M = new THREE.Matrix4().makeRotationY(kat).setPosition(x, y, z), k = (mat, g, a, b, c, rx = 0, rz = 0) => B.geo(mat, g, M.clone().multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, 0, rz)).setPosition(a, b, c))), kap = (r, l) => new THREE.CapsuleGeometry(r, l, 3, 8), w = WL[los() * 4 | 0], q = siedzi ? .52 : .86;
  for (const s of [-1, 1]) { if (siedzi) { k(spodnie, kap(.08, .34), s * .1, .53, .2, Math.PI / 2); k(spodnie, kap(.06, .36), s * .1, .27, .42); } else k(spodnie, kap(.078, .68), s * .095, .44, s * .04, s * .05); k('tkD', new RoundedBoxGeometry(.09, .08, .25, 1, .03), s * .1, .04, siedzi ? .47 : .05 + s * .04);
    k(m, kap(.052, .24), s * .25, q + .4, .01, siedzi ? -.5 : .1, s * .12); k(m, kap(.045, .22), s * .26, q + .18, siedzi ? .22 : .08, siedzi ? -1.4 : -.35); k('skora', new THREE.SphereGeometry(.05, 8, 6), s * .26, q + (siedzi ? .2 : .03), siedzi ? .39 : .14); }
  k(m, new RoundedBoxGeometry(.4, .58, .23, 3, .1), 0, q + .28, 0); k('skora', new THREE.CylinderGeometry(.05, .06, .12, 8), 0, q + .61, .01); k('skora', new THREE.SphereGeometry(.105, 14, 11).scale(.9, 1.18, 1), 0, q + .75, .02); k(w, new THREE.SphereGeometry(.115, 14, 8, 0, 6.3, 0, 1.75).scale(.95, 1.1, 1.05), 0, q + .78, -.005, -.35);
}
const czlowiek = (B, m, x, y, z, kat = 0) => osoba(B, m, x, y, z, kat);
export function stolik(B, x, y, z, ludzie = true) {
  mieki(B, 'drewno', x - .8, x + .8, y + .71, y + .76, z - .42, z + .42, .02); for (const a of [-.7, .7]) for (const c of [-.33, .33]) B.belka('stal', [x + a, y, z + c], [x + a * .94, y + .71, z + c * .9], .045);
  for (const a of [-.42, .42]) for (const s of [-1, 1]) { const c = z + s * .78, X = x + a; mieki(B, 'skorz', X - .21, X + .21, y + .43, y + .49, c - .21, c + .21, .025); for (const p of [-.18, .18]) { B.belka('drewno', [X + p, y, c - s * .18], [X + p, y + .44, c - s * .18], .035); B.belka('drewno', [X + p, y, c + s * .2], [X + p, y + .88, c + s * .25], .035); } for (const h of [.64, .78]) B.belka('drewno', [X - .18, y + h, c + s * .23], [X + .18, y + h, c + s * .23], .025, .07);
    if (los() < .6) { B.geo('bialy', new THREE.CylinderGeometry(.12, .08, .02, 16), T(X, y + .775, z + s * .24)); B.geo(los() < .5 ? 'bialy' : 'tkB', new THREE.CylinderGeometry(.038, .03, .09, 10), T(X + .19, y + .81, z + s * .2)); } if (ludzie && los() < .34) osoba(B, ['tkA', 'tkB', 'tkC', 'len', 'listki'][los() * 5 | 0], X, y, z + s * .74, s > 0 ? Math.PI : 0, true, los() < .5 ? 'tkD' : 'tkB'); }
  B.geo('zar', new THREE.CylinderGeometry(.03, .03, .07, 8), T(x, y + .8, z)); B.geo('szkloP', new THREE.CylinderGeometry(.05, .045, .12, 12, 1, true), T(x, y + .82, z));
}
export function sofa(B, x, y, z, w, zn = 1) { // zn = 1: patrzy ku ściance (w stronę -Z)
  const n = Math.round(w / .8), b = (w - .36) / n; mieki(B, 'skorz', x - w / 2, x + w / 2, y + .1, y + .3, z - .44, z + .44, .05); for (const s of [-1, 1]) { mieki(B, 'skorz', x + s * (w / 2 - .09) - .1, x + s * (w / 2 - .09) + .1, y + .1, y + .62, z - .46, z + .46, .07); for (const c of [-.36, .36]) B.belka('drewno', [x + s * (w / 2 - .12), y, z + c], [x + s * (w / 2 - .12), y + .12, z + c], .05); }
  for (let i = 0; i < n; i++) { const a = x - w / 2 + .18 + i * b; mieki(B, 'skorz', a + .01, a + b - .01, y + .28, y + .46, z - zn * .12 - .34, z - zn * .12 + .34, .06); mieki(B, 'skorz', a + .01, a + b - .01, y + .4, y + .84, z + zn * .32 - .12, z + zn * .32 + .12, .09); } mieki(B, 'len', x - w / 2 + .22, x - w / 2 + .64, y + .46, y + .84, z + zn * .13 - .08, z + zn * .13 + .08, .07);
}
// lampa w duchu lat 30.: opalowe dyski w mosiężnych obręczach
export const lampa = (B, x, yg, y, z, r = .22) => { B.belka('mosiadz', [x, y, z], [x, yg, z], .025); for (const [q, h, d] of [[1.25, .5, .1], [.85, .4, -.45]]) { B.geo('zar', new THREE.CylinderGeometry(r * q, r * q, r * h, 22), T(x, y + r * d, z)); B.geo('mosiadz', new THREE.TorusGeometry(r * q, r * .06, 6, 26).rotateX(Math.PI / 2), T(x, y + r * (d + h / 2), z)); } };
// motyw wschodzącego słońca (Witkiewicz) sprowadzony do promieni i dwóch łuków; os = 'z' albo 'x': oś prostopadła do płaszczyzny
export function slonce(B, os, c, w, y, r, n, g) {
  const p = (a, q) => (os === 'z' ? [c + Math.cos(a) * q, y + Math.sin(a) * q, w] : [c, y + Math.sin(a) * q, w + Math.cos(a) * q]), l = (a, b) => B.belka('drewno', a, b, g, g); for (let i = 0; i <= n; i++) { const a = Math.PI * i / n; l(p(a, r * .34), p(a, r)); } for (const q of [.34, 1]) for (let i = 0; i < 18; i++) l(p(Math.PI * i / 18, r * q), p(Math.PI * (i + 1) / 18, r * q));
}
export const lozko = (B, x0, x1, h, z0, z1, kl) => { mieki(B, 'posciel', x0, x1, h, h + .22, z0, z1, .08); mieki(B, kl, x0 - .03, x1 + .03, h + .2, h + .31, z0 + .75, z1 + .03, .05); mieki(B, 'posciel', x0 - .02, x1 + .02, h + .24, h + .34, z0 + .55, z0 + .85, .05); const n = x1 - x0 > 1.2 ? 2 : 1, b = (x1 - x0) / n; for (let i = 0; i < n; i++) mieki(B, 'posciel', x0 + i * b + .06, x0 + (i + 1) * b - .06, h + .2, h + .38, z0 + .06, z0 + .5, .08); };

export function hala(B) {
  const y = P.bud.p3, sufit = y + 7.3, zt = 1.15, zf = P.bud.v1 - .05, x1 = 23.4, w = 5.7;
  B.w('drewno', [[-x1, y + .02, zt], [x1, y + .02, zt], [x1, y + .02, zf], [-x1, y + .02, zf]]); B.w('drewno', [[-6.1, y + .02, zf], [6.1, y + .02, zf], [6.1, y + .02, zf + 1.6], [-6.1, y + .02, zf + 1.6]]);
  // ściana tylna, boczne i strop po obu stronach wysokiej pustki
  B.w('tynk', [[-x1, y, zt], [x1, y, zt], [x1, sufit, zt], [-x1, sufit, zt]]); for (const s of [-1, 1]) { B.w('tynk', [[s * x1, y, zt], [s * x1, y, zf], [s * x1, sufit, zf], [s * x1, sufit, zt]]);
    B.w('drewno', [[s * w, sufit, zt], [s * x1, sufit, zt], [s * x1, sufit, zf - .1], [s * w, sufit, zf - .1]]); B.w('tynk', [[s * w, sufit, zt], [s * w, sufit, zf - .1], [s * w, dach(zf) - .5, zf - .1], [s * w, dach(zt) - .6, zt]]);
    for (const a of [9.5, 13.5, 17.5, 21.5]) B.belka('drewno', [s * a, sufit - .16, zt], [s * a, sufit - .16, zf - .2], .22, .32); for (const a of [5.9]) B.belka('drewno', [s * a, y, 8.6], [s * a, sufit, 8.6], .36); }
  B.w('tynk', [[-w, sufit, zt], [w, sufit, zt], [w, dach(zt) - .6, zt], [-w, dach(zt) - .6, zt]]);
  for (const s of [-1, 1]) { const q = [s * w, s * x1].sort((a, c) => a - c); B.w('plaz', [[q[0], y, zt + .04], [q[1], y, zt + .04], [q[1], y + 3.9, zt + .04], [q[0], y + 3.9, zt + .04]]); B.blok('drewno', q[0], q[1], y + 3.85, y + 4.05, zt, zt + .14); const X = s * (x1 - .04); B.w('plaz', [[X, y, zt], [X, y, zf], [X, y + 3.9, zf], [X, y + 3.9, zt]]); }
  B.blok('zar', -7.5, -6.1, y, y + 2.5, zt + .05, zt + .08); for (const a of [-7.6, -6]) B.blok('drewno', a - .12, a + .12, y, y + 2.6, zt, zt + .2); B.blok('drewno', -7.9, -5.75, y + 2.5, y + 2.75, zt, zt + .24); slonce(B, 'z', -6.8, zt + .14, y + 2.8, .75, 9, .05); for (const a of [-14.5, 14]) { B.w('kilim', [[a - 1.1, y + 1.1, zt + .1], [a + 1.1, y + 1.1, zt + .1], [a + 1.1, y + 3.5, zt + .1], [a - 1.1, y + 3.5, zt + .1]]); B.belka('mosiadz', [a - 1.25, y + 3.52, zt + .12], [a + 1.25, y + 3.52, zt + .12], .04); }
  // --- ścianka wspinaczkowa 17 m: trzy pola o różnym przewieszeniu
  const g = P.scianka, yg = y + g.h, pola = [[-5.2, -1.8, [0, .5, 1.3, 1.5]], [-1.8, 1.8, [0, .15, .5, .9]], [1.8, 5.2, [0, 1, 1.5, 1.9]]], ys = [y, y + 5, y + 11, yg];
  const gl = (p, h) => { let i = 0; while (i < 2 && h > ys[i + 1]) i++; const f = (h - ys[i]) / (ys[i + 1] - ys[i]); return zt + .35 + p[2][i] + (p[2][i + 1] - p[2][i]) * f; };
  pola.forEach((p, k) => { for (let i = 0; i < 3; i++) B.w(k === 1 ? 'panelB' : 'panelA', [[p[0], ys[i], gl(p, ys[i])], [p[1], ys[i], gl(p, ys[i])], [p[1], ys[i + 1], gl(p, ys[i + 1])], [p[0], ys[i + 1], gl(p, ys[i + 1])]]); B.w('panelA', [[p[0], yg, zt], [p[1], yg, zt], [p[1], yg, gl(p, yg)], [p[0], yg, gl(p, yg)]]);
    for (const x of [p[0], p[1]]) B.w('panelB', [[x, ys[0], zt], ...ys.map((h) => [x, h, gl(p, h)]), [x, yg, zt]].slice(0, 6)); });
  for (let i = 0; i < 340; i++) { const p = pola[i % 3], x = p[0] + .25 + los() * (p[1] - p[0] - .5), h = y + .4 + los() * (g.h - .7), r = .07 + los() * .11; B.geo(['chwA', 'chwB', 'chwC', 'chwD'][(x * 1.3 + 20 | 0) % 4], new THREE.SphereGeometry(r, 7, 5), new THREE.Matrix4().makeScale(1.3, 1, .8).setPosition(x, h, gl(p, h) + .04)); }
  [[-3.4, 9.5, 0, 'tkB'], [.2, 5.2, 1, 'tkC'], [3.6, 12.6, 2, 'chwA']].forEach(([x, h, k, m]) => { const z = gl(pola[k], y + h) + .32; osoba(B, m, x, y + h - .85, z, Math.PI); for (const s of [-1, 1]) { B.belka(m, [x + s * .15, y + h + .5, z], [x + s * .5, y + h + 1.05, z - .25], .1); B.belka('tkD', [x + s * .12, y + h - .5, z], [x + s * .42, y + h - 1, z - .22], .13); } B.belka('bialy', [x, y + h, z], [x, yg - .2, gl(pola[k], yg) + .1], .03); B.belka('bialy', [x + .12, yg - .2, gl(pola[k], yg) + .1], [x + .6, y + 1, 5], .03); osoba(B, 'tkC', x + .6, y, 5.1, Math.PI); });
  B.blok('tkC', -5.4, 5.4, y, y + .28, 1.5, 4.3); // materac
  // --- lounge: kanapy zwrócone ku ściance
  for (const [x, z, s] of [[-3, 8.4, 3.2], [2.8, 8.4, 3.2], [-3.2, 11.2, 2.6], [3.2, 11.2, 2.6]]) { sofa(B, x, y, z, s); B.blok('drewno', x - .6, x + .6, y + .34, y + .4, z - 1.5, z - .95); if (los() < .8) osoba(B, ['tkB', 'len', 'listki'][los() * 3 | 0], x - .4, y, z - .12, Math.PI, true); }
  B.w('kilim', [[-4.9, y + .04, 6.6], [4.9, y + .04, 6.6], [4.9, y + .04, 12.2], [-4.9, y + .04, 12.2]]); for (const x of [-3.4, 0, 3.4]) lampa(B, x, 2283.5, y + 8.2, 9.4, .4);
  for (const [x, z] of [[-5.5, 12.9], [5.5, 12.9], [17.2, 1.9]]) { B.geo('beton', new THREE.CylinderGeometry(.34, .26, .6, 16), T(x, y + .3, z)); for (let i = 0; i < 26; i++) { const a = los() * 6.3, e = .25 + los() * .5, h = y + 1.1 + los() * 1.1; B.belka('listki', [x, y + .6, z], [x + Math.cos(a) * e, h, z + Math.sin(a) * e], .02); B.geo('listki', new THREE.SphereGeometry(.12, 6, 4).scale(1, .25, .55), new THREE.Matrix4().makeRotationY(a).setPosition(x + Math.cos(a) * e, h, z + Math.sin(a) * e)); } }
  // --- bar przy kuchni
  B.blok('drewno', -21.4, -20.7, y, y + 1.1, 3.2, 10.4); B.blok('beton', -21.5, -20.4, y + 1.1, y + 1.18, 3.1, 10.5); for (let i = 0; i < 4; i++) B.blok('drewno', -23.3, -22.95, y + .9 + i * .62, y + .95 + i * .62, 3.2, 10.4); B.blok('zar', -23.34, -23.3, y + .95, y + 2.75, 3.3, 10.3);
  for (let i = 0; i < 75; i++) B.geo(['szklo', 'chwB', 'chwC'][los() * 3 | 0], new THREE.CylinderGeometry(.045, .05, .32, 7), T(-23.1, y + 1.11 + (i % 3) * .62, 3.4 + los() * 6.9)); for (let i = 0; i < 8; i++) { const z = 3.7 + i * .88; B.geo('drewno', new THREE.CylinderGeometry(.2, .2, .06, 14), T(-19.9, y + .78, z)); B.belka('stal', [-19.9, y, z], [-19.9, y + .76, z], .06); if (i % 3 === 1) osoba(B, i < 4 ? 'len' : 'tkB', -19.9, y + .32, z, -Math.PI / 2, true); } for (const z of [4.2, 6.8, 9.4]) lampa(B, -21, sufit, y + 2.5, z, .17); osoba(B, 'bialy', -22.2, y, 6, Math.PI / 2);
  // --- jadalnia po obu stronach lounge
  for (const x of [-17, -13.7, -10.4, -7.6]) for (const z of [3.2, 6.4, 9.8]) stolik(B, x, y, z); for (const x of [8, 11.4]) for (const z of [3.2, 6.4, 9.8]) stolik(B, x, y, z); for (const x of [-15.3, -9, 9.7]) for (const z of [4.5, 8.2]) lampa(B, x, sufit, y + 3.2, z, .25);
  // --- recepcja i concierge przy windzie
  B.blok('drewno', 19.6, 20.3, y, y + 1.1, 3.4, 9.4); B.blok('beton', 19.4, 20.4, y + 1.1, y + 1.17, 3.3, 9.5); B.blok('zar', 19.56, 19.6, y + .1, y + .16, 3.5, 9.3); B.blok('drewno', 23, 23.3, y, y + 3.4, 2.6, 10.2); for (let i = 0; i < 5; i++) for (let j = 0; j < 9; j++) B.blok('stal', 22.9, 23, y + 1.1 + i * .38, y + 1.35 + i * .38, 3.2 + j * .75, 3.7 + j * .75); osoba(B, 'listki', 21.3, y, 5, -Math.PI / 2); osoba(B, 'listki', 21.3, y, 7.6, -Math.PI / 2); osoba(B, 'tkA', 18.8, y, 6.6, Math.PI / 2); for (const [a, c] of [[18.5, 5.6], [18.7, 5.2]]) mieki(B, 'tkB', a - .16, a + .16, y, y + .62, c - .14, c + .14, .08); sofa(B, 16.2, y, 10.6, 2.2); for (const z of [4.6, 6.4, 8.2]) lampa(B, 20, sufit, y + 2.7, z, .18);
}

// leżak z poduszką, nogami w stronę doliny
export function lezak(B, x, y, z, ktos) {
  B.blok('drewno', x - .34, x + .34, y + .26, y + .32, z - .5, z + .95); B.blok('bialy', x - .3, x + .3, y + .32, y + .4, z - .48, z + .92); for (const a of [-.28, .28]) for (const c of [-.4, .8]) B.blok('drewno', x + a - .04, x + a + .04, y, y + .28, z + c - .04, z + c + .04);
  for (const [m, d, w] of [['drewno', 0, .34], ['bialy', .07, .3]]) B.belka(m, [x, y + .3 + d, z - .48], [x, y + .88 + d, z - 1.08], w * 2, .06);
  mieki(B, 'len', x - .25, x + .25, y + .84, y + .98, z - 1.06, z - .9, .06);
  if (ktos) { const t = ['tkA', 'tkB', 'skora', 'tkD'][los() * 4 | 0]; const kap = (m, p, q, w) => { const a = new THREE.Vector3(...p), b = new THREE.Vector3(...q), d = b.clone().sub(a), l = d.length(); B.geo(m, new THREE.CapsuleGeometry(w, l, 4, 10), new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())).setPosition(a.add(b).multiplyScalar(.5))); };
    for (const s of [-.08, .08]) { kap(t, [x + s, y + .52, z - .36], [x + s, y + .7, z + .06], .07); kap('skora', [x + s, y + .7, z + .08], [x + s, y + .47, z + .5], .05); kap(t, [x + s * 2.7, y + .92, z - .74], [x + s * 2.5, y + .62, z - .38], .045); } kap(t, [x - .06, y + .6, z - .4], [x - .06, y + .9, z - .74], .13); kap(t, [x + .06, y + .6, z - .4], [x + .06, y + .9, z - .74], .13); B.geo('skora', new THREE.SphereGeometry(.11, 12, 9), T(x, y + 1.1, z - .9)); B.geo('skorz', new THREE.SphereGeometry(.118, 12, 7, 0, 6.3, 0, 1.6), T(x, y + 1.12, z - .92)); }
}
function plyta(B, mat, p, h) { const c = [(p[0][0] + p[3][0]) / 2, 0]; B.w(mat, p.map(([u, v]) => [u, h, v])); return c; }
// --- taras na skale po prawej stronie domu, a pod nim zadaszony taras z wyjściem z saun
export function skrzydlo(B) {
  const S = P.skrzydlo, y = P.bud.p3, d = P.spa.h, pas = (p) => [[p[0], [24, p[0][1]], [24, p.at(-1)[1]], p.at(-1)], [...p.slice(2, -1), [24, p.at(-1)[1]]]], bok = (mat, p, h0, h1) => p.forEach((a, i) => { const b = p[(i + 1) % p.length]; B.w(mat, [[a[0], h0, a[1]], [b[0], h0, b[1]], [b[0], h1, b[1]], [a[0], h1, a[1]]]); });
  for (const q of pas(S.gora)) { plyta(B, 'drewno', q, y); plyta(B, 'drewno', q, y - .5); } bok('beton', S.gora, y - .5, y - .02);
  for (const q of pas(S.dol)) plyta(B, 'plytki', q, d); const [w0, , , , , , w1] = S.dol, vf = w1[1];
  // mur oporowy dolnego tarasu i kamienne filary pod górnym
  B.w('kamien', [[22, d, vf], [w1[0], d, vf], [w1[0], P.bud.baza, vf + 2], [22, P.bud.baza, vf + 2]]); B.w('kamien', [[22, d, w0[1]], [22, d, vf], [22, P.bud.baza, vf + 2], [22, P.bud.baza, w0[1]]]);
  for (const u of [22.6, 28, 33.4, 38.4]) { B.blok('kamien', u - .5, u + .5, d, y - .95, vf - 1, vf); B.belka('drewno', [u, y - .72, vf - .5], [u, y - .72, u < 24 ? 19.2 : u < 30 ? 10.5 : u < 35 ? 13.6 : 20.5], .34, .45); }
  B.belka('drewno', [22, y - .72, vf - .5], [40, y - .72, vf - .5], .4, .46);
  // balustrady
  const por = (a, b, h) => { B.w('szkloP', [[a[0], h, a[1]], [b[0], h, b[1]], [b[0], h + 1.1, b[1]], [a[0], h + 1.1, a[1]]]); B.belka('drewno', [a[0], h + 1.12, a[1]], [b[0], h + 1.12, b[1]], .12, .08); };
  por([22, 19], [22, 25], y); por([22, 25], [41, 25], y);
  // otwarte półkole: bez dachu i bez szkła, zwykła balustrada z drewna i linek
  const A = lukPkt(), zw = (a, b) => { B.belka('drewno', [a[0], d, a[1]], [a[0], d + 1.1, a[1]], .09); B.belka('drewno', [a[0], d + 1.12, a[1]], [b[0], d + 1.12, b[1]], .12, .07); for (const h of [.25, .5, .75, .95]) B.belka('stal', [a[0], d + h, a[1]], [b[0], d + h, b[1]], .015); };
  B.w('drewno', A.map(([u, v]) => [u, d + .02, v])); const D = lukPkt(28, 1.6); A.forEach((a, i) => { const b = A[i + 1]; if (!b) return; B.w('kamien', [[a[0], d + .02, a[1]], [b[0], d + .02, b[1]], [D[i + 1][0], P.bud.baza, D[i + 1][1]], [D[i][0], P.bud.baza, D[i][1]]]); if (i % 2 === 0) zw(a, A[i + 2]); });
  for (let v = 19.2; v < 24; v += 1.33) zw([22.1, v], [22.1, v + 1.33]); zw([22.1, 24.5], A[0]); zw(A.at(-1), [38.9, 24.5]);
  for (const [u, v, k, m] of [[27.2, 27.2, .4, 'posciel'], [28.1, 27.6, 3.6, 'posciel'], [34.6, 28.2, 5.8, 'len']]) osoba(B, m, u, d + .02, v, k, false, m); for (const s of [-1, 1]) B.geo('drewno', new THREE.TorusGeometry(5.9, .16, 6, 24, .9).rotateX(Math.PI / 2).rotateY(s > 0 ? -.2 : -2.05).scale(1, .4, 1), T(30.6, d + .45, 24.6));
  // leżaki tylko na tarasie na skale i pod nim
  for (let x = 23.2; x < 39.6; x += 1.55) lezak(B, x, y, 23.7, los() < .4); for (let x = 23.4; x < 38; x += 1.55) lezak(B, x, y, 19.9, los() < .35); for (let x = 25.4; x < 35.5; x += 1.55) lezak(B, x, y, 16, los() < .3); for (let x = 25.4; x < 31.5; x += 1.55) lezak(B, x, y, 11.8, los() < .3);
  for (const x of [24.2, 25.7, 29.6, 31.1, 35, 36.5]) lezak(B, x, d, 22.4, los() < .4); for (let x = 29; x < 35.5; x += 1.6) lezak(B, x, d, 18.6, los() < .35);
  // dwie drewniane balie do schłodzenia po saunie
  for (const [x, z] of [[26, 12.8], [31.2, 29.2]]) { B.geo('drewno', new THREE.CylinderGeometry(1, .92, 1, 24, 1, true), T(x, d + .5, z)); B.geo('woda', new THREE.CylinderGeometry(.95, .95, .04, 24), T(x, d + .86, z)); for (const h of [.25, .75]) B.geo('stal', new THREE.TorusGeometry(.98, .025, 6, 32).rotateX(Math.PI / 2), T(x, d + h, z)); B.blok('drewno', x - .4, x + .4, d, d + .4, z + (z > 20 ? -1.6 : 1.1), z + (z > 20 ? -1.1 : 1.6)); osoba(B, 'skora', x - .35, d - .1, z, .4, true, 'tkB'); }
  osoba(B, 'posciel', 25.6, d, 17, 1.2, false, 'posciel');
  for (const x of [25.4, 30.7, 35.9]) for (const z of [13, 17, 21.5]) if (x < 35 || z > 20) B.geo('zar', new THREE.CylinderGeometry(.15, .15, .05, 14), T(x, y - .54, z));
}

// --- wiatrołap: przedsionek z kamienia i szkła na tarasie, dwie pary drzwi w jednej osi
export function wiatrolap(B, hz) {
  const { u0, u1, v, drzwi: [a, c] } = P.wiatrolap, y = P.bud.p3, z = P.bud.v1, h = y + 2.6, e = y + 2.95, k = y + 4.3, m = (u0 + u1) / 2, w = (u1 - u0) / 2 + .35, sp = (k - e) / w;
  for (const [p, q] of [[u0, u0 + .4], [u1 - .4, u1]]) B.blok('kamien', p, q, y, e - .1, z, v); B.w('plytki', [[u0, y + .03, z - .5], [u1, y + .03, z - .5], [u1, y + .03, v], [u0, y + .03, v]]); B.blok('tkD', a - .1, c + .1, y + .03, y + .05, z + .5, v - .5);
  for (const [d, mat] of [[0, 'dach'], [-.2, 'drewno']]) for (const s of [-1, 1]) B.w(mat, [[m, k + d, z - .1], [m, k + d, v + .7], [m + s * w, e + d, v + .7], [m + s * w, e + d, z - .1]]);
  for (const s of [-1, 1]) B.belka('drewno', [m, k - .12, v + .7], [m + s * w, e - .12, v + .7], .14, .3); B.w('szyba', [[u0 + .3, h + .2, v - .1], [u1 - .3, h + .2, v - .1], [m + .2, k - .4, v - .1], [m - .2, k - .4, v - .1]]);
  const sciana = (q, l, p, g) => { B.blok('drewno', l, p, h, h + .2, q - .1, q + .1); for (const x of [l + .05, a, m, c, p - .05]) B.blok('drewno', x - .05, x + .05, y, h, q - .08, q + .08); B.blok('drewno', l, p, y, y + .12, q - .05, q + .05); B.blok('szyba', l, p, y + .1, h, q - .015, q + .015); for (const x of [m - .14, m + .14]) B.belka('stal', [x, y + .85, q + .12], [x, y + 1.35, q + .12], .035); if (g) { B.blok('szyba', l, p, h + .2, g, q - .015, q + .015); for (const x of [a, c]) B.blok('drewno', x - .05, x + .05, h, g, q - .08, q + .08); } };
  sciana(v - .12, u0 + .4, u1 - .4); sciana(z - .25, 17.1, 20.5, hz); B.geo('zar', new THREE.CylinderGeometry(.16, .16, .05, 16), T(m, e + .3, (z + v) / 2)); B.belka('stal', [m, e + .3, (z + v) / 2], [m, k - .2, (z + v) / 2], .03);
  for (const s of [-1, 1]) B.geo('zar', new THREE.SphereGeometry(.11, 12, 9), T(m + s * (w - .55), h - .4, v + .16));
}
// --- pokój czteroosobowy na poddaszu: podwójne łóżko na dole, dwa materace na antresoli, okno połaciowe i lukarna
export function pokoj(B) {
  const y = P.bud.p4, u0 = 7.75, u1 = 11.85, m = 9.8, vt = .5, g = (v) => dach(v) - .55, dachV = (h) => P.bud.kalenicaV + (P.bud.kalenica - h - .55) / P.bud.spadSW, sh = y + 7.2, vs = P.bud.kalenicaV + (P.bud.kalenica - sh - .55) / P.bud.spadSW, vk = 10.7, a = y + 3.15, va = 4.7, Q = (x, v) => [x, g(v), v];
  B.w('drewno', [[u0, y, vt], [u1, y, vt], [u1, y, vk], [u0, y, vk]]); B.w('tynk', [[u0, y, vt], [u1, y, vt], [u1, sh, vt], [u0, sh, vt]]); B.w('drewno', [[u0, sh, vt], [u1, sh, vt], [u1, sh, vs], [u0, sh, vs]]); for (const u of [u0, u1]) B.w('tynk', [[u, y, vt], [u, y, vk], Q(u, vk), Q(u, vs), [u, sh, vt]]); B.w('tynk', [[u0, y, vk], [u1, y, vk], Q(u1, vk), Q(u0, vk)]);
  const p0 = m - 1.1, p1 = m + 1.1, po = (c, d, e, f) => B.w('drewno', [Q(c, e), Q(d, e), Q(d, f), Q(c, f)]); po(u0, p0, vs, vk); po(p1, u1, vs, vk); po(p0, p1, 8.4, 9.2); po(p0, p1, 10.2, vk);
  // lukarna i okno połaciowe widziane od środka
  const yo = dach(8.4) + 2.35; for (const u of [p0, p1]) B.w('tynk', [Q(u, vs), Q(u, 8.4), [u, yo, 8.4], [u, yo, vs]]); B.w('drewno', [[p0, yo, vs], [p1, yo, vs], [p1, yo, 8.4], [p0, yo, 8.4]]); if (yo > sh) B.w('tynk', [[p0, sh, vs], [p1, sh, vs], [p1, yo, vs], [p0, yo, vs]]);
  const yd = g(8.4) + .12; for (const u of [p0, m, p1]) B.blok('drewno', u - .06, u + .06, yd - .1, yo, 8.34, 8.46); for (const h of [yd, yo]) B.blok('drewno', p0, p1, h - .08, h + .08, 8.34, 8.46); B.blok('szyba', p0, p1, yd, yo, 8.39, 8.41);
  for (const u of [p0, p1]) B.belka('drewno', Q(u, 9.2), Q(u, 10.2), .1, .16); for (const v of [9.2, 10.2]) B.belka('drewno', Q(p0, v), Q(p1, v), .12, .16); B.w('szyba', [Q(p0, 9.2), Q(p1, 9.2), Q(p1, 10.2), Q(p0, 10.2)]);
  for (const u of [u0 + .12, u1 - .12]) B.belka('drewno', [u, sh - .1, vs], [u, g(vk) - .1, vk], .18, .24);
  // antresola z drabiną
  B.blok('drewno', u0, u1, a - .14, a, vt, va); for (const v of [1.6, 3, va - .1]) B.blok('drewno', u0, u1, a - .32, a - .14, v - .08, v + .08); for (const h of [.35, .65, .95]) B.belka('drewno', [u0, a + h, va - .05], [u1 - .8, a + h, va - .05], .05, .06); for (const u of [u0 + .05, u0 + 1.6, u1 - .8]) B.belka('drewno', [u, a, va - .05], [u, a + .98, va - .05], .07);
  for (const u of [u1 - .7, u1 - .2]) B.belka('drewno', [u, y, va + .75], [u, a + .7, va - .02], .06); for (let i = 1; i < 11; i++) B.belka('drewno', [u1 - .7, y + i * .31, va + .75 - i * .062], [u1 - .2, y + i * .31, va + .75 - i * .062], .04);
  const loz = (...a) => lozko(B, ...a);
  loz(u0 + .35, u0 + 1.25, a + .04, .7, 2.7, 'koc'); loz(u0 + 1.75, u0 + 2.65, a + .04, .7, 2.7, 'koc');
  mieki(B, 'drewno', m - 1.02, m + .88, y + .12, y + .34, .62, 2.85, .03); B.blok('drewno', m - 1.1, m + .96, y, y + 1.15, .5, .6); loz(m - .95, m + .81, y + .34, .68, 2.75, 'koc'); for (const u of [m - 1.42, m + 1.28]) { mieki(B, 'drewno', u - .24, u + .24, y + .1, y + .5, .55, 1, .03); B.geo('zar', new THREE.SphereGeometry(.1, 14, 10), T(u, y + .74, .76)); B.belka('stal', [u, y + .5, .76], [u, y + .66, .76], .05); }
  // ława pod oknem, stolik, szafa, plecak i dywan
  mieki(B, 'drewno', u0 + .05, u1 - .05, y, y + .42, 9.75, vk - .02, .02); mieki(B, 'len', u0 + .1, u1 - .1, y + .42, y + .54, 9.78, vk - .06, .05); for (const [u, t] of [[u0 + .4, 'koc'], [u0 + .85, 'len'], [u1 - .45, 'tkB']]) mieki(B, t, u - .21, u + .21, y + .54, y + .92, 10.28, 10.46, .08);
  B.geo('drewno', new THREE.CylinderGeometry(.42, .42, .05, 28), T(m - .2, y + .52, 8.8)); B.belka('stal', [m - .2, y, 8.8], [m - .2, y + .5, 8.8], .07); B.geo('bialy', new THREE.CylinderGeometry(.045, .035, .1, 12), T(m - .32, y + .6, 8.7)); B.geo('tkB', new THREE.CylinderGeometry(.045, .035, .1, 12), T(m, y + .6, 8.85));
  B.w('kilim', [[m - 1.5, y + .02, 5.6], [m + 1.3, y + .02, 5.6], [m + 1.3, y + .02, 8.3], [m - 1.5, y + .02, 8.3]]); B.w('plaz', [[u0, y, vt + .03], [u1, y, vt + .03], [u1, a - .32, vt + .03], [u0, a - .32, vt + .03]]); for (const u of [u0 + .03, u1 - .03]) B.w('plaz', [[u, y, vt], [u, y, vk], [u, g(vk), vk], [u, y + 2.6, dachV(y + 2.6)], [u, y + 2.6, vt]]); slonce(B, 'z', m - .07, vt + .08, y + 1.25, .8, 11, .045); B.blok('drewno', u0, u0 + .6, y, y + 2.3, 3.1, 4.6); for (const v of [3.83, 3.87]) B.belka('stal', [u0 + .62, y + 1, v + (v > 3.85 ? .06 : -.06)], [u0 + .62, y + 1.25, v + (v > 3.85 ? .06 : -.06)], .02); B.blok('tkD', u0 + .6, u0 + .605, y + .05, y + 2.25, 3.845, 3.855);
  mieki(B, 'tkA', u0 + .15, u0 + .5, y, y + .62, 5.2, 5.5, .12); mieki(B, 'tkB', u0 + .2, u0 + .5, y, y + .5, 5.65, 5.9, .1); lampa(B, m, sh, y + 4.3, 6.6, .2); for (const u of [u0 + .8, u0 + 2.2]) B.geo('zar', new THREE.SphereGeometry(.07, 10, 8), T(u, a + .95, vt + .12));
}

export function spa(B, okno) {
  const b = P.bud, y = P.spa.h, g = b.p3 - .45, zf = P.spa.v1, zt = P.spa.v0, x1 = P.spa.hl, L = b.dl / 2;
  // kamienny cokół, w całości schowany w skale
  const zc = (h) => zf + (y - h) * 1.6 / (y - b.baza), q = (a, c) => B.w('kamien', [a, c].flatMap(([s, h], i) => (i ? [[s * L, h, zc(h)], [-s * L, h, zc(h)]] : [[-s * L, h, zc(h)], [s * L, h, zc(h)]])));
  q([1, y], [1, b.baza]); const [d0, d1] = P.skrzydlo.drzwi, dh = y + 2.5, sc = (x, v0, h0, v1, h1) => B.w('kamien', [[x, h0, v0], [x, h0, v1], [x, h1, v1], [x, h1, v0]]);
  for (const s of [-1, 1]) { const x = s * (L - .02); B.w('kamien', [[x, y, b.v1], [x, y, zf], [x, b.baza, zc(b.baza)], [x, b.baza, b.v1]]); if (s < 0) sc(x, b.v1, y, zf, g + .4); else { sc(x, b.v1, y, d0, g + .4); sc(x, d1, y, zf, g + .4); sc(x, d0, dh, d1, g + .4); } B.w('kamien', [[s * L, y, zf], [s * x1, y, zf], [s * x1, g + .4, zf], [s * L, g + .4, zf]]); }
  // skorupa pomieszczenia
  B.w('plytki', [[-x1, y, zt], [x1, y, zt], [x1, y, zf], [-x1, y, zf]]); B.w('kamien', [[-x1, y, zt], [x1, y, zt], [x1, g, zt], [-x1, g, zt]]); B.w('drewno', [[-x1, g - .02, zt], [x1, g - .02, zt], [x1, g - .02, zf], [-x1, g - .02, zf]]); sc(-x1, zt, y, zf, g); sc(x1, zt, y, d0, g); sc(x1, d1, y, zf, g); sc(x1, d0, dh, d1, g);
  // przejście z saun na zadaszony taras: rozsuwane szklane drzwi w drewnianej ramie
  B.w('plytki', [[x1, y + .01, d0], [L, y + .01, d0], [L, y + .01, d1], [x1, y + .01, d1]]); B.w('drewno', [[x1, dh, d0], [L, dh, d0], [L, dh, d1], [x1, dh, d1]]); for (const v of [d0, d1]) { B.w('drewno', [[x1, y, v], [L, y, v], [L, dh, v], [x1, dh, v]]); B.blok('drewno', L - .05, L + .12, y, dh + .2, v - .12, v + .12); } B.blok('drewno', L - .05, L + .12, dh, dh + .22, d0 - .2, d1 + .2); B.blok('szyba', L + .02, L + .08, y, dh, d0, d0 + .9); B.blok('zar', x1 + .4, L - .4, dh - .05, dh - .01, (d0 + d1) / 2 - .06, (d0 + d1) / 2 + .06);
  // przeszklenie między kamiennymi filarami
  B.w('szyba', [[-x1, y, zf], [x1, y, zf], [x1, g, zf], [-x1, g, zf]]); for (let x = -x1; x <= x1 + .1; x += x1 / 3.5) B.w('kamien', [[x - .45, y - 2, zf + .35], [x + .45, y - 2, zf + .35], [x + .45, g + .1, zf + .1], [x - .45, g + .1, zf + .1]]), B.blok('kamien', x - .45, x + .45, y - .2, g + .1, zf - .35, zf + .12);
  for (let x = -x1 + x1 / 7; x < x1; x += x1 / 3.5) B.blok('stal', x - .04, x + .04, y, g, zf - .05, zf + .05);
  // basen wzdłuż szyby
  const [a, c] = P.spa.basen; B.blok('woda', a, c, y + .1, y + .34, zf - 5, zf - .55); for (const [p, r, s, t] of [[a - .3, c + .3, zf - 5.3, zf - 5], [a - .3, c + .3, zf - .55, zf - .3], [a - .3, a, zf - 5, zf - .5], [c, c + .3, zf - 5, zf - .5]]) B.blok('beton', p, r, y, y + .42, s, t);
  B.blok('zarN', a + .2, c - .2, y + .12, y + .16, zf - 5, zf - 4.94); for (const [x, z] of [[-13, -2.2], [-6.5, -3.6], [-1.5, -1.8]]) B.geo('skora', new THREE.SphereGeometry(.16, 12, 9), T(x, y + .52, zf + z));
  for (let x = a + .8; x < c; x += 1.9) lezak(B, x, y, zf - 7, los() < .25);
  for (let x = 7; x < 20; x += 1.9) lezak(B, x, y, zf - 1.5, los() < .3);
  // trzy sauny ze szklanym frontem
  P.spa.sauny.forEach((x, i) => { const w = 2.3, s0 = zf - 8.4, s1 = zf - 3.6; B.blok('drewno', x - w, x + w, y + 3, y + 3.15, s0, s1); for (const s of [-1, 1]) B.blok('drewno', x + s * w - .08, x + s * w + .08, y, y + 3, s0, s1); B.w('drewno', [[x - w, y, s0], [x + w, y, s0], [x + w, y + 3, s0], [x - w, y + 3, s0]]); for (let k = 0; k < 3; k++) B.blok('drewno', x - w + .1, x + w - .1, y + .35 + k * .45, y + .45 + k * .45, s0 + .05, s0 + 2.6 - k * .85);
    B.w('szyba', [[x - w, y, s1], [x + w, y, s1], [x + w, y + 3, s1], [x - w, y + 3, s1]]); B.blok('zar', x - w + .3, x + w - .3, y + 2.86, y + 2.92, s0 + .3, s0 + .42); B.blok('stal', x + w - .9, x + w - .25, y, y + .9, s1 - 1, s1 - .35); osoba(B, 'skora', x - .8 + i * .6, y + .45, s0 + 1.2, 0, true, 'posciel'); });
  for (let x = -17; x < 18; x += 4.2) B.geo('zar', new THREE.CylinderGeometry(.13, .13, .05, 14), T(x, g - .06, zf - 2.6));
}

// --- schody: stopnie co 17 cm ułożone na żebrze, podmurówka do skały, poręcze i światła
export function schody(B, wys) {
  B.swiat(); const S = schodyBieg, w = P.schody.szer / 2, ds = .26, h0 = S.pt(0)[2], V = (x, y, z) => new THREE.Vector3(x, y, z);
  for (let s = ds / 2; s < S.L; s += ds) {
    const [x, y, hs, d] = S.pt(s), h = Math.min(h0 + Math.ceil((hs - h0) / .17) * .17, P.bud.p3), gr = Math.min(wys(x + d[1] * w, y - d[0] * w), wys(x - d[1] * w, y + d[0] * w), wys(x, y)), H = Math.max(h - gr + .6, .5);
    const M = new THREE.Matrix4().makeBasis(V(d[0], 0, -d[1]), V(0, 1, 0), V(d[1], 0, d[0]));
    B.geo('stopien', new THREE.BoxGeometry(ds + .07, .07, w * 2 + .1), M.clone().setPosition(x, h - .035, -y)); B.geo('kamien', new THREE.BoxGeometry(ds + .05, H, w * 2), M.clone().setPosition(x, h - .07 - H / 2, -y));
  }
  for (const b of [-1, 1]) { let o = null, n = 0; for (let a = .5; a < S.L - 1; a += 2.1, n++) { const [x, y, h, d] = S.pt(a), q = [x + d[1] * w * b, h, -(y - d[0] * w * b)], t = [q[0], q[1] + 1.1, q[2]];
    B.belka('drewno', q, t, .11); if (o) { B.belka('drewno', o, t, .1, .08); B.belka('stal', [o[0], o[1] - .5, o[2]], [t[0], t[1] - .5, t[2]], .03); } o = t; if (b > 0 && n % 4 === 0) B.geo('zar', new THREE.SphereGeometry(.13, 8, 6), T(t[0], t[1] + .13, t[2])); } }
  const [x, y, h] = S.pt(0); B.belka('drewno', [x - 1.8, h - .5, -y - .6], [x - 1.8, h + 2.6, -y - .6], .14); for (const [k, m] of [[0, 'drewno'], [1, 'czerwony']]) B.blok(m, x - 1.75, x - .4, h + 2 - k * .3, h + 2.22 - k * .3, -y - .68, -y - .62);
}
