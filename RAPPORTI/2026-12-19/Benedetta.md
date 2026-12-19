# Rapporto di Benedetta — 19/12/2026

**Fatto, con Gabriella** (commit 657988c): il nome del contatore non si può verificare sul file `.mdd`, perché serve un calcolo con EnergyPlus, che non è installato. Letti `Output:VariableDictionary` e `Output:Table:Monthly`, e le quattro variabili sensibili dell'impianto ideale documentate nella guida (zona, aria esterna, recupero, mandata). Proposta: una tabella mensile per zona con queste variabili, che si scompone come UNI EN 12831 senza dipendere dal nome del contatore.

*Rapporto scritto dall'esecuzione giornaliera; il lavoro indicato è nei commit citati.*
