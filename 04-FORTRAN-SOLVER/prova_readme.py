#!/usr/bin/env python3
"""Prova di allineamento del README del solutore (Paola, Elisa, 20/12; punto 173 della revisione).

Il README riporta righe reali d'ingresso (sezioni TELAIO2D, VINCOLI, CARICHI_ASTE) e d'uscita (SPOSTAMENTI...)
prodotte dal convertitore e dal solutore. Questa prova rigenera l'ingresso di ogni caso di carico di C1–C*
con `converti.scrivi_input` e controlla che ogni blocco d'ingresso del README compaia, identico, in almeno
uno di essi; per i blocchi d'uscita esegue il solutore su quell'ingresso e confronta il testo.
Se il formato del convertitore o del solutore cambia, la prova fallisce e indica il blocco da rigenerare.

Uso: python3 04-FORTRAN-SOLVER/prova_readme.py
"""
import glob
import json
import os
import re
import subprocess
import sys
import tempfile

QUI = os.path.dirname(os.path.abspath(__file__))
RADICE = os.path.abspath(os.path.join(QUI, ".."))
sys.path.insert(0, os.path.join(RADICE, "03-BACKEND", "converter"))
import converti  # noqa: E402

INGRESSO = ("TELAIO2D", "VINCOLI", "CARICHI_ASTE", "CARICHI_NODALI", "NODI", "ASTE", "CEDIMENTI")


def blocchi(testo):
    """Blocchi di codice senza indicazione di linguaggio (```); quelli con linguaggio (```json, ```sh) sono esclusi."""
    return [b.strip("\n") for b in re.findall(r"```\n(.*?)```", testo, re.S)]


def ingressi():
    out = []
    for p in sorted(glob.glob(os.path.join(RADICE, "06-TESTING", "casi", "C*.json"))):
        if p.endswith((".atteso.json", ".riferimento.json")):
            continue
        with open(p, encoding="utf-8") as fh:
            m = json.load(fh)
        for c in m["casi_di_carico"]:
            try:
                out.append((m["progetto"]["id"], c["id"], converti.scrivi_input(m, c["id"])))
            except ValueError:
                pass
    return out


def main():
    with open(os.path.join(QUI, "README.md"), encoding="utf-8") as fh:
        readme = fh.read()
    tutti = ingressi()
    errori = controllati = 0
    for b in blocchi(readme):
        prima = b.split()[0] if b.split() else ""
        if prima in INGRESSO:
            controllati += 1
            trovato = [f"{cid} {k}" for cid, k, t in tutti if b in t]
            if not trovato:
                errori += 1
                print("✗ blocco d'ingresso non riprodotto dal convertitore:\n" + b[:200])
            else:
                print(f"✓ {b.splitlines()[0]:<20s} ({trovato[0]})")
        elif prima == "SPOSTAMENTI":
            controllati += 1
            ok = False
            for cid, k, t in tutti:
                with tempfile.TemporaryDirectory() as d:
                    fi, fo = os.path.join(d, "in.txt"), os.path.join(d, "out.txt")
                    with open(fi, "w") as fh:
                        fh.write(t)
                    subprocess.run([converti.SOLUTORE, fi, fo], check=True, capture_output=True)
                    with open(fo) as fh:
                        if fh.read().strip("\n") == b:
                            ok = True
                            print(f"✓ uscita del solutore ({cid} {k})")
                            break
            if not ok:
                errori += 1
                print("✗ blocco d'uscita non riprodotto dal solutore:\n" + b[:200])
        else:
            # punto 175 (21/12): un blocco senza linguaggio e con un'intestazione sconosciuta non può restare non
            # controllato; o lo si riconosce qui, o gli si dà un linguaggio (ad esempio ```text) per escluderlo
            controllati += 1
            errori += 1
            print("✗ blocco non riconosciuto (aggiungere un linguaggio o una regola):\n" + b[:200])
    print(f"README del solutore: {controllati - errori} blocchi su {controllati} allineati")
    print("ESITO:", "tutti i controlli superati" if errori == 0 and controllati else f"{errori} non superati")
    return 1 if errori or not controllati else 0


if __name__ == "__main__":
    sys.exit(main())
