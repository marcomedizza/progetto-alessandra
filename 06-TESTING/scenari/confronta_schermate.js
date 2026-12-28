// Confronto pixel fra due cartelle di schermate degli scenari (Renata, Irene, 28/12/2026).
// Uso, dalla radice del repository:
//   node 06-TESTING/scenari/confronta_schermate.js cartella_A cartella_B
// Confronta i .png con lo stesso nome. Un pixel è diverso se la somma delle differenze dei tre canali supera 60.
// Stampa solo le schermate diverse, con il numero di pixel e il riquadro che li contiene, e alla fine il riepilogo.
// Esce con 1 se almeno una schermata è diversa o manca nell'altra cartella.
// Fino al 27/12 lo stesso confronto stava solo nella cartella temporanea della sessione e si è perso con il
// contenitore: per questo ora è nel repository. Le schermate restano fuori (circa 5 MB per esecuzione).
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

(async () => {
  const [A, B] = process.argv.slice(2);
  if (!A || !B) { console.error('uso: node confronta_schermate.js cartella_A cartella_B'); process.exit(2); }
  const png = (d) => fs.readdirSync(d).filter((x) => x.endsWith('.png')).sort();
  const inA = png(A), inB = new Set(png(B));
  const mancanti = inA.filter((f) => !inB.has(f)).concat([...inB].filter((f) => !inA.includes(f)));
  const browser = await chromium.launch();
  const page = await browser.newPage();
  let diverse = 0, confrontate = 0;
  for (const f of inA.filter((x) => inB.has(x))) {
    const a = fs.readFileSync(path.join(A, f)).toString('base64');
    const b = fs.readFileSync(path.join(B, f)).toString('base64');
    const r = await page.evaluate(async ([a, b]) => {
      const carica = (s) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.src = 'data:image/png;base64,' + s; });
      const [ia, ib] = [await carica(a), await carica(b)];
      if (ia.width !== ib.width || ia.height !== ib.height) return { dimensioni: [ia.width, ia.height, ib.width, ib.height] };
      const dati = (i) => { const c = document.createElement('canvas'); c.width = i.width; c.height = i.height;
        const x = c.getContext('2d'); x.drawImage(i, 0, 0); return x.getImageData(0, 0, i.width, i.height).data; };
      const da = dati(ia), db = dati(ib);
      let n = 0, x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1;
      for (let k = 0; k < da.length; k += 4) {
        if (Math.abs(da[k] - db[k]) + Math.abs(da[k + 1] - db[k + 1]) + Math.abs(da[k + 2] - db[k + 2]) > 60) {
          n++; const q = k / 4, x = q % ia.width, y = Math.floor(q / ia.width);
          x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
        }
      }
      return { pixel: n, riquadro: n ? [x0, y0, x1, y1] : null };
    }, [a, b]);
    confrontate++;
    if (r.dimensioni || r.pixel) { diverse++; console.log(f, JSON.stringify(r)); }
  }
  await browser.close();
  for (const f of mancanti) console.log(f, 'presente in una sola cartella');
  console.log(`${confrontate} schermate confrontate: ${diverse} diverse, ${mancanti.length} presenti in una sola cartella`);
  process.exit(diverse || mancanti.length ? 1 : 0);
})();
