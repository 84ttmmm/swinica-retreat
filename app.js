// SCENA: światło, niebo, kamera, przelot drona i przyciski
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { P, linaDl, budXY, domXY, domUV } from './projekt.js';
import { wczytajTeren, uni } from './teren.js';
import { zbuduj } from './budynek.js';
import { sytuacja, rzuty, przekroj, dane } from './plan.js';

const $ = (s) => document.querySelector(s), W = (x, y, h) => new THREE.Vector3(x, h, -y);
const render = new URLSearchParams(location.search).has('render');
const R = new THREE.WebGLRenderer({ canvas: $('#scena'), antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: render });
R.toneMapping = THREE.ACESFilmicToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
const tel = Math.min(innerWidth, innerHeight) < 600; let dpr = render ? 1 : Math.min(devicePixelRatio, tel ? 1.5 : 2);
const S = new THREE.Scene(), K = new THREE.PerspectiveCamera(42, 1, .5, 60000); S.fog = new THREE.FogExp2(0xffffff, .00003);
const C = new OrbitControls(K, R.domElement); Object.assign(C, { enableDamping: true, dampingFactor: .06, maxDistance: 5000, minDistance: 3, maxPolarAngle: 1.62, zoomSpeed: .8 });

// --- niebo: gradient, słońce i chmury liczone w shaderze
const nieboU = { uS: { value: new THREE.Vector3() }, uG: { value: new THREE.Color() }, uH: { value: new THREE.Color() }, uL: { value: new THREE.Color() }, uN: { value: 0 }, uT: { value: 0 }, uC: { value: .5 } };
const niebo = new THREE.Mesh(new THREE.SphereGeometry(50000, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: nieboU,
  vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec3 d;uniform vec3 uS,uG,uH,uL;uniform float uN,uT,uC;
  float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1)),f.x),f.y);}
  float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
  void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(uH,uG,pow(y,.48));float s=max(dot(v,uS),0.);
  c+=uL*(pow(s,900.)*14.+pow(s,60.)*.32+pow(s,6.)*.16);
  if(v.y>.015){vec2 p=v.xz/(v.y+.13)*1.5+uT*.004;float f=fb(p+fb(p*1.7)*.6),m=smoothstep(uC,uC+.3,f)*smoothstep(.015,.16,v.y);float o=fb(p+uS.xz*.16);
  c=mix(c,mix(uH*.8+uL*.18,uH*.95+uL*.75,clamp((f-o)*3.+.6,0.,1.)),m*.8);}
  if(uN>0.&&v.y>0.){vec2 g=floor(v.xz/(v.y+.3)*260.);float q=h(g);c+=uN*step(.9965,q)*h(g+7.)*.9;}
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }` }));
niebo.frustumCulled = false; S.add(niebo);
const sl = new THREE.DirectionalLight(0xffffff, 3), pn = new THREE.HemisphereLight(0xffffff, 0x555044, 1); S.add(sl, sl.target, pn);
sl.castShadow = true; sl.shadow.mapSize.set(tel ? 2048 : 4096, tel ? 2048 : 4096); Object.assign(sl.shadow.camera, { left: -150, right: 150, top: 150, bottom: -150, near: 10, far: 1400 }); sl.shadow.bias = -.0004; sl.shadow.normalBias = .12;

const PORY = {
  dzien: { az: 168, el: 41, sw: 0xfff3e0, si: 3.5, pi: 2.1, pg: 0xb9d3ee, pd: 0x6d675a, g: 0x1d4f9c, h: 0xa9c6e0, l: 0xfff0d8, mg: 0xa8c1da, md: .000034, eks: .8, okna: .02, n: 0, c: .52 },
  zlota: { az: 247, el: 11, sw: 0xffc48c, si: 3.5, pi: 1.7, pg: 0x9db4dc, pd: 0x6a5548, g: 0x2a4f92, h: 0xe3b79a, l: 0xffa557, mg: 0xc9aaa0, md: .00004, eks: .86, okna: .55, n: 0, c: .46 },
  noc: { az: 250, el: 24, sw: 0x8fb0ff, si: .42, pi: .5, pg: 0x31507f, pd: 0x10141c, g: 0x050c1f, h: 0x24395c, l: 0x3a4c70, mg: 0x1a2b47, md: .00005, eks: 1.05, okna: 2.4, n: 1, c: .62 },
};
let obiekt = null, pora = 'dzien'; const ks = new THREE.Vector3(), pmrem = new THREE.PMREMGenerator(R), swiatla = [], wnetrza = [];
function ustawPore(n) {
  pora = n; const p = PORY[n], a = p.az * Math.PI / 180, e = p.el * Math.PI / 180; ks.set(Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e));
  sl.color.set(p.sw); sl.intensity = p.si; pn.color.set(p.pg); pn.groundColor.set(p.pd); pn.intensity = p.pi; S.fog.color.set(p.mg); S.fog.density = p.md; R.toneMappingExposure = p.eks;
  nieboU.uS.value.copy(ks); nieboU.uG.value.set(p.g); nieboU.uH.value.set(p.h); nieboU.uL.value.set(p.l); nieboU.uN.value = p.n; nieboU.uC.value = p.c;
  const t = new THREE.Scene(); t.add(niebo); const stare = S.environment; S.environment = pmrem.fromScene(t, 0, 1, 60000).texture; stare?.dispose(); S.environmentIntensity = .35; S.add(niebo);
  if (obiekt) { obiekt.m.szklo.emissiveIntensity = p.okna; obiekt.m.ciemny.emissiveIntensity = p.okna * .6; obiekt.m.plazS.emissiveIntensity = p.n ? 1.5 : n === 'zlota' ? .45 : .14; obiekt.m.podS.emissiveIntensity = p.n ? 1.1 : n === 'zlota' ? .35 : .03; obiekt.m.tynkS.emissiveIntensity = p.n ? .55 : n === 'zlota' ? .2 : .06; obiekt.lampki.visible = p.n > 0 || n === 'zlota'; obiekt.m.lampa.emissiveIntensity = p.n ? 5 : .7; } for (const [l, i] of wnetrza) l.intensity = i * (p.n ? 1 : n === 'zlota' ? 1.1 : 1.5); for (const s of swiatla) s.visible = p.n > 0 || n === 'zlota';
  wcisnij('pora', n);
}
const wcisnij = (g, v) => document.querySelectorAll(`[data-${g}]`).forEach((b) => b.setAttribute('aria-pressed', b.dataset[g] === v));
function ustawZime(z) { uni.uSnieg.value = z ? 1 : 0; if (obiekt) { const k = obiekt.krzewy[0].material.color; k.set(z ? 0xffffff : 0xffffff); obiekt.krzewy[0].visible = !z; obiekt.krzewy[2].visible = !z; } wcisnij('sezon', z ? 'zima' : 'lato'); sniegDachu.value = z ? 1 : 0; }
const sniegDachu = { value: 0 };
function sniegNa(m) { m.onBeforeCompile = (s) => { s.uniforms.uSd = sniegDachu; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vNs;varying vec3 vPs;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvNs=abs(normal);vPs=position;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uSd;varying vec3 vNs;varying vec3 vPs;').replace('#include <map_fragment>', '#include <map_fragment>\nfloat sg=sin(vPs.x*.9+sin(vPs.z*.7)*1.7)*sin(vPs.y*.8+vPs.z*.5);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.66,.72),uSd*smoothstep(.34,.56,vNs.y+sg*.05)*.94);'); }; m.needsUpdate = true; }

// --- widoki: [pozycja, cel]
const L = P.ladowisko, WID = {
  budynek: [[-150, -22, 2298], [-38, 34, 2275]], ladowisko: [[92, -44, 2322], [40, 2, 2298]], przejscie: [[8, -72, 2304], [2, -8, 2294]],
  hala: [[...budXY(5.2, 12.6), 2270.2], [...budXY(-3.4, 2.5), 2272.6], 74], bar: [[...budXY(-10.2, 11.2), 2270], [...budXY(-21, 5.4), 2269.3], 66], wiatrolap: [[...budXY(13.6, 20.5), 2270.4], [...budXY(18.8, 13), 2269.5], 58], pokoj: [[...budXY(11.3, 3.4), 2277.9], [...budXY(9.2, 9.6), 2277.7], 78], spa: [[-86, -2, 2269], [-52, 26, 2265.2]], apartamenty: [[-62, -92, 2296], [-13, -21, 2277]], apartament: [[...budXY(55.7, 14.95), 2280.5], [...budXY(52.3, 20.6), 2279.8], 78], penthouse: [[...budXY(53.3, 15.4), 2284], [...budXY(53.3, 22), 2283.3], 78], drugi: [[-34, -74, 2282], [-9, -27, 2276]], restauracja: [[...budXY(-9, -62), 2281], [...budXY(-5, -22), 2274]], tarasy: [[...budXY(47, 62), 2281], [...budXY(25, 17), 2266.5]], schody: [[-330, -95, 2262], [-155, 62, 2205]],
  stacja: [[-122, 92, 2291], [-62, 61, 2284]], dolna: [[-868, 1797, 1619], [-912, 1850, 1612]], calosc: [[-470, -330, 2440], [-10, 40, 2255]], gora: [[0, 14, 2505], [0, 15, 2290]],
};
let poleCel = 0, ruch = null, film = null, auto = true;
function lec(n) {
  film = null; auto = false; const [p, c, f] = WID[n]; poleCel = f || 0; const t = innerWidth / innerHeight < .9 && !f ? (n === 'budynek' ? 2.05 : 1.55) : 1, ce = W(...c), po = W(...p).sub(ce).multiplyScalar(t).add(ce);
  ruch = { p0: K.position.clone(), c0: C.target.clone(), p1: po, c1: ce, t: 0, d: matchMedia('(prefers-reduced-motion:reduce)').matches ? .01 : Math.min(5, 1.6 + K.position.distanceTo(po) / 700) }; wcisnij('widok', n); stanFilmu();
}

// --- przelot drona: [sekunda, pozycja kamery, punkt, na który patrzy]
const UJ = [
  [0, [-985, 1935, 1634], [-905, 1838, 1612]], [5, [-955, 1880, 1640], [-880, 1780, 1630]], [10, [-760, 1500, 1850], [-330, 600, 2140]], [15.5, [-380, 760, 2230], [-70, 80, 2282]],
  [21, [40, 215, 2318], [-35, 62, 2280]], [26.5, [14, 104, 2283], [-27, 54, 2273]], [33, [-118, 168, 2318], [-55, 58, 2284]], [38, [-165, 40, 2304], [-46, 38, 2279]], [43.5, [-112, -22, 2286], [-41, 24, 2272]],
  [49, [-72, -70, 2289], [-20, -10, 2277]], [55, [-22, -98, 2291], [-9, -25, 2275]], [60, [44, -84, 2317], [32, -4, 2298]], [65, [104, -50, 2326], [42, 2, 2299]], [70.5, [74, -66, 2395], [10, 6, 2290]], [76, [-2, -8, 2505], [-2, 13, 2290]], [80, [-2, 0, 2530], [-2, 13, 2290]],
];
export const FILM = UJ.at(-1)[0];
const her = (t, k, o) => { // gładka krzywa przez klatki kluczowe (Hermite z nierównym czasem)
  let i = 0; while (i < UJ.length - 2 && t > UJ[i + 1][0]) i++; const a = UJ[i], b = UJ[i + 1], h = b[0] - a[0], s = (t - a[0]) / h;
  const st = (j) => { if (j === 0 || j === UJ.length - 1) return 0; const l = (UJ[j][k][o] - UJ[j - 1][k][o]) / (UJ[j][0] - UJ[j - 1][0]), p = (UJ[j + 1][k][o] - UJ[j][k][o]) / (UJ[j + 1][0] - UJ[j][0]); return l * p <= 0 ? 0 : Math.sign(l) * Math.min(Math.abs(l + p) / 2, 2 * Math.abs(l), 2 * Math.abs(p)); }; // ogranicznik: kamera nie przestrzeliwuje
  return (2 * s ** 3 - 3 * s * s + 1) * a[k][o] + (s ** 3 - 2 * s * s + s) * h * st(i) + (-2 * s ** 3 + 3 * s * s) * b[k][o] + (s ** 3 - s * s) * h * st(i + 1);
};
const gl = (a, b, x) => { x = Math.min(Math.max((x - a) / (b - a), 0), 1); return x * x * (3 - 2 * x); };
function heliPoz(t) { // podejście do lądowania od południowego wschodu, t w sekundach filmu
  const s = gl(27, 43, t), z = gl(39.5, 46, t), r = (1 - s) * 900; const h = obiekt.heli; h.position.copy(W(L.x + r * .75, L.y - r * .66, L.h + .02 + (1 - z) * 9 + (1 - s) * 150)); h.rotation.set(0, Math.PI - .72, 0); h.rotateZ(Math.sin(gl(34, 44, t) * Math.PI) * .13); return 1 - gl(49, 58, t) * .75;
}
function kadr(t) {
  t = Math.min(t, FILM); const p = [0, 1, 2].map((o) => her(t, 1, o)), c = [0, 1, 2].map((o) => her(t, 2, o)); p[2] = Math.max(p[2], teren.wys(p[0], p[1]) + 12); K.position.copy(W(...p)); C.target.copy(W(...c)); K.up.set(0, 1, 0); K.lookAt(C.target);
  obiekt.ustawWagoniki(.985 - (24 - t) * 12 / linaDl); obiekt.ustawKrzesla(t * 5); const o = heliPoz(t - 20); obiekt.heli.userData.R.rotation.y = t * 27 * o; obiekt.heli.userData.Rt.rotation.z = t * 60 * o; nieboU.uT.value = t;
}
function stanFilmu() { document.body.classList.toggle('film', !!film); $('#film').textContent = film ? 'Zatrzymaj film' : 'Film z drona'; }
function start() { zamknijPlan(); poleCel = 0; ruch = null; film = { t: 0 }; wcisnij('widok', ''); stanFilmu(); }
function stop() { film = null; stanFilmu(); C.update(); }

let teren, ost = 0, czas = 0, wolne = 0;
let poleB = 42; function rozmiar() { const w = innerWidth, h = innerHeight; R.setPixelRatio(dpr); R.setSize(w, h, false); K.aspect = w / h; poleB = w / h < .8 ? 56 : 42; K.fov = poleCel || poleB; K.updateProjectionMatrix(); }
function cien() { const c = K.position.x < -450 && K.position.z < -1100 ? W(P.stacjaD.x + 10, P.stacjaD.y - 15, 1610) : W(-8, 22, 2278); sl.target.position.copy(c); sl.position.copy(c).addScaledVector(ks, 600); }
const wPokoju = () => { const p = K.position, b = P.bud, x = p.x - b.x, y = -p.z - b.y, u = x * b.u[0] + y * b.u[1], v = x * b.u[1] - y * b.u[0]; return u > 7.6 && u < 12 && v > .4 && v < 10.8 && p.y > b.p4 && p.y < b.p4 + 7.3; };
function rysuj() { const w = wPokoju(); obiekt.glowna.visible = !w; obiekt.pok.visible = w; niebo.position.copy(K.position); cien(); R.render(S, K); }
function petla(ms) {
  requestAnimationFrame(petla); const dt = Math.min((ms - ost) / 1000, .1); ost = ms; if (document.hidden || planOtwarty) return; czas += dt;
  if (film) { film.t += dt; kadr(film.t); $('#pasek').style.width = film.t / FILM * 100 + '%'; if (film.t > FILM) stop(); } else {
    if (ruch) { ruch.t += dt / ruch.d; const s = gl(0, 1, ruch.t), lu = Math.sin(s * Math.PI) * ruch.p0.distanceTo(ruch.p1) * .12; K.position.lerpVectors(ruch.p0, ruch.p1, s); K.position.y += lu; C.target.lerpVectors(ruch.c0, ruch.c1, s); if (ruch.t >= 1) ruch = null; }
    C.autoRotate = auto; C.autoRotateSpeed = .25; C.update(); const g = teren.wys(K.position.x, -K.position.z) + 2.5; if (K.position.y < g) K.position.y = g;
    const T = 2 * linaDl / 8 + 40, f = czas % T, j = linaDl / 8, u = f < j ? f / j : f < j + 20 ? 1 : f < 2 * j + 20 ? 1 - (f - j - 20) / j : 0; obiekt.ustawWagoniki(gl(0, 1, u) * .25 + u * .75); obiekt.ustawKrzesla(czas * 5); heliPoz(60); nieboU.uT.value = czas;
  }
  const pole = film ? poleB : poleCel || poleB; if (Math.abs(K.fov - pole) > .05) { K.fov += (pole - K.fov) * Math.min(1, dt * 2.5); K.updateProjectionMatrix(); }
  rysuj(); if (!render) { wolne = dt > .045 ? wolne + 1 : Math.max(0, wolne - 1); if (wolne > 50 && dpr > 1) { dpr = Math.max(1, dpr * .75); wolne = 0; rozmiar(); } }
}

// --- plan
const WN = [['wn_hala', 'Wielka hala: lounge i ścianka wspinaczkowa'], ['wn_bar', 'Bar i jadalnia'], ['wn_recepcja', 'Recepcja i concierge'], ['wn_restauracja', 'Restauracja pod skałą, szkło po łuku'], ['wn_penthouse', 'Penthouse pod szklanym szczytem, wieczorem'], ['wn_apartament', 'Apartament czteroosobowy z loggią'], ['wn_pokoj', 'Pokój na poddaszu z antresolą'], ['wn_spa', 'Basen pod tarasem'], ['wn_sauny', 'Sauny']];
let planOtwarty = false; const dlg = $('#plan');
function zamknijPlan() { if (planOtwarty) dlg.close(); }
$('#otworz').onclick = () => { planOtwarty = true; dlg.showModal(); }; dlg.addEventListener('close', () => { planOtwarty = false; }); $('#zamknij').onclick = zamknijPlan;
const dw = $('#wn'); $('#otworzwn').onclick = () => { if (!$('#wngal').children.length) $('#wngal').innerHTML = WN.map(([n, t]) => `<figure><img src="${n}.jpg" alt="Wizualizacja: ${t}" loading="lazy" width="1600" height="900"><figcaption>${t}</figcaption></figure>`).join(''); planOtwarty = true; dw.showModal(); }; dw.addEventListener('close', () => { planOtwarty = false; }); $('#zamknijwn').onclick = () => dw.close();
$('#film').onclick = () => (film ? stop() : start()); document.querySelectorAll('[data-widok]').forEach((b) => (b.onclick = () => lec(b.dataset.widok)));
document.querySelectorAll('[data-pora]').forEach((b) => (b.onclick = () => ustawPore(b.dataset.pora))); document.querySelectorAll('[data-sezon]').forEach((b) => (b.onclick = () => ustawZime(b.dataset.sezon === 'zima')));
R.domElement.addEventListener('pointerdown', () => { auto = false; ruch = null; if (film) stop(); wcisnij('widok', ''); }); addEventListener('wheel', () => { auto = false; ruch = null; }, { passive: true });
addEventListener('keydown', (e) => { if (planOtwarty || e.ctrlKey || e.metaKey) return; if (e.key === 'h' || e.key === 'H') document.body.classList.toggle('czysto'); if (e.key === 'Escape' && film) stop(); });
addEventListener('resize', rozmiar);

const RAZEM = 12300000; let mam = 0; const postep = (n) => { mam += n; const p = Math.min(99, Math.round(mam / RAZEM * 100)); $('#ile').textContent = p + '%'; $('#ladpas').style.width = p + '%'; };
try {
  const osm = await (await fetch('osm.json')).json(); teren = await wczytajTeren(postep, tel ? 4 : 12); S.add(teren.grupa); await new Promise((r) => setTimeout(r));
  obiekt = zbuduj(teren, osm); S.add(obiekt.G); for (const n of ['dach', 'cynk', 'drewno', 'beton', 'kamien']) sniegNa(obiekt.m[n]);
  for (const [x, y, h, i] of [[-57, 23, 2273, 260], [-44, 12, 2273, 260], [12, -19, 2297, 90]]) { const l = new THREE.PointLight(0xffb56b, i, 60, 1.8); l.position.copy(W(x, y, h)); S.add(l); swiatla.push(l); }
  for (const [u, v, h, i] of [[0, 9, 2280, 190], [-14, 7, 2273, 70], [15, 7, 2273, 70], [-8, 15, 2266.4, 30], [12, 13, 2265.6, 30], [-30.5, 2.6, 2289, 120], [30, 18, 2266.6, 45], [9.8, 6, 2280, 14], [18.8, 13.4, 2270.7, 10], ...(tel ? [] : [[-4.5, -17, 2271, 70], [53.3, 18, 2284.6, 26], [47, 18.6, 2277.6, 10], [53.3, 18.6, 2277.6, 10], [59.6, 18.6, 2277.6, 10], [47.3, 18.6, 2280.8, 8], [59.3, 18.6, 2280.8, 8], ...[[53.3, 18, 2284.6, 26], [48, 18.6, 2278.4, 14], [58.6, 18.6, 2278.4, 14]].map(([u, v, h, i]) => [...domUV(P.domy[0], ...domXY(P.domy[1], u, v)), h - 4.8, i])])]) { const l = new THREE.PointLight(0xffcf9c, i, 26, 1.7); l.position.copy(W(...budXY(u, v), h)); S.add(l); wnetrza.push([l, i]); }
  { const l = new THREE.PointLight(0xffcf9c, 140, 32, 1.7); l.position.copy(W(P.stacjaD.x, P.stacjaD.y, 1615)); S.add(l); wnetrza.push([l, 140]); }
  rozmiar(); ustawPore('dzien'); ustawZime(false); K.position.copy(W(...WID.budynek[0])); C.target.copy(W(...WID.budynek[1])); if (innerWidth / innerHeight < .9) K.position.sub(C.target).multiplyScalar(2.05).add(C.target); heliPoz(60); C.update();
  $('#syt').innerHTML = sytuacja(teren.natura, osm.szlak); $('#rzu').innerHTML = rzuty(); $('#prz').innerHTML = przekroj(teren.natura); $('#dane').innerHTML = dane().map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
  rysuj(); $('#ladowanie').remove(); document.body.classList.add('gotowe');
  window.__s = { kadr: (t, w) => { kadr(t); rysuj(); }, pora: ustawPore, zima: ustawZime, FILM, widok: (p, c) => { K.position.copy(W(...p)); C.target.copy(W(...c)); K.lookAt(C.target); rysuj(); }, fov: (f) => { K.fov = f; K.updateProjectionMatrix(); }, WID, heli: heliPoz, info: R.info, wys: teren.wys, rozmiar, S, K, R, obiekt, sl, wnetrza, THREE, UJ, her };
  if (!render) requestAnimationFrame((t) => { ost = t; petla(t); });
} catch (e) { console.error(e); $('#ladowanie').innerHTML = '<p>Nie udało się wczytać sceny 3D. Odśwież stronę albo otwórz ją w aktualnej przeglądarce z włączonym WebGL.</p>'; }
