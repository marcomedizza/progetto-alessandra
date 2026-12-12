#!/usr/bin/env python3
"""Prova dell'equilibrio globale (Valentina, Daniela, 12/12/2026).

Per ogni modello C*.json, per ogni caso di carico e per ogni combinazione controlla che le reazioni
calcolate equilibrino i carichi applicati:

    ΣRx + ΣFx = 0,   ΣRy + ΣFy = 0,   Σ(x·Ry − y·Rx + Mz) + M_carichi = 0   (momenti attorno all'origine).

Le risultanti dei carichi sono ricavate qui, direttamente dai dati del caso e senza le forze d'incastro
perfetto del solutore: la prova è quindi indipendente dalla rigidezza e controlla solo la statica.
Convenzioni dello schema: carichi d'asta per unità di lunghezza dell'asta; a e b misurati dal nodo_i
lungo l'asta; y locale = asse x locale ruotato di +90°; peso proprio = −γ·A in direzione globale y.
Le molle compaiono fra le reazioni (C8, C9, C22, C36, C39, C42); cedimenti e carichi termici non hanno
risultante, quindi le loro reazioni devono essere autoequilibrate.

Uso:  python3 prova_equilibrio.py              → risolutore di riferimento Python
      python3 prova_equilibrio.py --fortran    → solutore Fortran tramite il convertitore
      python3 prova_equilibrio.py --api        → servizio FastAPI → Fortran
"""
import glob
import json
import math
import os
import sys

QUI = os.path.dirname(os.path.abspath(__file__))
RADICE = os.path.abspath(os.path.join(QUI, "..", ".."))
sys.path.insert(0, os.path.join(RADICE, "06-TESTING", "riferimento"))
import telaio2d  # noqa: E402

API = "--api" in sys.argv
FORTRAN = "--fortran" in sys.argv or API
if FORTRAN:
    sys.path.insert(0, os.path.join(RADICE, "03-BACKEND", "converter"))
    import converti  # noqa: E402
if API:
    sys.path.insert(0, os.path.join(RADICE, "03-BACKEND", "servizio"))
    from fastapi.testclient import TestClient  # noqa: E402
    import app as servizio  # noqa: E402
    CLIENT = TestClient(servizio.app)

TOLL = 1e-6  # relativa alla scala dei carichi (somma dei valori assoluti di forze e momenti)


def _dir(direzione, e):
    """Versore della direzione del carico; e è il versore dell'asta."""
    if direzione == "globale_x":
        return (1.0, 0.0)
    if direzione == "globale_y":
        return (0.0, 1.0)
    if direzione == "locale_y":
        return (-e[1], e[0])
    raise ValueError(f"direzione non prevista: {direzione}")


def risultante_caso(modello, caso):
    """(Fx, Fy, M attorno all'origine, scala) dei carichi di un caso, dai soli dati del modello."""
    nodi = {n["id"]: (n["x"], n["y"]) for n in modello["nodi"]}
    aste = {a["id"]: a for a in modello["aste"]}
    mat = {m["id"]: m for m in modello["materiali"]}
    sez = {s["id"]: s for s in modello["sezioni"]}
    Fx = Fy = M = scala = 0.0

    def forza_in(p, f):
        nonlocal Fx, Fy, M, scala
        Fx += f[0]
        Fy += f[1]
        M += p[0] * f[1] - p[1] * f[0]
        scala += abs(f[0]) + abs(f[1])

    for q in caso.get("carichi_nodali", []):
        p = nodi[q["nodo"]]
        forza_in(p, (q.get("Fx", 0.0), q.get("Fy", 0.0)))
        M += q.get("Mz", 0.0)
        scala += abs(q.get("Mz", 0.0))

    carichi = list(caso.get("carichi_aste", []))
    if caso.get("peso_proprio"):
        for a in modello["aste"]:
            g = mat[a["materiale"]].get("peso_specifico")
            if g:
                carichi.append({"asta": a["id"], "tipo": "distribuito_uniforme", "direzione": "globale_y",
                                "q": -g * sez[a["sezione"]]["A"]})
    for q in carichi:
        a = aste[q["asta"]]
        pi, pj = nodi[a["nodo_i"]], nodi[a["nodo_j"]]
        L = math.hypot(pj[0] - pi[0], pj[1] - pi[1])
        e = ((pj[0] - pi[0]) / L, (pj[1] - pi[1]) / L)
        d = _dir(q["direzione"], e)
        if q["tipo"] == "concentrato":
            s0, R = q["a"], q["P"]
            m_s = 0.0                     # momento statico della distribuzione rispetto a s0
        elif q["tipo"] == "distribuito_uniforme":
            s0, R, m_s = 0.0, q["q"] * L, q["q"] * L * L / 2
        elif q["tipo"] == "distribuito_trapezio":
            c = q["b"] - q["a"]
            s0, R = q["a"], (q["q_i"] + q["q_j"]) * c / 2
            m_s = c * c * (q["q_i"] + 2 * q["q_j"]) / 6
        else:
            raise ValueError(f"tipo di carico non previsto: {q['tipo']}")
        # risultante R·d applicata lungo l'asta: momento = pi × (R·d) + (e × d)·(R·s0 + m_s)
        forza_in(pi, (R * d[0], R * d[1]))
        M += (e[0] * d[1] - e[1] * d[0]) * (R * s0 + m_s)
    return Fx, Fy, M, scala


def risultante(modello, caso_id):
    casi = {c["id"]: c for c in modello["casi_di_carico"]}
    if caso_id in casi:
        return risultante_caso(modello, casi[caso_id])
    comb = next(c for c in modello["combinazioni"] if c["id"] == caso_id)
    tot = [0.0, 0.0, 0.0, 0.0]
    for cid, f in comb["coefficienti"].items():
        r = risultante_caso(modello, casi[cid])
        for k in range(3):
            tot[k] += f * r[k]
        tot[3] += abs(f) * r[3]
    return tuple(tot)


def calcola(modello, caso_id):
    comb = caso_id not in {c["id"] for c in modello["casi_di_carico"]}
    if API:
        r = CLIENT.post(f"/api/calcola?{'combinazione' if comb else 'caso'}={caso_id}", json=modello)
        if r.status_code != 200:
            raise RuntimeError(f"servizio: {r.status_code} {r.text}")
        return r.json()["risultati"][0]
    if FORTRAN:
        return converti.combina(modello, caso_id) if comb else converti.risultati(modello, caso_id)
    if comb:
        sys.path.insert(0, QUI)
        import verifica_casi
        return verifica_casi.combinazione_riferimento(modello, caso_id)
    return telaio2d.analizza(modello, caso_id)


def squilibrio(modello, caso_id):
    """Residui (ΣX, ΣY, ΣM) e scala di confronto."""
    nodi = {n["id"]: (n["x"], n["y"]) for n in modello["nodi"]}
    Fx, Fy, M, scala = risultante(modello, caso_id)
    r = calcola(modello, caso_id)
    for re in r["reazioni"]:
        x, y = nodi[re["nodo"]]
        Fx += re["Rx"]
        Fy += re["Ry"]
        M += x * re["Ry"] - y * re["Rx"] + re["Mz"]
    dim = max(1.0, max(math.hypot(x, y) for x, y in nodi.values()))
    return (Fx, Fy, M), max(1.0, scala * dim)


def main():
    controlli = errori = 0
    vuoti = []
    for f in sorted(glob.glob(os.path.join(QUI, "C*.json")), key=lambda p: int(os.path.basename(p)[1:].split("_")[0])):
        if f.endswith((".atteso.json", ".riferimento.json")):
            continue
        with open(f, encoding="utf-8") as fh:
            modello = json.load(fh)
        cid = modello["progetto"]["id"]
        ids = [c["id"] for c in modello["casi_di_carico"]] + [c["id"] for c in modello.get("combinazioni", [])]
        for k in ids:
            (rx, ry, rm), s = squilibrio(modello, k)
            ok = max(abs(rx), abs(ry), abs(rm)) <= TOLL * s
            controlli += 1
            errori += 0 if ok else 1
            if not ok:
                print(f"✗ {cid} {k}: ΣX = {rx:.3e}, ΣY = {ry:.3e}, ΣM = {rm:.3e} (scala {s:.3e})")
            if risultante(modello, k)[3] == 0:
                vuoti.append(f"{cid} {k}")
    percorso = "servizio FastAPI → Fortran" if API else "Fortran" if FORTRAN else "riferimento Python"
    print(f"Equilibrio globale [{percorso}]: {controlli - errori} su {controlli} casi e combinazioni")
    print(f"di cui senza risultante (solo cedimenti o carichi termici, reazioni autoequilibrate): {len(vuoti)}")
    print("ESITO:", "tutti i controlli superati" if errori == 0 else f"{errori} controlli non superati")
    return 1 if errori else 0


if __name__ == "__main__":
    sys.exit(main())
