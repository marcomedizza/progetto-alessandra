# Rapporto di Benedetta — 15/12/2026

**Fatto, con Gabriella** (commit 4feaebb, a6e0ec2): `HVACTemplate:Thermostat` e `HVACTemplate:Zone:IdealLoadsAirSystem`. Sostituiscono la catena di cinque oggetti scritta a mano; aria esterna predefinita `None`; potenza illimitata (`NoLimit`). Verificato nei sorgenti di EnergyPlus che vanno espansi da ExpandObjects. Le batterie (`Coil:*`) non sono state analizzate perché con l'impianto ideale non servono. Proposta: usare i due modelli per il primo modello energetico.

*Rapporto scritto dall'esecuzione giornaliera; il lavoro indicato è nei commit citati.*
