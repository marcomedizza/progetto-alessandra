#!/bin/sh
# Compilazione del solutore (Ottavia). Richiede gfortran.
# Due configurazioni (punto 9 della revisione, 12/12):
#   bin/telaio2d           prova: controllo dei limiti degli array (-fcheck=bounds); usato da prove, servizio e interfaccia
#   bin/telaio2d_rilascio  rilascio: stesso sorgente senza controllo dei limiti; si sceglie con TELAIO2D_BIN
# Uso: ./build.sh            entrambe
#      ./build.sh prova      solo la configurazione di prova
#      ./build.sh rilascio   solo la configurazione di rilascio
set -e
cd "$(dirname "$0")"
mkdir -p bin
quale="${1:-entrambe}"
case "$quale" in
  prova|rilascio|entrambe) ;;
  *) echo "uso: $0 [prova|rilascio]" >&2; exit 2 ;;
esac
if [ "$quale" != rilascio ]; then
  gfortran -O2 -std=f2008 -Wall -Wextra -fcheck=bounds -o bin/telaio2d src/telaio2d.f90
  echo "compilato (prova): $(pwd)/bin/telaio2d"
fi
if [ "$quale" != prova ]; then
  gfortran -O2 -std=f2008 -Wall -Wextra -o bin/telaio2d_rilascio src/telaio2d.f90
  echo "compilato (rilascio): $(pwd)/bin/telaio2d_rilascio"
fi
