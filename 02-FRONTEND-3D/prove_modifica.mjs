// Prove delle funzioni di modifica del modello (Natalia, 06/11). Uso: node 02-FRONTEND-3D/prove_modifica.mjs
import assert from 'node:assert/strict';
import { modelloNuovo, aggiungiNodo, aggiungiAsta, aggiungiCaricoTrapezio, impostaCedimento, aggiungiTermico } from './modifica.js';
import { pesoProprioAsta, testoMolle, tipoVincolo, inclinazione } from './proprieta.js';
import { readFileSync, readdirSync } from 'node:fs';
const caso = (nome) => JSON.parse(readFileSync(new URL(`../06-TESTING/casi/${nome}.json`, import.meta.url)));

const prove = {
  'punto 43: la versione dello schema sale e non scende'() {
    const m = modelloNuovo(), c = m.casi_di_carico[0];
    assert.equal(m.schema_version, '1.0');
    assert.equal(aggiungiCaricoTrapezio(m, c, 1, -10, -20, 0, 6), true);
    assert.equal(m.schema_version, '1.1');
    assert.equal(aggiungiTermico(m, c, 1, 0, 10), true);
    assert.equal(m.schema_version, '1.2');
    assert.equal(aggiungiCaricoTrapezio(m, c, 1, -5, -5, 1, 2), true);
    assert.equal(impostaCedimento(m, c, 2, { ux: 0, uy: -0.01, rz: 0 }), true);
    assert.equal(m.schema_version, '1.2');
  },
  'trapezio fuori dall\'asta e direzione non valida rifiutati'() {
    const m = modelloNuovo(), c = m.casi_di_carico[0];
    assert.match(aggiungiCaricoTrapezio(m, c, 1, -10, -10, 0, 7), /dentro l'asta/);
    assert.match(aggiungiCaricoTrapezio(m, c, 1, -10, -10, 0, 6, 'obliqua'), /Direzione/);
  },
  'cedimento solo sulle componenti vincolate'() {
    const m = modelloNuovo(), c = m.casi_di_carico[0];
    assert.match(impostaCedimento(m, c, 2, { ux: 0.01, uy: 0, rz: 0 }), /non ha ux vincolato/);
    assert.equal(impostaCedimento(m, c, 2, { ux: 0, uy: -0.01, rz: 0 }), true);
    assert.deepEqual(c.cedimenti, [{ nodo: 2, uy: -0.01 }]);
    assert.equal(impostaCedimento(m, c, 2, { ux: 0, uy: 0, rz: 0 }), true);   // azzerato: rimosso
    assert.equal(c.cedimenti, undefined);
  },
  'ΔT: servono α e h, niente ΔT uniforme con assiale rigida'() {
    const m = modelloNuovo(), c = m.casi_di_carico[0];
    delete m.sezioni[0].h;
    assert.match(aggiungiTermico(m, c, 1, 0, 10), /altezza h/);
    delete m.materiali[0].alfa_t;
    assert.match(aggiungiTermico(m, c, 1, 20, 0), /Manca α/);
    const m2 = modelloNuovo();
    m2.analisi.deformabilita_assiale = false;
    assert.match(aggiungiTermico(m2, m2.casi_di_carico[0], 1, 20, 0), /deformabilità assiale/);
  },
  'nodi e aste: doppioni rifiutati, identificativi progressivi'() {
    const m = modelloNuovo();
    assert.equal(aggiungiNodo(m, 0, 3), 3);
    assert.match(String(aggiungiNodo(m, 0, 3)), /Esiste già/);
    assert.equal(aggiungiAsta(m, 1, 3, 'IPE300'), 2);
    assert.match(String(aggiungiAsta(m, 3, 1, 'IPE300')), /Esiste già/);
  },
  'pannello (Lucia, 29/11): peso proprio di C34 e molle di C36'() {
    const m = caso('C34_mensola_peso_momento'), a = m.aste[0];
    const G = m.casi_di_carico.find((c) => c.id === 'G'), M = m.casi_di_carico.find((c) => c.id === 'M');
    assert.ok(Math.abs(pesoProprioAsta(m, G, a) - 78.5 * 0.005381) < 1e-12);   // 0,4224 kN/m, 1,69 kN su 4 m
    assert.equal(pesoProprioAsta(m, M, a), null);
    const m36 = caso('C36_mensola_molle');
    assert.equal(testoMolle(m36.vincoli[0]), 'kx = 10.000 kN/m · kr = 5000 kNm/rad');
    assert.equal(testoMolle({ nodo: 1, ux: true }), '');
  },
  'pannello (Lucia, 30/11): inclinazione di C37 e pattino di C38'() {
    const m = caso('C37_inclinata_carichi_locali'), n = new Map(m.nodi.map((x) => [x.id, x])), a = m.aste[0];
    const g = inclinazione(n.get(a.nodo_i), n.get(a.nodo_j));
    assert.ok(Math.abs(g - Math.atan2(3, 4) * 180 / Math.PI) < 1e-9, String(g));   // da (0,0) a (4,3): 36,87°
    const m38 = caso('C38_incastro_pattino');
    assert.deepEqual(m38.vincoli.map(tipoVincolo), ['incastro', 'pattino (uy libero)']);
    assert.equal(tipoVincolo(caso('C36_mensola_molle').vincoli[0]), 'carrello (uy impedito), con molle');
    assert.equal(inclinazione({ x: 0, y: 0 }, { x: 0, y: 3 }), 90);
  },
  'pannello (Lucia, 01/12): vincoli, inclinazioni e peso proprio di tutti i casi C1-C53'() {
    const dir = new URL('../06-TESTING/casi/', import.meta.url);
    const nomi = readdirSync(dir).filter((f) => /^C\d+_.*\.json$/.test(f) && !/\.(atteso|riferimento)\.json$/.test(f));
    assert.equal(nomi.length, 53);   // C39 dal 02/12, C40 e C41 dal 04/12, C42 dal 06/12, C43 e C44 dal 08/12, C45 dal 09/12, C46 dal 10/12, C47 dal 11/12, C48 dal 14/12, C49 dal 15/12, C50 dal 16/12, C51 dal 17/12, C52 e C53 dal 18/12
    const tipi = new Set();
    for (const f of nomi) {
      const m = JSON.parse(readFileSync(new URL(f, dir))), n = new Map(m.nodi.map((x) => [x.id, x]));
      for (const v of m.vincoli) {
        const t = tipoVincolo(v);
        assert.ok(t && !t.includes('undefined') && t !== 'nessun vincolo rigido', `${f} nodo ${v.nodo}: ${t}`);
        tipi.add(t.replace(', con molle', ''));
      }
      for (const a of m.aste) assert.ok(Number.isFinite(inclinazione(n.get(a.nodo_i), n.get(a.nodo_j))), `${f} asta ${a.id}`);
      for (const c of m.casi_di_carico) for (const a of m.aste) {
        const q = pesoProprioAsta(m, c, a);
        assert.ok(c.peso_proprio ? q >= 0 : q === null, `${f} caso ${c.id} asta ${a.id}`);
      }
    }
    // tutti i tipi di vincolo della suite hanno un nome nel pannello
    assert.deepEqual([...tipi].sort(), ['carrello (ux impedito)', 'carrello (uy impedito)', 'cerniera', 'incastro', 'pattino (ux libero)', 'pattino (uy libero)', 'sola rotazione impedita', 'solo molle']);
  },
};

let n = 0;
for (const [nome, f] of Object.entries(prove)) { f(); n++; console.log('✓', nome); }
console.log(`${n} prove superate`);
