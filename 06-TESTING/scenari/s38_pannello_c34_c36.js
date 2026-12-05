// S38 (Lucia, Renata, 29/11/2026): pannello delle proprietà su C34 (peso proprio) e C36 (molle).
// C34, caso G: mensola IPE 300 in S275, L = 4 m; q = γ·A = 78,5 · 0,005381 = 0,4224 kN/m, 1,69 kN sull'asta.
// C36: vincolo al nodo 1 con uy impedito e molle kx = 10 000 kN/m, kr = 5000 kNm/rad.
// Dal 30/11: C37, asta da (0,0) a (4,3), inclinazione atan(3/4) = 36,87°; C38, nodo 2 a pattino (ux e rz impediti).
// Dal 05/12: C40, nodo 2 a pattino con ux libero (uy e rz impediti); C41, nodo 2 con la sola rotazione impedita.
// Uso, con il servizio avviato sulla porta 8765:  node 06-TESTING/scenari/s38_pannello_c34_c36.js <cartella>
// Esce con codice 1 se un controllo non passa.
const { chromium } = require('playwright');
(async () => {
  const OUT = process.argv[2];
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1300, height: 760 } });
  const errori = []; p.on('pageerror', (e) => errori.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errori.push(m.text()); });
  const w = (ms) => p.waitForTimeout(ms), pannello = () => p.textContent('#pannello-proprieta');
  await p.goto('http://127.0.0.1:8765/'); await w(1200);
  const box = await (await p.$('canvas')).boundingBox();
  // clic lungo una verticale finché il pannello mostra l'elemento cercato
  async function seleziona(fx, cerca) {
    for (let fy = 0.3; fy <= 0.7; fy += 0.005) {
      await p.mouse.click(box.x + box.width * fx, box.y + box.height * fy); await w(50);
      if ((await pannello()).includes(cerca)) return fy;
    }
    return null;
  }
  // il nodo si cerca sulla quota dell'asta, scorrendo in orizzontale
  async function selezionaNodo(cerca) {
    const fy = await seleziona(0.5, 'Lunghezza');
    if (fy === null) return false;
    for (let fx = 0.05; fx <= 0.95; fx += 0.005) {
      await p.mouse.click(box.x + box.width * fx, box.y + box.height * fy); await w(50);
      if ((await pannello()).includes(cerca)) return true;
    }
    return false;
  }
  const e = {};
  await p.selectOption('#sel-caso', 'C34_mensola_peso_momento'); await w(900);
  e.c34_asta = (await seleziona(0.5, 'Lunghezza')) !== null;
  e.c34_testo = (await pannello()).match(/Peso proprio[^)]*\)/)?.[0] ?? null;
  await p.locator('#pannello-proprieta').screenshot({ path: `${OUT}/s38_c34.png` });
  await p.selectOption('#sel-caso', 'C36_mensola_molle'); await w(900);
  e.c36_nodo = await selezionaNodo('Molle:');
  e.c36_testo = (await pannello()).match(/Molle:[^(]*/)?.[0]?.trim() ?? null;
  await p.locator('#pannello-proprieta').screenshot({ path: `${OUT}/s38_c36.png` });
  await p.selectOption('#sel-caso', 'C37_inclinata_carichi_locali'); await w(900);
  e.c37_asta = (await seleziona(0.5, 'Lunghezza')) !== null;
  e.c37_testo = (await pannello()).match(/Inclinazione[^x]*x globale/)?.[0] ?? null;
  await p.selectOption('#sel-caso', 'C38_incastro_pattino'); await w(900);
  e.c38_nodo = await selezionaNodo('pattino');
  e.c38_testo = (await pannello()).match(/pattino \([^)]*\)/)?.[0] ?? null;
  await p.locator('#pannello-proprieta').screenshot({ path: `${OUT}/s38_c38.png` });
  for (const [nome, cerca, chiave] of [['C40_incastro_pattino_assiale', 'pattino (ux libero)', 'c40'], ['C41_mensola_guidata', 'sola rotazione impedita', 'c41']]) {
    await p.selectOption('#sel-caso', nome); await w(900);
    e[chiave] = await selezionaNodo(cerca);
  }
  const controlli = {
    c40_pattino_ux_libero: e.c40 === true,
    c41_sola_rotazione: e.c41 === true,
    c37_inclinazione: e.c37_testo === 'Inclinazione36,87° da x globale',
    c38_pattino: e.c38_testo === 'pattino (uy libero)',
    c34_peso_proprio: e.c34_testo === 'Peso proprio: q = γ·A = 0,4224 kN/m verso −y globale (1,69 kN sull\'asta)',
    c36_molle: e.c36_testo === 'Molle: kx = 10.000 kN/m · kr = 5000 kNm/rad',
  };
  e.errori = errori; e.controlli = controlli;
  console.log(JSON.stringify(e, null, 1));
  await b.close();
  process.exit(Object.values(controlli).every(Boolean) && !errori.length ? 0 : 1);
})();
