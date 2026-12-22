#!/usr/bin/env python3
"""Controllo dei nomi EnergyPlus citati in CONFRONTO_SCHEMA_EPJSON.md (Benedetta, Gabriella, 22/12/2026).

Ogni nome di oggetto tra apici inversi nella forma `Gruppo:Nome` (e gli oggetti a parola singola elencati sotto)
deve esistere nello schema epJSON. Lo schema non è nel repository (circa 10 MB): si genera con il programma
ufficiale `idd/schema/generate_epJSON_schema.py` di EnergyPlus sul dizionario `idd/Energy+.idd.in`.

Uso: python3 01-ARCHITETTURA/controlla_nomi_epjson.py percorso/Energy+.schema.epJSON
I nomi dei contatori (ad esempio DistrictHeatingWater:Facility) non sono oggetti e sono esclusi.
"""
import json
import os
import re
import sys

SINGOLI = ["Building", "Zone", "Material", "Construction", "Timestep", "People", "GlobalGeometryRules",
           "HeatBalanceAlgorithm", "SimulationControl", "RunPeriod", "ScheduleTypeLimits"]
CONTATORI = {"DistrictHeatingWater:Facility"}


def main(percorso_schema):
    with open(percorso_schema, encoding="utf-8") as fh:
        oggetti = set(json.load(fh)["properties"])
    with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "CONFRONTO_SCHEMA_EPJSON.md"), encoding="utf-8") as fh:
        doc = fh.read()
    nomi = set(re.findall(r"`([A-Z][A-Za-z]*(?::[A-Za-z0-9]+)+)`", doc)) - CONTATORI
    nomi |= {n for n in SINGOLI if f"`{n}`" in doc}
    mancanti = sorted(n for n in nomi if n not in oggetti)
    for n in mancanti:
        print("✗ non esiste nello schema:", n)
    print(f"{len(nomi) - len(mancanti)} nomi su {len(nomi)} presenti nello schema")
    return 1 if mancanti else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1]))
