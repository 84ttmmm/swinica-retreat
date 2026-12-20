// PLAN: rysunki techniczne liczone z tych samych liczb co scena 3D i z prawdziwych warstwic
import { P, dach, budXY, linaPkt, linaDl, galDl, schodyBieg, pole, lukPkt, restTaras, PASY, lukP, tylP, katy, obrysP, domXY } from './projekt.js';
import { STOLY, LUK, LUKT } from './skrzydla.js';
const f = (v, n = 0) => v.toFixed(n).replace('.', ',');
const pkt = (a) => a.map(([x, y]) => `${x.toFixed(2)},${(-y).toFixed(2)}`).join(' ');
const rot = (s) => (u, v) => [s.x + s.d[0] * u - s.d[1] * v, s.y + s.d[1] * u + s.d[0] * v];

function warstwice(T, x0, x1, y0, y1, k) {
  const A = {}; // marching squares
  for (let x = x0; x < x1; x += k) for (let y = y0; y < y1; y += k) {
    const q = [[x, y], [x + k, y], [x + k, y + k], [x, y + k]], h = q.map((p) => T.w(...p)), lo = Math.ceil(Math.min(...h) / 2) * 2, hi = Math.max(...h);
    for (let z = lo; z <= hi; z += 2) { const c = []; for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; if ((h[i] < z) !== (h[j] < z)) { const t = (z - h[i]) / (h[j] - h[i]); c.push([q[i][0] + (q[j][0] - q[i][0]) * t, q[i][1] + (q[j][1] - q[i][1]) * t]); } }
      for (let i = 0; i + 1 < c.length; i += 2) (A[z] ||= []).push(`M${c[i][0].toFixed(1)} ${(-c[i][1]).toFixed(1)}L${c[i + 1][0].toFixed(1)} ${(-c[i + 1][1]).toFixed(1)}`); }
  }
  let s = ''; for (const z in A) s += `<path d="${A[z].join('')}" class="${z % 10 ? 'w2' : 'w10'}"/>`;
  for (let z = 2160; z <= 2290; z += 10) for (const px of [-92, 92]) { let b = null; for (let y = y0 + 8; y < y1 - 8; y += .5) if ((T.w(px, y) < z) !== (T.w(px, y + .5) < z)) { b = y; break; } if (b !== null) s += `<text class="ht" x="${px}" y="${-b}" text-anchor="middle">${z}</text>`; }
  return s;
}
const wymiar = (a, b, txt, o = 0) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / d * o, (b[0] - a[0]) / d * o], p = [a[0] + n[0], a[1] + n[1]], q = [b[0] + n[0], b[1] + n[1]]; let k = -Math.atan2(q[1] - p[1], q[0] - p[0]) * 57.2958; if (k > 90 || k < -90) k += 180; const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  return `<g class="wym"><line x1="${a[0]}" y1="${-a[1]}" x2="${p[0]}" y2="${-p[1]}"/><line x1="${b[0]}" y1="${-b[1]}" x2="${q[0]}" y2="${-q[1]}"/><line x1="${p[0]}" y1="${-p[1]}" x2="${q[0]}" y2="${-q[1]}"/><text transform="translate(${m[0]} ${-m[1]}) rotate(${k})" y="-1" text-anchor="middle">${txt}</text></g>`; };
const opis = (x, y, t, p, kotw = 'start') => `<g class="op">${p ? `<line x1="${x}" y1="${-y}" x2="${p[0]}" y2="${-p[1]}"/>` : ''}${t.map((l, i) => `<text x="${x}" y="${-y + i * 4 + (p && p[1] > y ? 4 : -1.5 - (t.length - 1) * 4)}" text-anchor="${kotw}" class="${i ? 'm' : ''}">${l}</text>`).join('')}</g>`;

export function sytuacja(T, szlak) {
  const b = P.bud, L = b.dl / 2, g = P.galeria.pkt, l = P.ladowisko, G = rot(P.stacjaG), s = P.stacjaG, e = L + 1.1;
  const obrys = (a, c, d, h) => pkt([budXY(a, d), budXY(c, d), budXY(c, h), budXY(a, h)]), odc = (a, c) => { const p = budXY(...a), q = budXY(...c); return `<line x1="${p[0]}" y1="${-p[1]}" x2="${q[0]}" y2="${-q[1]}"/>`; };
  const lb = linaPkt(1), lc = linaPkt(.975), w = P.wieza;
  return `<svg viewBox="-110 -112 220 180" role="img" aria-label="Plan sytuacyjny szczytu Świnicy z budynkiem, galerią, lądowiskiem i stacją kolei linowej">
  ${warstwice(T, -110, 110, -68, 112, 2)}
  <g class="lin">${[-2.5, 2.5].map((o) => `<line x1="${lb[0] + o * .9}" y1="${-lb[1] - o * .43}" x2="${lc[0] + o * .9}" y2="${-lc[1] - o * .43}"/>`).join('')}</g>
  <polyline class="szl" points="${pkt(szlak)}"/><polyline class="galo" style="stroke-width:2.9!important" points="${pkt(P.schody.pkt)}"/><polyline class="scho" points="${pkt(P.schody.pkt)}"/>
  <polygon class="tar" points="${obrys(-L + 2, L - 2, b.v1, b.v1 + b.taras + 1)}"/>
  <polygon class="tar" points="${pkt(lukPkt().map((p) => budXY(...p)))}"/><polygon class="tar" points="${pkt(P.skrzydlo.gora.map((p) => budXY(...p)))}"/>
  <polygon class="tar" points="${pkt([...katy(PASY[0], 26).map((a) => lukP(PASY[0], a)).reverse(), ...restTaras()].map((p) => budXY(...p)))}"/>
  ${PASY.map((p) => `<polygon class="pods" points="${pkt(obrysP(p).map((q) => budXY(...q)))}"/><polyline class="szk" points="${pkt(katy(p, 24).map((a) => budXY(...lukP(p, a))))}"/>`).join('')}
  ${[[budXY(...P.przejscie.a), budXY(...P.przejscie.b)], [P.lacznik.a, P.lacznik.b]].map((q) => `<polyline class="galo" points="${pkt(q.map((a) => [a[0], a[1]]))}"/><polyline class="galw" points="${pkt(q.map((a) => [a[0], a[1]]))}"/>`).join('')}
  ${P.domy.map((g) => { const d = P.siostra, r = (u, v) => domXY(g, u, v), l = (a, b) => `<line x1="${a[0]}" y1="${-a[1]}" x2="${b[0]}" y2="${-b[1]}"/>`, A = r(d.u0 + 4.3, d.vk), B = r(d.u1 - 4.3, d.vk); return `<polygon class="bud" points="${pkt([r(d.u0, d.v0), r(d.u1, d.v0), r(d.u1, d.v1), r(d.u0, d.v1)])}"/><g class="kal">${l(A, B)}${l(A, r(d.u0, d.v1))}${l(A, r(d.u0, d.v0))}${l(B, r(d.u1, d.v1))}${l(B, r(d.u1, d.v0))}</g>`; }).join('')}
  <polygon class="tar" points="${pkt([G(-s.dl / 2 - 4.6, -3.8), G(-s.dl / 2, -3.8), G(-s.dl / 2, 3.8), G(-s.dl / 2 - 4.6, 3.8)])}"/>
  <polygon class="bud" points="${obrys(-e, e, b.v0 - .9, b.v1 + 1)}"/>
  <polygon class="bud" points="${pkt([G(-s.dl / 2 - .7, -8), G(s.dl / 2 + 2, -8), G(s.dl / 2 + 2, 8), G(-s.dl / 2 - .7, 8)])}"/>
  <polygon class="bud" points="${obrys(-6.9, 6.9, 9, b.v1 + 2.5)}"/>
  <g class="kal">${odc([-L + 3.6, -1], [L - 3.6, -1])}${odc([L - 3.6, -1], [e, 4.2])}${odc([L - 3.6, -1], [e, -5.5])}${odc([-L + 3.6, -1], [-e, 4.2])}${odc([-L + 3.6, -1], [-e, -5.5])}${odc([0, 2.4], [0, 14.5])}</g>
  <polyline class="galo" points="${pkt(g)}"/><polyline class="galw" points="${pkt(g)}"/>
  <polygon class="bud" points="${obrys(w.u - 4, w.u + 4, -4, 4)}"/><g class="kal">${odc([w.u - 4, -4], [w.u + 4, 4])}${odc([w.u - 4, 4], [w.u + 4, -4])}</g>
  <circle class="siec" cx="${l.x}" cy="${-l.y}" r="${l.r + 1.6}"/><circle class="lad" cx="${l.x}" cy="${-l.y}" r="${l.r}"/><circle class="tl" cx="${l.x}" cy="${-l.y}" r="9.4"/><path class="H" d="M${l.x - 3} ${-l.y - 4}v8M${l.x + 3} ${-l.y - 4}v8M${l.x - 3} ${-l.y}h6"/>
  <path class="szc" d="M0 -2.4L2.1 1.2H-2.1Z"/>
  ${opis(6, 17, ['Świnica 2302 m', 'wierzchołek bez zabudowy'], [1, 1.5])}
  ${opis(-44, 100, ['Wierzchołek taternicki 2291 m'], [-49, 72])}
  ${opis(-104, -22, ['Schronisko', 'kalenica 2293 m', 'hala i taras 2268 m'], [-46, 22])}
  ${opis(-104, 84, ['Stacja kolei linowej', 'peron 2282 m'], [-72, 66])}
  ${opis(-14, -42, ['Przeszklona galeria', `${f(galDl)} m, nachylenie ${f((P.galeria.h1 - P.galeria.h0) / galDl * 100, 1)}%`], [0, -18.4])}
  ${opis(-104, 8, ['Schody na taras', 'ze Świnickiej Przełęczy'], [-92, 45])}
  ${opis(-62, -52, ['Taras na skale', 'pod nim taras przy saunach'], budXY(31, 22))}
  ${opis(-8, -56, ['Dwa domy z apartamentami', `${miejsca()} miejsc, przejściem do wieży i windy`], domXY(P.domy[1], 50, 21))}
  ${opis(-20, 74, ['Restauracja z tarasem', 'na poziomie hali, 2268 m'], budXY(-3, -24))}
  ${opis(62, 28, ['Lądowisko 2301 m', 'średnica 28 m'], [52, 14])}
  <g class="op"><text transform="translate(-66 88) translate(0 -190) rotate(65)" x="0" y="0" class="m">do dolnej stacji Gąsienicowej</text></g>
  ${wymiar(budXY(-L, b.v1 + 8), budXY(L, b.v1 + 8), '48 m', -5)}${wymiar(budXY(L, b.v0), budXY(L, b.v1), '20 m', -17)}${wymiar([l.x - l.r, l.y - 15], [l.x + l.r, l.y - 15], '28 m', -8)}
  <g class="przek"><line x1="${budXY(0, -47)[0]}" y1="${-budXY(0, -47)[1]}" x2="${budXY(0, -39)[0]}" y2="${-budXY(0, -39)[1]}"/><line x1="${budXY(0, 27)[0]}" y1="${-budXY(0, 27)[1]}" x2="${budXY(0, 36)[0]}" y2="${-budXY(0, 36)[1]}"/><text x="${budXY(0, -48)[0] + 2}" y="${-budXY(0, -48)[1]}">A</text><text x="${budXY(0, 38)[0] - 5}" y="${-budXY(0, 38)[1] + 3}">A</text></g>
  <g class="pn" transform="translate(99 -94)"><circle r="7"/><path d="M0 -7L3 4L0 2L-3 4Z"/><text y="-8.6" text-anchor="middle">N</text></g>
  <g class="sk" transform="translate(58 60)"><path d="M0 0H50M0 -1.6V1.6M10 -1.6V1.6M20 -1.6V1.6M50 -1.6V1.6"/><text x="0" y="-3">0</text><text x="20" y="-3" text-anchor="middle">20</text><text x="50" y="-3" text-anchor="end">50 m</text></g></svg>`;
}

export const miejsca = () => { const a = P.apart; return P.domy.length * (2 * a.n * a.osob + a.pentOsob); };
const POZ = [ // [x, y, szerokość, głębokość, opis, rodzaj]: 0 pokój, 1 pustka lub taras, 2 strefa otwartej hali
  ['Poziom 2276 m: poddasze, 26 miejsc', [[0, 0, 12, 8, 'Schron zimowy'], [0, 8, 12, 12, 'Zejście z wiatrołapu|od stacji kolei'], [12, 0, 5, 5, 'Schody'], [12, 5, 26, 3.4, 'Korytarz'], [17, 0, 21, 5, 'Pokoje 4 × 3 os.'], [12, 8.4, 6.3, 11.6, 'Pokój|6 os.'], [18.3, 8.4, 11.4, 11.6, 'Pustka nad halą|i ścianka', 1], [29.7, 8.4, 8.3, 11.6, '2 × 4 os.|z antresolą'], [38, 0, 10, 20, 'Winda i droga|na lądowisko']]],
  ['Poziom 2268 m: wielka hala i taras', [[0, 0, 12, 9, 'Kuchnia'], [12, 0, 5, 9, 'Schody'], [17, 0, 8, 9, 'Przejście do|restauracji'], [25, 0, 7, 9, 'Magazyn|żywności'], [32, 0, 6, 9, 'Szatnia'], [38, 0, 10, 9, 'Punkt TOPR|i ambulatorium'], [0, 9, 5, 11, 'Bar', 2], [5, 9, 13.3, 11, 'Jadalnia, 48 miejsc', 2], [18.3, 9, 11.4, 3.4, 'Ścianka wspinaczkowa', 2], [18.3, 12.4, 11.4, 9.2, 'Lounge', 2], [29.7, 9, 8, 11, 'Jadalnia|24 miejsca', 2], [37.7, 9, 10.3, 11, 'Recepcja|i concierge', 2], [2, 20, 44, 7, '', 3]]],
  ['Poziom 2263,5 m: spa pod tarasem', [[0, 0, 12, 9, 'Zaplecze spa'], [12, 0, 5, 9, 'Schody'], [17, 0, 10, 9, 'Szatnie i prysznice'], [27, 0, 11, 9, 'Masaże'], [38, 0, 10, 9, 'Hol i winda'], [0, 9, 48, 7, 'Strefa ciszy'], [5, 22, 23, 4.5, 'Basen 23 × 4,5 m', 4], [3, 16, 26.5, 6, 'Leżaki', 2], [29.7, 18.6, 4.6, 4.8, 'Sauna|sucha'], [34.7, 18.6, 4.6, 4.8, 'Sauna|fińska'], [39.7, 18.6, 4.6, 4.8, 'Łaźnia|parowa']]],
  ['Poziom 2260 m: magazyny i zaplecze, w całości w skale', [[0, 0, 12, 9, 'Chłodnie'], [12, 0, 5, 9, 'Schody'], [17, 0, 11, 9, 'Pralnia'], [28, 0, 10, 9, 'Warsztat'], [38, 0, 10, 9, 'Winda towarowa'], [0, 9, 48, 3, 'Korytarz'], [0, 12, 19, 15, 'Magazyn główny zapasów'], [19, 12, 14, 15, 'Filtry i technika basenu'], [33, 12, 15, 15, 'Magazyn sprzętu|i ratowniczy']]],
  ['Poziom 2256 m: energia i woda', [[0, 0, 12, 9, 'Zbiorniki wody'], [12, 0, 5, 9, 'Schody'], [17, 0, 21, 9, 'Rozdzielnia'], [38, 0, 10, 9, 'Winda towarowa'], [0, 9, 16, 11, 'Oczyszczalnia'], [16, 9, 16, 11, 'Magazyn energii'], [32, 9, 16, 11, 'Agregat']]],
];
const SIE = 4 * (STOLY.length + LUK.length), TAR = 4 * LUKT.length;
const rest = () => { const w = P.wiatrolap, r = PASY[0], q = (l) => l.map(([u, v]) => `${u + 24},${v + 8}`).join(' '), st = (u, v, k = 0) => `<rect x="-.8" y="-.42" width="1.6" height=".84" transform="translate(${u + 24} ${v + 8}) rotate(${k})"/>`;
  return `<rect class="mur2" x="${w.u0 + 24}" y="20" width="${w.u1 - w.u0}" height="${w.v - 12}"/><text class="m" x="${(w.u0 + w.u1) / 2 + 24}" y="21.8" text-anchor="middle">Wiatrołap</text><polygon class="ot" points="${q([...katy(r, 26).map((a) => lukP(r, a)).reverse(), ...restTaras()])}"/><polygon class="mur2" points="${q(obrysP(r))}"/><polyline class="szk" points="${q(katy(r, 24).map((a) => lukP(r, a)))}"/>${STOLY.map(([u, v]) => st(r.u + u, v)).join('')}${LUK.map((a) => st(...lukP(r, a, -1.6), a * 57.3)).join('')}${LUKT.map((a) => st(...lukP(r, a, 2.3), a * 57.3)).join('')}<rect x="${r.u + 22.2}" y="${r.tyl + 6.9}" width="3.6" height="1.1"/><rect x="${r.u + 24 - r.r * Math.sin(r.a) + 1.9}" y=".4" width=".7" height="6" transform="translate(0 -7.6)"/><text class="tlo" x="${r.u + 24}" y="-5.2" text-anchor="middle">Restauracja, ${SIE} miejsc</text><text class="m tlo" x="${r.u + 24}" y="-3.7" text-anchor="middle">${f(pole(obrysP(r)))} m², pod naturalną skałą</text><text class="tlo" x="${r.u + 24}" y="-25.2" text-anchor="middle">Taras, ${TAR} miejsca</text>`; };
const noclegi = () => { const d = P.siostra, W = d.u1 - d.u0, H = d.v1 - d.v0, X = [.6, 6.35, W - 6.35, W - .6], h = (n) => P.domy.map((g) => f(d.f[n] + g.dh, 1)).join(' i ');
  const r = (x, y, w, q, l, c = 'pk', m = '') => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${q}"/>${l.split('|').map((t, i, a) => `<text class="${m}" x="${x + w / 2}" y="${y + q / 2 + .2 + (i - (a.length - 1) / 2) * .7}" text-anchor="middle">${t}</text>`).join('')}`;
  const fig = (t, c) => `<figure class="noc"><figcaption>${t}</figcaption><svg viewBox="-2.5 -2.4 ${W + 5} ${H + 3.6}" role="img" aria-label="${t}">${c}<path class="mur" d="M0 0H${W}V${H}H0Z"/>${r(W / 2 - 1.1, -1.7, 2.2, 1.7, 'Winda')}</svg></figure>`;
  const kor = r(.6, .3, W - 1.2, 2.2, '', 'ot') + `<text class="m" x="4" y="1.6" text-anchor="middle">korytarz</text>` + r(W / 2 + 1.6, .32, 4.8, 1.05, 'schody', 'pk', 'm');
  const ap = (g) => [0, 1, 2].map((i) => { const x = X[i], w = X[i + 1] - x, l = [2.2, 5.3, 2.2][i] && [[1.2, 4.3], [W / 2 - 2.55, 5.1], [W - 5.5, 4.3]][i]; return r(x, 2.5, w, 5.6, '') + r(x, 2.5, 1.95, 2.1, 'Łazienka', 'pk', 'm') + r(x + w / 2 - .1, 2.6, 1.8, 2.1, 'Łóżko', 'pk', 'm') + r(x + .4, 5.4, 1.8, .85, 'Sofa', 'pk', 'm') + r(x + w - 2.2, 6.2, 1.5, .85, 'Stół', 'pk', 'm') + `<text x="${x + w / 2}" y="7.7" text-anchor="middle">4 osoby, ${f(w * 5.6)} m²</text>` + r(l[0], 8.1, l[1], 1.9, 'Loggia', 'ot') + `<path class="szk" d="M${l[0]} 8.1H${l[0] + l[1]}"/>`; }).join('');
  const m = W / 2, pent = r(1.9, .3, W - 3.8, 7.6, '') + r(m - 3, .3, 6, 7.6, '') + `<text x="${m}" y="5.9" text-anchor="middle">Salon i jadalnia</text>` + r(m - 1.1, .9, 2.2, .9, 'Kominek', 'pk', 'm') + [-1, 1].map((q) => r(m + q * 4.4 - .95, 2, 1.9, 2.2, 'Łóżko', 'pk', 'm') + r(m + q * 6.2 - .7, 2.1, 1.4, 2.4, 'WC', 'pk', 'm') + `<text x="${m + q * 5}" y="6.6" text-anchor="middle">Sypialnia</text>`).join('') + r(m - 2.6, 8.1, 5.2, 1.9, 'Loggia', 'ot') + `<path class="szk" d="M${m - 2.6} 8.1H${m + 2.6}"/>`;
  return fig(`Dwa domy, parter (${h(0)} m): 3 apartamenty w każdym`, kor + ap()) + fig(`Dwa domy, piętro (${h(1)} m): 3 apartamenty i przejście do wieży`, kor + ap()) + fig(`Dwa domy, poddasze (${h(2)} m): penthouse na 6 osób, 2 na rozkładanej sofie`, pent); };
const DOB = { hala: ['gora', 'Taras na skale'], spa: ['dol', 'Zadaszony taras|przy saunach'] };
export const rzuty = () => POZ.map(([t, r]) => { const k = t.includes('hala') ? 'hala' : t.includes('spa') ? 'spa' : '', q = k && P.skrzydlo[DOB[k][0]], W = k ? 70 : 54; return `<figure><figcaption>${t}</figcaption><svg viewBox="-3 ${k === 'hala' ? -33 : -6} ${W} ${k === 'hala' ? 68 : k ? 48 : r.some((q) => q[1] + q[3] > 21) ? 35 : 28.5}" role="img" aria-label="${t}">
  ${r.map(([x, y, w, h, n, z]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" class="${['pk', 'ot', 'stf', 'ot', 'basz'][z || 0]}"/>${n.split('|').map((l, i, a) => `<text x="${x + w / 2}" y="${y + h / 2 + .45 + (i - (a.length - 1) / 2) * 1.5}" text-anchor="middle">${l}</text>`).join('')}${n && w * h > 24 && h > 4 ? `<text class="m" x="${x + w - .4}" y="${y + h - .5}" text-anchor="end">${f(w * h)} m²</text>` : ''}`).join('')}
  <path d="${t.includes('halą') || t.includes('hala') ? 'M0 0H48V20H30.2V21.6H17.8V20H0Z' : `M0 0H48V${t.includes('spa') || t.includes('2260') ? 27 : 20}H0Z`}" class="mur"/>${t.includes('hala') ? '<text x="10" y="24" text-anchor="middle">Taras południowo-zachodni</text>' : ''}<g class="wym r"${k === 'hala' ? ' transform="translate(0 35)"' : ''}><path d="M0 -2.6H48M0 -3.4V-1.8M48 -3.4V-1.8"/><text x="24" y="-3.2" text-anchor="middle">48,0 m</text></g>${k === 'hala' ? rest() : ''}${k === 'spa' ? `<polygon class="ot" points="${lukPkt().map(([u, v]) => `${u + 24},${v + 8}`).join(' ')}"/><text x="54.6" y="36" text-anchor="middle">Otwarte półkole</text><text x="54.6" y="37.4" text-anchor="middle" class="m">bez dachu i szkła</text>` : ''}${q ? `<polygon class="ot" points="${q.map(([u, v]) => `${u + 24},${v + 8}`).join(' ')}"/>${DOB[k][1].split('|').concat(`<tspan class="m">${f(pole(q))} m²</tspan>`).map((l, i) => `<text x="54.5" y="${25 + i * 1.6}" text-anchor="middle">${l}</text>`).join('')}${k === 'spa' ? `<path class="drz" d="M48 ${P.skrzydlo.drzwi[0] + 8}V${P.skrzydlo.drzwi[1] + 8}"/>` : ''}` : ''}</svg></figure>`; }).join('') + noclegi();

export function przekroj(T) {
  const b = P.bud, t = []; for (let v = -41; v <= 44; v += 1) t.push([v, T.w(...budXY(0, v))]);
  const y = (h) => 2300 - h, p = (a) => a.map(([v, h]) => `${v},${y(h).toFixed(2)}`).join(' '), z = (v) => T.w(...budXY(0, v)), k = b.v1 + 2.5;
  const poz = [[2293, 'kalenica'], [2276, 'poddasze'], [2268, 'hala, taras'], [2263.5, 'spa'], [2260, 'magazyny'], [2256, 'technika']];
  return `<svg viewBox="-43 -4 95 66" role="img" aria-label="Przekrój A-A przez budynek i stok">
  <polygon class="ziem" points="${p([...t, [44, 2238], [-41, 2238]])}"/>
  <polygon class="wn" points="${p([[b.v0, 2256], [b.v0, dach(b.v0)], [-1, 2293], [2.4, 2288.4], [k, 2288.4], [k, 2268], [19, 2268], [19, 2263.5], [19.8, 2256]])}"/>
  <polygon class="wn" points="${p([[-27, 2268], [-27, 2271.9], [b.v0, 2271.9], [b.v0, 2268]])}"/><path class="mu" d="M-31.6 ${y(2268)}H${b.v0}M-28.3 ${y(2272.1)}H${b.v0}"/><path class="sz" d="M-27 ${y(2271.9)}V${y(2268)}"/><text x="-21.5" y="${y(2269.4)}">restauracja</text><text x="-36" y="${y(2269)}" class="m">taras</text>
  <polygon class="bas" points="${p([[14, 2263.5], [18.5, 2263.5], [18.5, 2262.2], [14, 2262.2]])}"/>
  <g class="st"><path d="M${b.v0} ${y(2276)}H1M${b.v0} ${y(2268)}H19M${b.v0} ${y(2263.5)}H19M${b.v0} ${y(2260)}H19.4M1 ${y(2287.5)}V${y(2256)}"/></g>
  <path class="sci" d="M1.5 ${y(2268)}L2.2 ${y(2273)}L2.8 ${y(2279)}L3 ${y(2284.5)}"/>
  <polyline class="da" points="${p([[b.v0 - .9, dach(b.v0 - .9)], [-1, 2293], [2.4, 2288.4], [k + .9, 2288.4]])}"/>
  <path class="mu" d="M${b.v0} ${y(dach(b.v0))}V${y(2256)}H19.8L19 ${y(2263.5)}"/><path class="sz" d="M${k} ${y(2288)}V${y(2268)}M19 ${y(2267.6)}V${y(2263.5)}"/>
  <text x="4" y="${y(2280)}" class="m">ścianka 16,5 m</text><text x="5" y="${y(2270)}">hala</text><text x="3.5" y="${y(2265)}">spa, basen</text>
  <polyline class="gr" points="${p(t)}"/>
  ${poz.map(([h, n]) => `<g class="poz"><line x1="26" x2="32" y1="${y(h)}" y2="${y(h)}"/><path d="M27.5 ${y(h)}l-1 -1.4h2z"/><text x="32.5" y="${y(h) + .6}">${String(h).replace('.', ',')} m</text><text class="m" x="40" y="${y(h) + .6}">${n}</text></g>`).join('')}
  <text x="-40" y="${y(z(-38)) + 7}" class="m">stok północny</text><text x="-20" y="59" class="m">naturalna linia terenu (GUGiK, siatka 1 m)</text>
  <g class="wia"><path d="M24 13C22 8 18 4 13 1"/><path d="M13 1l2.5 .1M13 1l.9 2.3"/><text x="17" y="0" class="m">wiatr zsuwa się po połaci</text></g></svg>`;
}
export function dane() {
  const { a, b } = P.lina;
  return [['Długość trasy kolei', `${f(linaDl)} m`], ['Różnica wysokości', `${f(b[2] - a[2])} m`], ['Przejazd przy 8 m/s', `około ${f(linaDl / 8 / 60, 1)} min`], ['Podpory pośrednie', 'brak, jedno przęsło'],
    ['Schody ze Świnickiej Przełęczy', `${schodyBieg.stopni} stopni, ${f(P.bud.p3 - P.schody.pkt[0][2])} m w górę`], ['Miejsca noclegowe', `${miejsca() + 26}: dwa domy po 30 (6 apartamentów i penthouse w każdym) i pokoje na poddaszu (26)`], ['Restauracja', `${SIE} miejsca w środku, ${TAR} na tarasie`], ['Zabudowa schroniska', '48 × 20 m'], ['Dach', `${f(Math.atan(P.bud.spadSW) * 57.3)}° i ${f(Math.atan(P.bud.spadNE) * 57.3)}°, łupek na deskowaniu`], ['Ścianka wspinaczkowa', '16,5 m, trzy pola'], ['Spa', 'basen 23 m, trzy sauny'], ['Taras na skale', `${f(pole(P.skrzydlo.gora))} m²`], ['Zadaszony taras przy saunach', `${f(pole(P.skrzydlo.dol))} m²`], ['Galeria na lądowisko', `${f(galDl)} m`], ['Lądowisko', 'średnica 28 m, nośność 7 t']];
}
