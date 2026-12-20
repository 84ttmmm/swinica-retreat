// BUDYNEK, GALERIA, LĄDOWISKO I KOLEJ: geometria liczona z projekt.js
import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { apartamenty, restauracja } from './skrzydla.js';
import { hala, spa, schody, skrzydlo, wiatrolap, pokoj, osoba, stolik, slonce } from './wnetrze.js';
import { P, dach, linaPkt, linaDl, schodyBieg } from './projekt.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);

let ziarno = 7; const los = () => (ziarno = (ziarno * 16807) % 2147483647) / 2147483647;
function kanwa(n, f) { const c = document.createElement('canvas'), k = n === 512 ? 2 : 1; c.width = c.height = n * k; const g = c.getContext('2d'); g.scale(k, k); f(g, n); return c; }
function tex(c, kolor = true) { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (kolor) t.colorSpace = THREE.SRGBColorSpace; return t; }

function materialy() {
  const mur = [], mh = [];
  for (let y = 0, r = 0; y < 512; r++) { const h = [34, 46, 58, 40, 50, 62, 44, 54, 60, 64][r % 10]; let x = -30 * (r % 3); const x0 = x;
    while (x < 512 + x0) { const w = Math.min(50 + los() * 80, 512 + x0 - x + 1); mur.push([x, y, w, Math.min(h, 512 - y), los(), los()]); x += w; } y += h; }
  const rys = (g, fk, tlo) => { g.fillStyle = tlo; g.fillRect(0, 0, 512, 512); for (const k of mur) for (const o of [0, 512]) { g.fillStyle = fk(k); g.beginPath(); g.roundRect(k[0] + o + 2, k[1] + 2, k[2] - 4, k[3] - 4, 7); g.fill(); } };
  const ziarn = (g, n, a) => { for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${los() < .5 ? '0,0,0' : '255,255,255'},${los() * a})`; g.fillRect(los() * 512, los() * 512, 1 + los() * 3, 1 + los() * 2); } };
  const kam = kanwa(512, (g) => { rys(g, (k) => { const l = 128 + k[4] * 52; return `rgb(${l + 6 + k[5] * 12},${l},${l - 12 - k[5] * 10})`; }, '#6f695f'); ziarn(g, 26000, .16); });
  const kamB = kanwa(512, (g) => { rys(g, (k) => { const l = 150 + k[4] * 100 | 0; return `rgb(${l},${l},${l})`; }, '#111'); ziarn(g, 12000, .2); });
  const gon = (bump) => kanwa(512, (g) => { g.fillStyle = bump ? '#000' : '#1d1c1b'; g.fillRect(0, 0, 512, 512);
    ziarno = 99; for (let r = 0; r < 16; r++) { let x = -(r % 2) * 18; while (x < 512) { const w = 26 + los() * 18, l = los(); if (bump) { const q = g.createLinearGradient(0, r * 32, 0, r * 32 + 32); q.addColorStop(0, '#333'); q.addColorStop(1, '#fff'); g.fillStyle = q; } else { const s = 46 + l * 34; g.fillStyle = `rgb(${s + 5},${s},${s - 3})`; } g.fillRect(x + 1, r * 32, w - 2, 30); x += w; } } });
  const drewno = kanwa(512, (g) => { for (let i = 0; i < 16; i++) { const l = 78 + los() * 30; g.fillStyle = `rgb(${l + 26},${l},${l - 24})`; g.fillRect(i * 32, 0, 31, 512); for (let j = 0; j < 40; j++) { g.fillStyle = `rgba(30,18,8,${los() * .16})`; g.fillRect(i * 32 + los() * 30, los() * 512, 1, 60 + los() * 200); } g.fillStyle = '#20160e'; g.fillRect(i * 32 + 31, 0, 1, 512); } });
  const wnetrze = kanwa(512, (g) => { g.fillStyle = '#5a3413'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 46; i++) { const x = los() * 512, y = los() * 512, r = 30 + los() * 70, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(255,${190 + los() * 40 | 0},120,.75)`); q.addColorStop(1, 'rgba(255,170,80,0)'); g.fillStyle = q; g.fillRect(0, 0, 512, 512); } });
  // płazy: poziome bale z jasnym uszczelnieniem; kilim: geometryczne pasy i zygzaki
  const plazy = kanwa(512, (g) => { for (let i = 0; i < 8; i++) { const y = i * 64, q = g.createLinearGradient(0, y, 0, y + 64), l = 120 + los() * 22; q.addColorStop(0, `rgb(${l * .62},${l * .45},${l * .28})`); q.addColorStop(.25, `rgb(${l + 34},${l},${l * .68})`); q.addColorStop(.75, `rgb(${l + 26},${l * .95},${l * .62})`); q.addColorStop(1, `rgb(${l * .55},${l * .4},${l * .25})`); g.fillStyle = q; g.fillRect(0, y, 512, 64); for (let k = 0; k < 34; k++) { g.fillStyle = `rgba(52,30,12,${los() * .22})`; g.fillRect(los() * 512, y + 6 + los() * 52, 60 + los() * 260, 1); } for (let k = 0; k < 2; k++) { g.fillStyle = 'rgba(60,32,12,.5)'; g.beginPath(); g.ellipse(los() * 512, y + 16 + los() * 32, 7, 4, 0, 0, 7); g.fill(); } g.fillStyle = '#cdbb95'; g.fillRect(0, y + 60, 512, 4); } });
  const kil = kanwa(512, (g) => { const K = ['#6d2a22', '#d9cdb2', '#27344a', '#b5822f', '#6d2a22', '#3b4a35', '#d9cdb2', '#27344a']; for (let i = 0; i < 8; i++) { g.fillStyle = K[i]; g.fillRect(0, i * 64, 512, 64); g.fillStyle = K[(i + 3) % 8]; for (let x = 0; x < 512; x += 64) { g.beginPath(); if (i % 2) { g.moveTo(x, i * 64 + 56); g.lineTo(x + 32, i * 64 + 8); g.lineTo(x + 64, i * 64 + 56); g.lineTo(x + 32, i * 64 + 34); } else { g.moveTo(x + 32, i * 64 + 10); g.lineTo(x + 56, i * 64 + 32); g.lineTo(x + 32, i * 64 + 54); g.lineTo(x + 8, i * 64 + 32); } g.fill(); } } ziarn(g, 30000, .16); });
  const S = (o) => new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, ...o });
  return {
    kamien: S({ map: tex(kam), bumpMap: tex(kamB, false), bumpScale: 3, roughness: .95 }),
    dach: S({ map: tex(gon(false)), bumpMap: tex(gon(true), false), bumpScale: 2, roughness: .78 }),
    drewno: S({ map: tex(drewno), roughness: .8 }),
    szklo: S({ color: 0x6d8796, roughness: .05, metalness: .85, envMapIntensity: 3, emissive: 0xffc98a, emissiveMap: tex(wnetrze), emissiveIntensity: .06 }),
    szkloP: S({ color: 0xbfd6dc, roughness: .05, metalness: .1, transparent: true, opacity: .24, depthWrite: false }),
    szyba: S({ color: 0xa9c4cf, roughness: .03, metalness: .3, transparent: true, opacity: .2, depthWrite: false, envMapIntensity: 2.2 }),
    tynk: S({ color: 0xd9cfbf, roughness: .95 }), panelA: S({ color: 0xc7a87c, roughness: .85 }), panelB: S({ color: 0x47525a, roughness: .85 }), plytki: S({ color: 0x77726a, roughness: .35 }),
    chwA: S({ color: 0xd0342c, roughness: .6 }), chwB: S({ color: 0xe3b21c, roughness: .6 }), chwC: S({ color: 0x2c7fb8, roughness: .6 }), chwD: S({ color: 0x4c9a4a, roughness: .6 }),
    tkA: S({ color: 0x7d3328, roughness: 1 }), tkB: S({ color: 0x35506b, roughness: 1 }), tkC: S({ color: 0x8a8577, roughness: 1 }), tkD: S({ color: 0x2c2e30, roughness: 1 }), skora: S({ color: 0xc08a68, roughness: .8 }),
    zar: S({ color: 0xffe2b0, emissive: 0xffb765, emissiveIntensity: 2 }), zarN: S({ color: 0xbfefff, emissive: 0x58d4ee, emissiveIntensity: 1.5 }), woda: S({ color: 0x2f9db4, roughness: .04, metalness: .1, emissive: 0x0f6f88, emissiveIntensity: .35, envMapIntensity: 2 }),
    podS: S({ map: tex(drewno), roughness: .7, emissive: 0xffa95c, emissiveMap: tex(drewno), emissiveIntensity: .05 }), plaz: S({ map: tex(plazy), roughness: .8 }), plazS: S({ map: tex(plazy), roughness: .8, emissive: 0xffa95c, emissiveMap: tex(plazy), emissiveIntensity: .1 }), tynkS: S({ color: 0xd6c8ae, roughness: .95, emissive: 0xffb468, emissiveIntensity: .05 }), tynkJ: S({ color: 0xcfc8ba, roughness: .9 }), kilim: S({ map: tex(kil), roughness: 1 }), mosiadz: S({ color: 0xb98d45, roughness: .28, metalness: .9 }),
    skorz: S({ color: 0x4d3122, roughness: .5 }), len: S({ color: 0xa79b86, roughness: 1 }), posciel: S({ color: 0xe6e1d6, roughness: 1 }), koc: S({ color: 0x5f2f28, roughness: 1 }), dywan: S({ color: 0x6f685c, roughness: 1 }), listki: S({ color: 0x33502c, roughness: .9 }),
    stopien: S({ color: 0xb5afa3, roughness: .9 }),
    stal: S({ color: 0x2b2e30, roughness: .5, metalness: .7 }),
    cynk: S({ color: 0x565a5c, roughness: .5, metalness: .6 }),
    beton: S({ color: 0x8d8b86, roughness: .9 }),
    ciemny: S({ color: 0x15130f, roughness: 1, emissive: 0xffb868, emissiveIntensity: .05 }),
    zolty: S({ color: 0xd9a514, roughness: .5, metalness: .2 }),
    czerwony: S({ color: 0xb3161b, roughness: .35, metalness: .2 }),
    bialy: S({ color: 0xe9e7e1, roughness: .4 }),
    lampa: S({ color: 0x9bffb8, emissive: 0x34ff78, emissiveIntensity: .6 }),
  };
}
const SK = { podS: 3.2, plaz: 2.6, plazS: 2.6, kilim: 1.8, kamien: 5.2, dach: 4.6, drewno: 3.2, szklo: 14 };

// Zbiera wielokąty i bryły według materiału, na końcu jedna siatka na materiał
class Budowa {
  constructor(m) { this.m = m; this.k = {}; this.M = new THREE.Matrix4(); }
  uklad(x, z, d) { // oś lokalna X wzdłuż d (wschód, północ), Y w górę w m n.p.m.
    this.M.makeBasis(V(d[0], 0, -d[1]), V(0, 1, 0), V(d[1], 0, d[0])).setPosition(x, 0, -z); return this;
  }
  swiat() { this.M.identity(); return this; }
  kub(n) { return this.k[n] ||= { p: [], n: [], t: [] }; }
  w(mat, pts) { // wielokąt wypukły płaski
    const q = pts.map((a) => V(...a).applyMatrix4(this.M)), n = V(0, 0, 0);
    for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length]; n.x += (a.y - b.y) * (a.z + b.z); n.y += (a.z - b.z) * (a.x + b.x); n.z += (a.x - b.x) * (a.y + b.y); }
    n.normalize(); const t1 = Math.abs(n.y) > .999 ? V(1, 0, 0) : V(0, 1, 0).cross(n).normalize(), t2 = n.clone().cross(t1), s = SK[mat] || 4, k = this.kub(mat);
    for (let i = 1; i < q.length - 1; i++) for (const a of [q[0], q[i], q[i + 1]]) { k.p.push(a.x, a.y, a.z); k.n.push(n.x, n.y, n.z); k.t.push(a.dot(t1) / s, a.dot(t2) / s); }
  }
  blok(mat, x0, x1, y0, y1, z0, z1) {
    const f = (a) => this.w(mat, a);
    f([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]]); f([[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]]);
    f([[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]]); f([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]]);
    f([[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]]); f([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]]);
  }
  geo(mat, g, M) { const a = (g.index ? g.toNonIndexed() : g).clone().applyMatrix4(M || new THREE.Matrix4()).applyMatrix4(this.M), k = this.kub(mat), z = (d, b) => { for (let i = 0; i < b.array.length; i++) d.push(b.array[i]); }; z(k.p, a.attributes.position); z(k.n, a.attributes.normal); z(k.t, a.attributes.uv); }
  belka(mat, a, b, g = .2, h = g, okr = false) {
    const A = V(...a), B = V(...b), d = B.clone().sub(A), L = d.length(); d.normalize();
    const up = Math.abs(d.y) > .99 ? V(1, 0, 0) : V(0, 1, 0), x = up.clone().cross(d).normalize(), y = d.clone().cross(x);
    this.geo(mat, okr ? new THREE.CylinderGeometry(g / 2, g / 2, L, 12).rotateX(Math.PI / 2) : new THREE.BoxGeometry(g, h, L), new THREE.Matrix4().makeBasis(x, y, d).setPosition(A.add(B).multiplyScalar(.5)));
  }
  gotowe() {
    const G = new THREE.Group();
    for (const n in this.k) { const g = new THREE.BufferGeometry(), k = this.k[n]; for (const [a, b, s] of [['position', k.p, 3], ['normal', k.n, 3], ['uv', k.t, 2]]) g.setAttribute(a, new THREE.Float32BufferAttribute(b, s)); const o = new THREE.Mesh(g, this.m[n]); o.castShadow = n !== 'szkloP' && n !== 'szyba'; o.receiveShadow = true; G.add(o); }
    return G;
  }
}

// pionowe okno w grubym murze: kamienna opaska, szyba, drewniany słupek. Ściana w płaszczyźnie z = const lub x = const
function okno(B, os, w, a0, a1, y0, y1, zn = 1, slupki = 1, szklo = 'szklo') {
  const blok = (m, p0, p1, q0, q1, g0, g1) => { const r = [w + zn * g0, w + zn * g1].sort((x, y) => x - y); os === 'z' ? B.blok(m, p0, p1, q0, q1, ...r) : B.blok(m, ...r, q0, q1, p0, p1); };
  const g = .22; blok('drewno', a0 - g, a0, y0 - g, y1 + g, 0, .3); blok('drewno', a1, a1 + g, y0 - g, y1 + g, 0, .3); blok('drewno', a0, a1, y1, y1 + g, 0, .3); blok('beton', a0 - .3, a1 + .3, y0 - .25, y0, 0, .42);
  blok(szklo, a0, a1, y0, y1, szklo === 'szklo' ? 0 : .05, .08);
  for (let i = 1; i <= slupki; i++) { const x = a0 + (a1 - a0) * i / (slupki + 1); blok('drewno', x - .05, x + .05, y0, y1, .08, .18); }
}

function schronisko(B) {
  const b = P.bud, [ux, uy] = b.u; B.uklad(b.x, b.y, b.u); // lokalnie: X = u, Z = v (w dół stoku)
  const L = b.dl / 2, L1 = L + 1.1, k = b.kalenica, kv = b.kalenicaV, n = b.naczolek, Lk = L - 3.6, z1 = b.v1, z0 = b.v0;
  const nS = kv + (k - n) / b.spadSW, nN = kv - (k - n) / b.spadNE, eS = z1 + 1, eN = z0 - .9;
  // --- dach: dwie strome połacie i naczółki (bez wystających okapów, które mógłby podważyć wiatr)
  for (const [d, m] of [[0, 'dach'], [-.45, 'drewno']]) {
    const vt = kv + (k - 2288.4) / b.spadSW, vk = kv + (k - (2288.4 - 6.9 * 1.5)) / b.spadSW; // kosze dachowe ryzalitu
    for (const s of [-1, 1]) { B.w(m, [[s * Lk, k + d, kv], [0, k + d, kv], [0, dach(vt) + d, vt], [s * 6.9, dach(vk) + d, vk], [s * L1, n + d, nS]]); B.w(m, [[s * L1, n + d, nS], [s * 6.9, dach(vk) + d, vk], [s * 6.9, dach(eS) + d, eS], [s * L1, dach(eS) + d, eS]]); }
    B.w(m, [[Lk, k + d, kv], [-Lk, k + d, kv], [-L1, n + d, nN], [-L1, dach(eN) + d, eN], [L1, dach(eN) + d, eN], [L1, n + d, nN]]);
    for (const s of [-1, 1]) B.w(m, [[s * Lk, k + d, kv], [s * L1, n + d, nN], [s * L1, n + d, nS]]);
  }
  for (const s of [-1, 1]) { // deski czołowe
    const x = s * L1; for (const [p, q] of [[[nS, n], [eS, dach(eS)]], [[nN, n], [eN, dach(eN)]], [[nN, n], [nS, n]]]) B.belka('drewno', [x, p[1] - .22, p[0]], [x, q[1] - .22, q[0]], .22, .55);
    B.belka('cynk', [s * Lk, k + .05, kv], [s * L1, n + .05, nS], .35, .2); B.belka('cynk', [s * Lk, k + .05, kv], [s * L1, n + .05, nN], .35, .2);
  }
  B.belka('cynk', [-Lk, k + .08, kv], [Lk, k + .08, kv], .7, .3); for (const s of [-1, 1]) B.belka('cynk', [s * 6.9, dach(eS) - .1, eS + .1], [s * L1, dach(eS) - .1, eS + .1], .25, .3);
  for (const z of [11.5, 6.5]) for (const s of [-1, 1]) B.belka('stal', [s * 7.2, dach(z) + .35, z], [s * (L - 1), dach(z) + .35, z], .12); // płotki przeciwśniegowe
  // --- mury
  const gz = dach(z1) - .4, gn = dach(z0) - .4, pl = b.p3;
  // ściana frontowa hali składana z filarów, żeby szyby były naprawdę przezroczyste
  for (const s of [-1, 1]) { const f = (a, c, y0, y1) => B.blok('kamien', ...[s * a, s * c].sort((p, q) => p - q), y0, y1, z1 - .55, z1); if (s < 0) f(6.2, L, pl, pl + .9); else { f(6.2, 17.1, pl, pl + .9); f(20.5, L, pl, pl + .9); } f(6.2, L, gz - .9, gz); for (const [a, c] of [[6.2, 7.9], [11.3, 12.5], [15.9, 17.1], [20.5, L]]) f(a, c, pl + .9, gz - .9); }
  B.w('beton', [[-L, pl, z1], [L, pl, z1], [L, pl, z1 + .8], [-L, pl, z1 + .8]]);
  B.w('kamien', [[-L, b.baza, z0], [L, b.baza, z0], [L, gn, z0], [-L, gn, z0]]);
  for (const s of [-1, 1]) { const x = s * L;
    B.w('kamien', [[x, pl, z0], [x, pl, z1], [x, gz, z1], [x, n - .4, nS], [x, n - .4, nN], [x, gn, z0]]);
    B.w('kamien', [[x, pl, z0], [x, pl, z1 + .8], [x, b.baza, z1 + .8], [x, b.baza, z0]]);
  }
  // --- wielkie okno jadalni: ryzalit z przeszklonym szczytem
  const rw = 6.2, rk = 2288.4, rz = z1 + 1.6, sp = 1.5, ry = (x) => rk - Math.abs(x) * sp, zR = (y) => kv + (k - y) / b.spadSW;
  for (const s of [-1, 1]) { const x = s * (rw + .7);
    for (const [d, m] of [[0, 'dach'], [-.4, 'drewno']]) B.w(m, [[0, rk + d, rz + .9], [0, rk + d, zR(rk)], [x, ry(x) + d, zR(ry(x))], [x, ry(x) + d, rz + .9]]);
    B.belka('drewno', [0, rk - .2, rz + .9], [x, ry(x) - .2, rz + .9], .22, .55);
    B.w('kamien', [[s * rw, pl, z1 - 1], [s * rw, pl, rz], [s * rw, ry(rw) - .3, rz], [s * rw, ry(rw) - .3, zR(ry(rw)) - .5]]);
    B.blok('kamien', ...[s * rw, s * (rw - .9)].sort((a, c) => a - c), pl, ry(rw) - .4, rz - .5, rz + .25);
    for (const a of [1.75, 3.5]) B.belka('drewno', [s * a, pl, rz + .12], [s * a, ry(a) - .5, rz + .12], .2, .26);
  }
  B.w('szyba', [[-rw + .8, pl, rz], [rw - .8, pl, rz], [rw - .8, ry(rw - .8) - .4, rz], [0, rk - .4, rz], [-rw + .8, ry(rw - .8) - .4, rz]]);
  B.belka('drewno', [0, pl, rz + .12], [0, rk - .4, rz + .12], .26, .3); for (const y of [pl + 2.6, pl + 5.4, pl + 8.6]) { const x = Math.min(rw - .8, (rk - y) / sp - .4); B.belka('drewno', [-x, y, rz + .12], [x, y, rz + .12], .22, .24); }
  // --- pas okien jadalni, okna pokoi w cokole
  for (const s of [-1, 1]) for (const c of [9.6, 14.2, 18.8]) if (s < 0 || c < 18) okno(B, 'z', z1, s * c - 1.7, s * c + 1.7, pl + .9, gz - .9, 1, 2, 'szyba');
  hala(B); spa(B, okno); wiatrolap(B, gz - .9);
  // --- taras nad spa
  const tz = z1 + b.taras + 1; B.blok('beton', -L + 2, L - 2, pl - .45, pl - .05, z1, tz); B.w('drewno', [[-L + 2, pl, z1], [L - 2, pl, z1], [L - 2, pl, tz], [-L + 2, pl, tz]]);
  B.w('szkloP', [[-L + 2, pl, tz], [L - 2, pl, tz], [L - 2, pl + 1.1, tz], [-L + 2, pl + 1.1, tz]]); for (const [p, q] of [[z1, 14.7], [16.9, tz]]) B.w('szkloP', [[-L + 2, pl, p], [-L + 2, pl, q], [-L + 2, pl + 1.1, q], [-L + 2, pl + 1.1, p]]); // przerwa: wejście ze schodów
  B.belka('drewno', [-L + 2, pl + 1.12, tz], [L - 2, pl + 1.12, tz], .12, .08);
  // stoliki wzdłuż przeszkleń, bez leżaków
  for (const x of [-18.6, -15.8, -13, -10.2, 9.2, 12, 14.8]) stolik(B, x, pl, 14.25); for (const x of [-4.4, -1.5, 1.5, 4.4]) stolik(B, x, pl, 15.9);
  skrzydlo(B);
  // --- lukarny w połaci słonecznej i małe w północnej
  for (const x of [-19.5, -14.5, -9.8, 9.8, 14.5, 19.5]) lukarna(B, x, 8.4, 1.35, 1);
  for (const x of [-19.5, -14.5, -9.8, 9.8, 14.5, 19.5]) { const h = (v) => dach(v) + .12; B.w('szklo', [[x - 1.2, h(9.2), 9.2], [x + 1.2, h(9.2), 9.2], [x + 1.2, h(10.2), 10.2], [x - 1.2, h(10.2), 10.2]]); for (const [a, b] of [[[-1.2, 9.2], [1.2, 9.2]], [[-1.2, 10.2], [1.2, 10.2]], [[-1.2, 9.2], [-1.2, 10.2]], [[1.2, 9.2], [1.2, 10.2]]]) B.belka('cynk', [x + a[0], h(a[1]), a[1]], [x + b[0], h(b[1]), b[1]], .14, .16); } // okna połaciowe pokoi
  for (const x of [-15, -5, 5, 15]) lukarna(B, x, -5.4, 1, -1);
  // --- kominy
  for (const x of [-11, 12.5]) { B.blok('kamien', x - .9, x + .9, 2286, 2294.6, -1.4, .2); B.blok('beton', x - 1.1, x + 1.1, 2294.6, 2294.9, -1.6, .4); }
  // --- przeszklony szczyt od strony wieży
  okno(B, 'x', L, 1, 5, 2277.2, 2281.4, 1, 2); okno(B, 'x', L, 6.8, 9.6, 2269.2, 2273.2, 1, 1); okno(B, 'x', L, 2.5, 5.5, 2269.2, 2273.2, 1, 1);
  okno(B, 'x', -L, 6, 10, 2269.2, 2273.6, -1, 2);

  // --- wieża windowa
  const w = P.wieza, r = w.a / 2, c = w.u; const wl = (y) => r + (2296 - y) * .03;
  for (const [a, e] of [[[-1, 1], [1, 1]], [[1, 1], [1, -1]], [[1, -1], [-1, -1]], [[-1, -1], [-1, 1]]]) {
    const A = (s, y) => [c + s[0] * wl(y), y, s[1] * wl(y)]; B.w('kamien', [A(a, 2258), A(e, 2258), A(e, w.okap), A(a, w.okap)]);
    for (const [d, m] of [[0, 'dach'], [-.3, 'drewno']]) B.w(m, [[c + a[0] * 4.1, w.okap - .3 + d, a[1] * 4.1], [c + e[0] * 4.1, w.okap - .3 + d, e[1] * 4.1], [c, w.szczyt + d, 0]]);
  }
  okno(B, 'z', r + .1, c - 1.1, c + 1.1, 2287.5, 2291, 1, 1); okno(B, 'x', c + r + .02, -2.4, 0, 2293.5, 2295.4, 1, 1); okno(B, 'z', r + .35, c - .5, c + .5, 2279, 2285, 1, 0);
  B.belka('stal', [c, w.szczyt, 0], [c, w.szczyt + .7, 0], .1);
}
function lukarna(B, x, zf, hw, zn) {
  const yb = dach(zf), yo = yb + (hw > 1.2 ? 2.4 : 1.7), yk = yo + hw * 1.45, cof = (y) => (zn > 0 ? P.bud.kalenicaV + (P.bud.kalenica - y) / P.bud.spadSW : P.bud.kalenicaV - (P.bud.kalenica - y) / P.bud.spadNE);
  B.w('kamien', [[x - hw, yb - .4, zf], [x + hw, yb - .4, zf], [x + hw, yo, zf], [x, yk, zf], [x - hw, yo, zf]]);
  okno(B, 'z', zf, x - hw + .32, x + hw - .32, yb + .5, yo - .1, zn, 1);
  for (const s of [-1, 1]) { const e = hw + .35, ye = yo - .35 * 1.45; B.w('dach', [[x + s * hw, yb - .4, zf], [x + s * hw, yo, zf], [x + s * hw, yo, cof(yo)]]);
    B.w('dach', [[x, yk, zf + zn * .5], [x, yk, cof(yk)], [x + s * e, ye, cof(ye)], [x + s * e, ye, zf + zn * .5]]); B.belka('drewno', [x, yk - .12, zf + zn * .5], [x + s * e, ye - .12, zf + zn * .5], .12, .28); }
}

function galeria(B, wys) {
  B.swiat(); const g = P.galeria, p = g.pkt, od = [0]; for (let i = 1; i < p.length; i++) od.push(od[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  const L = od.at(-1), H = (s) => g.h0 + (g.h1 - g.h0) * s / L, w = g.szer / 2;
  const nrm = p.map((_, i) => { const a = p[Math.max(i - 1, 0)], b = p[Math.min(i + 1, p.length - 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[1] - a[1]) / d, -(b[0] - a[0]) / d]; });
  const pt = (i, f, bok, h) => { const x = p[i][0] + (p[i + 1][0] - p[i][0]) * f, y = p[i][1] + (p[i + 1][1] - p[i][1]) * f, nx = nrm[i][0] * (1 - f) + nrm[i + 1][0] * f, ny = nrm[i][1] * (1 - f) + nrm[i + 1][1] * f, s = od[i] + (od[i + 1] - od[i]) * f; return [x + nx * bok, H(s) + h, -(y + ny * bok)]; };
  for (let i = 0; i < p.length - 1; i++) { const q = (m, a, b) => B.w(m, [pt(i, 0, ...a), pt(i, 1, ...a), pt(i, 1, ...b), pt(i, 0, ...b)]);
    q('drewno', [-w, 0], [w, 0]); q('stal', [-w, -.45], [w, -.45]); for (const s of [-1, 1]) { q('cynk', [s * (w + .05), -.5], [s * (w + .05), .12]); q('szkloP', [s * w, .12], [s * w, 2.5]); q('cynk', [0, 3.15], [s * (w + .35), 2.45]); q('drewno', [0, 3.02], [s * (w + .2), 2.4]); q('stal', [s * w, 1.05], [s * w, 1.12]); }
    const n = Math.round((od[i + 1] - od[i]) / 2.2);
    for (let j = 0; j <= n; j++) { const f = j / n; for (const s of [-1, 1]) { B.belka('drewno', pt(i, f, s * w, -.3), pt(i, f, s * w, 2.5), .14, .2); B.belka('drewno', pt(i, f, s * w, 2.45), pt(i, f, 0, 3.05), .14, .2); } } }
  for (let s = 9; s < L - 4; s += 11) { let i = 0; while (od[i + 1] < s) i++; const f = (s - od[i]) / (od[i + 1] - od[i]); for (const b of [-1, 1]) { const a = pt(i, f, b * 1.1, -.4), e = pt(i, f, b * 2.4, 0), gr = wys(e[0], -e[2]); if (gr < a[1]) B.belka('stal', a, [e[0], gr - 1, e[2]], .28, .28, true); } }
}

function ladowisko(B, wys, m) {
  const l = P.ladowisko, X = l.x, Z = -l.y; B.swiat(); const T = (y) => new THREE.Matrix4().makeTranslation(X, y, Z);
  B.geo('beton', new THREE.CylinderGeometry(l.r, l.r - .5, .5, 64), T(l.h - .28)); B.geo('stal', new THREE.CylinderGeometry(l.r - .6, 6, 1.6, 48), T(l.h - 1.3));
  const n = 24; for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI, b = (i + 1) / n * 2 * Math.PI, q = (r, y, t) => [X + r * Math.cos(t), y, Z + r * Math.sin(t)];
    B.belka('stal', q(l.r - .3, l.h - .35, a), q(l.r + 1.6, l.h + .05, a), .1); B.belka('stal', q(l.r + 1.6, l.h + .05, a), q(l.r + 1.6, l.h + .05, b), .08); for (const r of [.4, .8, 1.2]) B.belka('stal', q(l.r + r, l.h - .33 + r * .24, a), q(l.r + r, l.h - .33 + r * .24, b), .035);
    B.geo('lampa', new THREE.SphereGeometry(.16, 8, 6), new THREE.Matrix4().makeTranslation(...q(l.r - .35, l.h + .08, a)));
    if (i % 3 === 0) { const g = q(8.2, 0, a), h = wys(g[0], -g[2]); B.belka('stal', q(11.5, l.h - .8, a), [g[0], Math.min(h, l.h - 2) - 1, g[2]], .42, .42, true); } }
  B.geo('kamien', new THREE.CylinderGeometry(3.6, 4.6, 16, 20), T(l.h - 9.6));
  const c = kanwa(1024, (g) => { g.fillStyle = '#3a3d3f'; g.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 30000; i++) { g.fillStyle = `rgba(${los() < .5 ? '0,0,0' : '255,255,255'},${los() * .07})`; g.fillRect(los() * 1024, los() * 1024, 2, 2); }
    g.translate(512, 512); g.strokeStyle = '#f3f1ea'; g.lineWidth = 12; g.beginPath(); g.arc(0, 0, 486, 0, 7); g.stroke(); g.strokeStyle = '#f2c200'; g.lineWidth = 26; g.beginPath(); g.arc(0, 0, 330, 0, 7); g.stroke();
    g.rotate(-.45); g.fillStyle = '#c4161c'; g.fillRect(-190, -68, 380, 136); g.fillRect(-68, -190, 136, 380); g.fillStyle = '#fff'; g.fillRect(-98, -130, 42, 260); g.fillRect(56, -130, 42, 260); g.fillRect(-60, -22, 120, 44); g.font = '700 70px sans-serif'; g.textAlign = 'center'; g.fillText('7 t', 0, 275); });
  const d = new THREE.Mesh(new THREE.CircleGeometry(l.r - .05, 64).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: tex(c), roughness: .85 })); d.position.set(X, l.h + .01, Z); d.receiveShadow = true; return d;
}

function stacja(B, s, dolna) { // X = ku wylotowi liny, Z = w poprzek; hala peronowa, dok na dwa wagoniki i maszynownia
  B.uklad(s.x, s.y, s.d); const L = s.dl / 2, w = s.szer / 2, f = s.podloga, o = s.okap, k = s.kalenica, sp = (k - o) / w, e = w + 1, ye = o - sp, bz = f - (dolna ? 7 : 20), tor = P.lina.rozstaw / 2, dok = L - 9.2, pit = f - (dolna ? 1.6 : 4.6), ry = (z) => k - Math.abs(z) * sp;
  const x0 = -L - .7, x1 = L + 2;
  for (const [d, m] of [[0, 'dach'], [-.4, 'drewno']]) for (const q of [-1, 1]) B.w(m, [[x0, k + d, 0], [x1, k + d, 0], [x1, ye + d, q * e], [x0, ye + d, q * e]]);
  B.belka('cynk', [x0, k + .08, 0], [x1, k + .08, 0], .7, .3);
  for (const q of [-1, 1]) {
    for (const x of [x0, x1]) B.belka('drewno', [x, k - .2, 0], [x, ye - .2, q * e], .24, .6); B.belka('cynk', [x0, ye - .1, q * (e + .1)], [x1, ye - .1, q * (e + .1)], .25, .3);
    for (let x = -L + 2.2; x < L - 1; x += 3.1) { const p = (z, dy) => [z * q, ry(z) + dy]; const [za, ya] = p(2.2, .1), [zb, yb] = p(4.4, .1); B.w('szklo', [[x, ya, za], [x + 1.6, ya, za], [x + 1.6, yb, zb], [x, yb, zb]]); for (const c of [x, x + 1.6]) B.belka('cynk', [c, ya + .04, za], [c, yb + .04, zb], .12); } // świetliki
    // ściany boczne: kamienny cokół, filary i szyby od podłogi po okap
    B.w('kamien', [[-L, f + .9, q * w], [L, f + .9, q * w], [L, bz, q * (w + 1.8)], [-L, bz, q * (w + 1.8)]]); B.blok('beton', -L, L, f + .9, f + 1.05, ...[q * (w - .3), q * (w + .2)].sort((i, j) => i - j));
    const n = Math.round(s.dl / 3.6), b = s.dl / n; for (let i = 0; i <= n; i++) { const x = -L + i * b, g = i === 0 || i === n ? .9 : .4; B.blok('kamien', Math.max(x - g, -L), Math.min(x + g, L), f + .9, o - .1, ...[q * (w - .5), q * (w + .12)].sort((a, c) => a - c)); B.belka('drewno', [x, o - 1.6, q * (w + .1)], [x, ye + .1, q * (e - .15)], .2, .24); }
    B.w('szyba', [[-L, f + 1.05, q * (w - .1)], [L, f + 1.05, q * (w - .1)], [L, o - .1, q * (w - .1)], [-L, o - .1, q * (w - .1)]]); for (let i = 0; i < n; i++) for (const c of [1 / 3, 2 / 3]) B.belka('drewno', [-L + (i + c) * b, f + 1.05, q * (w - .08)], [-L + (i + c) * b, o - .1, q * (w - .08)], .1, .14);
    B.belka('drewno', [-L, o - .15, q * w], [L, o - .15, q * w], .5, .35);
    // portal wylotowy: narożniki z kamienia i drewniane zastrzały
    B.blok('kamien', L - 1, L + .5, bz, o - .2, ...[q * (w - .9), q * (w + .5)].sort((a, c) => a - c)); B.belka('drewno', [L + .3, o - 2.6, q * (w - .5)], [L + .3, ry(tor + 2.1) - .3, q * (tor + 2.1)], .34, .34);
  }
  // tylna ściana z bramą na łącznik
  B.w('kamien', [[-L, bz, -w - 1.8], [-L, bz, w + 1.8], [-L, f + .9, w], [-L, o, w], [-L, k - .4, 0], [-L, o, -w], [-L, f + .9, -w]]); B.w('tynk', [[-L + .06, f, -w + .4], [-L + .06, f, w - .4], [-L + .06, o, w - .4], [-L + .06, k - .5, 0], [-L + .06, o, -w + .4]]); B.blok('zar', -L + .06, -L + .1, f, f + 2.5, -1.3, 1.3); B.blok('drewno', -L + .06, -L + .2, f + 2.5, f + 2.8, -1.6, 1.6);
  // więźba widoczna z peronu i przez szyby
  for (let x = -L + 2.5; x < L; x += 4) { const h = k - 2.1, z = (k - h) / sp; for (const q of [-1, 1]) B.belka('drewno', [x, k - .7, 0], [x, o - .3, q * (w - .3)], .24, .34); B.belka('drewno', [x, h, -z], [x, h, z], .22, .28); }
  // peron: podłoga z dwiema wnękami, w które wjeżdżają wagoniki
  const pod = (a, b, c, d) => B.blok('plytki', a, b, f - .3, f, c, d); pod(-L, dok, -w, w); for (const [c, d] of [[-tor + 1.75, tor - 1.75], [tor + 1.75, w], [-w, -tor - 1.75]]) pod(dok, L, c, d);
  B.w('beton', [[dok, pit, -w], [L, pit, -w], [L, pit, w], [dok, pit, w]]); B.w('beton', [[dok, pit, -w], [dok, pit, w], [dok, f, w], [dok, f, -w]]); B.w('kamien', [[L + .02, bz, -w - 1.8], [L + .02, bz, w + 1.8], [L + .02, pit, w + .4], [L + .02, pit, -w - .4]]);
  for (const [c, d] of [[-tor + 1.75, tor - 1.75], [tor + 1.75, w - .9], [-w + .9, -tor - 1.75]]) { B.w('beton', [[L - .05, pit, c], [L - .05, pit, d], [L - .05, f, d], [L - .05, f, c]]); B.w('szkloP', [[L - .2, f, c], [L - .2, f, d], [L - .2, f + 1.15, d], [L - .2, f + 1.15, c]]); B.belka('stal', [L - .2, f + 1.15, c], [L - .2, f + 1.15, d], .08); for (const z of [c, d]) if (Math.abs(z) < w - 1) B.belka('czerwony', [dok + .3, f + .02, z], [L, f + .02, z], .16, .06); }
  // szyny nośne z siodłami lin i koła zwrotne
  for (const z of [-tor, tor]) { const y = P.lina[dolna ? 'a' : 'b'][2], nach = dolna ? .22 : -.46, yx = (x) => y + (x - (L - 6)) * nach; B.belka('stal', [dok - 1, yx(L - 6) + .35, z], [L - 6, yx(L - 6) + .35, z], .3, .4); for (const q of [-.75, .75]) B.belka('stal', [L - 6, yx(L - 6) + .4, z + q], [x1 - .4, yx(x1 - .4) + .4, z + q], .16, .3); for (const x of [dok + .5, L - 5, L - .3]) { const h = yx(Math.max(x, L - 6)) + .5, t = ry(z) - .5; for (const q of [-.75, .75]) if (t > h) B.belka('stal', [x, h, z + q], [x, t, z + q * .9], .12); B.belka('stal', [x, h, z - .8], [x, h, z + .8], .18); }
    for (let i = 0; i < 5; i++) B.geo('cynk', new THREE.CylinderGeometry(.22, .22, .12, 12).rotateX(Math.PI / 2), new THREE.Matrix4().makeTranslation(L - 1 + i * .55, yx(L - 1 + i * .55) - 1.15, z)); }
  const kx = -L + (dolna ? 5 : 3.2), kr = 1.7, ky = f + 2.3; B.geo('zolty', new THREE.TorusGeometry(kr, .16, 10, 40), new THREE.Matrix4().makeTranslation(kx, ky, -w + 2.2)); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; B.belka('zolty', [kx, ky, -w + 2.2], [kx + Math.cos(a) * kr, ky + Math.sin(a) * kr, -w + 2.2], .14); } B.geo('stal', new THREE.CylinderGeometry(.3, .3, 1.4, 16).rotateX(Math.PI / 2), new THREE.Matrix4().makeTranslation(kx, ky, -w + 2.2)); B.blok('stal', kx - 1.4, kx + 1.4, f, f + .6, -w + 1.5, -w + 2.9); B.blok('czerwony', kx + 2, kx + 3.8, f, f + 1.3, -w + 1.4, -w + 2.8);
  // kabina maszynisty, ławki, światło
  B.blok('drewno', kx - 1.2, kx + 1.6, f, f + 1, w - 3.2, w - .9); B.blok('szyba', kx - 1.2, kx + 1.6, f + 1, f + 2.4, w - 3.2, w - .9); B.blok('drewno', kx - 1.35, kx + 1.75, f + 2.4, f + 2.55, w - 3.35, w - .75); for (const x of [dok - 2.6, dok - 5]) if (x > kx + 4 || dolna) { B.blok('drewno', x - .9, x + .9, f + .42, f + .5, -.25, .25); B.blok('stal', x - .7, x - .6, f, f + .42, -.2, .2); B.blok('stal', x + .6, x + .7, f, f + .42, -.2, .2); }
  for (let x = -L + 2.5; x < L - 1; x += 4) B.geo('zar', new THREE.SphereGeometry(.2, 12, 9), new THREE.Matrix4().makeTranslation(x, k - 2.5, 0));
  // przeszklony szczyt nad wylotem
  const yb = P.lina[dolna ? 'a' : 'b'][2] + (dolna ? 2.6 : .9), pol = (k - yb) / sp - .4; B.w('szyba', [[L, yb, -pol], [L, yb, pol], [L, k - .5, 0]]); B.belka('drewno', [L + .1, yb, -pol - .4], [L + .1, yb, pol + .4], .4, .5); for (const z of [-pol / 2, 0, pol / 2]) B.belka('drewno', [L + .05, yb, z], [L + .05, ry(z) - .4, z], .16, .2);
  if (!dolna) { // szklany łącznik ze schroniskiem
    const a = -L - 4.6, g = f + 2.9, j = f + 4.5, c = 3.4; for (const q of [-1, 1]) { B.w('kamien', [[a, f - .2, q * c], [-L, f - .2, q * c], [-L, bz, q * (c + .8)], [a, bz, q * (c + .8)]]); B.w('szyba', [[a, f, q * c], [-L, f, q * c], [-L, g, q * c], [a, g, q * c]]); for (const [d, m] of [[0, 'cynk'], [-.15, 'drewno']]) B.w(m, [[a, j + d, 0], [-L, j + d, 0], [-L, g + d - .1, q * (c + .4)], [a, g + d - .1, q * (c + .4)]]); for (let x = a + .3; x < -L; x += 1.4) B.belka('drewno', [x, f, q * c], [x, g, q * c], .16, .2); }
    B.blok('drewno', a, -L, f - .25, f, -c, c); B.geo('zar', new THREE.SphereGeometry(.18, 12, 9), new THREE.Matrix4().makeTranslation((a - L) / 2, j - .6, 0));
    for (const x of [a + .5, -L - .35]) { B.blok('szyba', x - .03, x + .03, f, g, -c, c); B.blok('drewno', x - .1, x + .1, g - .1, g + .1, -c, c); for (const z of [-1.3, 0, 1.3]) B.blok('drewno', x - .07, x + .07, f, g, z - .06, z + .06); } // wiatrołap: dwie pary drzwi
  } else { // wspólny peron istniejącej kolei Gąsienicowej, pod tym samym dachem z drewna
    const z1 = -w - 9.5, h = o - .6; B.w('dach', [[-12, h, -w], [5, h, -w], [5, h - 2, z1], [-12, h - 2, z1]]); B.w('drewno', [[-12, h - .3, -w], [5, h - .3, -w], [5, h - 2.3, z1], [-12, h - 2.3, z1]]); B.belka('drewno', [-12, h - 2.2, z1], [5, h - 2.2, z1], .3, .5); for (const x of [-11.5, -6.2, -.8, 4.5]) { B.belka('drewno', [x, f - .4, z1 + .6], [x, h - 2.1, z1 + .6], .34); B.blok('kamien', x - .45, x + .45, f - 2.5, f + .7, z1 + .15, z1 + 1.05); } B.blok('beton', -12, 5, f - 2.5, f - .3, z1 + .4, -w);
  }
}
export function szyld(s, dolna) { // napis na belce nad wylotem i na dachu od strony widoku
  const c = kanwa(1024, (g) => { g.fillStyle = '#2b1c10'; g.fillRect(0, 0, 1024, 1024); g.fillStyle = '#f3ead8'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '600 ' + (dolna ? 88 : 100) + 'px Archivo, sans-serif'; g.setTransform(1, 0, 0, 9, 0, 0); g.setTransform(1, 0, 0, 8.6, 0, 0); g.fillText(s.napis, 512, 66, 960); });
  const y = P.lina[dolna ? 'a' : 'b'][2] + (dolna ? 2.6 : .9), o = new THREE.Mesh(new THREE.PlaneGeometry(dolna ? 8.6 : 6.4, dolna ? 1 : .74), new THREE.MeshStandardMaterial({ map: tex(c), roughness: .8 })), L = s.dl / 2 + .42; o.position.set(s.x + s.d[0] * L, y, -(s.y + s.d[1] * L)); o.rotation.y = Math.atan2(s.d[0], -s.d[1]); return o;
}

// --- wagonik
function wagonik(m) {
  const B = new Budowa(m), h = -5.6; B.belka('stal', [-1.7, 0, 0], [1.7, 0, 0], .35, .5); for (const x of [-1.5, -.5, .5, 1.5]) B.geo('cynk', new THREE.CylinderGeometry(.28, .28, .16, 14).rotateX(Math.PI / 2), new THREE.Matrix4().makeTranslation(x, .22, 0));
  B.belka('stal', [0, 0, .3], [0, -2.7, .3], .3); for (const s of [-1, 1]) B.belka('stal', [0, -1.6, .2], [s * 1.8, -2.75, 0], .16);
  B.blok('czerwony', -2.6, 2.6, h, h + 1.05, -1.5, 1.5); B.blok('bialy', -2.6, 2.6, h + 1.05, h + 1.2, -1.52, 1.52); B.blok('szklo', -2.55, 2.55, h + 1.2, h + 2.45, -1.45, 1.45); B.blok('czerwony', -2.6, 2.6, h + 2.45, h + 2.85, -1.5, 1.5);
  for (const x of [-2.56, -.9, .9, 2.56]) for (const z of [-1.47, 1.47]) B.belka('czerwony', [x, h + 1, z], [x, h + 2.5, z], .12); return B.gotowe();
}
function smiglowiec(m) { // sylwetka W-3A Sokół w barwach ratunkowych
  const B = new Budowa(m), S = (mat, r, sx, sy, sz, x, y, z = 0) => B.geo(mat, new THREE.SphereGeometry(r, 28, 18), new THREE.Matrix4().makeScale(sx, sy, sz).setPosition(x, y, z));
  S('czerwony', 1, 4.5, 1.18, 1.12, .6, 1.75); S('bialy', 1, 4.1, .55, 1.16, .5, 1.5); S('szklo', 1, 1.5, .86, .96, 3.65, 1.95); S('czerwony', 1, 3, .62, .72, -.4, 2.95);
  for (const s of [-1, 1]) for (const x of [-.8, .5, 1.8]) B.geo('szklo', new THREE.BoxGeometry(.85, .6, .05), new THREE.Matrix4().makeTranslation(x, 2.15, s * 1.08));
  B.geo('czerwony', new THREE.CylinderGeometry(.2, .62, 7, 16).rotateZ(Math.PI / 2), new THREE.Matrix4().makeTranslation(-6.2, 2.25, 0)); B.w('bialy', [[-9.2, 2.1, 0], [-8.2, 2.2, 0], [-9.7, 4.4, 0], [-10.6, 4.4, 0]]); B.blok('czerwony', -8.4, -7.6, 2.15, 2.25, -1.5, 1.5);
  for (const [x, z] of [[3, 0], [-1.2, 1.35], [-1.2, -1.35]]) { B.belka('stal', [x, 1, z * .8], [x, .35, z], .12); B.geo('stal', new THREE.CylinderGeometry(.35, .35, .25, 16).rotateX(Math.PI / 2), new THREE.Matrix4().makeTranslation(x, .35, z)); }
  B.belka('stal', [0, 3.3, 0], [0, 4.05, 0], .35, .35, true); const G = B.gotowe(); const R = new THREE.Group(), lm = new THREE.MeshStandardMaterial({ color: 0x1c1c1c, roughness: .6 });
  for (let i = 0; i < 4; i++) { const o = new THREE.Mesh(new THREE.BoxGeometry(7.6, .05, .42).translate(3.95, 0, 0), lm); o.rotation.y = i * Math.PI / 2; o.castShadow = true; R.add(o); } R.position.y = 4.05; G.add(R);
  const Rt = new THREE.Group(); for (let i = 0; i < 3; i++) { const o = new THREE.Mesh(new THREE.BoxGeometry(1.4, .16, .04).translate(.7, 0, 0), lm); o.rotation.z = i * 2.094; Rt.add(o); } Rt.position.set(-10.1, 4.2, .25); G.add(Rt); G.userData = { R, Rt }; return G;
}

export function zbuduj(teren, osm) {
  const m = materialy(), B = new Budowa(m), G = new THREE.Group(), { wys } = teren;
  schronisko(B); B.uklad(P.bud.x, P.bud.y, P.bud.u); slonce(B, 'z', 0, P.bud.v1 + 1.78, 2283.3, 2.7, 11, .14); apartamenty(B); restauracja(B); schody(B, wys); galeria(B, wys); G.add(ladowisko(B, wys, m)); stacja(B, P.stacjaG, false); stacja(B, P.stacjaD, true); G.add(szyld(P.stacjaG, false), szyld(P.stacjaD, true));
  // --- istniejące budynki z OpenStreetMap
  B.swiat(); for (const p of osm.buildings) { const q = p.slice(0, -1); let g0 = 1e9, g1 = 0; for (const a of q) { const h = wys(...a); g0 = Math.min(g0, h); g1 = Math.max(g1, h); }
    let pole = 0; q.forEach((a, i) => { const b = q[(i + 1) % q.length]; pole += a[0] * b[1] - b[0] * a[1]; }); const h = g1 + (Math.abs(pole) > 900 ? 8 : 4.5);
    q.forEach((a, i) => { const b = q[(i + 1) % q.length]; B.w('kamien', [[a[0], g0 - 2, -a[1]], [b[0], g0 - 2, -b[1]], [b[0], h, -b[1]], [a[0], h, -a[1]]]); });
    const sh = new THREE.ShapeGeometry(new THREE.Shape(q.map((a) => new THREE.Vector2(...a)))).rotateX(-Math.PI / 2); B.geo('cynk', sh, new THREE.Matrix4().makeTranslation(0, h, 0)); }
  // --- istniejąca kolej krzesełkowa Gąsienicowa (OSM) : podpory i liny
  const gas = osm.lines.find((l) => l.id === 32130815).p.map(([x, y], i, a) => V(x, wys(x, y) + (i === 0 || i === a.length - 1 ? 5 : 10), -y)), dir = gas.at(-1).clone().sub(gas[0]).setY(0).normalize(), bok = V(-dir.z, 0, dir.x);
  gas.forEach((p, i) => { if (!i || i === gas.length - 1) return; B.belka('cynk', [p.x, p.y - 13, p.z], [p.x, p.y + .4, p.z], .7, .7, true); const a = p.clone().addScaledVector(bok, 3.2), b = p.clone().addScaledVector(bok, -3.2); B.belka('cynk', a.toArray(), b.toArray(), .35, .4); });
  const lm = new THREE.LineBasicMaterial({ color: 0x17191a }), linia = (pts) => G.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), lm)), tory = [];
  for (const s of [-1, 1]) { const pts = []; for (let i = 0; i < gas.length - 1; i++) for (let j = 0; j < 8; j++) { const f = j / 8, q = gas[i].clone().lerp(gas[i + 1], f); q.y -= 4 * 2 * f * (1 - f); q.addScaledVector(bok, 3 * s); pts.push(q); } pts.push(gas.at(-1).clone().addScaledVector(bok, 3 * s)); linia(pts); tory.push(new THREE.CatmullRomCurve3(pts, false, 'centripetal')); }
  for (const t of tory) t.arcLengthDivisions = 600;
  // --- nowa kolej linowa
  const { a, b, rozstaw } = P.lina, D = Math.hypot(b[0] - a[0], b[1] - a[1]), nb = [(b[1] - a[1]) / D, -(b[0] - a[0]) / D];
  const lpt = (t, s, dx = 0, dy = 0) => { const q = linaPkt(t), o = s * rozstaw / 2 + dx; return V(q[0] + nb[0] * o, q[2] + dy, -(q[1] + nb[1] * o)); };
  for (const s of [-1, 1]) for (const [dx, dy] of [[-.35, 0], [.35, 0], [0, -1.1]]) { const pts = []; for (let i = 0; i <= 240; i++) pts.push(lpt(i / 240, s, dx, dy)); linia(pts); const c = new THREE.CatmullRomCurve3(pts); c.arcLengthDivisions = 10; G.add(new THREE.Mesh(new THREE.TubeGeometry(c, 480, dy ? .03 : .05, 5), m.stal)); }
  const glowna = B.gotowe(); G.add(glowna); const PB = new Budowa(m); PB.uklad(P.bud.x, P.bud.y, P.bud.u); pokoj(PB); const pok = PB.gotowe(); pok.visible = false; G.add(pok);
  const wag = [wagonik(m), wagonik(m)], obr = Math.atan2(b[1] - a[1], b[0] - a[0]); wag.forEach((w) => { w.rotation.y = obr; G.add(w); });
  const ustawWagoniki = (t) => { t = Math.min(Math.max(t, 0), 1); wag[0].position.copy(lpt(t, -1)); wag[1].position.copy(lpt(1 - t, 1)); };
  // --- krzesełka
  const KB = new Budowa(m); KB.belka('stal', [0, 0, 0], [0, -2.6, 0], .1); KB.blok('czerwony', -.25, .25, -3.1, -3, -1.05, 1.05); KB.blok('czerwony', -.3, -.22, -3.1, -2.4, -1.05, 1.05); const kg = KB.gotowe(), ile = 64, krz = kg.children.map((o) => { const i = new THREE.InstancedMesh(o.geometry, o.material, ile); i.frustumCulled = false; G.add(i); return i; });
  const mt = new THREE.Matrix4(), kr = new THREE.Matrix4().makeRotationY(Math.atan2(-dir.z, dir.x));
  const ustawKrzesla = (s) => { for (let i = 0; i < ile; i++) { const t = tory[i % 2], f = ((i / ile + s / tory[0].getLength()) % 1 + 1) % 1, p = t.getPointAt(i % 2 ? f : 1 - f); mt.copy(kr).setPosition(p); for (const k of krz) k.setMatrixAt(i, mt); } for (const k of krz) k.instanceMatrix.needsUpdate = true; };
  // --- ludzie dla skali
  const bt = P.bud, LB = new Budowa(m), tk = ['tkA', 'tkB', 'tkC', 'zolty', 'listki', 'len']; LB.swiat();
  for (let i = 0; i < 44; i++) { let x, y, h; if (i < 24) { const n = i < 12, u = n ? -18 + los() * 37 : 24 + los() * 13, v = n ? 17.3 + los() * 1.2 : 21.4 + los() * .7; x = bt.x + bt.u[0] * u + bt.u[1] * v; y = bt.y + bt.u[1] * u - bt.u[0] * v; h = bt.p3; } else if (i < 32) { x = -3 + los() * 6; y = -4 + los() * 5; h = wys(x, y); } else if (i < 38) { x = 36.5 + los() * 2.5; y = -3 + los() * 3; h = P.ladowisko.h; } else { x = -935 + los() * 40; y = 1822 + los() * 14; h = wys(x, y); } osoba(LB, tk[los() * 6 | 0], x, h, -y, los() * 6); } G.add(LB.gotowe());
  // --- głazy przy szczycie, kosodrzewina i świerki przy dolnej stacji
  const gg = new THREE.IcosahedronGeometry(1, 1), gp = gg.attributes.position; for (let i = 0; i < gp.count; i++) { const v = V().fromBufferAttribute(gp, i), f = .78 + .4 * Math.abs(Math.sin(v.x * 9.1 + v.y * 5.3 + v.z * 7.7)); gp.setXYZ(i, v.x * f, v.y * f * .72, v.z * f); } gg.computeVertexNormals();
  const gl = new THREE.InstancedMesh(gg, new THREE.MeshStandardMaterial({ roughness: 1, flatShading: true, bumpMap: m.kamien.bumpMap }), 2600), e = new THREE.Euler(), qn = new THREE.Quaternion(); let n = 0;
  for (let i = 0; i < 9000 && n < 2600; i++) { const x = -150 + los() * 300, y = -150 + los() * 300, dx = x - bt.x, dy = y - bt.y, u = dx * bt.u[0] + dy * bt.u[1], v = dx * bt.u[1] - dy * bt.u[0]; if ((u > -33 && u < 45 && v > -11 && v < 34) || (u > 41 && u < 67 && v > 8 && v < 31) || (u > -17 && u < 8 && v < -18 && v > -34)) continue; if (x > -16 && x < 32 && y > -50 && y < -18) continue; if (Math.hypot(x - 48, y - 3) < 17 || Math.hypot(x + 66, y - 72) < 26) continue; if (P.schody.pkt.some((p) => Math.hypot(p[0] - x, p[1] - y) < 2.6)) continue; const h = wys(x, y), st = Math.hypot(wys(x + 1, y) - h, wys(x, y + 1) - h); if (st > 1.3) continue;
    const r = .2 + Math.pow(los(), 4) * 1.2; mt.compose(V(x, h + r * .1, -y), qn.setFromEuler(e.set(los() * 6, los() * 6, los() * .5)), V(r, r, r * (.7 + los() * .6))); gl.setMatrixAt(n, mt); const c = .15 + los() * .15; gl.setColorAt(n++, new THREE.Color(c * 1.06, c, c * .86)); } gl.count = n; gl.castShadow = gl.receiveShadow = true; G.add(gl);
  const kg2 = new THREE.IcosahedronGeometry(1, 3); kg2.deleteAttribute('uv'); kg2.deleteAttribute('normal'); const kk = mergeVertices(kg2), kp = kk.attributes.position;
  for (let i = 0; i < kp.count; i++) { const v = V().fromBufferAttribute(kp, i), f = .74 + .3 * Math.abs(Math.sin(v.x * 7.3 + v.z * 4.1) * Math.cos(v.y * 6.7 - v.z * 5.2)) + .12 * Math.sin(v.x * 19 + v.y * 23 + v.z * 17); kp.setXYZ(i, v.x * f, v.y * f * .8, v.z * f); } kk.computeVertexNormals();
  const krzew = new THREE.InstancedMesh(kk, new THREE.MeshStandardMaterial({ roughness: 1 }), 7000), sw = new THREE.InstancedMesh(stozek(), new THREE.MeshStandardMaterial({ roughness: 1 }), 260); let nk = 0, ns = 0;
  for (let i = 0; i < 90000 && nk < 7000; i++) { const x = -1160 + los() * 496, y = 1608 + los() * 496, [cr, cg, cb] = teren.kolorDol(x, y); if (cg < cr * .99 || cr + cg + cb > 300) continue; const dx = x - P.stacjaD.x, dy = y - P.stacjaD.y; if (Math.hypot(dx, dy) < 30) continue; const h = wys(x, y), r = .55 + los() * .95; mt.compose(V(x, h + r * .25, -y), qn.setFromEuler(e.set(0, los() * 6, 0)), V(r * 1.3, r, r * 1.3)); krzew.setMatrixAt(nk, mt); const c = .75 + los() * .5; krzew.setColorAt(nk++, new THREE.Color(.075 * c, .115 * c, .045 * c));
    if (ns < 260 && los() < .05 && h < 1625) { const s = 3 + los() * 5; mt.compose(V(x, h - .3, -y), qn, V(s * .3, s, s * .3)); sw.setMatrixAt(ns, mt); sw.setColorAt(ns++, new THREE.Color(.045 * c, .08 * c, .04 * c)); } }
  krzew.count = nk; sw.count = ns; for (const o of [krzew, sw]) { o.castShadow = o.receiveShadow = true; G.add(o); }
  const lp = []; for (let a = 4; a < schodyBieg.L; a += 8) { const [x, y, h] = schodyBieg.pt(a); lp.push(V(x, h + 1.3, -y)); }
  const lampki = new THREE.Points(new THREE.BufferGeometry().setFromPoints(lp), new THREE.PointsMaterial({ color: 0xffc46b, size: 3.2, sizeAttenuation: false, fog: false, toneMapped: false })); G.add(lampki);
  const heli = smiglowiec(m); G.add(heli); ustawWagoniki(.004); ustawKrzesla(0);
  return { G, m, glowna, pok, heli, lampki, ustawWagoniki, ustawKrzesla, krzewy: [krzew, sw, gl] };
}
function stozek() { const p = []; for (let k = 0; k < 4; k++) { const g = new THREE.ConeGeometry(1 - k * .22, .42, 9).toNonIndexed().translate(0, .24 + k * .2, 0); p.push(...g.attributes.position.array); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); return g; }
