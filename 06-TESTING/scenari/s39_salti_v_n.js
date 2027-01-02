// S39 (Renata, Mariana, 02/01/2027): punti 185 e 186. Nelle combinazioni TOT di C43, C44 e C46 il massimo di |V| o |N|
// cade subito a destra di una forza concentrata. Tabella ed etichette del disegno devono mostrare il valore a destra
// del salto, non il campione più grande (prima 4,50, 2,40 e 3,94 kN).
const { chromium } = require('playwright');
(async () => {
  const OUT = process.argv[2];
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1300, height: 760 } });
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  const w = (ms) => p.waitForTimeout(ms), esito = {};
  const num = (t) => Number(t.replace(/\./g, '').replace(',', '.').replace('−', '-'));
  await p.goto('http://127.0.0.1:8765/'); await w(1200);
  // caso, componente, valore atteso (con segno, come l'etichetta), colonna della tabella (1 = |M|, 2 = |V|, 3 = |N|)
  for (const [nome, comp, atteso, col] of [['C43_colonna_carichi_assiali', 'V', -6, 2], ['C46_colonna_trapezi', 'V', 5, 2],
    ['C44_falda_carichi_globali', 'N', 3, 3]]) {
    await p.selectOption('#sel-caso', nome); await w(900);
    await p.selectOption('#sel-carico', 'comb:TOT'); await w(300);
    await p.check(`input[name="diag"][value="${comp}"]`); await w(200);
    await p.click('#btn-calcola'); await w(1200);
    const etichette = (await p.$$eval('.etichetta', (l) => l.map((x) => x.textContent))).map(num).filter((v) => !Number.isNaN(v));
    const tabella = await p.$$eval('#pannello-risultati table', (t) => t[1] ? [...t[1].querySelectorAll('tbody tr')].map((r) => [...r.cells].map((c) => c.textContent)) : []);
    const valTab = tabella.length ? num(tabella[0][col]) : NaN;
    const okEt = etichette.some((v) => Math.abs(v - atteso) < 0.02), okTab = Math.abs(valTab - Math.abs(atteso)) < 0.02;
    esito[nome.slice(0, 3)] = { comp, atteso, etichette, tabella: valTab, etichetta_ok: okEt, tabella_ok: okTab };
    await p.screenshot({ path: `${OUT}/s39_${nome.slice(0, 3)}.png` });
  }
  esito.tutti = Object.values(esito).every((e) => e.etichetta_ok && e.tabella_ok);
  esito.errori = errs; console.log(JSON.stringify(esito, null, 1)); await b.close();
})();
