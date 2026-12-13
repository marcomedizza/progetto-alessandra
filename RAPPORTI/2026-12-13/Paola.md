# Rapporto di Paola — 13/12/2026

**Fatto** (commit b9bccde): il README del convertitore descriveva la deformabilità assiale trascurata con A × 10⁶, regola superata il 07/11. Ora riporta A_c = max(A, R·12I/L²) e una tabella delle funzioni tradotte. Trovato un residuo della regola vecchia in `carichi_locali` (NT con 10⁶), non raggiungibile dal servizio: punto 154. C1–C47 superati con il binario di rilascio nei percorsi `--fortran` e `--api`.

*Rapporto scritto dall'esecuzione giornaliera; il lavoro indicato è nei commit citati.*
