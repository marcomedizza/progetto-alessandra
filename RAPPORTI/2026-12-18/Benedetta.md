# Rapporto di Benedetta — 18/12/2026

**Fatto, con Gabriella** (commit fa0d2e0): `Output:Meter` e contatori dell'impianto ideale. Secondo la guida l'energia di riscaldamento va su DistrictHeatingWater e quella di raffrescamento su DistrictCooling, compresa la parte latente se il controllo di umidità è attivo. Proposta: contatore mensile `DistrictHeatingWater:Facility` per il confronto con UNI/TS 11300; il nome esatto va letto dal file `.mdd`, non verificato. I circuiti idronici non servono con l'impianto ideale.

*Rapporto scritto dall'esecuzione giornaliera; il lavoro indicato è nei commit citati.*
