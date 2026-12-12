# Rapporto di Ottavia — 12/12/2026

**Fatto** (commit 04dee58): `build.sh` produce due binari, prova (con `-fcheck=bounds`) e rilascio. Il rilascio supera C1–C47 e l'equilibrio 91 su 91 con risultati identici; guadagno di circa il 25 % sui modelli più grandi (30×150: 0,32 s → 0,24 s). Il servizio resta sul binario di prova. Compilazione: 6,6 s per i due binari, solo i due avvisi `-Wcompare-reals` voluti.

*Rapporto scritto dall'esecuzione giornaliera; il lavoro indicato è nei commit citati.*
