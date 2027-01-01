// Visualizzazione dei risultati (Mariana): deformata e diagrammi N, V, M sulla vista di Irene.
// Convenzioni dello schema v1.0: M positivo se tende le fibre dal lato −y locale,
// quindi il diagramma di M è disegnato dal lato delle fibre tese.
import * as THREE from 'three';
import { pesoProprioAsta } from './proprieta.js';
import { frecciaDalNodo } from './vista.js';

const COLORI = { M: 0x2f5fa7, V: 0x2d7a46, N: 0xc07a1a };

// nodi: mappa id → nodo, costruita una volta per disegno (D19: prima era ricostruita per ogni asta,
// 43 milioni di inserimenti su un modello da 4681 nodi e 9150 aste)
const mappaNodi = (modello) => new Map(modello.nodi.map((n) => [n.id, n]));
function geometriaAsta(nodi, a) {
  const ni = nodi.get(a.nodo_i), nj = nodi.get(a.nodo_j);
  const dx = nj.x - ni.x, dy = nj.y - ni.y, L = Math.hypot(dx, dy);
  return { ni, nj, L, c: dx / L, s: dy / L };
}

export function disegnaRisultati(gruppo, modello, ris, opzioni, S, caso) {
  while (gruppo.children.length) { const o = gruppo.children.pop(); o.geometry?.dispose(); o.material?.dispose(); }
  if (!ris) return [];
  const etichette = opzioni.diagramma ? disegnaDiagramma(gruppo, modello, ris, opzioni.diagramma, S, caso) : [];
  if (opzioni.deformata) disegnaDeformata(gruppo, modello, ris, S, caso);
  return etichette;
}

const fmtE = (v) => (Math.abs(v) < 5e-3 ? 0 : v).toLocaleString('it-IT', { maximumFractionDigits: Math.abs(v) >= 100 ? 0 : 1 });

// Carichi d'asta in componenti locali trasversali (wy uniforme, Py concentrati, trapezi), come nel convertitore.
function carichiTrasversali(modello, caso, a, c, s) {
  const out = { wy: 0, P: [], T: [] };
  const loc = (dir, v) => (dir === 'globale_y' ? v * c : dir === 'globale_x' ? -v * s : v);
  for (const q of caso?.carichi_aste || []) {
    if (q.asta !== a.id) continue;
    if (q.tipo === 'distribuito_uniforme') out.wy += loc(q.direzione, q.q);
    else if (q.tipo === 'distribuito_trapezio') out.T.push([loc(q.direzione, q.q_i), q.a, loc(q.direzione, q.q_j), q.b]);
    else out.P.push([loc(q.direzione, q.P), q.a]);
  }
  const pp = pesoProprioAsta(modello, caso, a);   // punto 158: regola unica in proprieta.js
  if (pp) out.wy += loc('globale_y', -pp);
  return out;
}

// Inflessione dell'asta a estremi incastrati sotto i carichi d'asta (soluzione particolare).
// Sommata all'interpolazione di Hermite degli spostamenti nodali dà la deformata esatta
// della trave di Eulero-Bernoulli per aste senza cerniere interne.
function inflessioneIncastrata(X, L, EI, car) {
  // spostamento in X dovuto alla forza P in a, trave incastrata (funzione di Green)
  const green = (P, a) => {
    const b = L - a;
    if (X <= a) return P * b * b * X * X * (3 * a * L - (3 * a + b) * X) / (6 * L ** 3 * EI);
    const Y = L - X;
    return P * a * a * Y * Y * (3 * b * L - (3 * b + a) * Y) / (6 * L ** 3 * EI);
  };
  let v = car.wy * X * X * (L - X) ** 2 / (24 * EI);
  for (const [P, a] of car.P) v += green(P, a);
  // trapezi (v1.1): integrale della funzione di Green per il carico lineare, diviso in X dove la
  // funzione ha il punto angoloso; Gauss a 3 punti, esatto per integrandi di quarto grado
  const g = [-Math.sqrt(0.6), 0, Math.sqrt(0.6)], p = [5 / 9, 8 / 9, 5 / 9];
  for (const [qi, a, qj, b] of car.T || []) {
    for (const [s0, s1] of [[a, Math.min(X, b)], [Math.max(X, a), b]]) {
      if (s1 <= s0) continue;
      const m = (s0 + s1) / 2, h = (s1 - s0) / 2;
      for (let k = 0; k < 3; k++) { const s = m + h * g[k]; v += p[k] * h * green(qi + (qj - qi) * (s - a) / (b - a), s); }
    }
  }
  return v;
}

// Punto 85 (Irene, Mariana, 17/11): il massimo del momento fra due punti del diagramma cade dove V = dM/dx si
// annulla. Con M e V agli estremi del tratto l'interpolazione di Hermite cubica è esatta per i carichi uniformi
// (M parabolico) e trapezoidali (M cubico); con un carico concentrato nel tratto è un'approssimazione.
// Punto 172 (Mariana, Irene, 20/12): `forze` sono le ascisse delle forze concentrate sull'asta. Un intervallo che
// ne contiene una, estremi compresi, è saltato: lì il taglio salta e Hermite sovrastima (D28, C30). Gli altri
// intervalli della stessa asta restano interpolati (C53: massimo 8,0625 kNm a 1,25 m, forza a 4 m).
export function massimoInterno(x, M, V, im, forze = []) {
  let migliore = { x: x[im], v: M[im] };
  for (const [a, b] of [[im - 1, im], [im, im + 1]]) {
    if (a < 0 || b >= x.length || Math.sign(V[a]) === Math.sign(V[b])) continue;
    if (forze.some((p) => p >= x[a] - 1e-9 && p <= x[b] + 1e-9)) continue;
    const h = x[b] - x[a];
    for (let k = 1; k < 64; k++) {
      const t = k / 64, t2 = t * t, t3 = t2 * t;
      const v = (2 * t3 - 3 * t2 + 1) * M[a] + (t3 - 2 * t2 + t) * h * V[a] + (-2 * t3 + 3 * t2) * M[b] + (t3 - t2) * h * V[b];
      if (Math.abs(v) > Math.abs(migliore.v)) migliore = { x: x[a] + t * h, v };
    }
  }
  return migliore;
}

// ascisse delle forze concentrate di ogni asta nel caso mostrato (punto 174, 21/12: prima l'unione di tutti i casi del
// modello, che escludeva anche intervalli senza forza). Per una combinazione `caso` è quello di casoEffettivo (app.js),
// che contiene i carichi d'asta di tutti i casi combinati; senza caso si torna all'unione, che è prudente
function forzeConcentrate(modello, caso) {
  const m = new Map();
  const casi = caso ? [caso] : (modello.casi_di_carico || []);
  for (const c of casi) for (const q of c.carichi_aste || []) {
    if (q.tipo === 'concentrato' && q.P) m.set(q.asta, [...(m.get(q.asta) || []), q.a]);
  }
  return m;
}

// Massimo di |M| di un'asta: fra i campioni e, dove è lecito, interpolato con Hermite in ogni intervallo in cui il
// taglio cambia segno e che non contiene forze concentrate (punto 172). Punto 176 (21/12): prima si guardavano
// solo gli intervalli vicini al campione più grande; con pochi punti (C8, 3 per asta) il campione più grande è
// all'estremo e il massimo vero, dentro l'ultimo intervallo, sfuggiva (33,52 invece di 34,25 kNm)
export function massimoAsta(s, forzeAsta = []) {
  const n = s.x.length;
  let migliore = { x: s.x[0], v: s.M[0] };
  for (let i = 1; i < n; i++) if (Math.abs(s.M[i]) > Math.abs(migliore.v)) migliore = { x: s.x[i], v: s.M[i] };
  if (!s.V) return migliore;
  for (let a = 0; a < n - 1; a++) {
    const r = massimoInterno(s.x, s.M, s.V, a + 1, forzeAsta);    // esamina gli intervalli [a, a+1] e [a+1, a+2]
    if (Math.abs(r.v) > Math.abs(migliore.v)) migliore = r;
  }
  return migliore;
}

// Punto 177 (Mariana, Irene, 22/12): punti per disegnare M. Fra due campioni il diagramma era un segmento; con pochi
// punti (C8, 3 per asta) la forma era sbagliata (mancava il minimo sul nodo della molla). Ora ogni intervallo senza
// forze concentrate è suddiviso con l'interpolazione di Hermite (pendenza V = dM/dx), esatta per carichi uniformi e
// trapezoidali (M di 2° e 3° grado); gli intervalli con una forza concentrata restano segmenti.
export function curvaM(s, forzeAsta = [], parti = 8) {
  const xs = [s.x[0]], vs = [s.M[0]];
  for (let a = 0; a < s.x.length - 1; a++) {
    const b = a + 1, h = s.x[b] - s.x[a];
    const libero = s.V && !forzeAsta.some((p) => p >= s.x[a] - 1e-9 && p <= s.x[b] + 1e-9);
    if (libero) {
      for (let k = 1; k < parti; k++) {
        const t = k / parti, t2 = t * t, t3 = t2 * t;
        xs.push(s.x[a] + t * h);
        vs.push((2 * t3 - 3 * t2 + 1) * s.M[a] + (t3 - 2 * t2 + t) * h * s.V[a] + (-2 * t3 + 3 * t2) * s.M[b] + (t3 - t2) * h * s.V[b]);
      }
    }
    xs.push(s.x[b]); vs.push(s.M[b]);
  }
  return { x: xs, v: vs };
}

// |M| massimo di un'asta, stesso valore di etichetta e tabella
export function momentoMassimo(s, forzeAsta = []) {
  return Math.abs(massimoAsta(s, forzeAsta).v);
}

// Punto 185 (Mariana, 31/12): |V| o |N| massimo di un'asta. Nel punto di una forza concentrata il diagramma ha un
// solo valore, quello a sinistra del salto: il valore a destra mancava e la tabella poteva sottostimare il massimo
// (C43, combinazione TOT: 4,5 kN invece di 6,0 kN). Il valore a destra si stima estrapolando i campioni seguenti:
// con tre campioni (parabola) è esatto per i carichi uniformi e trapezoidali, con due (retta) per quelli uniformi.
// I campioni usati non devono contenere altre forze concentrate.
// Dal 01/01 (Mariana) la stessa ricerca dà anche ascissa e segno del valore, per le etichette del disegno.
export function estremoValore(s, k, forzeAsta = []) {
  const x = s.x, v = s[k], n = x.length;
  let best = { x: x[0], v: v[0] };
  for (let i = 1; i < n; i++) if (Math.abs(v[i]) > Math.abs(best.v)) best = { x: x[i], v: v[i] };
  const forza = (lo, hi) => forzeAsta.some((p) => p > lo + 1e-9 && p <= hi + 1e-9);
  for (let i = 1; i < n - 2; i++) {
    if (!forzeAsta.some((p) => Math.abs(p - x[i]) < 1e-9)) continue;
    const m = i + 3 < n && !forza(x[i], x[i + 3]) ? 3 : (!forza(x[i], x[i + 2]) ? 2 : 0);
    if (!m) continue;
    let y = 0;
    for (let j = 1; j <= m; j++) {
      let l = 1;
      for (let h = 1; h <= m; h++) if (h !== j) l *= (x[i] - x[i + h]) / (x[i + j] - x[i + h]);
      y += l * v[i + j];
    }
    if (Math.abs(y) > Math.abs(best.v)) best = { x: x[i], v: y };
  }
  return best;
}

export function valoreMassimo(s, k, forzeAsta = []) {
  return Math.abs(estremoValore(s, k, forzeAsta).v);
}

// D41, punto 180 (Marisa, 23/12): segmenti delle frecce delle forze nodali, dallo stesso lato in cui vista.js le
// disegna. Con frecciaDalNodo (D34) la freccia passa sul lato libero quando dietro il nodo c'è un'asta allineata
// (H in punta a una trave): l'ostacolo va lì, non sull'asta. nodi: Map id → {x, y}; lunghezza S·0,1 come in vista.js
export function segmentiFrecceNodali(modello, caso, nodi, S) {
  const dirAste = (id) => modello.aste.filter((a) => a.nodo_i === id || a.nodo_j === id).map((a) => {
    const n0 = nodi.get(id), n1 = nodi.get(a.nodo_i === id ? a.nodo_j : a.nodo_i), L = Math.hypot(n1.x - n0.x, n1.y - n0.y) || 1;
    return [(n1.x - n0.x) / L, (n1.y - n0.y) / L];
  });
  return (caso?.carichi_nodali || []).flatMap((q) => {
    const nd = nodi.get(q.nodo); if (!nd) return [];
    const aste = dirAste(q.nodo), out = [];
    for (const [dx, dy] of [[Math.sign(q.Fx || 0), 0], [0, Math.sign(q.Fy || 0)]]) {
      if (!dx && !dy) continue;
      const k = (frecciaDalNodo(dx, dy, aste) ? 1 : -1) * S * 0.1;
      out.push({ x0: nd.x, y0: nd.y, x1: nd.x + dx * k, y1: nd.y + dy * k });
    }
    return out;
  });
}

function disegnaDiagramma(gruppo, modello, ris, comp, S, caso) {
  let max = 1e-12;
  for (const s of ris.sollecitazioni) for (const v of s[comp]) max = Math.max(max, Math.abs(v));
  // diagramma nullo (D18, Mariana): sotto 10⁻⁶ kN o kNm i valori sono solo residui di arrotondamento
  if (max < 1e-6) return [];
  const k = (S * 0.15) / max;
  const segno = comp === 'M' ? -1 : 1;
  const matRiemp = new THREE.MeshBasicMaterial({ color: COLORI[comp], transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false });
  const matLinea = new THREE.LineBasicMaterial({ color: COLORI[comp] });
  const etichette = [];
  const nodi = mappaNodi(modello);
  const aste = new Map(modello.aste.map((a) => [a.id, a]));
  // 18/11 (punto 87 riaperto): dove c'è una forza concentrata il taglio salta e l'interpolazione di Hermite
  // sovrastima il massimo (C30: 70,9 invece di 69,33 kNm). Dal 20/12 (punto 172) si salta solo l'intervallo che
  // contiene la forza, non tutta l'asta
  const forze = forzeConcentrate(modello, caso);
  // D41: numero di aste che arrivano a ogni nodo
  const grado = new Map();
  for (const a of modello.aste) for (const nid of [a.nodo_i, a.nodo_j]) grado.set(nid, (grado.get(nid) || 0) + 1);
  // D19: tutte le aste in una sola geometria di riempimento e una sola di contorno
  const pos = [], curva = [];
  for (const s of ris.sollecitazioni) {
    const a = aste.get(s.asta);
    const { ni, c, s: sn } = geometriaAsta(nodi, a);
    const asse = (x) => [ni.x + c * x, ni.y + sn * x];
    const punto = (x, v) => { const [px, py] = asse(x); const o = segno * k * v; return [px - sn * o, py + c * o]; };
    const disegno = comp === 'M' ? curvaM(s, forze.get(s.asta) || []) : { x: s.x, v: s[comp] };   // punto 177
    for (let i = 0; i < disegno.x.length - 1; i++) {
      const a0 = asse(disegno.x[i]), a1 = asse(disegno.x[i + 1]);
      const d0 = punto(disegno.x[i], disegno.v[i]), d1 = punto(disegno.x[i + 1], disegno.v[i + 1]);
      pos.push(...a0, 0, ...d0, 0, ...d1, 0, ...a0, 0, ...d1, 0, ...a1, 0);
      curva.push(...d0, 0, ...d1, 0);
    }
    // valori alle estremità e, se maggiore, il massimo interno (D3)
    const n = s.x.length, val = s[comp];
    const indici = [0, n - 1];
    // per M il massimo interno è quello di massimoAsta (anche fra un campione e l'estremo, punto 176)
    // per N e V quello di estremoValore, con il valore a destra delle forze concentrate (punto 185, 01/01)
    const mi = comp === 'M' ? massimoAsta(s, forze.get(s.asta) || []) : estremoValore(s, comp, forze.get(s.asta) || []);
    const interno = mi.x > s.x[0] + 1e-9 && mi.x < s.x[n - 1] - 1e-9;
    if (interno && Math.abs(mi.v) > Math.max(Math.abs(val[0]), Math.abs(val[n - 1])) * 1.01) indici.push(-1);
    // punto 176: se il massimo interno di M è vicino a un estremo (entro L/4) e il valore dell'estremo è quasi uguale
    // (oltre il 95 %), l'etichetta dell'estremo sarebbe un doppione sovrapposto (C8, nodo della molla: 33,5 accanto
    // a 34,3) ed è tolta. Il momento d'incastro di C53 (6,5 contro 8,06 a 1,25 m) resta
    if (comp === 'M' && indici.includes(-1)) {
      const L4 = (s.x[n - 1] - s.x[0]) / 4;
      for (const e of [0, n - 1]) {
        if (Math.abs(mi.x - s.x[e]) < L4 && Math.abs(val[e]) > 0.95 * Math.abs(mi.v)) indici.splice(indici.indexOf(e), 1);
      }
    }
    for (const i of indici) {
      const vero = i === -1 ? mi : { x: s.x[i], v: val[i] };
      if (Math.abs(vero.v) < max * 0.02) continue;
      // D23 (Irene, 12/11): le etichette d'estremità si spostano verso l'interno dell'asta, perché sul nodo
      // arrivano le frecce dei carichi nodali e le etichette delle altre aste
      // D41 (Irene, 23/12): dove si incontrano più aste le etichette d'estremità si allontanano di più dal nodo
      // lungo la propria asta (0,07·S invece di 0,04·S), così si capisce a quale asta appartengono (C5, nodo 3)
      const nodoE = i === 0 ? a.nodo_i : a.nodo_j, affollato = (grado.get(nodoE) || 0) >= 2;
      const L = s.x[n - 1], sp = Math.min(L * (affollato ? 0.2 : 0.12), S * (affollato ? 0.07 : 0.04)) * (i === 0 ? 1 : i === n - 1 ? -1 : 0);
      const [qx, qy] = punto(vero.x, vero.v * 1.15), px = qx + c * sp, py = qy + sn * sp;
      // M in valore assoluto: il lato del diagramma indica già le fibre tese; N e V con il segno
      etichette.push({ x: px, y: py, testo: fmtE(comp === 'M' ? Math.abs(vero.v) : vero.v), v: Math.abs(vero.v),
        dx: c * Math.sign(sp || 1), dy: sn * Math.sign(sp || 1) });
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  gruppo.add(new THREE.Mesh(g, matRiemp));
  const gl = new THREE.BufferGeometry();
  gl.setAttribute('position', new THREE.Float32BufferAttribute(curva, 3));
  gruppo.add(new THREE.LineSegments(gl, matLinea));
  // D19: sui modelli grandi solo le 150 etichette di valore assoluto maggiore (ogni etichetta è un elemento
  // della pagina riposizionato a ogni fotogramma)
  if (etichette.length > 150) etichette.sort((p, q) => q.v - p.v).length = 150;
  // D23: un'etichetta che cade su una già posta scorre lungo la propria asta, al più 4 passi; la larghezza
  // e l'altezza sono stimate in proporzione al modello (l'etichetta è larga circa 4 caratteri)
  const W = S * 0.09, H = S * 0.04, posate = [];
  // D34 (Irene, 04/12): anche l'arco di una coppia nodale (raggio S·0,04 in vista.js) è un ostacolo; il suo
  // ingombro verticale (±0,044·S) più mezza etichetta supera H, quindi ha una tolleranza propria in y
  const coppie = (caso?.carichi_nodali || []).filter((q) => q.Mz).map((q) => nodi.get(q.nodo)).filter(Boolean);
  // D41 (23/12): anche le frecce delle forze nodali (lunghe S·0,1 dal nodo, vista.js) coprivano le etichette
  // (C5: il «3» sotto la freccia di Fx); il segmento della freccia, dal lato in cui è disegnata, è un ostacolo
  const frecceN = segmentiFrecceNodali(modello, caso, nodi, S);
  const suFreccia = (e) => frecceN.some((f) => e.x > Math.min(f.x0, f.x1) - W / 2 && e.x < Math.max(f.x0, f.x1) + W / 2
    && e.y > Math.min(f.y0, f.y1) - H / 2 && e.y < Math.max(f.y0, f.y1) + H / 2);
  const urta = (e) => posate.some((p) => Math.abs(p.x - e.x) < W && Math.abs(p.y - e.y) < H)
    || coppie.some((n) => Math.abs(n.x - e.x) < W && Math.abs(n.y - e.y) < S * 0.065) || suFreccia(e);
  for (const e of etichette) {
    for (let k = 0; k < 4 && urta(e); k++) { e.x += e.dx * S * 0.04; e.y += e.dy * S * 0.04; }
    posate.push(e);
  }
  return etichette;
}

// Spostamenti lungo le aste (Mariana): per ogni asta 21 punti con ascissa X, spostamento assiale u e
// trasversale v locali. Usata dalla deformata e dallo spostamento massimo (D14).
function deformataAste(modello, ris, caso) {
  const sp = new Map(ris.spostamenti.map((u) => [u.nodo, u]));
  const rot = new Map((ris.rotazioni_aste || []).map((r) => [r.asta, r]));
  const nodi = mappaNodi(modello);
  return modello.aste.map((a) => {
    const geo = geometriaAsta(nodi, a), { L, c, s } = geo;
    const ui = sp.get(a.nodo_i), uj = sp.get(a.nodo_j);
    // spostamenti locali d'estremità
    const ui_x = c * ui.ux + s * ui.uy, vi = -s * ui.ux + c * ui.uy;
    const uj_x = c * uj.ux + s * uj.uy, vj = -s * uj.ux + c * uj.uy;
    // rotazioni d'estremità dell'asta dal solutore (D8): alla cerniera differiscono da quella del nodo.
    // Senza il dato (risultati di versioni precedenti) si usa la corda, approssimazione grafica.
    const r = rot.get(a.id), corda = (vj - vi) / L;
    const ti = a.svincoli?.rz_i ? (r ? r.phi_i : corda) : ui.rz, tj = a.svincoli?.rz_j ? (r ? r.phi_j : corda) : uj.rz;
    const approssimata = (a.svincoli?.rz_i || a.svincoli?.rz_j) && !r;
    const m = modello.materiali.find((x) => x.id === a.materiale), se = modello.sezioni.find((x) => x.id === a.sezione);
    const car = approssimata ? { wy: 0, P: [] } : carichiTrasversali(modello, caso, a, c, s);
    const punti = [];
    for (let i = 0; i <= 20; i++) {
      const x = i / 20, X = x * L;
      // funzioni di forma di Hermite (interpolazione dai soli spostamenti nodali)
      const N1 = 1 - 3 * x * x + 2 * x ** 3, N2 = L * (x - 2 * x * x + x ** 3), N3 = 3 * x * x - 2 * x ** 3, N4 = L * (-x * x + x ** 3);
      const v = N1 * vi + N2 * ti + N3 * vj + N4 * tj + inflessioneIncastrata(X, L, m.E * se.I, car);
      punti.push({ X, u: (1 - x) * ui_x + x * uj_x, v });
    }
    return { asta: a, geo, punti };
  });
}

function disegnaDeformata(gruppo, modello, ris, S, caso) {
  const aste = deformataAste(modello, ris, caso);
  // scala riferita a traslazioni e rotazioni (×S/10) dei nodi e allo spostamento lungo le aste (D22, 10/11:
  // sulle travi doppiamente incastrate i nodi non si spostano, la scala divideva per 10⁻¹² e la deformata
  // usciva dallo schermo). Sotto 10⁻⁹ m la deformata è solo rumore numerico e non si disegna
  // cicli e non Math.max(...elenco): sui modelli grandi l'elenco supera il limite di argomenti di JavaScript
  let max = 0;
  for (const { punti } of aste) for (const { u, v } of punti) max = Math.max(max, Math.hypot(u, v));
  for (const u of ris.spostamenti) max = Math.max(max, Math.hypot(u.ux, u.uy), Math.abs(u.rz) * S * 0.1);
  if (max < 1e-9) return 0;
  const k = (S * 0.08) / max;
  const mat = new THREE.LineDashedMaterial({ color: 0x2f5fa7, dashSize: S * 0.015, gapSize: S * 0.01 });
  // D19: tutte le aste in una sola geometria a segmenti
  const pts = [];
  for (const { geo: { ni, c, s }, punti } of aste) {
    const xy = punti.map(({ X, u, v }) => [ni.x + c * (X + k * u) - s * k * v, ni.y + s * (X + k * u) + c * k * v]);
    for (let i = 0; i < xy.length - 1; i++) pts.push(...xy[i], 0, ...xy[i + 1], 0);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  const l = new THREE.LineSegments(g, mat);
  l.computeLineDistances();
  gruppo.add(l);
  return k;
}

const fmt = (v, d = 2) => (Math.abs(v) < 5e-13 ? 0 : v).toLocaleString('it-IT', { minimumFractionDigits: d, maximumFractionDigits: d });

export function tabellaRisultati(modello, ris, caso) {
  if (!ris) return '<p class="vuoto">Premi «Calcola».</p>';
  let h = '<table><thead><tr><th>Nodo</th><th class="num">Rx [kN]</th><th class="num">Ry [kN]</th><th class="num">Mz [kNm]</th></tr></thead><tbody>';
  // D30 (Lucia, 25/11): righe in ordine di numero di nodo e d'asta, non nell'ordine del file
  const perNodo = [...ris.reazioni].sort((a, b) => a.nodo - b.nodo);
  const perAsta = [...ris.sollecitazioni].sort((a, b) => a.asta - b.asta);
  for (const r of perNodo) h += `<tr><td>${r.nodo}</td><td class="num">${fmt(r.Rx)}</td><td class="num">${fmt(r.Ry)}</td><td class="num">${fmt(r.Mz)}</td></tr>`;
  h += '</tbody></table><p></p><table><thead><tr><th>Asta</th><th class="num">|M| max</th><th class="num">|V| max</th><th class="num">|N| max</th></tr></thead><tbody>';
  const forze = forzeConcentrate(modello, caso);
  for (const s of perAsta) {
    const fa = forze.get(s.asta) || [];
    h += `<tr><td>${s.asta}</td><td class="num">${fmt(momentoMassimo(s, fa))}</td><td class="num">${fmt(valoreMassimo(s, 'V', fa))}</td><td class="num">${fmt(valoreMassimo(s, 'N', fa))}</td></tr>`;
  }
  // spostamento massimo lungo le aste, non solo nei nodi (D14): 21 punti per asta della deformata esatta
  let best = { d: -1 };
  for (const { asta, geo: { c, s: sn }, punti } of deformataAste(modello, ris, caso)) {
    for (const { X, u, v } of punti) {
      const ux = c * u - sn * v, uy = sn * u + c * v, d = Math.hypot(ux, uy);
      if (d > best.d) best = { d, ux, uy, asta: asta.id, X };
    }
  }
  h += `</tbody></table><p class="nota">Spostamento massimo: asta ${best.asta}, x = ${fmt(best.X)} m, ux = ${fmt(best.ux * 1000)} mm, uy = ${fmt(best.uy * 1000)} mm (deformata lungo le aste, 21 punti per asta). Unità: kN, kNm. Solutore: ${String(ris.solutore).replace(/[<>&]/g, '')}.</p>`;
  h += '<p class="nota">Deformata esatta lungo le aste: spostamenti e rotazioni d\'estremità, comprese quelle alle cerniere interne, più l\'inflessione dei carichi d\'asta.</p>';
  return h;
}
