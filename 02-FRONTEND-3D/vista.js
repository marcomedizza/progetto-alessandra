// Vista 3D del telaio (Irene): scena, telecamere, aste, nodi, vincoli, carichi, selezione.
import * as THREE from 'three';
import { OrbitControls } from './vendor/OrbitControls.js';
import { pesoProprioAsta } from './proprieta.js';

const COL = {
  asta: 0x3b4654, astaSel: 0xd9822b, nodo: 0x1d232b, vincolo: 0x6b7480,
  carico: 0xb23a2a, deformata: 0x2f5fa7, griglia: 0xd5d9df,
};

// D34 (Irene, 03/12): una forza nodale si disegna con la punta sul nodo e il corpo dal lato opposto alla direzione
// della forza. Se da quel lato parte un'asta collineare (Fx in punta a una trave orizzontale), il corpo coincide
// con l'asta e non si vede: la freccia si sposta allora sul lato libero, con la coda sul nodo e la stessa direzione.
// Se entrambi i lati sono occupati (nodo interno a un'asta continua) resta come prima.
// dx, dy: direzione della forza (unitaria); dirAste: direzioni unitarie dal nodo verso l'altro estremo di ogni asta.
export function frecciaDalNodo(dx, dy, dirAste) {
  const COS = Math.cos(10 * Math.PI / 180);
  const dietro = dirAste.some(([ux, uy]) => -(ux * dx + uy * dy) > COS);
  const avanti = dirAste.some(([ux, uy]) => ux * dx + uy * dy > COS);
  return dietro && !avanti;
}

// D38 (Irene, Mariana, 12/12; estratta il 13/12 per le prove): lato su cui spostare le frecce di un carico parallelo
// all'asta (D37). Dipende solo dalla giacitura, non dal verso dell'asta: lato superiore (y > 0); per le aste
// verticali, lato sinistro (x < 0). ax, ay: versore dell'asta dal nodo_i al nodo_j. Restituisce il versore del lato.
function latoFrecceAssiali(ax, ay) {
  const nx = -ay, ny = ax;
  const s = Math.abs(ny) > 1e-9 ? Math.sign(ny) : -Math.sign(nx);
  return [nx * s, ny * s];
}

// Punto 164 (Irene, Marisa, 17/12): geometria del carrello, estratta da simboloVincolo per poterla provare (D40).
// Il triangolo ha la punta nel nodo e la base a distanza 1,4d lungo −y; per il carrello con il solo ux impedito è
// ruotato di −90°, (x, y) → (y, −x). La linea del carrello sta dietro la base, a 1,7d dal nodo, dalla stessa parte.
// Restituisce la rotazione del triangolo, il centro della sua base e la posizione della linea (relativi al nodo).
function geometriaCarrello(uxImpedito, uyImpedito, d) {
  const rot = uyImpedito ? 0 : -Math.PI / 2;
  const ruota = ([x, y]) => [x * Math.cos(rot) - y * Math.sin(rot), x * Math.sin(rot) + y * Math.cos(rot)];
  const base = ruota([0, -d * 1.4]), linea = ruota([0, -d * 1.7]);
  return { rot, base, linea, conLinea: !(uxImpedito && uyImpedito) };
}

export class Vista {
  constructor(contenitore, onSeleziona) {
    this.box = contenitore;
    this.onSeleziona = onSeleziona;
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setPixelRatio(window.devicePixelRatio);
    this.renderer.setClearColor(0xf7f8fa);
    contenitore.appendChild(this.renderer.domElement);
    this.scene = new THREE.Scene();
    this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -1000, 1000);
    this.controlli = new OrbitControls(this.camera, this.renderer.domElement);
    this.controlli.enableDamping = false;
    this.gruppoModello = new THREE.Group();
    this.gruppoRisultati = new THREE.Group();
    this.scene.add(this.gruppoModello, this.gruppoRisultati);
    this.scene.add(new THREE.AmbientLight(0xffffff, 1.0));
    this.raycaster = new THREE.Raycaster();
    this.selezionabili = [];
    this.vistaCorrente = 'frontale';
    this.S = 1;
    this.etichette = [];
    this.strato = document.createElement('div');
    this.strato.className = 'strato-etichette';
    contenitore.appendChild(this.strato);
    this.centro = new THREE.Vector3();
    new ResizeObserver(() => this.ridimensiona()).observe(contenitore);
    this.renderer.domElement.addEventListener('pointerdown', (e) => { this._giu = [e.clientX, e.clientY]; });
    this.renderer.domElement.addEventListener('pointerup', (e) => {
      if (this._giu && Math.hypot(e.clientX - this._giu[0], e.clientY - this._giu[1]) < 4) this.clic(e);
    });
    // Disegno col mouse (Irene, D10): con onPunto impostato il clic restituisce il punto del piano del
    // telaio (z = 0) agganciato alla griglia di passo this.passo, oppure il nodo colpito.
    this.onPunto = null;
    this.passo = 0.5;
    this.grigliaDisegno = null;
    const ciclo = () => {
      this.controlli.update();
      this.renderer.render(this.scene, this.camera);
      this.posizionaEtichette();
      requestAnimationFrame(ciclo);
    };
    ciclo();
  }

  // Etichette numeriche dei diagrammi (Mariana, D3): elementi HTML posizionati sul punto 3D a ogni fotogramma.
  impostaEtichette(lista) {
    this.strato.replaceChildren();
    this.etichette = lista.map(({ x, y, testo }) => {
      const el = document.createElement('span');
      el.className = 'etichetta';
      el.textContent = testo;
      this.strato.appendChild(el);
      return { pos: new THREE.Vector3(x, y, 0), el };
    });
  }

  posizionaEtichette() {
    if (!this.etichette.length) return;
    const w = this.renderer.domElement.clientWidth, h = this.renderer.domElement.clientHeight;
    const v = new THREE.Vector3();
    for (const e of this.etichette) {
      v.copy(e.pos).project(this.camera);
      e.el.style.transform = `translate(${((v.x + 1) / 2) * w}px, ${((1 - v.y) / 2) * h}px) translate(-50%, -50%)`;
    }
  }

  ridimensiona() {
    const w = this.box.clientWidth, h = this.box.clientHeight;
    if (!w || !h) return;
    this.renderer.setSize(w, h);
    const a = w / h, m = this.S * 0.85;
    this.camera.left = -m * a; this.camera.right = m * a; this.camera.top = m; this.camera.bottom = -m;
    this.camera.updateProjectionMatrix();
  }

  svuota(g) {
    while (g.children.length) {
      const o = g.children.pop();
      o.traverse?.((x) => { x.geometry?.dispose(); x.material?.dispose?.(); });
    }
  }

  disegna(modello, caso, selezione) {
    this.svuota(this.gruppoModello);
    this.selezionabili = [];
    const nodi = new Map(modello.nodi.map((n) => [n.id, n]));
    const xs = modello.nodi.map((n) => n.x), ys = modello.nodi.map((n) => n.y);
    // cicli e non Math.min(...elenco), che supera il limite di argomenti sui modelli molto grandi
    let minx = Infinity, maxx = -Infinity, miny = Infinity, maxy = -Infinity;
    for (let i = 0; i < xs.length; i++) {
      minx = Math.min(minx, xs[i]); maxx = Math.max(maxx, xs[i]); miny = Math.min(miny, ys[i]); maxy = Math.max(maxy, ys[i]);
    }
    this.S = Math.max(maxx - minx, maxy - miny, 1);
    this.centro.set((minx + maxx) / 2, (miny + maxy) / 2, 0);
    const S = this.S;
    // geometrie e materiali condivisi (D19, Irene e Mariana): un cilindro di altezza 1 scalato sulla lunghezza
    // di ogni asta e una sfera per tutti i nodi, invece di una geometria e un materiale per elemento
    const G = {
      asta: new THREE.CylinderGeometry(S * 0.006, S * 0.006, 1, 8),
      presaAsta: new THREE.CylinderGeometry(S * 0.025, S * 0.025, 1, 6, 1, false, Math.PI / 6),
      anello: new THREE.RingGeometry(S * 0.008, S * 0.013, 20),
      nodo: new THREE.SphereGeometry(S * 0.012, 16, 12),
      nodoSel: new THREE.SphereGeometry(S * 0.018, 16, 12),
      presaNodo: new THREE.SphereGeometry(S * 0.035, 8, 6),
    };
    const M = {
      asta: new THREE.MeshBasicMaterial({ color: COL.asta }),
      sel: new THREE.MeshBasicMaterial({ color: COL.astaSel }),
      nodo: new THREE.MeshBasicMaterial({ color: COL.nodo }),
      invisibile: new THREE.MeshBasicMaterial({ visible: false }),
    };

    // aste
    for (const a of modello.aste) {
      const ni = nodi.get(a.nodo_i), nj = nodi.get(a.nodo_j);
      const p1 = new THREE.Vector3(ni.x, ni.y, 0), p2 = new THREE.Vector3(nj.x, nj.y, 0);
      const L = p1.distanceTo(p2);
      const sel = selezione?.tipo === 'asta' && selezione.id === a.id;
      const m = new THREE.Mesh(G.asta, sel ? M.sel : M.asta);
      m.scale.set(1, L, 1);
      m.position.copy(p1).add(p2).multiplyScalar(0.5);
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p2.clone().sub(p1).normalize());
      this.gruppoModello.add(m);
      // cilindro invisibile più largo per la selezione col mouse, ruotato di 30° perché nessuno spigolo cada sul piano del telaio
      const presa = new THREE.Mesh(G.presaAsta, M.invisibile);
      presa.position.copy(m.position); presa.quaternion.copy(m.quaternion); presa.scale.copy(m.scale);
      presa.userData = { tipo: 'asta', id: a.id };
      this.gruppoModello.add(presa);
      this.selezionabili.push(presa);
      for (const [lato, rel] of [['i', a.svincoli?.rz_i], ['j', a.svincoli?.rz_j]]) {
        if (!rel) continue;
        const p = lato === 'i' ? p1.clone().lerp(p2, 0.04) : p2.clone().lerp(p1, 0.04);
        const c = new THREE.Mesh(G.anello, M.asta);
        c.position.copy(p);
        this.gruppoModello.add(c);
      }
    }
    // nodi
    for (const n of modello.nodi) {
      const sel = selezione?.tipo === 'nodo' && selezione.id === n.id;
      const m = new THREE.Mesh(sel ? G.nodoSel : G.nodo, sel ? M.sel : M.nodo);
      m.position.set(n.x, n.y, 0);
      this.gruppoModello.add(m);
      // sfera invisibile più grande per facilitare la selezione col mouse
      const presa = new THREE.Mesh(G.presaNodo, M.invisibile);
      presa.position.set(n.x, n.y, 0);
      presa.userData = { tipo: 'nodo', id: n.id };
      this.gruppoModello.add(presa);
      this.selezionabili.push(presa);
    }
    // vincoli
    for (const v of modello.vincoli) this.gruppoModello.add(this.simboloVincolo(nodi.get(v.nodo), v));
    // carichi del caso
    if (caso) this.disegnaCarichi(modello, caso, nodi);
    // griglia di riferimento a terra
    const g = new THREE.GridHelper(S * 2, 20, COL.griglia, COL.griglia);
    g.position.set(this.centro.x, miny - S * 0.08, 0);
    this.gruppoModello.add(g);
    this.ridimensiona();
  }

  simboloVincolo(n, v) {
    // materiali condivisi da tutti i vincoli (punto 65, 11/11), come per le aste (D19); svuota() li rilascia e
    // three.js li ricarica al disegno successivo
    const S = this.S, g = new THREE.Group();
    const mat = (this.matVincolo ??= new THREE.MeshBasicMaterial({ color: COL.vincolo, side: THREE.DoubleSide }));
    const d = S * 0.035;
    if (v.ux && v.uy && v.rz) {                    // incastro
      const r = new THREE.Mesh(new THREE.PlaneGeometry(d * 2.4, d * 0.5), mat);
      r.position.set(n.x, n.y - d * 0.25, 0);
      g.add(r);
    } else if (v.rz && (v.ux || v.uy)) {            // D32 (Irene, 25/11): pattino, rotazione e una traslazione impedite
      // piastra accanto al nodo e due guide parallele alla direzione libera
      const libero = v.ux ? 'y' : 'x';             // ux impedito → scorre in verticale; uy impedito → in orizzontale
      const piastra = new THREE.Mesh(new THREE.PlaneGeometry(d * 0.5, d * 2), mat);
      const guida = () => new THREE.Mesh(new THREE.PlaneGeometry(d * 0.12, d * 2.6), mat);
      const g1 = guida(), g2 = guida();
      if (libero === 'y') {
        piastra.position.set(n.x + d * 0.35, n.y, 0); g1.position.set(n.x + d * 0.85, n.y, 0); g2.position.set(n.x + d * 1.25, n.y, 0);
      } else {
        for (const o of [piastra, g1, g2]) o.rotation.z = Math.PI / 2;
        piastra.position.set(n.x, n.y - d * 0.35, 0); g1.position.set(n.x, n.y - d * 0.85, 0); g2.position.set(n.x, n.y - d * 1.25, 0);
      }
      g.add(piastra, g1, g2);
    } else if (v.uy || v.ux) {                     // cerniera o carrello
      const sh = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(-d, -d * 1.4), new THREE.Vector2(d, -d * 1.4)]);
      const t = new THREE.Mesh(new THREE.ShapeGeometry(sh), mat);
      const gc = geometriaCarrello(!!v.ux, !!v.uy, d);   // D40 e punto 164: linea dietro la base del triangolo
      t.position.set(n.x, n.y, 0);
      t.rotation.z = gc.rot;                          // −90° per il vincolo solo orizzontale
      g.add(t);
      if (gc.conLinea) {                              // carrello: linea dietro la base
        const l = new THREE.Mesh(new THREE.PlaneGeometry(d * 2.4, d * 0.15), mat);
        l.rotation.z = gc.rot;
        l.position.set(n.x + gc.linea[0], n.y + gc.linea[1], 0);
        g.add(l);
      }
    } else if (v.rz) {                             // D35 (Irene, 04/12): sola rotazione impedita (C41)
      // quadrato pieno intorno al nodo: il nodo non ruota ma trasla in tutte le direzioni (nessun simbolo a terra)
      const q = new THREE.Mesh(new THREE.PlaneGeometry(d * 1.3, d * 1.3), mat);
      q.position.set(n.x, n.y, -0.001);
      g.add(q);
    }
    // molle (D21, Irene, 10/11): zig-zag con tratto di terra per ky (sotto il nodo) e kx (a sinistra);
    // per kr una spirale, il simbolo consueto della molla rotazionale
    const linea = (this.lineaVincolo ??= new THREE.LineBasicMaterial({ color: COL.vincolo }));
    const zigzag = (dx, dy) => {               // dx, dy: versore dal nodo verso terra
      const nx = -dy, ny = dx, L = d * 2.6, pts = [];
      pts.push(new THREE.Vector3(n.x, n.y, 0), new THREE.Vector3(n.x + dx * L * 0.15, n.y + dy * L * 0.15, 0));
      for (let i = 1; i <= 6; i++) {
        const t = 0.15 + (0.7 * i) / 7, w = (i % 2 ? 1 : -1) * d * 0.5;
        pts.push(new THREE.Vector3(n.x + dx * L * t + nx * w, n.y + dy * L * t + ny * w, 0));
      }
      pts.push(new THREE.Vector3(n.x + dx * L * 0.85, n.y + dy * L * 0.85, 0), new THREE.Vector3(n.x + dx * L, n.y + dy * L, 0));
      g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), linea));
      const terra = new THREE.Mesh(new THREE.PlaneGeometry(d * 2, d * 0.15), mat);
      terra.position.set(n.x + dx * L, n.y + dy * L, 0);
      if (dx) terra.rotation.z = Math.PI / 2;
      g.add(terra);
    };
    if (v.molle?.ky) zigzag(0, -1);
    if (v.molle?.kx) zigzag(-1, 0);
    if (v.molle?.kr) {
      const pts = [];
      for (let i = 0; i <= 48; i++) { const a = (i / 48) * Math.PI * 4, r = d * (0.2 + 0.9 * i / 48); pts.push(new THREE.Vector3(n.x + r * Math.cos(a), n.y + r * Math.sin(a), 0)); }
      g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), linea));
    }
    return g;
  }

  freccia(da, dir, lung) {
    const f = new THREE.ArrowHelper(dir.clone().normalize(), da, lung, COL.carico, lung * 0.3, lung * 0.18);
    // D31 (Irene, 25/11): una forza parallela a un'asta (Fx in punta a una trave orizzontale) restava nascosta
    // dentro il cilindro dell'asta; le frecce si disegnano sopra le aste
    f.line.material.depthTest = false; f.cone.material.depthTest = false; f.renderOrder = 10;
    return f;
  }

  disegnaCarichi(modello, caso, nodi) {
    const S = this.S, Lf = S * 0.1;
    // direzioni unitarie delle aste uscenti da ogni nodo (D34)
    const dirAste = (id) => modello.aste.filter((a) => a.nodo_i === id || a.nodo_j === id).map((a) => {
      const n0 = nodi.get(id), n1 = nodi.get(a.nodo_i === id ? a.nodo_j : a.nodo_i), L = Math.hypot(n1.x - n0.x, n1.y - n0.y) || 1;
      return [(n1.x - n0.x) / L, (n1.y - n0.y) / L];
    });
    const forza = (p, d, aste) => this.gruppoModello.add(frecciaDalNodo(d.x, d.y, aste)
      ? this.freccia(p.clone(), d, Lf) : this.freccia(p.clone().sub(d.clone().multiplyScalar(Lf)), d, Lf));
    for (const q of caso.carichi_nodali || []) {
      const n = nodi.get(q.nodo), p = new THREE.Vector3(n.x, n.y, 0), aste = dirAste(q.nodo);
      if (q.Fx) forza(p, new THREE.Vector3(Math.sign(q.Fx), 0, 0), aste);
      if (q.Fy) forza(p, new THREE.Vector3(0, Math.sign(q.Fy), 0), aste);
      if (q.Mz) {
        const t = new THREE.Mesh(new THREE.TorusGeometry(S * 0.04, S * 0.004, 6, 24, Math.PI * 1.5),
          new THREE.MeshBasicMaterial({ color: COL.carico }));
        t.position.copy(p);
        this.gruppoModello.add(t);
      }
    }
    const aste = new Map(modello.aste.map((a) => [a.id, a]));
    // D39 (Irene, 14/12): il peso proprio di un caso semplice non era disegnato (C34, C48 caso G), mentre nelle
    // combinazioni app.js lo rende come carico uniforme. Qui lo stesso: q = −γ·A verso −y globale su ogni asta
    // (punto 158, 15/12: regola unica pesoProprioAsta di proprieta.js, usata anche da app.js e risultati.js)
    const pesoProprio = modello.aste.flatMap((a) => {
      const pp = pesoProprioAsta(modello, caso, a);
      return pp ? [{ asta: a.id, tipo: 'distribuito_uniforme', direzione: 'globale_y', q: -pp }] : [];
    });
    for (const q of [...(caso.carichi_aste || []), ...pesoProprio]) {
      const a = aste.get(q.asta), ni = nodi.get(a.nodo_i), nj = nodi.get(a.nodo_j);
      const p1 = new THREE.Vector3(ni.x, ni.y, 0), p2 = new THREE.Vector3(nj.x, nj.y, 0);
      const ax = p2.clone().sub(p1).normalize(), ny = new THREE.Vector3(-ax.y, ax.x, 0);
      const dirBase = q.direzione === 'globale_y' ? new THREE.Vector3(0, 1, 0)
        : q.direzione === 'globale_x' ? new THREE.Vector3(1, 0, 0) : ny;
      const L = p1.distanceTo(p2);
      // [posizione relativa, valore] di ogni freccia; trapezio (v1.1): frecce da a a b, lunghe in proporzione
      // lunghezza = l·|valore|/qmax: frecce uguali per uniformi e concentrati, proporzionali nel trapezio
      // (D20, 07/11: con qmax = 1 le frecce degli uniformi risultavano lunghe |q| volte il dovuto)
      let frecce, l = Lf * 0.6, qmax;
      if (q.tipo === 'distribuito_uniforme') { frecce = [...Array(9).keys()].map((k) => [k / 8, q.q]); qmax = Math.abs(q.q) || 1; }
      else if (q.tipo === 'concentrato') { frecce = [[q.a / L, q.P]]; l = Lf; qmax = Math.abs(q.P) || 1; }
      else {
        frecce = [...Array(7).keys()].map((k) => [(q.a + (q.b - q.a) * k / 6) / L, q.q_i + (q.q_j - q.q_i) * k / 6]);
        qmax = Math.max(Math.abs(q.q_i), Math.abs(q.q_j)) || 1;
      }
      // D37 (Irene, 08/12): un carico parallelo all'asta (assiale, C43) si disegnerebbe sopra l'asta stessa;
      // le sue frecce si spostano di lato, a distanza fissa dall'asse.
      // D38 (Irene, Mariana, 12/12): il lato non dipende più dal verso dell'asta. Con il semipiano +y locale
      // un'asta percorsa da destra a sinistra (C47) aveva le frecce sotto, sopra il simbolo del carrello, mentre la
      // stessa trave definita da sinistra a destra (C45) le aveva sopra. Ora: lato superiore (y > 0); per le aste
      // verticali, lato sinistro (x < 0)
      const [lx, ly] = latoFrecceAssiali(ax.x, ax.y);
      const scosta = Math.abs(dirBase.dot(ax)) > Math.cos(10 * Math.PI / 180) ? new THREE.Vector3(lx, ly, 0).multiplyScalar(Lf * 0.25) : null;
      for (const [t, val] of frecce) {
        if (!val) continue;
        const d = dirBase.clone().multiplyScalar(Math.sign(val)), lv = l * Math.max(0.15, Math.abs(val) / qmax);
        const p = p1.clone().lerp(p2, t);
        if (scosta) p.add(scosta);
        this.gruppoModello.add(this.freccia(p.clone().sub(d.clone().multiplyScalar(lv)), d, lv));
      }
    }
  }

  vista(nome) {
    this.vistaCorrente = nome;
    const c = this.centro, D = this.S * 5;
    this.camera.up.set(0, 1, 0);
    if (nome === 'frontale') this.camera.position.set(c.x, c.y, D);
    else if (nome === 'alto') { this.camera.position.set(c.x, c.y + D, 0.0001); this.camera.up.set(0, 0, -1); }
    else this.camera.position.set(c.x + D * 0.6, c.y + D * 0.5, D * 0.8);
    this.controlli.target.copy(c);
    this.controlli.enableRotate = nome === 'asso';
    this.camera.zoom = 1;
    this.ridimensiona();   // inquadratura riferita alla dimensione del modello corrente (this.S)
    this.camera.updateProjectionMatrix();
    this.controlli.update();
  }

  clic(e) {
    const r = this.renderer.domElement.getBoundingClientRect();
    const v = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    this.raycaster.setFromCamera(v, this.camera);
    const hit = this.raycaster.intersectObjects(this.selezionabili, false);
    // i nodi hanno la precedenza sulle aste quando sono entrambi colpiti
    const nodo = hit.find((h) => h.object.userData.tipo === 'nodo');
    if (this.onPunto) {
      if (nodo) { this.onPunto({ nodo: nodo.object.userData.id }); return; }
      const p = new THREE.Vector3();
      if (!this.raycaster.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), p)) return;  // vista dall'alto
      const g = (t) => Math.round(Math.round(t / this.passo) * this.passo * 1e6) / 1e6;
      this.onPunto({ x: g(p.x), y: g(p.y) });
      return;
    }
    const scelto = nodo || hit[0];
    this.onSeleziona(scelto ? scelto.object.userData : null);
  }

  // true se il punto (x, y) del piano del telaio è dentro l'inquadratura corrente (D12)
  inQuadro(x, y) {
    const v = new THREE.Vector3(x, y, 0).project(this.camera);
    return Math.abs(v.x) <= 0.95 && Math.abs(v.y) <= 0.95;
  }

  // Griglia del piano del telaio con il passo di aggancio, visibile solo durante il disegno.
  mostraGrigliaDisegno(attiva) {
    if (this.grigliaDisegno) { this.scene.remove(this.grigliaDisegno); this.grigliaDisegno.geometry.dispose(); this.grigliaDisegno = null; }
    if (!attiva) return;
    const n = 2 * Math.min(200, Math.ceil((this.S * 1.5) / this.passo));  // pari: linee sui multipli del passo
    const g = new THREE.GridHelper(n * this.passo, n, 0xc9d3e3, 0xe3e8ef);
    g.rotation.x = Math.PI / 2;
    g.position.set(Math.round(this.centro.x / this.passo) * this.passo, Math.round(this.centro.y / this.passo) * this.passo, -0.001);
    this.grigliaDisegno = g;
    this.scene.add(g);
  }
}
