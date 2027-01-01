// Prove del massimo interno del momento (punto 85; Mariana, 17/11/2026), del lato delle frecce nodali (D34) e assiali (D38). Uso: node prove_risultati.mjs
// La funzione massimoInterno è estratta dal sorgente perché risultati.js importa three dal navigatore.
import fs from 'fs';
import assert from 'assert';
import path from 'path';
import { fileURLToPath } from 'url';

const qui = path.dirname(fileURLToPath(import.meta.url));
const src = fs.readFileSync(path.join(qui, 'risultati.js'), 'utf8');
const corpo = src.slice(src.indexOf('export function massimoInterno'), src.indexOf('function disegnaDiagramma'));
const massimoInterno = new Function(corpo.replaceAll('export ', '') + '; return massimoInterno;')();
const momentoMassimo = new Function(corpo.replaceAll('export ', '') + '; return momentoMassimo;')();
const curvaM = new Function(corpo.replaceAll('export ', '') + '; return curvaM;')();

function campiona(passo, n, M, V) {
  const x = [], m = [], v = [];
  for (let i = 0; i <= n; i++) { const t = i * passo; x.push(t); m.push(M(t)); v.push(V(t)); }
  let im = 0;
  for (let i = 1; i < n; i++) if (Math.abs(m[i]) > Math.abs(m[im])) im = i;
  return [x, m, v, im];
}

let n = 0;
// 1. parabola: colonna sinistra di C28, M = HA·y − 2y², massimo HA²/8 in y = HA/4
const HA = 10.529411764705882;
let r = massimoInterno(...campiona(0.25, 20, (y) => HA * y - 2 * y * y, (y) => HA - 4 * y));
assert(Math.abs(r.v - HA * HA / 8) < 1e-3 && Math.abs(r.x - HA / 4) < 0.01); n++;
// 2. cubica: trave appoggiata con trapezio 10→30 kN/m, L = 6 m
r = massimoInterno(...campiona(0.6, 10, (t) => 50 * t - 5 * t * t - 20 / 36 * t ** 3, (t) => 50 - 10 * t - 20 / 12 * t * t));
assert(Math.abs(r.v - 90.6165) < 1e-3); n++;
// 3. taglio senza cambio di segno nei tratti vicini: resta il valore campionato
const [x, m, v] = campiona(1, 4, (t) => t, () => 1);
r = massimoInterno(x, m, v, 3);
assert(r.v === 3 && r.x === 3); n++;
// 4. momento negativo (fibre superiori tese): cerca il massimo in valore assoluto
r = massimoInterno(...campiona(0.25, 20, (y) => -(HA * y - 2 * y * y), (y) => -(HA - 4 * y)));
assert(Math.abs(r.v + HA * HA / 8) < 1e-3); n++;
// 5-8. D34 (Irene, 03/12): lato della freccia di una forza nodale, funzione estratta da vista.js
const srcV = fs.readFileSync(path.join(qui, 'vista.js'), 'utf8');
const corpoV = srcV.slice(srcV.indexOf('function frecciaDalNodo'), srcV.indexOf('export class Vista'));
const frecciaDalNodo = new Function(corpoV + '; return frecciaDalNodo;')();
// C36, C39: H verso destra in punta a una trave orizzontale che arriva da sinistra → coda sul nodo, lato libero
assert.equal(frecciaDalNodo(1, 0, [[-1, 0]]), true); n++;
// P verso il basso sulla stessa punta: il corpo sta sopra il nodo, nessuna asta lì → come prima
assert.equal(frecciaDalNodo(0, -1, [[-1, 0]]), false); n++;
// nodo interno a una trave continua: entrambi i lati occupati → come prima
assert.equal(frecciaDalNodo(1, 0, [[-1, 0], [1, 0]]), false); n++;
// colonna che sale dal nodo (C3, forza orizzontale in testa a un portale): nessuna asta orizzontale dietro → come prima
assert.equal(frecciaDalNodo(1, 0, [[0, -1], [1, 0]]), false); n++;
// 9-12. D38 (Irene, Mariana, 13/12): lato delle frecce assiali indipendente dal verso dell'asta
const latoFrecceAssiali = new Function(corpoV + '; return latoFrecceAssiali;')();
const vicino = ([a, b], [c, d]) => Math.abs(a - c) < 1e-12 && Math.abs(b - d) < 1e-12;
// C45 (sinistra → destra) e C47 (destra → sinistra): sopra in entrambi i casi; prima del 12/12 C47 andava sotto
assert(vicino(latoFrecceAssiali(1, 0), [0, 1]) && vicino(latoFrecceAssiali(-1, 0), [0, 1])); n++;
// colonne C43 e C46 (dal basso in alto) e la stessa colonna definita dall'alto in basso: a sinistra
assert(vicino(latoFrecceAssiali(0, 1), [-1, 0]) && vicino(latoFrecceAssiali(0, -1), [-1, 0])); n++;
// asta inclinata nei due versi: stesso lato, in alto a sinistra
assert(vicino(latoFrecceAssiali(0.8, 0.6), [-0.6, 0.8]) && vicino(latoFrecceAssiali(-0.8, -0.6), [-0.6, 0.8])); n++;
// il lato è sempre perpendicolare all'asta e unitario
for (const t of [0.1, 1, 2, 3, 4, 5, 6]) {
  const [ax, ay] = [Math.cos(t), Math.sin(t)], [lx, ly] = latoFrecceAssiali(ax, ay);
  assert(Math.abs(lx * ax + ly * ay) < 1e-12 && Math.abs(Math.hypot(lx, ly) - 1) < 1e-12);
}
n++;
// 13-15. Punto 164 (Irene, Marisa, 17/12): la linea del carrello sta dietro la base del triangolo (D40)
const geometriaCarrello = new Function(corpoV + '; return geometriaCarrello;')();
const d = 1;
// carrello con uy impedito: base e linea sotto il nodo
let gc = geometriaCarrello(false, true, d);
assert(vicino(gc.base, [0, -1.4]) && vicino(gc.linea, [0, -1.7]) && gc.conLinea); n++;
// carrello con ux impedito (C9, C50): base e linea a sinistra; prima del 16/12 la linea era a +1,7, a destra
gc = geometriaCarrello(true, false, d);
assert(vicino(gc.base, [-1.4, 0]) && vicino(gc.linea, [-1.7, 0]) && gc.conLinea); n++;
// in ogni caso linea e base dalla stessa parte, la linea più lontana dal nodo; la cerniera non ha linea
for (const [ux, uy] of [[false, true], [true, false]]) {
  const g = geometriaCarrello(ux, uy, d);
  assert(g.base[0] * g.linea[0] + g.base[1] * g.linea[1] > 0 && Math.hypot(...g.linea) > Math.hypot(...g.base));
}
assert.equal(geometriaCarrello(true, true, d).conLinea, false); n++;
// 16-18. Punto 172 (Mariana, Irene, 20/12): forze concentrate e massimo interno
// trave appoggiata L = 4 m con P = 10 kN in mezzeria: il massimo vero è PL/4 = 10 kNm proprio sotto la forza.
// Senza l'esclusione l'interpolazione di Hermite lo sovrastima (D28); con la forza in x = 2 resta 10
{
  const xs = [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4];
  const Mt = xs.map((t) => (t <= 2 ? 5 * t : 5 * (4 - t)));
  const Vt = xs.map((t) => (t < 2 ? 5 : -5));   // nel punto della forza il taglio è già quello a destra
  const senza = massimoInterno(xs, Mt, Vt, 4);
  assert(senza.v > 10.01);                      // il difetto D28, riprodotto
  const con = massimoInterno(xs, Mt, Vt, 4, [2]);
  assert(Math.abs(con.v - 10) < 1e-12); n++;
}
// C53, combinazione TOT, dal risolutore di riferimento: forza a 4 m, massimo vero 8,0625 kNm a 1,25 m (V = 0),
// calcolato il 19/12 integrando i carichi; prima del 20/12 l'etichetta e il pannello davano 8,00
{
  const rif = JSON.parse(fs.readFileSync(path.join(qui, '..', '06-TESTING', 'casi', 'C53_mensola_al_contrario_carichi.riferimento.json'), 'utf8'));
  const s53 = rif.sollecitazioni[0];
  const m = momentoMassimo(s53, [4]);
  assert(Math.abs(m - 8.0625) < 2e-3, `C53: ${m}`); n++;
  // la stessa asta senza indicare la forza darebbe lo stesso valore, perché la forza è lontana dal massimo
  assert(Math.abs(momentoMassimo(s53, []) - m) < 1e-12); n++;
}
// 19. Punto 176 (21/12): C8 con 3 punti per asta; il campione più grande è all'estremo (33,52 kNm), il massimo vero
// è nell'ultimo intervallo, 34,2514 kNm dal risolutore campionato in 2001 punti
{
  const rif = JSON.parse(fs.readFileSync(path.join(qui, '..', '06-TESTING', 'casi', 'C8_molla_in_mezzeria.riferimento.json'), 'utf8'));
  const s8 = rif.sollecitazioni.find((x) => x.asta === 1);
  assert(Math.abs(momentoMassimo(s8, []) - 34.2514) < 1e-3, `C8: ${momentoMassimo(s8, [])}`); n++;
}
// 20-21. Punto 177 (22/12): disegno di M con Hermite fra i campioni
{
  // C8 con 3 punti per asta: la curva disegnata passa per il massimo vero (34,25 kNm) e torna a 33,52 sul nodo
  const rif = JSON.parse(fs.readFileSync(path.join(qui, '..', '06-TESTING', 'casi', 'C8_molla_in_mezzeria.riferimento.json'), 'utf8'));
  const s8 = rif.sollecitazioni.find((x) => x.asta === 1), cm = curvaM(s8, [], 16);
  const vmax = Math.max(...cm.v.map(Math.abs));
  assert(Math.abs(vmax - 34.2514) < 0.01 && Math.abs(cm.v[cm.v.length - 1] - s8.M[2]) < 1e-12, `C8: ${vmax}`); n++;
  // parabola esatta: trave appoggiata, q = 10 kN/m, L = 6 m, 3 campioni; ogni punto disegnato vale q·x·(L − x)/2
  const sp = { x: [0, 3, 6], M: [0, 45, 0], V: [30, 0, -30] }, cp = curvaM(sp, [], 8);
  assert(cp.x.every((x, i) => Math.abs(cp.v[i] - 5 * x * (6 - x)) < 1e-9)); n++;
}
// 22-23. Punto 180 (Marisa, 23/12): l'ostacolo della freccia nodale sta dal lato in cui vista.js la disegna
{
  const segmentiFrecceNodali = new Function('frecciaDalNodo', corpo.replaceAll('export ', '') + '; return segmentiFrecceNodali;')(frecciaDalNodo);
  const S = 10, vicinoS = (f, x0, y0, x1, y1) => [f.x0 - x0, f.y0 - y0, f.x1 - x1, f.y1 - y1].every((d) => Math.abs(d) < 1e-12);
  // trave orizzontale che arriva da sinistra, H verso destra in punta (C36, C39): freccia sul lato libero, a destra;
  // P verso il basso sulla stessa punta: corpo sopra il nodo
  const trave = { aste: [{ nodo_i: 1, nodo_j: 2 }] }, nt = new Map([[1, { x: 0, y: 0 }], [2, { x: 4, y: 0 }]]);
  const st = segmentiFrecceNodali(trave, { carichi_nodali: [{ nodo: 2, Fx: 10, Fy: -5 }] }, nt, S);
  assert(st.length === 2 && vicinoS(st[0], 4, 0, 5, 0) && vicinoS(st[1], 4, 0, 4, 1), JSON.stringify(st)); n++;
  // testa di un portale (C3): colonna sotto, traverso a destra, H verso destra → corpo a sinistra, come prima del 23/12
  const portale = { aste: [{ nodo_i: 1, nodo_j: 2 }, { nodo_i: 2, nodo_j: 3 }] };
  const np = new Map([[1, { x: 0, y: 0 }], [2, { x: 0, y: 4 }], [3, { x: 6, y: 4 }]]);
  const sp = segmentiFrecceNodali(portale, { carichi_nodali: [{ nodo: 2, Fx: 20 }] }, np, S);
  assert(sp.length === 1 && vicinoS(sp[0], 0, 4, -1, 4), JSON.stringify(sp)); n++;
}
// 24-27. Punto 185 (Mariana, 31/12 e 01/01): valore a destra delle forze concentrate per |V| e |N|
{
  const estremoValore = new Function(corpo.replaceAll('export ', '') + '; return estremoValore;')();
  // C43 TOT: colonna di 4 m, taglio lineare, forza a 2 m; a sinistra 4,0, a destra −6,0 (retta o parabola, esatte)
  const s = { x: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4], V: [-2, -0.5, 1, 2.5, 4, -4.5, -3, -1.5, 0] };
  const e = estremoValore(s, 'V', [2]);
  assert(Math.abs(e.v + 6) < 1e-12 && e.x === 2, JSON.stringify(e)); n++;
  // senza la forza nell'elenco resta il massimo dei campioni (4,5 a 2,5 m): la correzione vale solo dove c'è un salto
  const e0 = estremoValore(s, 'V', []);
  assert(e0.v === -4.5 && e0.x === 2.5, JSON.stringify(e0)); n++;
  // taglio parabolico (trapezio) a destra della forza a 1 m: V = −8 + (x − 1)², valore a destra −8. La parabola per
  // 3 campioni lo trova esatto; la retta per 2 darebbe −10
  const ep = estremoValore({ x: [0, 1, 2, 3, 4], V: [0.5, 0.2, -7, -4, 1] }, 'V', [1]);
  assert(Math.abs(ep.v + 8) < 1e-12 && ep.x === 1, JSON.stringify(ep)); n++;
  // un'altra forza fra i campioni di destra impedisce l'estrapolazione su quei campioni (C44 ha una sola forza)
  const s2 = { x: [0, 1, 2, 3, 4], N: [1, 1, 0, 0, 0] };
  const e2 = estremoValore(s2, 'N', [1, 2]);
  assert(e2.v === 1, JSON.stringify(e2)); n++;
}
console.log(`${n} prove superate`);
