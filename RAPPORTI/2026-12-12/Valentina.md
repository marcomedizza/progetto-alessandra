# Rapporto di Valentina — 12/12/2026

**Fatto, con Daniela** (commit 3a1eb4e): niente C48. Con 34 funzioni su 34 e 27 combinazioni di carico su 27 un caso in più non avrebbe aggiunto copertura, quindi la serie è stata consolidata con `06-TESTING/casi/prova_equilibrio.py`: equilibrio globale di reazioni e carichi per tutti i 91 casi e combinazioni, **91 su 91** nei tre percorsi. Le risultanti sono integrate dai dati del caso, indipendentemente dal solutore. Prove negative: con y locale invertito falliscono 14 controlli, ignorando le coppie nodali 3.

*Rapporto scritto dall'esecuzione giornaliera; il lavoro indicato è nei commit citati.*
