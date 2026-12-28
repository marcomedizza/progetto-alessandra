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
const [forzeConcentrate, momentoMassimo] = new Function(corpo + '; return [forzeConcentrate, momentoMassimo];')();

const dati = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const out = [];
for (const d of dati) {
  const forze = forzeConcentrate(d.modello, d.modello.casi_di_carico.find((c) => c.id === d.caso));
  for (const s of d.sollecitazioni) {
    out.push({ file: d.file, caso: d.caso, asta: s.asta, interfaccia: momentoMassimo(s, forze.get(s.asta) || []),
      fitto: d.fitto[String(s.asta)] });
  }
}
console.log(JSON.stringify(out));
