"""Prova di sovrapposizione delle combinazioni, cedimenti compresi (Carla, 29/11/2026).

Il servizio calcola una combinazione sommando i risultati dei singoli casi moltiplicati per i coefficienti
(converti.combina). Questa prova costruisce invece un unico caso «S» con tutti i carichi, i cedimenti e le
distorsioni termiche già moltiplicati per i coefficienti, lo fa risolvere al Fortran in una sola analisi e
confronta i due risultati. Per un'analisi statica lineare devono coincidere a meno degli arrotondamenti: un
cedimento letto o applicato in modo non lineare (per esempio solo con il segno, o non scalato) la fa fallire.

Il peso proprio è un interruttore, non un valore da scalare: dal 01/12 nel caso unico diventa, asta per asta, un
carico uniforme q = −f·γ·A verso −y globale, come nell'interfaccia (casoEffettivo in 02-FRONTEND-3D/app.js). Così la
prova controlla anche che il solutore applichi il peso proprio come γ·A.

Dal 30/11 ogni modello riceve anche una combinazione sintetica «SINT» di tutti i suoi casi,
con coefficienti 1,3 · 1,5 · 0,9 · 1,2 a rotazione: così anche i casi senza combinazioni (C11, C16, C21, C25, C29,
C35 con i cedimenti) provano la scalatura lineare dei cedimenti con un coefficiente diverso da 1.

Uso:  python3 04-FORTRAN-SOLVER/prova_sovrapposizione.py      (codice d'uscita 1 se un confronto fallisce)
"""

import copy
import glob
import json
import os
import sys

QUI = os.path.dirname(os.path.abspath(__file__))
RADICE = os.path.abspath(os.path.join(QUI, ".."))
sys.path.insert(0, os.path.join(RADICE, "03-BACKEND", "converter"))
sys.path.insert(0, os.path.join(RADICE, "06-TESTING", "casi"))
import converti  # noqa: E402
import copertura  # noqa: E402

SCALABILI = {"carichi_nodali": ("Fx", "Fy", "Mz"), "carichi_aste": ("q", "P", "q_i", "q_j"),
             "cedimenti": ("ux", "uy", "rz"), "carichi_termici": ("dT_u", "dT_g")}
TOLL = 1e-7  # relativa al valore massimo della grandezza nel modello
# Sotto 1e-9 (m, rad, kN, kNm) una grandezza è nulla a meno degli arrotondamenti, come nel pannello (D16): sulle
# strutture isostatiche con cedimenti o ΔT (C16, C18, C19, C21) reazioni e sollecitazioni valgono 1e-14 e il
# solo scarto relativo darebbe falsi errori. Il riferimento non scende quindi sotto NULLO / TOLL.
NULLO = 1e-9
COEFF_SINTETICI = (1.3, 1.5, 0.9, 1.2)


def combinazioni(modello):
    """Combinazioni del modello più quella sintetica «SINT» (aggiunta anche al modello, per converti.combina)."""
    casi = [c["id"] for c in modello["casi_di_carico"]]
    if casi:
        coeff = {cid: COEFF_SINTETICI[k % len(COEFF_SINTETICI)] for k, cid in enumerate(casi)}
        modello.setdefault("combinazioni", []).append({"id": "SINT", "nome": "sintetica", "tipo": "SLU", "coefficienti": coeff})
    return modello.get("combinazioni", [])


def caso_unico(modello, comb):
    """Un solo caso «S» equivalente alla combinazione."""
    casi = {c["id"]: c for c in modello["casi_di_carico"]}
    s = {"id": "S", "nome": "Combinazione in un solo caso", "categoria": "altro"}
    cedimenti = {}
    for cid, f in comb["coefficienti"].items():
        if casi[cid].get("peso_proprio"):
            for a in modello["aste"]:
                mat = next(x for x in modello["materiali"] if x["id"] == a["materiale"])
                sez = next(x for x in modello["sezioni"] if x["id"] == a["sezione"])
                if mat.get("peso_specifico"):
                    s.setdefault("carichi_aste", []).append({"asta": a["id"], "tipo": "distribuito_uniforme",
                                                             "direzione": "globale_y", "q": -f * mat["peso_specifico"] * sez["A"]})
        for chiave, campi in SCALABILI.items():
            for el in casi[cid].get(chiave, []):
                el = copy.deepcopy(el)
                for k in campi:
                    if k in el:
                        el[k] *= f
                if chiave == "cedimenti":  # un solo cedimento per nodo: le componenti si sommano
                    d = cedimenti.setdefault(el["nodo"], {"nodo": el["nodo"]})
                    for k in campi:
                        if k in el:
                            d[k] = d.get(k, 0.0) + el[k]
                else:
                    s.setdefault(chiave, []).append(el)
    if cedimenti:
        s["cedimenti"] = list(cedimenti.values())
    m = copy.deepcopy(modello)
    m["casi_di_carico"] = [s]
    m.pop("combinazioni", None)
    return m


def scarto(a, b):
    """Massimo scarto relativo tra due risultati, per identificativo e grandezza."""
    peggiore = 0.0
    for chiave, ident, campi in (("spostamenti", "nodo", ("ux", "uy", "rz")), ("reazioni", "nodo", ("Rx", "Ry", "Mz")),
                                 ("sollecitazioni", "asta", ("N", "V", "M"))):
        ea, eb = {x[ident]: x for x in a[chiave]}, {x[ident]: x for x in b[chiave]}
        assert ea.keys() == eb.keys(), chiave
        for k in campi:
            va = [v for i in ea for v in (ea[i][k] if isinstance(ea[i][k], list) else [ea[i][k]])]
            vb = [v for i in ea for v in (eb[i][k] if isinstance(eb[i][k], list) else [eb[i][k]])]
            assert len(va) == len(vb), (chiave, k)
            rif = max(max(abs(v) for v in va), NULLO / TOLL)
            peggiore = max(peggiore, max(abs(x - y) for x, y in zip(va, vb)) / rif)
    return peggiore


def main():
    falliti, provati = 0, 0
    coperte = set()  # funzioni dello schema presenti in almeno una combinazione superata (01/12)
    for p in sorted(glob.glob(os.path.join(RADICE, "06-TESTING", "casi", "C*.json")),
                    key=lambda q: int(os.path.basename(q)[1:].split("_")[0])):
        if p.endswith((".atteso.json", ".riferimento.json")):
            continue
        with open(p, encoding="utf-8") as fh:
            m = json.load(fh)
        for comb in combinazioni(m):
            nome = f"{m['progetto']['id']} {comb['id']}"
            unico = caso_unico(m, comb)
            pp = any(c.get("peso_proprio") for c in m["casi_di_carico"] if c["id"] in comb["coefficienti"])
            ced = any(c.get("cedimenti") for c in m["casi_di_carico"] if c["id"] in comb["coefficienti"])
            e = scarto(converti.combina(m, comb["id"]), converti.risultati(unico, "S"))
            provati += 1
            falliti += e > TOLL
            if e <= TOLL:
                coperte |= copertura.funzioni(unico) | {"combinazione di casi"} | ({"peso proprio"} if pp else set())
            print(f"{'✓' if e <= TOLL else '✗'} {nome:10} scarto relativo {e:.1e}" + ("  (con cedimenti)" if ced else "") + ("  (con peso proprio)" if pp else ""))
    print(f"\n{provati - falliti} combinazioni su {provati} coincidono con il caso unico (SINT: sintetiche)")
    mancanti = [f for f in copertura.ATTESE if f not in coperte]
    print(f"Funzioni dello schema provate in sovrapposizione: {len(copertura.ATTESE) - len(mancanti)} su {len(copertura.ATTESE)}")
    if mancanti:
        print("Non provate:", "; ".join(mancanti))
    return 1 if falliti else 0


if __name__ == "__main__":
    sys.exit(main())
