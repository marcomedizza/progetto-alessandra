#!/bin/sh
# Rigenera lo schema epJSON usato da controlla_nomi_epjson.py e controlla_campi_epjson.py (Benedetta, Gabriella,
# 24/12/2026, punti 178 e 181 della revisione). Scarica dal repository pubblico NREL/EnergyPlus (licenza BSD a tre
# clausole), a un commit fissato, il dizionario Energy+.idd.in e i tre file del generatore ufficiale, poi lo esegue.
# Nulla viene copiato nel repository: tutto va nella cartella indicata (predefinita: una cartella temporanea).
#
# Uso: sh 01-ARCHITETTURA/prepara_schema_epjson.sh [cartella]
#      poi i due controlli, come stampato alla fine.
set -e
# tag v26.2.0 (commit 4bd7a1f26fb749a83257855aba6760e26c8a3c8f, letto con git ls-remote il 24/12/2026)
VERSIONE="${EPLUS_VERSIONE:-v26.2.0}"
BASE="https://raw.githubusercontent.com/NREL/EnergyPlus/$VERSIONE"
DEST="${1:-$(mktemp -d)}"
mkdir -p "$DEST"
for f in idd/Energy+.idd.in idd/schema/generate_epJSON_schema.py idd/schema/idd_parser.py idd/schema/modify_schema.py; do
  curl -fsS -o "$DEST/$(basename "$f")" "$BASE/$f"
done
# il generatore scrive Energy+.schema.epJSON accanto al dizionario e importa idd_parser e modify_schema dalla
# propria cartella, che contiene solo i quattro file scaricati
(cd "$DEST" && python3 generate_epJSON_schema.py "$DEST")
test -s "$DEST/Energy+.schema.epJSON"
QUI="$(cd "$(dirname "$0")" && pwd)"
echo "schema EnergyPlus $VERSIONE: $DEST/Energy+.schema.epJSON"
echo "controlli:"
echo "  python3 $QUI/controlla_nomi_epjson.py $DEST/Energy+.schema.epJSON"
echo "  python3 $QUI/controlla_campi_epjson.py $DEST/Energy+.idd.in $DEST/Energy+.schema.epJSON"
