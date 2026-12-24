# Rapporto di Benedetta — 24/12/2026

**Fatto**: `prepara_schema_epjson.sh` (38cf815) rigenera lo schema dal tag v26.2.0. Risultati: 42 nomi su 42 e 482 campi su 482 anche sulla versione rilasciata. `ZoneControl:Thermostat` ha i campi in ordine diverso rispetto a `develop`, il che conta solo per i file IDF.

**Dubbio**: non è verificato che il tag corrisponda alla versione pubblicata.

**Bloccato**: il file `.mdd`, che richiede EnergyPlus installato.

*Rapporto scritto dall'esecuzione giornaliera; il lavoro indicato è nei commit citati.*
