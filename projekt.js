// PROJEKT: wszystkie wymiary w jednym miejscu. Scena 3D i rysunki planu czytają te same liczby.
// Układ: x = wschód [m], y = północ [m], liczone od wierzchołka Świnicy; wysokości w m n.p.m.
import { TRASA } from './schody.js';
export const P = {
  szczyt: { x: 0, y: 0, h: 2302 },
  // Schronisko: oś długa biegnie wzdłuż grani (u), oś v schodzi w dół stoku na południowy zachód
  bud: {
    x: -41, y: 36, u: [0.622, -0.783], dl: 48, v0: -8, v1: 12,
    baza: 2246, p0: 2256, p1: 2260, p2: 2263.5, p3: 2268, p4: 2276,
    kalenicaV: -1, kalenica: 2293, spadSW: 1.346, spadNE: 1.571, naczolek: 2286,
    taras: 6,
  },
  scianka: { h: 16.5 }, // ścianka wspinaczkowa w hali, od posadzki 2268 m
  spa: { h: 2263.5, v0: 8, v1: 19, hl: 21, basen: [-19, 4], sauny: [8, 13, 18] },
  // Schody ze Świnickiej Przełęczy szlakiem i żebrem na lewy bok tarasu; trasę liczy tools/schody.py
  schody: { pkt: TRASA, szer: 2 },
  // Taras na skale po prawej stronie domu i pod nim zadaszony taras przy saunach; narożniki w układzie (u, v)
  skrzydlo: {
    gora: [[22, 12.8], [24, 12.8], [24, 7], [31, 7], [36, 12], [40, 19], [41, 25], [22, 25]],
    dol: [[22, 19], [24, 19], [24, 10], [31, 10], [35, 14], [38, 20], [39, 24.6], [22, 24.6]],
    drzwi: [15.8, 18.2],
    luk: { u: 30.6, v: 24.6, r: 7.6 }, // otwarte półkole przed zadaszonym tarasem, bez szkła i dachu
  },
  // Dwa siostrzane domy: po 3 apartamenty na dwóch piętrach i penthouse na poddaszu
  apart: { n: 3, osob: 4, pentOsob: 6 },
  // wymiary domu w jego własnym układzie (u wzdłuż, v w dół stoku): k = kalenica, e = niski okap, en = okap północny przy skale, kor = korytarz
  siostra: { kor: 2.5, u0: 44, u1: 62.6, v0: 12, v1: 22, f: [2275.6, 2278.8, 2282], k: 2289, vk: 15.6, e: 2278.75, en: 2284.2, gl: 1.9 },
  domy: [{ x: -41, y: 36, d: [0.622, -0.783], dh: 0 }, { x: -33.93, y: 15.43, d: [0.788, -0.6157], dh: -4.8 }],
  lacznik: { a: [-13.71, -20.22, 2278.8], b: [-6.37, -23.37, 2274] }, // przejście między domami, (x, y, poziom)
  przejscie: { a: [30.6, 1.4], b: [45.6, 13.6], h: 2278.8 },
  // Restauracja pod naturalną skałą po północnej stronie grani, na poziomie hali; k = -1: łuk zwrócony na północ
  rest: { f: 2268, u: -4.5, v: -11, r: 16, a: .65, k: -1, wys: 3.9, tyl: -8.2, taras: 4.6 },
  wiatrolap: { u0: 16.6, u1: 21, v: 14.9, drzwi: [17.9, 19.7] }, // główne wejście z tarasu, przy recepcji
  wieza: { u: 27.6, v: 0, a: 7, okap: 2296.3, szczyt: 2301.2 },
  // Przeszklona galeria z wieży windowej na lądowisko
  galeria: { pkt: [[-21, 11], [-13, -13], [7, -21], [27, -15], [35.2, -4.6]], h0: 2293, h1: 2300.6, szer: 3 },
  ladowisko: { x: 48, y: 3, r: 14, h: 2301 },
  // Kolej linowa: od wspólnej stacji z koleją Gąsienicową do stacji przy schronisku
  stacjaG: { x: -62.9, y: 63.8, d: [-0.429, 0.903], dl: 18, szer: 14, podloga: 2282, okap: 2287, kalenica: 2293, napis: 'ŚWINICA 2282 m' },
  stacjaD: { x: -910, y: 1849, d: [0.429, -0.903], dl: 26, szer: 18, podloga: 1607, okap: 1612.6, kalenica: 1621, napis: 'HALA GĄSIENICOWA' },
  lina: { a: [-907, 1842.7, 1612.7], b: [-64.2, 66.5, 2287.7], zwis: 60, rozstaw: 5 }, // końce to miejsca postoju wagonika w stacjach
};
export const dach = (v) => {
  const b = P.bud; return v > b.kalenicaV ? b.kalenica - (v - b.kalenicaV) * b.spadSW : b.kalenica - (b.kalenicaV - v) * b.spadNE;
};
export const budXY = (u, v) => { const b = P.bud, [a, c] = b.u; return [b.x + a * u + c * v, b.y + c * u - a * v]; };
export const linaPkt = (t) => {
  const { a, b, zwis } = P.lina; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t - 4 * zwis * t * (1 - t)];
};
export const linaDl = (() => { let s = 0, p = linaPkt(0); for (let i = 1; i <= 400; i++) { const q = linaPkt(i / 400); s += Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]); p = q; } return s; })();
export const lukPkt = (n = 28, d = 0) => { const l = P.skrzydlo.luk; return Array.from({ length: n + 1 }, (_, i) => [l.u - (l.r + d) * Math.cos(i / n * Math.PI), l.v + (l.r + d) * Math.sin(i / n * Math.PI)]); };
// pasma szkła w skale: c = sufit; lukP(p, kąt, z) daje punkt (u, v) z metrów przed szkłem (minus = w głąb skały)
export const PASY = [{ ...P.rest, c: P.rest.f + P.rest.wys }];
export const lukP = (p, a, z = 0) => [p.u + (p.r + z) * Math.sin(a), p.v + p.k * (p.r + z) * Math.cos(a)];
export const tylP = (p, a) => (p.tyl ? [p.u + p.r * Math.sin(a), p.tyl] : lukP(p, a, -p.gl));
export const katy = (p, n) => Array.from({ length: n + 1 }, (_, i) => p.a * (2 * i / n - 1));
export const obrysP = (p, n = 24) => [...katy(p, n).map((a) => lukP(p, a)), ...katy(p, n).reverse().map((a) => tylP(p, a))];
export const tarasZ = (p, a) => (p.taras ? p.taras * Math.cos(a / p.a * Math.PI / 2) ** .7 : 0);
export const restTaras = (n = 26) => katy(PASY[0], n).map((a) => lukP(PASY[0], a, tarasZ(PASY[0], a)));
export const pole = (p) => Math.abs(p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0)) / 2;
export const galDl = P.galeria.pkt.reduce((s, p, i, a) => i ? s + Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) : 0, 0);
export const schodyBieg = (() => { // pozycja, wysokość i kierunek na schodach po s metrach od przełęczy
  const p = P.schody.pkt, d = [0]; for (let i = 1; i < p.length; i++) d.push(d[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  const pt = (s) => { let a = 0, b = p.length - 1; while (b - a > 1) { const m = (a + b) >> 1; d[m] > s ? (b = m) : (a = m); } const f = (s - d[a]) / (d[b] - d[a]), k = d[b] - d[a]; return [0, 1, 2].map((i) => p[a][i] + (p[b][i] - p[a][i]) * f).concat([[(p[b][0] - p[a][0]) / k, (p[b][1] - p[a][1]) / k]]); };
  return { L: d.at(-1), pt, stopni: Math.round((p.at(-1)[2] - p[0][2]) / .17) };
})();

export const domXY = (g, u, v) => [g.x + g.d[0] * u + g.d[1] * v, g.y + g.d[1] * u - g.d[0] * v];
export const domUV = (g, x, y) => { const a = x - g.x, c = y - g.y; return [a * g.d[0] + c * g.d[1], a * g.d[1] - c * g.d[0]]; };
