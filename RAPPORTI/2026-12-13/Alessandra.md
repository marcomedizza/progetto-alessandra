# Rapporto di Alessandra — 13/12/2026

**Fatto oggi** (ogni voce ha un commit, inviato subito):
- archivio del cruscotto: assegnazioni del 13/12, verifiche del 12/12 (d8e90b1);
- intera catena ripetuta con il binario di rilascio: nessuna differenza;
- Irene, Mariana: `latoFrecceAssiali` estratta e provata, 60 schermate invariate al pixel (76a6891, f9b1d51);
- Benedetta, Gabriella: giorno di progetto EnergyPlus e UNI EN 12831 (aac17da, d1162e2);
- Natalia, Paola, Elisa: tre README rimasti indietro (servizio «8 prove», convertitore «A × 10⁶», solutore «Gestisce» della v0.1), corretti (d7567f8, b9bccde, 6c5f5d9);
- Marisa: punti 154–156 e correzione del punto 8 (06f53e7);
- Silvia: rapporto di confronto con il binario di rilascio (54eb3e5);
- Valentina, Daniela, Carla: copertura consolidata, funzioni con un solo caso (4e6b45e).

**Catena**, con il binario di rilascio:
- C1–C47 nei tre percorsi: 283 valori, 0 scostamenti;
- equilibrio globale: 91 su 91;
- prove: 46 del servizio, 20 dell'interfaccia (8 + 12), 17 scenari, 62 combinazioni.

**Correzione**: la revisione del 12/12 aveva ripetuto, senza controllare il codice, la regola dell'area A × 10⁶, superata dal 07/11; corretta oggi.

**Bloccati**:
- PDF (Elisa, Francesca, Gabriella, team strutturale): Drive non li mostra, la chiave manca;
- D12 e Firefox: solo a mano;
- documenti business: mancano fonti verificabili;
- cartella ENERGETICA: non esiste nel repository.

**Per Marco**:
- punto 76;
- proposte epJSON e termiche;
- accesso ai PDF;
- conversioni verso EnergyPlus (Uw, terreno);
- impostazione del giorno di progetto;
- installazione di EnergyPlus per un confronto numerico con UNI EN 12831;
- eventuale caso nuovo per le funzioni coperte da un solo caso.
*Rapporto scritto dall'esecuzione giornaliera; il lavoro indicato è nei commit citati.*
