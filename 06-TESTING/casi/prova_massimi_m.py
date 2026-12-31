#!/usr/bin/env python3
"""Massimi di |M| mostrati dall'interfaccia, confrontati con il riferimento campionato fitto (Mariana, 28/12/2026).

Per ogni caso di carico e ogni combinazione dei file C*.json (dal 29/12 anche le combinazioni: il riferimento non le
calcola da sé, ma il calcolo è lineare e il diagramma di una combinazione è la somma dei diagrammi dei casi moltiplicati
per i coefficienti, sulle stesse ascisse):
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


def somma(diagrammi, coeff):
    """Diagrammi di una combinazione: somma dei casi per i coefficienti; le ascisse devono coincidere."""
    primo = next(iter(coeff))
    out = []
    for i, s0 in enumerate(diagrammi[primo]):
        s = {"asta": s0["asta"], "x": s0["x"]}
        for k in ("N", "V", "M"):
            s[k] = [0.0] * len(s0["x"])
        for c, f in coeff.items():
            sc = diagrammi[c][i]
            assert sc["asta"] == s0["asta"] and sc["x"] == s0["x"], f"ascisse diverse fra i casi {primo} e {c}"
            for k in ("N", "V", "M"):
                s[k] = [a + f * b for a, b in zip(s[k], sc[k])]
        out.append(s)
    return out


def voce(f, modello, caso, normale, fitto):
    return {"file": os.path.basename(f), "caso": caso["id"], "modello": modello, "caso_effettivo": caso,
            "sollecitazioni": normale, "fitto": {str(s["asta"]): max(abs(m) for m in s["M"]) for s in fitto},
            "fittoV": {str(s["asta"]): max(abs(v) for v in s["V"]) for s in fitto},
            "fittoN": {str(s["asta"]): max(abs(v) for v in s["N"]) for s in fitto}}


def main():
    dati = []
    for f in sorted(glob.glob(os.path.join(QUI, "C*.json"))):
        if f.endswith(".atteso.json") or f.endswith(".riferimento.json"):
            continue
        modello = json.load(open(f, encoding="utf-8"))
        normali, fitti = {}, {}
        for caso in modello["casi_di_carico"]:
            normali[caso["id"]] = telaio2d.analizza(modello, caso["id"])["sollecitazioni"]
            fitti[caso["id"]] = telaio2d.analizza(modello, caso["id"], FITTO)["sollecitazioni"]
            dati.append(voce(f, modello, caso, normali[caso["id"]], fitti[caso["id"]]))
        for comb in modello.get("combinazioni", []):
            coeff = {c: k for c, k in comb["coefficienti"].items() if c in normali}
            caso = {"id": comb["id"], "carichi_aste": [dict(q, P=k * q["P"]) if q.get("tipo") == "concentrato" else q
                                                        for c, k in coeff.items() if k
                                                        for q in next(x for x in modello["casi_di_carico"] if x["id"] == c).get("carichi_aste", [])]}
            dati.append(voce(f, modello, caso, somma(normali, coeff), somma(fitti, coeff)))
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
    print(f"Massimi di |M|: {len(righe) - len(errori)} aste su {len(righe)} ({len(dati)} casi e combinazioni) entro lo 0,5 %; "
          f"scarto massimo {scarto * 100:.3f} %")
    # |V| e |N| (punto 185, 31/12): valoreMassimo di risultati.js, con il valore a destra delle forze concentrate
    for k, kf in (("V", "fittoV"), ("N", "fittoN")):
        err_k, sc_k = [], 0.0
        for r in righe:
            d = abs(r[k] - r[kf])
            if r[kf] > TOLL_ABS:
                sc_k = max(sc_k, d / r[kf])
            if d > max(TOLL_REL * r[kf], TOLL_ABS):
                err_k.append(r)
        for r in err_k:
            print(f"✗ |{k}| {r['file']} caso {r['caso']} asta {r['asta']}: interfaccia {r[k]:.4f}, fitto {r[kf]:.4f}")
        print(f"Massimi di |{k}|: {len(righe) - len(err_k)} aste su {len(righe)} entro lo 0,5 %; scarto massimo {sc_k * 100:.3f} %")
        errori += err_k
    print("ESITO:", "tutti i controlli superati" if not errori else f"{len(errori)} massimi fuori tolleranza")
    return 1 if errori else 0


if __name__ == "__main__":
    sys.exit(main())
