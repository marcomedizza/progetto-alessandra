#!/usr/bin/env python3
"""Massimi di |M| mostrati dall'interfaccia, confrontati con il riferimento campionato fitto (Mariana, 28/12/2026).

Per ogni caso di carico dei file C*.json (non le combinazioni, che il riferimento non calcola da sé):
  - diagramma del riferimento con i punti del modello (punti_diagramma più le forze concentrate), come lo riceve
    l'interfaccia;
  - massimo di |M| sullo stesso diagramma calcolato con 2001 punti equidistanti più le forze concentrate.
Il massimo dell'interfaccia (momentoMassimo in 02-FRONTEND-3D/risultati.js) deve coincidere con quello fitto entro
lo 0,5 %, o entro 1e-6 kNm se il momento è quasi nullo. Il campionamento fitto può solo sottostimare il massimo vero,
e di poco con 2001 punti: uno scarto è quindi un errore dell'interfaccia.

Prima del 28/12 la stessa verifica (punti 172, 174, 176) si faceva con file tenuti solo nella cartella temporanea
della sessione, persi con il cambio di contenitore. Ora è una prova del repository.

Uso, da qualunque cartella: python3 06-TESTING/casi/prova_massimi_m.py
"""
import glob
import json
import os
import subprocess
import sys
import tempfile

QUI = os.path.dirname(os.path.abspath(__file__))
RADICE = os.path.dirname(os.path.dirname(QUI))
sys.path.insert(0, os.path.join(RADICE, "06-TESTING", "riferimento"))
import telaio2d  # noqa: E402

FITTO = 2001
TOLL_REL, TOLL_ABS = 0.005, 1e-6


def main():
    dati = []
    for f in sorted(glob.glob(os.path.join(QUI, "C*.json"))):
        if f.endswith(".atteso.json") or f.endswith(".riferimento.json"):
            continue
        modello = json.load(open(f, encoding="utf-8"))
        for caso in modello["casi_di_carico"]:
            normale = telaio2d.analizza(modello, caso["id"])
            fitto = telaio2d.analizza(modello, caso["id"], FITTO)
            dati.append({"file": os.path.basename(f), "caso": caso["id"], "modello": modello,
                         "sollecitazioni": normale["sollecitazioni"],
                         "fitto": {str(s["asta"]): max(abs(m) for m in s["M"]) for s in fitto["sollecitazioni"]}})
    with tempfile.NamedTemporaryFile("w", suffix=".json", delete=False, encoding="utf-8") as fh:
        json.dump(dati, fh)
        percorso = fh.name
    try:
        uscita = subprocess.run(["node", os.path.join(RADICE, "02-FRONTEND-3D", "prove_massimi_m.mjs"), percorso],
                                check=True, capture_output=True, text=True).stdout
    finally:
        os.unlink(percorso)
    righe = json.loads(uscita)
    errori, scarto = [], 0.0
    for r in righe:
        d = abs(r["interfaccia"] - r["fitto"])
        if r["fitto"] > TOLL_ABS:
            scarto = max(scarto, d / r["fitto"])
        if d > max(TOLL_REL * r["fitto"], TOLL_ABS):
            errori.append(r)
    for r in errori:
        print(f"✗ {r['file']} caso {r['caso']} asta {r['asta']}: interfaccia {r['interfaccia']:.4f}, fitto {r['fitto']:.4f}")
    print(f"Massimi di |M|: {len(righe) - len(errori)} aste su {len(righe)} ({len(dati)} casi di carico) entro lo 0,5 %; "
          f"scarto massimo {scarto * 100:.3f} %")
    print("ESITO:", "tutti i controlli superati" if not errori else f"{len(errori)} aste fuori tolleranza")
    return 1 if errori else 0


if __name__ == "__main__":
    sys.exit(main())
