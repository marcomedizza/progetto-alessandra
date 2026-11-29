# Rapporto di Alessandra — 29/11/2026

**Fatto oggi** (ogni voce ha un commit, inviato subito):
- archivio del cruscotto: assegnazioni del 29/11, verifiche del 28/11. Rapporti settimanali: nessuno nuovo dopo il 22/11; quello di questa settimana sarà copiato domani;
- Carla: `prova_sovrapposizione.py`. Per ognuna delle 9 combinazioni di C1–C38, un unico caso con carichi, cedimenti e ΔT già scalati viene risolto dal Fortran e coincide con la somma del servizio:
  - quattro combinazioni contengono cedimenti (C26, C30, C31, C32);
  - scarto relativo massimo 2,1·10⁻⁹;
  - nella prova negativa, senza i cedimenti, le quattro combinazioni falliscono.

  La prova è anche nella suite del servizio (44 prove);
- Lucia: il pannello delle proprietà ora mostra:
  - il peso proprio del caso (C34: q = γ·A = 0,4224 kN/m, 1,69 kN sull'asta);
  - le molle del vincolo (C36: kx = 10 000 kN/m, kr = 5000 kNm/rad);
  - non scrive più «Nessuno» sotto una distorsione termica.

  Il difetto è registrato come D33 e chiuso. Lo verificano una prova in `prove_modifica.mjs` e lo scenario nuovo S38;
- Renata, Vittoria: 17 scenari su 17. S38 ridotto da 248 a 18 s;
- Silvia: rapporto di confronto al 29/11, identico al 28/11;
- Marisa: revisione, punti 115–118.

**Assegnazioni già soddisfatte** (nessun lavoro nuovo necessario):
- Irene e Mariana, C36–C38 nelle viste: presenti dal 24/11, C34 e C35 dal 28/11;
- Benedetta, Building e Zone: nel confronto epJSON dal 23/11;
- Daniela e Valentina, casi con cerniere interne, molle e combinazioni: già coperti da C6, C8, C9, C22, C36 e da 9 combinazioni. La copertura è 32 su 32;
- Paola: i commit di oggi non toccano lo schema, il convertitore resta invariato.

**Catena**: C1–C38 nei tre percorsi, 217 valori, 0 scostamenti; 44 prove del servizio, 10 dell'interfaccia (6 + 4), 17 scenari.

**Bloccati**:
- studio dei PDF. `mimeType = 'application/pdf'` restituisce una prima pagina vuota ma con il gettone di una pagina successiva, anch'essa vuota. È compatibile con file presenti ma esclusi dai permessi del collegatore, che vede solo ciò che ha creato. È un'ipotesi, non una verifica. `GOOGLE_SA_KEY_B64` è assente. Lo studio non viene simulato;
- D12 e Firefox: solo a mano;
- documenti business: mancano fonti verificabili.

**Per Marco**: punto 76 (avvisi o rifiuto), proposte epJSON e termiche; accesso ai PDF.
