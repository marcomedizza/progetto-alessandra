// Massimi di |M| dell'interfaccia contro il riferimento campionato fitto (Mariana, 28/12/2026).
// Si avvia da 06-TESTING/casi/prova_massimi_m.py, che prepara i dati: per ogni asta di ogni caso il diagramma con i
// punti del modello e il massimo di |M| su 2001 punti. Qui si applicano forzeConcentrate e momentoMassimo,
// estratte dal sorgente come in prove_risultati.mjs, perché risultati.js importa three dal navigatore.
// Uso: node 02-FRONTEND-3D/prove_massimi_m.mjs dati.json   → stampa un JSON con l'esito di ogni asta
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const qui = path.dirname(fileURLToPath(import.meta.url));
const src = fs.readFileSync(path.join(qui, 'risultati.js'), 'utf8');
const corpo = src.slice(src.indexOf('export function massimoInterno'), src.indexOf('export function segmentiFrecceNodali'))
  .replaceAll('export ', '');
const [forzeConcentrate, momentoMassimo, valoreMassimo] = new Function(corpo + '; return [forzeConcentrate, momentoMassimo, valoreMassimo];')();

const dati = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const out = [];
for (const d of dati) {
  // per una combinazione, il caso con i carichi moltiplicati, come casoEffettivo di app.js
  const forze = forzeConcentrate(d.modello, d.caso_effettivo);
  for (const s of d.sollecitazioni) {
    // |V| e |N| come in tabellaRisultati (punto 185, 31/12)
    const mx = (k) => valoreMassimo(s, k, forze.get(s.asta) || []);
    out.push({ file: d.file, caso: d.caso, asta: s.asta, interfaccia: momentoMassimo(s, forze.get(s.asta) || []),
      fitto: d.fitto[String(s.asta)], V: mx('V'), N: mx('N'), fittoV: d.fittoV[String(s.asta)], fittoN: d.fittoN[String(s.asta)] });
  }
}
console.log(JSON.stringify(out));
