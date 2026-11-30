# Rapporto di Alessandra — 30/11/2026

**Fatto oggi** (ogni voce ha un commit, inviato subito):
- archivio del cruscotto: assegnazioni del 30/11, verifiche del 29/11, rapporti settimanali al 29/11 (`RAPPORTI/SETTIMANALI/2026-11-29.md`);
- Carla: alla prova di sovrapposizione si aggiunge una combinazione sintetica per modello (coefficienti 1,3 · 1,5 · 0,9 · 1,2). Risultati:
  - le combinazioni provate passano da 9 a 47 e coincidono tutte. Quattordici contengono cedimenti, fra cui C11, C16, C29 e C35 richiesti dall'assegnazione;
  - la versione di ieri non avrebbe rilevato un cedimento non moltiplicato per il coefficiente: su C26 il coefficiente è 1. Ora la prova negativa lo rileva su 13 combinazioni;
  - in prima stesura cinque combinazioni sintetiche fallivano su strutture isostatiche (C15, C16, C18, C19, C21). Non era un difetto del solutore ma della prova: grandezze teoricamente nulle, circa 10⁻¹⁴, divise per sé stesse. Corretto con una soglia di nullo di 10⁻⁹;
- Lucia: pannello esteso a C37 e C38:
  - inclinazione dell'asta (C37: 36,87°, necessaria per leggere i carichi locale_y);
  - nome del vincolo (C38: «pattino (uy libero)»; C36: «carrello (uy impedito), con molle»).

  Lo verificano una prova in `prove_modifica.mjs` e lo scenario S38;
- Renata, Vittoria: 17 scenari su 17;
- Silvia: rapporto di confronto al 30/11, identico al 29/11;
- Marisa: revisione, punti 119–122.

**Già soddisfatte**: Irene e Mariana, C36–C38 nelle viste dal 24/11; Benedetta, Building e Zone dal 23/11; Paola, i commit di oggi non toccano lo schema né il convertitore; Daniela e Valentina, copertura 32 su 32, nessun caso nuovo necessario.

**Catena**: C1–C38 nei tre percorsi, 217 valori, 0 scostamenti; 44 prove del servizio, 11 dell'interfaccia (7 + 4), 17 scenari, 47 combinazioni sovrapposte.

**Bloccati**:
- studio dei PDF. La ricerca dei PDF su Drive dà ancora una pagina vuota con il gettone di una pagina successiva; `GOOGLE_SA_KEY_B64` è assente. Lo studio non viene simulato;
- D12 e Firefox: solo a mano;
- documenti business: mancano fonti verificabili.

**Per Marco**: punto 76, proposte epJSON e termiche, accesso ai PDF.
