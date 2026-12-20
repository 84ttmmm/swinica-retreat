// TEREN: prawdziwe wysokości (GUGiK, 1 m) jako siatki o rosnącej dokładności + ortofotomapa na wierzchu.
import * as THREE from 'three';
import { P, domXY, domUV, budXY, schodyBieg, lukPkt, PASY, lukP, tarasZ } from './projekt.js';

async function bitmapa(url, postep) {
  const r = await fetch(url); if (!r.ok) throw new Error(url + ' ' + r.status);
  const rd = r.body.getReader(), cz = [];
  for (;;) { const { done, value } = await rd.read(); if (done) break; cz.push(value); postep(value.length); }
  return new Blob(cz, { type: url.endsWith('png') ? 'image/png' : 'image/jpeg' });
}
// PNG przechowuje wysokość w dwóch kanałach: h = 500 + (R*256+G)/25
async function wysokosci(url, postep) {
  const b = await createImageBitmap(await bitmapa(url, postep), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
  const c = document.createElement('canvas'); c.width = b.width; c.height = b.height;
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(b, 0, 0);
  const d = g.getImageData(0, 0, b.width, b.height).data, h = new Float32Array(b.width * b.height);
  for (let i = 0; i < h.length; i++) h[i] = 500 + (d[i * 4] * 256 + d[i * 4 + 1]) / 25;
  return { h, n: b.width };
}
async function tekstura(url, postep, aniz) {
  const b = await createImageBitmap(await bitmapa(url, postep), { imageOrientation: 'flipY' });
  const t = new THREE.Texture(b); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniz; t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter; t.needsUpdate = true; return t;
}
class Siatka {
  constructor({ h, n }, x0, y1, k) { Object.assign(this, { h, n, x0, y1, k, x1: x0 + (n - 1) * k, y0: y1 - (n - 1) * k }); }
  ma(x, y) { return x >= this.x0 && x <= this.x1 && y >= this.y0 && y <= this.y1; }
  w(x, y) {
    const { n, h } = this, a = Math.min(Math.max((x - this.x0) / this.k, 0), n - 1.001), b = Math.min(Math.max((this.y1 - y) / this.k, 0), n - 1.001);
    const i = a | 0, j = b | 0, f = a - i, g = b - j, q = j * n + i;
    return (h[q] * (1 - f) + h[q + 1] * f) * (1 - g) + (h[q + n] * (1 - f) + h[q + n + 1] * f) * g;
  }
  geo(dziury, offY = 0, pomin = null) {
    const { n, h, k } = this, p = new Float32Array(n * n * 3), N = new Float32Array(n * n * 3), ix = [];
    for (let j = 0, q = 0; j < n; j++) for (let i = 0; i < n; i++, q++) {
      p[q * 3] = this.x0 + i * k; p[q * 3 + 1] = h[q] + offY; p[q * 3 + 2] = -(this.y1 - j * k);
      const l = h[i ? q - 1 : q], r = h[i < n - 1 ? q + 1 : q], o = h[j ? q - n : q], d = h[j < n - 1 ? q + n : q];
      const nx = (l - r) / (2 * k), nz = (o - d) / (2 * k), m = 1 / Math.hypot(nx, 1, nz);
      N[q * 3] = nx * m; N[q * 3 + 1] = m; N[q * 3 + 2] = nz * m;
    }
    for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) {
      const cx = this.x0 + (i + .5) * k, cy = this.y1 - (j + .5) * k;
      if (dziury.some((d) => cx > d.x0 && cx < d.x1 && cy > d.y0 && cy < d.y1)) continue;
      const q = j * n + i; if (pomin && pomin(q)) continue; ix.push(q, q + n, q + 1, q + 1, q + n, q + n + 1);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3));
    g.setIndex(new THREE.BufferAttribute(new Uint32Array(ix), 1)); return g;
  }
  // brzeg drobnej siatki dociągnięty do grubszej, żeby nie było szczelin
  zszyj(g) {
    const { n } = this;
    for (let i = 0; i < n; i++) for (const [a, b] of [[i, 0], [i, n - 1], [0, i], [n - 1, i]]) {
      const x = this.x0 + a * this.k, y = this.y1 - b * this.k; this.h[b * n + a] = g.wTri(x, y);
    }
  }
  wTri(x, y) { // wzdłuż krawędzi siatki interpolacja liniowa = dwuliniowa
    return this.w(x, y);
  }
}
export const uni = { uSnieg: { value: 0 } };

export async function wczytajTeren(postep, aniz) {
  const [h8, h2, h1, h3, hf, hm, orto, top, dol, far] = await Promise.all([
    wysokosci('h8.png', postep), wysokosci('h2.png', postep), wysokosci('h1.png', postep), wysokosci('h3.png', postep), wysokosci('hf.png', postep), wysokosci('hm.png', postep),
    tekstura('orto.jpg', postep, aniz), tekstura('orto_top.jpg', postep, aniz), tekstura('orto_dol.jpg', postep, aniz), tekstura('far.jpg', postep, aniz)]);
  const A = new Siatka(h8, -3200, 3600, 8), B = new Siatka(h2, -640, 640, 2), C = new Siatka(h1, -160, 160, 1), D = new Siatka(h3, -1168, 2112, 2), F = new Siatka(hf, -30000, 30000, 150), M = new Siatka(hm, -13000, 13000, 40);
  const natura = new Siatka({ h: C.h.slice(), n: C.n }, -160, 160, 1); // oryginał sprzed budowy, do przekroju i warstwic
  const typ = wykop(C, D, B); B.zszyj(A); D.zszyj(A); C.zszyj(B);
  const wys = (x, y) => (C.ma(x, y) ? C : B.ma(x, y) ? B : D.ma(x, y) ? D : A.ma(x, y) ? A : M.ma(x, y) ? M : F).w(x, y);
  M.zszyj(F);
  // brzeg modelu 8 m płynnie przechodzi w dane globalne (40 m), a te chowają się pod nim
  for (let j = 0, q = 0; j < A.n; j++) for (let i = 0; i < A.n; i++, q++) {
    const e = Math.min(i, j, A.n - 1 - i, A.n - 1 - j) * 8; if (e < 240) { const t = e / 240, s = t * t * (3 - 2 * t); A.h[q] = A.h[q] * s + M.w(A.x0 + i * 8, A.y1 - j * 8) * (1 - s); }
  }
  const mat = material(orto, top, dol, far), mat2 = material(orto, top, dol, far); mat2.side = THREE.DoubleSide; const grupa = new THREE.Group();
  const dod = (g, cien) => { const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.castShadow = cien; m.frustumCulled = false; grupa.add(m); };
  dod(A.geo([B, D]), false); dod(B.geo([C]), true); dod(C.geo([], 0, (q) => { const o = [q, q + 1, q + C.n, q + C.n + 1]; for (let b = 0; b < 4; b++) if (o.some((i) => typ[i] & (1 << b)) && o.some((i) => typ[i] & (16 << b))) return true; return false; }), true);
  for (const p of PASY) { dod(okap(p, natura, C), true); dod(prog(p, natura), true); for (const s of [-1, 1]) { const m = new THREE.Mesh(policzek(p, s), mat2); m.receiveShadow = m.castShadow = true; grupa.add(m); } } dod(D.geo([]), true);
  dod(F.geo([M]), false); dod(M.geo([A]), false);
  // jasność ortofotomapy przy dolnej stacji: posłuży do sadzenia kosodrzewiny
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d', { willReadFrequently: true });
  g.translate(0, 256); g.scale(1, -1); g.drawImage(dol.image, 0, 0, 256, 256); const px = g.getImageData(0, 0, 256, 256).data;
  const kolorDol = (x, y) => { const i = ((x + 1168) / 2) | 0, j = ((2112 - y) / 2) | 0, q = (j * 256 + i) * 4; return [px[q], px[q + 1], px[q + 2]]; };
  return { grupa, wys, natura, kolorDol, D };
}

// skała nad szkłem: naturalna, tylko przy samej krawędzi ścięta w łagodny okap
// skała przed wyższym pasmem nie zasłania z niego widoku
const podWyzszym = (p, u, v) => { const g = PASY[PASY.indexOf(p) + 1]; if (p.tyl || !g || g.tyl) return 1e9; const [t, z] = lokP(g, u, v); return z < -8.5 ? 1e9 : g.f - .22 + Math.max((Math.abs(t) - g.a) * g.r - .5, 0) * 1.6; };
const skalaNad = (p, a, z, nat) => { const x = a * p.r; return Math.max(p.c + .5 + Math.sin(x * 1.1 + p.f) * .12, Math.min(nat, podWyzszym(p, ...lukP(p, a, z)), p.c + .62 + (1.4 - z) * 1.15 + Math.sin(x * .8 + z) * .22 + Math.sin(x * 2.3 + z * 1.7) * .12)); };
const lokP = (p, u, v) => { const x = u - p.u, y = (v - p.v) * p.k; return [Math.atan2(x, y), Math.hypot(x, y) - p.r]; };
function pas(n, m, f) { const g = new THREE.BufferGeometry(), v = [], ix = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const [u, w, h] = f(i / n, j), [x, y] = budXY(u, w); v.push(x, h, -y); if (i < n && j < m) { const q = i * (m + 1) + j; ix.push(q, q + 1, q + m + 1, q + 1, q + m + 2, q + m + 1); } }
  g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex(ix); g.computeVertexNormals(); const N = g.attributes.normal; let s = 0; for (let i = 0; i < N.count; i++) s += N.getY(i); if (s < 0) { for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]]; g.setIndex(ix); g.computeVertexNormals(); } return g; }
function okap(p, nat, C) { const A = p.a + 1.7 / p.r, n = Math.round(A * p.r * 4), Z = [-2.5, -2.1, -1.6, -1.15, -.8, -.4, .2, .7, 1.1, 1.35, 1.4, 1.2];
  return pas(n, Z.length - 1, (t, j) => { const a = A * (2 * t - 1), z = Z[j] + (j > 6 ? Math.sin(a * p.r * 1.9) * .1 + Math.sin(a * p.r * .7 + 1) * .12 : 0), [u, v] = lukP(p, a, z); const g2 = Math.min(C.w(...budXY(...lukP(p, a, Z[2]))), podWyzszym(p, ...lukP(p, a, Z[2])));
    if (j < 3) return [u, v, Math.min(C.w(...budXY(u, v)), podWyzszym(p, u, v)) + [-.5, -.05, .1][j]]; return [u, v, j === 11 ? p.c - .02 : Math.min(skalaNad(p, a, z, nat.w(...budXY(u, v))) + .1, Math.max(g2 + .12, p.c + .55)) - (j === 10 ? .3 : j === 9 ? .08 : 0)]; }); }
function prog(p, nat) { const A = p.a + .6 / p.r, n = Math.round(A * p.r * 4), Z = p.taras ? [-.2, .1, .5, 1, 1.6, 2.5] : [-.05, .25, .8, 1.4, 2, 2.4]; return pas(n, 5, (t, j) => { const a = A * (2 * t - 1), w = p.taras && j ? .25 * Math.sin(a * p.r * 1.7 + j) : 0, [u, v] = lukP(p, a, Z[j] + w), fal = j > 1 && j < 5 ? Math.sin(a * p.r * 2.1 + j) * .06 : 0;
  if (p.taras) { const d = Math.min(nat.w(...budXY(...lukP(p, a, 3))), p.f - .5) - .9, q = j / 5; return [u, v, p.f - .33 + (d - p.f + .33) * q ** 1.15]; } return [u, v, p.f - .06 - [0, .04, .1, .16, .24, 1.2][j] + fal]; }); }
// skalny policzek przy końcu szkła
function policzek(p, s) { return pas(10, 6, (t, j) => { const q = j / 6, g = Math.sin(t * 9 + q * 5 + p.f) * .16 + Math.sin(t * 4 + q * 3) * .12, a = s * (p.a + (-.12 + q * 2.6) / p.r), z = 1.15 - q * q * 1.9 + g * Math.sin(Math.PI * Math.min(q + .15, 1)), [u, v] = lukP(p, a, z); return [u, v, p.f - 1.1 + t * (p.c - p.f + 1.6)]; }); }

// Roboty ziemne: wycięcie skały pod budynek, stację i lądowisko
function wykop(C, D, B) {
  const ob = (S, x, y, d, hl, hw, f) => {
    for (let j = 0, q = 0; j < S.n; j++) for (let i = 0; i < S.n; i++, q++) {
      const a = S.x0 + i * S.k - x, b = S.y1 - j * S.k - y, l = a * d[0] + b * d[1], w = a * d[1] - b * d[0];
      const o = Math.max(Math.abs(l) - hl, Math.abs(w) - hw); S.h[q] = f(S.h[q], o, l, w);
    }
  };
  const b = P.bud, [cx, cy] = budXY(0, 2);
  ob(C, cx, cy, b.u, 24.3, 9.6, (h, o) => (o < 0 ? Math.min(h, 2256) : h));
  const [fx, fy] = budXY(0, 15.5); ob(C, fx, fy, b.u, 23.7, 3.9, (h, o) => (o < 0 ? Math.min(h, 2256) : h)); // spa pod tarasem
  const [gx, gy] = budXY(0, 22.5); ob(C, gx, gy, b.u, 20.5, 3.2, (h, o) => Math.min(h, 2263.2 + Math.max(o, 0) * 1.8)); // odsłonięcie widoku z basenu
  for (let j = 0, q = 0; j < C.n; j++) for (let i = 0; i < C.n; i++, q++) { // skalna obsypka pod oknami spa: gładka ściana znika w skale
    const a = C.x0 + i - b.x, c = C.y1 - j - b.y, u = a * b.u[0] + c * b.u[1], v = a * b.u[1] - c * b.u[0]; if (v < 18 || v > 60 || u < -30 || u > 50) continue;
    const wt = Math.min(Math.max((u - 18) / 4, 0), 1), lk = P.skrzydlo.luk, lw = lk.r * lk.r - (u - lk.u) ** 2, wy = Math.max(5.8 * wt * wt * (3 - 2 * wt), lw > 0 ? 5.6 + Math.sqrt(lw) : 0); // pod tarasem przy saunach skała wysunięta dalej
    const r = Math.sin(u * .9 + Math.sin(v * .7) * 2) * .7 + Math.sin(u * 2.3 + v * 1.9) * .45 + Math.sin(u * .35 + 1) * .5, z = 2263.1 + Math.min(r, 0) * .25 + r * Math.min(1, Math.max(v - 19.5 - wy, 0) / 4) - Math.max(v - 20 - wy, 0) * 1.15 - Math.max(-u - 23, u - 42, 0) * 2.2; C.h[q] = Math.max(C.h[q], z);
  }
  // wykucie w skale: [narożniki, poziom, pochylenie skarpy poza obrysem]
  const bok = (u, v) => (v > 24.6 ? .35 + 2.6 * Math.min(Math.max((u - 37) / 5, 0), 1) : 5);
  const sd = P.siostra, wUV = (x, y) => domUV(P.domy[0], x, y), wyk = [...P.domy.map((g) => [[[sd.u0 - .4, sd.v0 - .1], [sd.u1 + .4, sd.v0 - .1], [sd.u1 + .4, sd.v1 + .2], [sd.u0 - .4, sd.v1 + .2]].map((p) => wUV(...domXY(g, ...p))), sd.f[0] + g.dh - .35, (u, v) => { const w = domUV(g, ...budXY(u, v))[1]; return w > sd.v1 ? (w < sd.v1 + 5 ? .15 : 1) : 5; }]), [P.skrzydlo.gora, b.p3 - .5, bok], [P.skrzydlo.dol, P.spa.h - .25, bok], [lukPkt(), P.spa.h - .25, bok]];
  for (const [p, h, sk] of wyk) { const g0 = Math.min(...p.map((a) => a[0])) - 14, g1 = Math.max(...p.map((a) => a[0])) + 14, d0 = Math.min(...p.map((a) => a[1])) - 14, d1 = Math.max(...p.map((a) => a[1])) + 14; for (let j = 0, q = 0; j < C.n; j++) for (let i = 0; i < C.n; i++, q++) {
    const a = C.x0 + i - b.x, c = C.y1 - j - b.y, u = a * b.u[0] + c * b.u[1], v = a * b.u[1] - c * b.u[0]; if (u < g0 || u > g1 || v < d0 || v > d1) continue;
    let d = 1e9, w = false; p.forEach((s, k) => { const e = p[(k + 1) % p.length], x = e[0] - s[0], y = e[1] - s[1], t = Math.min(Math.max(((u - s[0]) * x + (v - s[1]) * y) / (x * x + y * y || 1), 0), 1); d = Math.min(d, Math.hypot(u - s[0] - x * t, v - s[1] - y * t)); if ((s[1] > v) !== (e[1] > v) && u < s[0] + (v - s[1]) * x / y) w = !w; });
    C.h[q] = Math.min(C.h[q], h + (w ? 0 : Math.max(d - .8, 0) * sk(u, v) + Math.sin(u * 1.7 + v * 2.3) * Math.min(d, 1) * .5));
  } }
  for (const g of P.domy) for (let j = 0, q = 0; j < C.n; j++) for (let i = 0; i < C.n; i++, q++) { // skała podchodzi pod mury siostrzanego domu i pod jego północny okap
    const [u, v] = domUV(g, C.x0 + i, C.y1 - j), p0 = g === P.domy[0]; if (u < (p0 ? 41.2 : 32) || u > 76 || v < 5 || v > 36) continue;
    const x = Math.max(sd.u0 - u, u - sd.u1), y = v - sd.v1, z = sd.v0 - v, r = Math.sin(u * 1.3 + Math.sin(v * .9) * 2) * .35 + Math.sin(u * 2 + v * 1.4) * .15 + Math.sin(v * 1.1 + u * .4) * .4;
    if (z > .7 && z < 4 && x < 0) C.h[q] = Math.max(C.h[q], sd.en + g.dh - .25 + z * .25 + r * .2); if (x < .5 && y < .5 && z < .7) continue;
    if (z < 1) { const d = Math.hypot(Math.max(x, 0), Math.max(y, 0)), bok = x > 0 ? Math.min(Math.max((sd.v1 - v) / 8, 0), 1) * 2.6 : 0; C.h[q] = Math.max(C.h[q], sd.f[0] + g.dh - .9 + bok + r - d * (p0 && u < sd.u0 ? 1.4 : .95) - Math.max(d - 4, 0) * .6); }
  }
  { const { a, b: e } = P.lacznik, X = e[0] - a[0], Y = e[1] - a[1], L = Math.hypot(X, Y); for (let j = 0, q = 0; j < C.n; j++) for (let i = 0; i < C.n; i++, q++) { // półka w skale pod przejście między domami
    const x = C.x0 + i - a[0], y = C.y1 - j - a[1], t = (x * X + y * Y) / L, w = (x * Y - y * X) / L; if (t < 1 || t > L - 1 || w < -9 || w > 9) continue; const h = a[2] + (e[2] - a[2]) * t / L;
    C.h[q] = Math.min(C.h[q], w > 2 ? h + .5 + Math.sin(t * 1.1) * .4 : h - .3 + Math.max(-w - 2, 0) * 3.5); } }
  for (let k = 0; k < 4; k++) { const h0 = C.h.slice(), uv = (i, j) => P.domy.map((g) => domUV(g, C.x0 + i, C.y1 - j)), wn = (l) => l.some(([u, v]) => u > sd.u0 - .9 && u < sd.u1 + .9 && v > sd.v0 - 1 && v < sd.v1 + .9); // bez zębów przy murach
    for (let j = 1; j < C.n - 1; j++) for (let i = 1; i < C.n - 1; i++) { const x = C.x0 + i, y = C.y1 - j; if (x < -42 || x > 22 || y > 6 || y < -62) continue; const l = uv(i, j); if (wn(l) || l[0][0] < 43 || !l.some(([u, v]) => u > sd.u0 - 6 && u < sd.u1 + 6 && v > sd.v0 && v < sd.v1 + 6)) continue;
      let s = 0, n = 0; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) if (!wn(uv(i + a, j + b))) { s += h0[(j + b) * C.n + i + a]; n++; } C.h[j * C.n + i] = s / n; } }
  { const st = new Map(), wn = (i, j) => P.domy.find((g) => { const [u, v] = domUV(g, C.x0 + i, C.y1 - j); return u > sd.u0 - .9 && u < sd.u1 + .9 && v > sd.v0 - 1 && v < sd.v1 + .9; }); // skała wchodzi równo pod mur
    for (let k = 0; k < 3; k++) { const nw = []; for (let j = 1; j < C.n - 1; j++) for (let i = 1; i < C.n - 1; i++) { const x = C.x0 + i, y = C.y1 - j, q = j * C.n + i; if (x < -42 || x > 22 || y > 6 || y < -62 || st.has(q)) continue; const g = wn(i, j); if (!g) continue;
      let s = 0, n = 0; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const r = q + b * C.n + a; if (!wn(i + a, j + b) || st.has(r)) { s += C.h[r]; n++; } } if (n) nw.push([q, Math.min(s / n, sd.f[0] + g.dh - .36)]); }
      for (const [q, h] of nw) { C.h[q] = h; st.set(q, 1); } } }
  for (let k = 0; k < 4; k++) for (let j = 2; j < C.n - 2; j++) for (let i = 2; i < C.n - 2; i++) { // pojedyncze iglice przy narożniku tarasu: mediana z sąsiadów
    const a = C.x0 + i - b.x, c = C.y1 - j - b.y, u = a * b.u[0] + c * b.u[1], v = a * b.u[1] - c * b.u[0]; if (!(u > 34 && u < 44 && v > 18 && v < 42)) continue;
    const q = j * C.n + i, t = []; for (let y = -2; y < 3; y++) for (let x = -2; x < 3; x++) t.push(C.h[q + y * C.n + x]); t.sort((x, y) => x - y); if (C.h[q] > t[12] + 1.2) C.h[q] = t[12];
  }
  // szczeliny na szkło: skała nad pomieszczeniami zostaje, znika tylko pas przed oknami
  const typ = new Uint8Array(C.h.length), kaz = (f) => { for (let j = 0, q = 0; j < C.n; j++) for (let i = 0; i < C.n; i++, q++) { const a = C.x0 + i - b.x, c = C.y1 - j - b.y, u = a * b.u[0] + c * b.u[1], v = a * b.u[1] - c * b.u[0]; if (u < -40 || u > 85 || v < -50 || v > 50) continue; PASY.forEach((p, k) => { const [t, z] = lokP(p, u, v); f(q, p, k, t, z, (Math.abs(t) - p.a) * p.r, u, v); }); } }, nat0 = C.h.slice();
  kaz((q, p, k, t, z, x) => { if (z > 0 && x < 5) { const T = tarasZ(p, Math.min(Math.max(t, -p.a), p.a)); C.h[q] = Math.min(C.h[q], p.f - .42 + Math.max(x - .5, 0) * 2.6 + Math.max(z - Math.max(T, 6), 0) * .9); } else if (z <= 0 && z > (p.tyl ? -15 : -8) && x < 7) C.h[q] = Math.min(C.h[q], skalaNad(p, t, z, C.h[q]) + Math.max(x - .5, 0) * 3); });
  kaz((q, p, k, t, z, x, u, v) => { if (p.tyl ? z <= 0 && v < p.tyl + 1 && Math.abs(u - p.u) < p.r * Math.sin(p.a) + .5 : z <= 0 && z > -p.gl - .8 && x < .5) { C.h[q] = Math.max(C.h[q], skalaNad(p, t, z, nat0[q])); typ[q] |= 16 << k; } else if (z > 0 && z < 3 && x < 2.1) typ[q] |= 1 << k; });
  for (let k = 0; k < 5; k++) { const h0 = C.h.slice(); kaz((q, p, k, t, z, x) => { if (!p.tyl || z > -2.6 || z < -13 || x > 8 || h0[q] < p.c) return; let s = 0, n = 0; for (const d of [0, 1, -1, C.n, -C.n, C.n + 1, C.n - 1, -C.n + 1, -C.n - 1]) if (h0[q + d] > p.c) { s += h0[q + d]; n++; } C.h[q] = Math.max(s / n, typ[q] & (16 << k) ? p.c + .5 : 0); }); } // złagodzenie nad szkłem
  kaz((q, p, k) => { if (typ[q] & (16 << k)) C.h[q] = Math.max(C.h[q], p.c + .5); });
  for (const S of [C, B]) for (let a = 0; a <= schodyBieg.L; a += .5) { // schody wcięte w skałę
    const [x, y, z] = schodyBieg.pt(a), n = Math.ceil(5 / S.k), ci = Math.round((x - S.x0) / S.k), cj = Math.round((S.y1 - y) / S.k);
    for (let j = Math.max(cj - n, 0); j <= Math.min(cj + n, S.n - 1); j++) for (let i = Math.max(ci - n, 0); i <= Math.min(ci + n, S.n - 1); i++) { const r = Math.hypot(S.x0 + i * S.k - x, S.y1 - j * S.k - y), m = z - .3 + Math.max(r - 1.2 - S.k * .7, 0) * 1.5; if (S.h[j * S.n + i] > m) S.h[j * S.n + i] = m; }
  }
  const [wx, wy] = budXY(P.wieza.u, 0); ob(C, wx, wy, b.u, 3, 3, (h, o) => (o < 0 ? Math.min(h, 2270) : h));
  const s = P.stacjaG;
  ob(C, s.x - s.d[0] * 2, s.y - s.d[1] * 2, s.d, 10.8, 6.6, (h, o) => (o < 0 ? Math.min(h, 2272) : h));
  ob(C, s.x + s.d[0] * 18, s.y + s.d[1] * 18, s.d, 9, 6.5, (h, o, l) => Math.min(h, 2277 - Math.max(l + 9, 0) * .5 + Math.max(o, 0) * 1.6)); // wcięcie przed wjazdem wagonika
  const z = P.stacjaD;
  ob(D, z.x, z.y, z.d, 17, 13, (h, o) => { const t = Math.min(Math.max(o / 14, 0), 1); return 1605.2 * (1 - t) + h * t; });
  return typ;
}

function material(orto, top, dol, far) {
  const m = new THREE.MeshStandardMaterial({ roughness: .96, metalness: 0 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { tO: { value: orto }, tT: { value: top }, tD: { value: dol }, tF: { value: far }, ...uni });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;varying vec3 vNw;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=position;vNw=normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vW;varying vec3 vNw;uniform sampler2D tO,tT,tD,tF;uniform float uSnieg;float gSn,gWoda;
      float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
      float ns(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1)),f.x),f.y),f.z);}
      float skala(vec3 p){return ns(p*vec3(.35,.55,.35))*1.1+ns(p*1.3)*.42+ns(p*3.7)*.15;}
      float ram(vec2 a,vec2 b,vec2 p,float w){vec2 q=min(p-a,b-p);return smoothstep(0.,w,min(q.x,q.y));}`)
      .replace('#include <map_fragment>', `
      vec2 q=vec2(vW.x,-vW.z);vec3 k=texture2D(tF,(q+30000.)/60000.).rgb;
      k=mix(k,texture2D(tO,(q-vec2(-3200.,-2400.))/6000.).rgb,ram(vec2(-3200.,-2400.),vec2(2800.,3600.),q,160.));
      k=mix(k,texture2D(tT,(q+400.)/800.).rgb,ram(vec2(-400.),vec2(400.),q,60.));
      k=mix(k,texture2D(tD,(q-vec2(-1168.,1600.))/512.).rgb,ram(vec2(-1168.,1600.),vec2(-656.,2112.),q,50.));
      float odl=length(vViewPosition),bl=1.-smoothstep(120.,700.,odl);
      float w0=ns(vW*2.1)*.6+ns(vW*6.)*.4;float rys=1.-smoothstep(0.,.09,abs(ns(vW*vec3(.9,.5,.9)+ns(vW*.6)*2.)-.5));k*=mix(1.,(.66+.68*w0)*(1.-.1*rys*(1.-smoothstep(.75,.95,vNw.y))),bl);
      float st=(1.-smoothstep(.3,.56,vNw.y))*bl;float sl=ns(vW*vec3(.22,.5,.22)),sm=ns(vW*vec3(1.1,1.9,1.1)+7.);k=mix(k,mix(vec3(.15,.155,.15),vec3(.4,.39,.36),sl*.6+sm*.4)*(.72+.5*w0)*(1.-.25*rys),st*.82);
      gWoda=step(k.r*1.35,k.b)*smoothstep(.985,.999,vNw.y);
      float pl=ns(vW*.05)*.5+ns(vW*.31)*.35+ns(vW*1.7)*.15;
      gSn=uSnieg*smoothstep(.36,.62,vNw.y+(pl-.5)*.34+(vW.y-2000.)*.00012)*smoothstep(900.,1350.,vW.y+pl*200.);
      k=mix(k,vec3(.62,.66,.72)*(.93+.1*pl),gSn);diffuseColor.rgb*=k;`)
      // lampy we wnętrzach nie prześwietlają skały od spodu
      .replace('#include <lights_fragment_begin>', THREE.ShaderChunk.lights_fragment_begin.replace('getPointLightInfo( pointLight, geometryPosition, directLight );', 'getPointLightInfo( pointLight, geometryPosition, directLight ); directLight.color *= smoothstep( 0., .12, dot( normalize( ( viewMatrix * vec4( vNw, 0. ) ).xyz ), directLight.direction ) );'))
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(mix(roughnessFactor,.7,gSn),.12,gWoda*(1.-uSnieg));')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      {float od=length(vViewPosition),si=(1.-smoothstep(60.,520.,od))*(1.-gSn*.75)*(1.-gWoda);if(si>.01){float e=.12,a=skala(vW);
      vec3 g=vec3(skala(vW+vec3(e,0,0))-a,skala(vW+vec3(0,e,0))-a,skala(vW+vec3(0,0,e))-a)/e;
      vec3 nw=normalize(vNw);g-=nw*dot(g,nw);normal=normalize(normal-(viewMatrix*vec4(g,0.)).xyz*.6*si);}}`);
  };
  return m;
}
