"""Convertitore tra modello JSON (schema v1.0) e solutore Fortran telaio2d (Paola).

- `scrivi_input(modello, caso)`  → testo del file di ingresso ASCII del solutore
- `leggi_output(testo)`          → spostamenti, reazioni, forze d'estremità
- `risultati(modello, caso)`     → esegue il solutore e restituisce il blocco
                                   «risultati» dello schema, con N-V-M lungo le aste

Uso da riga di comando:
    python3 converti.py modello.json [caso]     → stampa i risultati JSON

Il solutore deve essere compilato con 04-FORTRAN-SOLVER/build.sh.
"""

import json
import math
import os
import sys

RADICE = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
sys.path.insert(0, os.path.join(RADICE, "04-FORTRAN-SOLVER"))
from esegui import SOLUTORE, esegui  # noqa: E402  (modulo di Ottavia)


def _geometria(modello):
    nodi = {n["id"]: n for n in modello["nodi"]}
    geo = {}
    for el in modello["aste"]:
        ni, nj = nodi[el["nodo_i"]], nodi[el["nodo_j"]]
        dx, dy = nj["x"] - ni["x"], nj["y"] - ni["y"]
        L = math.hypot(dx, dy)
        geo[el["id"]] = (L, dx / L, dy / L)
    return geo


def carichi_locali(modello, caso):
    """Carichi d'asta in componenti locali: {asta: [(tipo, wx, wy, a)]}, tipo 1 uniforme, 2 concentrato;
    tipo 3 trapezio (v1.1): (3, wxi, wyi, a, wxj, wyj, b); tipo 4 distorsione termica (v1.2): (4, NT, MT, 0)."""
    geo = _geometria(modello)
    mat = {m["id"]: m for m in modello["materiali"]}
    sez = {s["id"]: s for s in modello["sezioni"]}
    out = {el["id"]: [] for el in modello["aste"]}

    def locale(direzione, v, c, s):
        if direzione == "globale_y":
            return v * s, v * c
        if direzione == "globale_x":
            return v * c, -v * s
        return 0.0, v

    for q in caso.get("carichi_aste", []):
        L, c, s = geo[q["asta"]]
        if q["tipo"] == "distribuito_trapezio":
            out[q["asta"]].append((3, *locale(q["direzione"], q["q_i"], c, s), q["a"],
                                   *locale(q["direzione"], q["q_j"], c, s), q["b"]))
        elif q["tipo"] == "distribuito_uniforme":
            wx, wy = locale(q["direzione"], q["q"], c, s)
            out[q["asta"]].append((1, wx, wy, 0.0))
        else:
            wx, wy = locale(q["direzione"], q["P"], c, s)
            out[q["asta"]].append((2, wx, wy, q["a"]))
    # distorsioni termiche (v1.2, Paola): tipo 4, forze d'incastro (NT, MT) calcolate qui dai dati di materiale e sezione
    rigida = not modello.get("analisi", {}).get("deformabilita_assiale", True)
    for t in caso.get("carichi_termici", []):
        el = next(a for a in modello["aste"] if a["id"] == t["asta"])
        mt, se = mat[el["materiale"]], sez[el["sezione"]]
        alfa = mt.get("alfa_t", 0.0)
        # punto 154 (Paola, 14/12): con la deformabilità assiale trascurata il ΔT uniforme non è calcolabile.
        # Fino al 13/12 qui NT usava A × 10⁶, regola anteriore al 07/11, incoerente con l'area di calcolo A_c;
        # ora il convertitore rifiuta il caso come già fa il servizio
        if rigida and t.get("dT_u"):
            raise ValueError(f"caso {caso['id']}: asta {t['asta']}: il ΔT uniforme non è calcolabile con "
                             "deformabilità assiale trascurata")
        NT = mt["E"] * se["A"] * alfa * t.get("dT_u", 0.0)
        MT = mt["E"] * se["I"] * alfa * t.get("dT_g", 0.0) / se["h"] if t.get("dT_g") else 0.0
        out[el["id"]].append((4, NT, MT, 0.0))
    if caso.get("peso_proprio"):
        for el in modello["aste"]:
            g = mat[el["materiale"]].get("peso_specifico")
            if g:
                L, c, s = geo[el["id"]]
                wx, wy = locale("globale_y", -g * sez[el["sezione"]]["A"], c, s)
                out[el["id"]].append((1, wx, wy, 0.0))
    return out


def ordine_nodi(modello):
    """Ordine dei nodi di Cuthill-McKee inverso (Paola, 30/10): riduce la semibanda della matrice del
    solutore, che numera le equazioni nell'ordine dei nodi del file d'ingresso. Senza riordino un modello
    disegnato a mano (nodi aggiunti in coda e collegati ai primi) può avere semibanda vicina al totale."""
    vicini = {n["id"]: set() for n in modello["nodi"]}
    for a in modello["aste"]:
        vicini[a["nodo_i"]].add(a["nodo_j"])
        vicini[a["nodo_j"]].add(a["nodo_i"])
    visti, ordine = set(), []
    for inizio in sorted(vicini, key=lambda n: len(vicini[n])):   # una ricerca per parte connessa
        if inizio in visti:
            continue
        visti.add(inizio)
        coda = [inizio]
        for n in coda:
            ordine.append(n)
            for v in sorted(vicini[n] - visti, key=lambda x: len(vicini[x])):
                visti.add(v)
                coda.append(v)
    return ordine[::-1]


def semibanda(modello, ordine=None):
    """Semibanda in gradi di libertà per un dato ordine dei nodi (per le prove)."""
    pos = {n: i for i, n in enumerate(ordine or [n["id"] for n in modello["nodi"]])}
    return max((3 * abs(pos[a["nodo_i"]] - pos[a["nodo_j"]]) + 2 for a in modello["aste"]), default=0)


# Deformabilità assiale trascurata (punto 46, v0.5 del 07/11, Carla ed Elisa): area di calcolo tale che la
# rigidezza assiale EA/L sia RAPPORTO_ASSIALE volte la flessionale 12EI/L³ della stessa asta. Lo studio su C3
# (04-FORTRAN-SOLVER/README.md) mostra l'ottimo tra errore di modello e arrotondamento intorno a 10⁸; un
# rapporto fisso per asta rende il condizionamento indipendente dalle dimensioni, a differenza di A × 10⁶.
RAPPORTO_ASSIALE = 1e8
# Aste con almeno una cerniera (punto 79): la loro rigidezza flessionale non entra (o entra ridotta) nella matrice,
# quindi lo stesso R dà un rapporto effettivo molto più alto. None = stesso valore di RAPPORTO_ASSIALE.
RAPPORTO_ASSIALE_CERNIERE = 1e6


def area_di_calcolo(A, I, L, rigida, cerniera=False):
    R = RAPPORTO_ASSIALE_CERNIERE if cerniera and RAPPORTO_ASSIALE_CERNIERE else RAPPORTO_ASSIALE
    return max(A, R * 12 * I / L ** 2) if rigida else A


def scrivi_input(modello, caso_id):
    caso = next(c for c in modello["casi_di_carico"] if c["id"] == caso_id)
    mat = {m["id"]: m for m in modello["materiali"]}
    sez = {s["id"]: s for s in modello["sezioni"]}
    rigida = not modello.get("analisi", {}).get("deformabilita_assiale", True)
    righe = ["TELAIO2D 1", f"NODI {len(modello['nodi'])}"]
    nodi = {n["id"]: n for n in modello["nodi"]}
    righe += [f"{i} {nodi[i]['x']!r} {nodi[i]['y']!r}" for i in ordine_nodi(modello)]
    righe.append(f"ASTE {len(modello['aste'])}")
    geo = _geometria(modello)
    for el in modello["aste"]:
        sv = el.get("svincoli", {})
        A = area_di_calcolo(sez[el["sezione"]]["A"], sez[el["sezione"]]["I"], geo[el["id"]][0], rigida,
                            bool(sv.get("rz_i") or sv.get("rz_j")))
        sv = el.get("svincoli", {})
        righe.append(f"{el['id']} {el['nodo_i']} {el['nodo_j']} {mat[el['materiale']]['E']!r} {A!r} "
                     f"{sez[el['sezione']]['I']!r} {int(bool(sv.get('rz_i')))} {int(bool(sv.get('rz_j')))}")
    righe.append(f"VINCOLI {len(modello['vincoli'])}")
    for v in modello["vincoli"]:
        m = v.get("molle", {})
        righe.append(f"{v['nodo']} {int(bool(v.get('ux')))} {int(bool(v.get('uy')))} {int(bool(v.get('rz')))} "
                     f"{float(m.get('kx', 0))!r} {float(m.get('ky', 0))!r} {float(m.get('kr', 0))!r}")
    cn = caso.get("carichi_nodali", [])
    righe.append(f"CARICHI_NODALI {len(cn)}")
    righe += [f"{q['nodo']} {float(q.get('Fx', 0))!r} {float(q.get('Fy', 0))!r} {float(q.get('Mz', 0))!r}" for q in cn]
    cl = carichi_locali(modello, caso)
    tutte = [(a, *q) for a, lst in cl.items() for q in lst]
    righe.append(f"CARICHI_ASTE {len(tutte)}")
    righe += [f"{a} {' '.join(repr(float(v)) if k else str(v) for k, v in enumerate(q))}" for a, *q in tutte]
    ced = caso.get("cedimenti", [])
    if ced:
        righe.append(f"CEDIMENTI {len(ced)}")
        righe += [f"{d['nodo']} {float(d.get('ux', 0))!r} {float(d.get('uy', 0))!r} {float(d.get('rz', 0))!r}" for d in ced]
    righe.append("FINE")
    return "\n".join(righe) + "\n"


def leggi_output(testo):
    out = {"spostamenti": [], "reazioni": [], "estremita": {}, "rotazioni_aste": []}
    righe = iter(testo.split("\n"))
    for r in righe:
        p = r.split()
        if not p:
            continue
        if p[0] == "SPOSTAMENTI":
            for _ in range(int(p[1])):
                v = next(righe).split()
                out["spostamenti"].append({"nodo": int(v[0]), "ux": float(v[1]), "uy": float(v[2]), "rz": float(v[3])})
        elif p[0] == "REAZIONI":
            for _ in range(int(p[1])):
                v = next(righe).split()
                out["reazioni"].append({"nodo": int(v[0]), "Rx": float(v[1]), "Ry": float(v[2]), "Mz": float(v[3])})
        elif p[0] == "ESTREMITA":
            for _ in range(int(p[1])):
                v = next(righe).split()
                out["estremita"][int(v[0])] = [float(x) for x in v[1:7]]
        elif p[0] == "ROTAZIONI_ASTE":
            for _ in range(int(p[1])):
                v = next(righe).split()
                out["rotazioni_aste"].append({"asta": int(v[0]), "phi_i": float(v[1]), "phi_j": float(v[2])})
    return out


def punti_asta(modello, asta_id, L, npt):
    """Ascisse del diagramma: npt punti equidistanti più le posizioni delle forze concentrate sull'asta in
    qualunque caso del modello, così il massimo sotto la forza è un punto del diagramma e le combinazioni hanno
    le stesse ascisse in tutti i casi (punto 90, Paola, 19/11)."""
    xs = [L * k / (npt - 1) for k in range(npt)]
    for c in modello.get("casi_di_carico", []):
        for q in c.get("carichi_aste", []):
            if q["asta"] == asta_id and q["tipo"] == "concentrato" and 1e-9 < q["a"] < L - 1e-9:
                if all(abs(q["a"] - x) > 1e-9 for x in xs):
                    xs.append(q["a"])
    return sorted(xs)


def diagrammi(f, carichi, L, npt):
    """N, V, M lungo l'asta dalle forze d'estremità locali e dai carichi locali (convenzioni dello schema).
    npt è il numero di punti equidistanti oppure l'elenco delle ascisse (punti_asta)."""
    xs = list(npt) if isinstance(npt, (list, tuple)) else [L * k / (npt - 1) for k in range(npt)]
    N, V, M = [], [], []
    for x in xs:
        n, v, m = -f[0], f[1], -f[2] + x * f[1]
        for t, wx, wy, a, *resto in carichi:
            if t == 3:
                # trapezio da a a b (v1.1): risultanti del tratto [a, min(x, b)], Simpson esatto
                wxj, wyj, b = resto
                if x > a:
                    c = min(x, b)
                    w = lambda y, wi, wj: wi + (wj - wi) * (y - a) / (b - a)  # noqa: E731
                    ym = (a + c) / 2
                    n -= (c - a) * (w(a, wx, wxj) + w(c, wx, wxj)) / 2
                    v += (c - a) * (w(a, wy, wyj) + w(c, wy, wyj)) / 2
                    m += (c - a) / 6 * (w(a, wy, wyj) * (x - a) + 4 * w(ym, wy, wyj) * (x - ym) + w(c, wy, wyj) * (x - c))
            elif t == 4:
                continue   # distorsione termica: nessun carico lungo l'asta, agisce solo sulle forze d'estremità
            elif t == 1:
                n -= wx * x
                v += wy * x
                m += wy * x * x / 2
            elif a < x - 1e-9:
                n -= wx
                v += wy
                m += wy * (x - a)
        N.append(n)
        V.append(v)
        M.append(m)
    return xs, N, V, M


def risultati(modello, caso_id):
    grezzo = leggi_output(esegui(scrivi_input(modello, caso_id)))
    # il solutore scrive i nodi nell'ordine di calcolo: si torna all'ordine del modello
    pos = {n["id"]: i for i, n in enumerate(modello["nodi"])}
    for blocco in ("spostamenti", "reazioni"):
        grezzo[blocco].sort(key=lambda x: pos[x["nodo"]])
    caso = next(c for c in modello["casi_di_carico"] if c["id"] == caso_id)
    cl = carichi_locali(modello, caso)
    geo = _geometria(modello)
    npt = modello.get("analisi", {}).get("punti_diagramma", 11)
    soll = []
    for el in modello["aste"]:
        L = geo[el["id"]][0]
        xs, N, V, M = diagrammi(grezzo["estremita"][el["id"]], cl[el["id"]], L, punti_asta(modello, el["id"], L, npt))
        soll.append({"asta": el["id"], "x": xs, "N": N, "V": V, "M": M})
    return {"caso": caso_id, "solutore": "telaio2d Fortran v0.4", "spostamenti": grezzo["spostamenti"],
            "reazioni": grezzo["reazioni"], "rotazioni_aste": grezzo["rotazioni_aste"], "sollecitazioni": soll}


def combina(modello, comb_id):
    """Risultati di una combinazione per sovrapposizione lineare dei casi (schema v1.1, Benedetta/Natalia).
    Valida solo per analisi statica lineare."""
    comb = next(c for c in modello.get("combinazioni", []) if c["id"] == comb_id)
    parti = [(risultati(modello, cid), f) for cid, f in comb["coefficienti"].items()]
    base = parti[0][0]

    def somma(chiave, campi, ident):
        out = []
        for i, el in enumerate(base[chiave]):
            r = {ident: el[ident]}
            for k in campi:
                if isinstance(el[k], list):
                    r[k] = [sum(f * p[chiave][i][k][j] for p, f in parti) for j in range(len(el[k]))]
                else:
                    r[k] = sum(f * p[chiave][i][k] for p, f in parti)
            out.append(r)
        return out

    sol = somma("sollecitazioni", ("N", "V", "M"), "asta")
    for s, b in zip(sol, base["sollecitazioni"]):
        s["x"] = b["x"]
    return {"caso": comb_id, "solutore": base["solutore"] + " (combinazione lineare)",
            "spostamenti": somma("spostamenti", ("ux", "uy", "rz"), "nodo"),
            "reazioni": somma("reazioni", ("Rx", "Ry", "Mz"), "nodo"),
            "rotazioni_aste": somma("rotazioni_aste", ("phi_i", "phi_j"), "asta"),
            "sollecitazioni": [{"asta": s["asta"], "x": s["x"], "N": s["N"], "V": s["V"], "M": s["M"]} for s in sol]}


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print(__doc__)
        sys.exit(1)
    with open(sys.argv[1], encoding="utf-8") as fh:
        mod = json.load(fh)
    casi = [sys.argv[2]] if len(sys.argv) > 2 else [c["id"] for c in mod["casi_di_carico"]]
    print(json.dumps([risultati(mod, c) for c in casi], indent=2, ensure_ascii=False))

