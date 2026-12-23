#!/usr/bin/env python3
"""Controllo dei nomi dei campi epJSON (Benedetta, Gabriella, 23/12/2026).

Per ogni oggetto EnergyPlus citato in CONFRONTO_SCHEMA_EPJSON.md legge i campi (\\field) direttamente dal
dizionario `Energy+.idd.in`, con un analizzatore indipendente da quello ufficiale, applica la regola del
documento e controlla che il nome ottenuto esista nello schema epJSON generato.

Regola provata:
  1. nome del dizionario in minuscolo, ogni sequenza di caratteri non alfanumerici sostituita da «_»;
  2. il campo Name non è una proprietà: è la chiave sotto cui l'oggetto è scritto;
  3. i campi ripetibili (\\begin-extensible) perdono il numero («Vertex 1 X-coordinate» → vertex_x_coordinate)
     e stanno negli elementi di una lista, il cui nome è dato dallo schema (`legacy_idd.extension`).

Uso: python3 01-ARCHITETTURA/controlla_campi_epjson.py percorso/Energy+.idd.in percorso/Energy+.schema.epJSON
Esce con 1 se un campo non rispetta la regola.
"""
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from controlla_nomi_epjson import CONTATORI, SINGOLI  # noqa: E402


def regola(nome):
    return re.sub(r"[^0-9a-z]+", "_", nome.lower())


def leggi_idd(percorso):
    """Restituisce {oggetto: [(nome del campo, ripetibile)]}."""
    oggetti, corrente, ripetibile = {}, None, False
    for riga in open(percorso, encoding="latin-1"):
        if riga.startswith("!") or not riga.strip():
            continue
        testo = riga.strip()
        if not testo.startswith("\\") and not re.match(r"[AN]\d+\s*[,;]", testo):
            # testa di un oggetto: alcune sono rientrate di uno spazio nel dizionario
            testa = re.match(r"([A-Za-z0-9:\-_ ]+?)\s*[,;]", testo)
            if testa:
                corrente, ripetibile = testa.group(1), False
                oggetti[corrente] = []
            continue
        if corrente is None:
            continue
        campo = re.match(r"\s*[AN]\d+\s*[,;]\s*\\field\s+(.+?)\s*$", riga)
        if campo:
            oggetti[corrente].append([campo.group(1), ripetibile])
        elif "\\begin-extensible" in riga and oggetti[corrente]:
            ripetibile = True
            oggetti[corrente][-1][1] = True
    return oggetti


def main(percorso_idd, percorso_schema):
    schema = json.load(open(percorso_schema, encoding="utf-8"))["properties"]
    idd = leggi_idd(percorso_idd)
    doc = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "CONFRONTO_SCHEMA_EPJSON.md"), encoding="utf-8").read()
    citati = set(re.findall(r"`([A-Z][A-Za-z]*(?::[A-Za-z0-9]+)+)`", doc)) - CONTATORI
    citati |= {n for n in SINGOLI if f"`{n}`" in doc}

    errori, n_campi, n_chiave, n_lista = [], 0, 0, 0
    liste = {}
    for ogg in sorted(citati):
        props = next(iter(schema[ogg]["patternProperties"].values()))["properties"]
        lista = schema[ogg]["legacy_idd"].get("extension")
        visti = set()
        for nome, rip in idd[ogg]:
            n = regola(re.sub(r" +[0-9]+", "", nome) if rip else nome)
            if (n, rip) in visti:
                continue
            visti.add((n, rip))
            n_campi += 1
            if rip:
                elementi = props.get(lista, {}).get("items", {}).get("properties", {})
                if n in elementi:
                    n_lista += 1
                    liste[ogg] = lista
                else:
                    errori.append(f"{ogg}: «{nome}» → {lista}[].{n} non esiste")
            elif n == "name":
                if "name" in schema[ogg]:
                    n_chiave += 1
                else:
                    errori.append(f"{ogg}: «{nome}» non è la chiave dell'oggetto")
            elif n not in props:
                errori.append(f"{ogg}: «{nome}» → {n} non esiste")

    for e in errori:
        print("✗", e)
    print(f"{len(citati)} oggetti, {n_campi} campi distinti: {n_campi - len(errori)} rispettano la regola")
    print(f"  di cui {n_chiave} Name usati come chiave e {n_lista} campi ripetibili in liste:")
    for ogg, lista in sorted(liste.items()):
        print(f"    {ogg} → {lista}")
    return 1 if errori else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1], sys.argv[2]))
