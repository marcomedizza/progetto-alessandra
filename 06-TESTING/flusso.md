# Prova del flusso utente — prototipo del 09/11/2026

**Autrice**: Renata (validazione flussi) · **Data**: 27/10/2026
**Oggetto**: percorso completo dell'utente: apertura del modello, modifica, calcolo, lettura dei risultati.

## Avvio

    04-FORTRAN-SOLVER/build.sh
    python3 -m pip install fastapi uvicorn jsonschema
    python3 -m uvicorn --app-dir 03-BACKEND/servizio app:app --port 8000

Aprire http://127.0.0.1:8000/ in un navigatore recente (Chrome, Edge, Firefox).

## Scenari

| # | Scenario | Passi | Risultato atteso |
|---|---|---|---|
| S1 | Apertura | Aprire la pagina | Si carica il portale C4 in vista frontale, con vincoli e carichi visibili |
| S2 | Calcolo | Premere «Calcola» | Messaggio «Calcolo completato»; diagramma M; reazioni Ry = 90 kN per appoggio; M traverso = 83,70 kNm |
| S3 | Diagrammi | Scegliere V, poi N, poi «nessuno» | Il diagramma cambia senza ricalcolo; M dal lato delle fibre tese |
| S4 | Deformata | Togliere e rimettere la spunta | La deformata tratteggiata compare e scompare |
| S5 | Viste | Frontale, dall'alto, assonometrica | La telecamera cambia; nell'assonometrica il trascinamento ruota |
| S6 | Selezione asta | Clic sul traverso | Pannello con lunghezza 6 m, IPE 300, carico −30 kN/m e sollecitazioni massime |
| S7 | Modifica sezione | Cambiare la sezione del traverso in HE 200 A | Messaggio «Modello modificato»; risultati azzerati; ricalcolo con M angolo diverso |
| S8 | Modifica carico | Portare q a −40 kN/m e ricalcolare | Reazioni verticali 120 kN |
| S9 | Selezione nodo | Clic sul nodo 2 | Coordinate, vincolo, carichi nodali e spostamenti |
| S10 | Vincolo insufficiente | Togliere ux al nodo 1 in C1 e calcolare | Errore leggibile: struttura labile o vincoli insufficienti |
| S11 | Altro modello | Scegliere C5 e calcolare | Telaio a due piani con diagrammi su tutte le aste |
| S12 | File locale | Aprire un modello JSON dal computer | Il modello si carica; se non è valido, il calcolo restituisce l'elenco degli errori |
| S13 | Servizio spento | Fermare uvicorn e premere «Calcola» | Messaggio «Servizio di calcolo non raggiungibile» |
| S14 | Nuovo modello (D4) | «Nuovo», selezionare la trave, aggiungere q = −10 kN/m, calcolare | Trave appoggiata 6 m: M max = 45 kNm |
| S15 | Aggiunta nodo e asta (D4) | Aggiungere il nodo (0; 3) e l'asta 1 → 3, calcolare; ripetere lo stesso nodo | Calcolo completato; il nodo doppio è rifiutato con messaggio |
| S16 | Valori sui diagrammi (D3) | C4, calcolare, diagramma M | Etichette 25,6 · 51,3 · 83,7 kNm sui punti significativi |
| S17 | Disegno col mouse (D10) | «Nuovo», «Disegna aste», clic sul nodo 1, poi vicino a (0; 3), (6; 3) e sul nodo 2; Esc; Fx = 10 kN nel nodo 3; calcolare | Nodi agganciati alla griglia di passo 0,5 m (il clic a (0,1; 3,12) dà il nodo (0; 3)); tre aste aggiunte; Rx1 = −10 kN, Ry1 = −5 kN, Ry2 = +5 kN |
| S18 | Materiali e sezioni (rev. 14) | C1, selezionare un'asta, I = 16 712 cm⁴ (doppio), calcolare; poi «+» sezione e «+» materiale con E = 70 000 MPa sulla sola asta 1 | Freccia 4,808 mm, metà di 9,617; con l'asta 1 a E·I = 2/3 dell'originale e l'asta 2 al doppio la freccia torna 9,617 mm (contributi delle due metà); E = −5 rifiutato |
| S20 | Cedimento (v1.1) | C11, calcolare; clic sul nodo centrale | Ry = −4,87 · 2,44 kN; M = 14,62 kNm; nel pannello «Cedimento impresso: uy = −10 mm» |
| S21 | Trapezio parziale (v1.1) | C12, calcolare | Frecce di lunghezza crescente da 1 a 4 m; R = 25 · 20 kN; M max del diagramma 50,6 kNm |
| S22 | Triangolare su trave incastrata (v1.1) | C13, calcolare | R = 18 · 42 kN; momenti d'incastro 24 e 36 kNm |
| S23 | Trapezio dal pannello (D15) | «Nuovo», selezionare la trave, «+ trapezio» con i valori proposti (−10 → −20 kN/m su tutta la luce), calcolare; poi b = 7 m | R1 = 40 kN, R2 = 50 kN; con b oltre l'asta il messaggio «Il tratto deve stare dentro l'asta» |
| S24 | Cedimento dal pannello (D15) | C1, nodo 3, uy = −10 mm, «imposta», calcolare | Compare solo il campo uy (l'unica componente vincolata); reazioni invariate 30 · 30 kN (trave isostatica); uy del nodo 3 = −10 mm |
| S25 | Annulla (D13) | Dopo S23 premere «Annulla» due volte | Il trapezio sparisce e il ricalcolo non dà più 40 kN; al secondo clic «Niente da annullare» |
| S26 | Spostamento massimo (D14) | Dopo S23 leggere la nota sotto le tabelle | «asta 1, x = 3,00 m, uy = −14,43 mm», uguale a 5qL⁴/(384EI) con q = 15 kN/m (il triangolo antisimmetrico non dà freccia in mezzeria) |
| S27 | Direzione del trapezio (punto 32) | «Nuovo», trave, direzione «orizzontale (X)», q = −10 kN/m su tutta la luce, calcolare | Rx1 = +60 kN, nessuna reazione verticale |
| S28 | Carico normale all'asta inclinata | C17, calcolare | Rx1 = −18,00 kN; Ry = 5,25 · 18,75 kN |
| S29 | ΔT su trave incastrata (v1.2) | C14, calcolare | Reazione orizzontale 271,20 kN |
| S30 | ΔT a farfalla su trave appoggiata (v1.2) | C18, calcolare, selezionare un'asta | Spostamento massimo −1,80 mm in mezzeria; nel pannello «Distorsione termica: … 10 °C»; sollecitazioni 0 |
| S31 | Distorsione termica dal pannello (D17) | «Nuovo», selezionare la trave, ΔT a farfalla 10 °C, «+ ΔT», calcolare; poi «+ trapezio» e ricalcolo | Nota «qui: lato inferiore meno superiore»; spostamento massimo −1,80 mm in mezzeria; dopo il trapezio il modello resta in versione 1.2 e il calcolo riesce |
| S32 | Altezza della sezione | Copia della sezione, h = −1 | Valore rifiutato, resta 300 mm |
| S33 | ΔT uniforme su trave appoggiata | ΔT uniforme 20 °C, calcolare | Nessuna reazione orizzontale aggiuntiva: il carrello lascia libero l'allungamento |
| S19 | Deformata con cerniera (D8) | C6, calcolare | Deformata con angolo alla cerniera: mensola curva fino a 4 m, tratto appoggiato quasi rettilineo; nota «comprese quelle alle cerniere interne» |

## Esiti

| Scenario | 27/10 | 28/10 (Renata, Vittoria; Chromium automatico) |
|---|---|---|
| S1 Apertura | superato | superato |
| S2 Calcolo | superato | superato (Ry = 90,00 kN, M traverso = 83,70 kNm) |
| S3 Diagrammi | superato | superato |
| S4 Deformata | — | superato |
| S5 Viste | superato | superato |
| S6 Selezione asta | superato | superato |
| S7 Modifica sezione | — | superato (risultati azzerati, nuovo calcolo diverso) |
| S8 Modifica carico | — | superato (Ry = 120,00 kN con q = −40 kN/m) |
| S9 Selezione nodo | — | superato |
| S10 Vincolo insufficiente | — | superato: «matrice singolare: struttura labile o vincoli insufficienti» |
| S11 Altro modello (C5) | superato | superato |
| S12 File locale (C2) | — | superato (M incastro 30,00 kNm) |
| S13 Servizio spento | — | superato: «Servizio di calcolo non raggiungibile» |
| Combinazione SLU1 dell'esempio | — | superato: ΣRy = 241,69 kN = 1,3 × (180 + peso proprio 5,92) kN; ΣRx = −30,00 kN = −1,5 × 20 kN |

| Scenario | 29/10 (Renata, Vittoria; Chromium automatico) |
|---|---|
| S1–S9, S11–S13, combinazione | superati di nuovo dopo le modifiche del giorno |
| S10 | superato («matrice singolare: struttura labile o vincoli insufficienti») |
| S14 | superato: M max 45 kNm |
| S15 | superato: asta aggiunta e calcolata; nodo doppio rifiutato («Esiste già un nodo in quella posizione») |
| S16 | superato: 25,6 · 51,3 · 83,7 kNm |

| Scenario | 30/10 (Renata, Vittoria; Chromium automatico) |
|---|---|
| S1–S9, S11–S16, combinazione | superati di nuovo dopo le modifiche del giorno |
| S10 | superato con la prova dedicata (errore «matrice singolare: struttura labile o vincoli insufficienti»); nella prova generale lo script stima male la posizione del nodo, difetto dello script e non del programma |
| S17 | superato: nodi (0; 3) e (6; 3) agganciati, aste 2, 3 e 4, reazioni −10 · −5 · +5 kN |
| S18 | superato: 4,808 mm, poi 9,617 mm; E negativo rifiutato; copie IPE300_2 e S275_2 create |
| S19 | superato: scarto tra deformata disegnata e soluzione esatta 3·10⁻¹⁷ m su entrambe le aste |

| Scenario | 31/10 (Renata, Vittoria; Chromium automatico) |
|---|---|
| S1–S19, combinazione | superati di nuovo dopo le modifiche del giorno (S10 con la prova dedicata) |
| S20 | superato: −4,87 · 2,44 kN, 14,62 kNm, cedimento −10 mm nel pannello |
| S21 | superato: 25,00 · 20,00 kN, etichetta 50,6 kNm |
| S22 | superato: 18,00 · 42,00 kN, etichette 24 e 36 kNm |

| Scenario | 02/11 (Renata, Vittoria; Chromium automatico) |
|---|---|
| S1–S22, combinazione | superati di nuovo dopo le modifiche del giorno (S10 con la prova dedicata) |
| S23 | superato: 40,00 · 50,00 kN; b = 7 m rifiutato |
| S24 | superato: solo il campo uy; 30,00 · 30,00 kN; uy = −10 mm |
| S25 | superato |
| S26 | superato: −14,43 mm in x = 3,00 m |

| Scenario | 03/11 (Renata, Vittoria; Chromium automatico) |
|---|---|
| S1–S26, combinazione | superati di nuovo dopo le modifiche del giorno (S10 con la prova dedicata) |
| S27 | superato: Rx1 = 60,00 kN |
| S28 | superato |
| S29 | superato: 271,20 kN |
| S30 | superato: −1,80 mm; residui numerici mostrati come 0 dopo la correzione di D16 |

| Scenario | 04/11 (Renata, Vittoria; Chromium automatico) |
|---|---|
| S1–S30, combinazione | superati di nuovo dopo le modifiche del giorno (S10 con la prova dedicata) |
| S31 | superato: −1,80 mm; trapezio successivo calcolato |
| S32 | superato |
| S33 | superato: reazioni 0 · 40 · 50 kN, dovute solo al trapezio |

| Scenario | 06/11 (Renata, Vittoria, Mariana; Chromium automatico) |
|---|---|
| S1–S33, combinazione | superati di nuovo dopo le modifiche del giorno (S10 con la prova dedicata) |
| C14, C18, C19 (leggibilità, Mariana) | deformata corretta: su C19 mensola incurvata verso l'alto fino alla cerniera e tratto appoggiato rettilineo. Su C19 il diagramma M nullo mostrava due etichette «0» da rumore numerico (D18), corretto |

| Scenario | 07/11 (Renata, Vittoria, Mariana; Chromium automatico) |
|---|---|
| S1–S33, combinazione | superati di nuovo dopo le modifiche del giorno (S10 con la prova dedicata) |
| C20 | etichette 30 e 6,1 kNm, spostamento massimo −9,12 mm alla cerniera |
| Modello grande (4681 nodi, 9150 aste) da file | prima delle correzioni di D19: apertura 1,5 s, calcolo e disegno 12,7 s, 1,2 GB di memoria. Dopo: apertura 1,0 s, calcolo e disegno 4,7 s, 0,79 GB; modifica 1,7 s e «Annulla» 1,7 s |
| Controllo a vista (C5, C7, C12) | trovato D20 (frecce dei carichi 25 volte troppo lunghe su C5), corretto e ricontrollato |

**Lezione del 07/11**: le prove automatiche controllano i valori, non l'aspetto. D20 era presente dal 31/10 e nessuno scenario l'aveva rilevato. Da oggi ogni consegna dell'interfaccia include il controllo a vista delle schermate di C4, C5, C7 e C12.

| Scenario | 08/11 (Renata, Vittoria, Mariana; Chromium automatico) |
|---|---|
| S1–S33, combinazione | superati di nuovo (S10 con la prova dedicata) |
| Modello grande | calcolo e disegno 3,5 s (4,7 il 07/11, grazie alla validazione rapida), apertura 0,9 s, Annulla 1,5 s, 0,84 GB |
| Controllo a vista | C4, C5, C7, C12, C21: frecce proporzionate, diagrammi dal lato teso, deformate coerenti |

| Scenario | 09/11 (Renata, Vittoria, Mariana, Lucia; Chromium automatico) |
|---|---|
| S1–S33, combinazione | superati di nuovo (S10 con la prova dedicata) |
| Soglia dei diagrammi nulli (Lucia) | C19 senza etichette, C20 con 30 e 6,1 kNm, C21 con 31,5 kNm: la soglia non nasconde valori reali |
| Controllo a vista | C4, C5, C7, C12, C21, C22 corretti; su C22 la molla è disegnata come un anello, poco riconoscibile (D21) |

Nessun errore nella console. Firefox non provato (non disponibile nell'ambiente automatico): da fare a mano.

| Scenario | 10/11 (Renata, Vittoria, Mariana; Chromium automatico) |
|---|---|
| S1–S33, combinazione | superati; S10 con la prova dedicata, perché il clic sul nodo 1 di C1 nello script complessivo non seleziona il nodo. Il comportamento è lo stesso con il codice del 09/11, quindi il problema è nello script e non nell'interfaccia |
| Modello grande (4681 nodi, 9150 aste) | caricamento 0,9 s, calcolo e disegno 3,1 s, modifica 1,6 s, annulla 1,6 s, 792 MB, nessun errore |
| Controllo a vista | C13 e C23 con deformata visibile (D22); C14 senza deformata, corretto perché gli spostamenti sono nulli; molle a zig-zag su C8, C9, C22 (D21) |

| Scenario | 11/11 (Renata, Vittoria, Mariana; Chromium automatico) |
|---|---|
| S1–S33, combinazione | superati; S10 con la prova dedicata, come il 10/11 |
| S34, combinazioni di C23 e C24 nell'interfaccia | superato: C23 Ry 23,40 e 54,60 kN, M −37,52 e −53,12 kNm, N −244,08 kN; C24 Rx −18,75, Ry 195,00 kN, Mz 105,00 kNm, N travi 7,50 e 11,25 kN |
| Modello grande | 1,2–1,6 s per il caricamento, 4,2–5,4 s per calcolo e disegno, 782 MB, nessun errore. I tempi sono più alti del 10/11 (3,1 s) anche con il codice del 10/11, quindi dipendono dalla macchina, riavviata il giorno stesso, e non dalle modifiche |
| Controllo a vista | C24 caso G: momenti delle travi 112,5 kNm, colonne senza flessione, cerniere visibili; C24 combinazione: deformata e diagrammi coerenti; molle invariate dopo il punto 65 |

| Scenario | 12/11 (Renata, Vittoria, Mariana; Chromium automatico) |
|---|---|
| S1–S34, combinazione | superati; S10 con la prova dedicata |
| Modello grande | 1,3–1,8 s per il caricamento, 4,2–4,8 s per calcolo e disegno, nessun errore; il controllo delle sovrapposizioni delle etichette (al più 150) non cambia i tempi |
| Controllo a vista | C25: momenti 37,5 kNm agli angoli, zero alla cerniera, piccolo tratto positivo sotto il trapezio, coerente con M(1,5) = −1,875 kNm; C24 combinazione: freccia del primo piano libera; C5: etichette del nodo 3 separate. Con lo scorrimento l'etichetta d'estremità del traverso di C5 («31,7») si trova a circa 0,7 m dal nodo: il valore resta quello dell'estremità |

| Scenario | 13/11 (Renata, Vittoria, Mariana; Chromium automatico) |
|---|---|
| S1–S34, combinazione | superati; S10 con la prova dedicata |
| S34 esteso a C26 | combinazione con cedimento: R 60,94, 190,13, 60,94 kN; M centrale 102,38 kNm; spostamento massimo −16,88 mm in campata; deformata con l'appoggio centrale abbassato |
| Modello grande | caricamento 1,5 s, calcolo e disegno 4,4 s, nessun errore |
| Dati errati inviati al servizio (Natalia) | prima: NaN, infinito, asta di lunghezza nulla e carichi oltre 10²⁹⁹ davano un errore interno (500). Dopo le correzioni del 13/11 tutti danno 422 con il motivo (D24, D25) |

| Scenario | 14/11 (Renata, Vittoria, Mariana; Chromium automatico) |
|---|---|
| S1–S34, combinazione | superati; S10 con la prova dedicata |
| S34 esteso a C27 | Ry 195,00 kN, colonne con M e V nulli, M travi 146,25 kNm, freccia −34,49 mm |
| S35, avviso di plausibilità (punto 76) | C1 con q = −10⁹ kN/m aperto da file: il calcolo procede e la riga di stato, in giallo, dice «carico di 1e+09 oltre 1e+08 (kN, kN/m o kNm): unità sbagliate?» |
| Modello grande | caricamento 1,0 s, calcolo e disegno 3,3 s, nessun errore |

| Scenario | 15/11 (Renata, Vittoria; Chromium automatico) |
|---|---|
| S1–S35, combinazione | superati; S10 con la prova dedicata |
| S36, menu dopo file e «Nuovo» (D26) | dopo il file il menu mostra «File: Trave appoggiata, carico uniforme»; dopo «Nuovo» mostra «Modello nuovo», con una sola voce locale; scegliendo C2 torna la mensola; nessun errore di console |
| Riga di stato | «2 nodi, 1 asta» al singolare (prima «1 aste») |
| Modello grande | caricamento 1,2 s, calcolo e disegno 4,8 s, nessun errore |

| Scenario | 16/11 (Renata, Vittoria; Chromium automatico) |
|---|---|
| S1–S36, combinazione | superati; S10 con la prova dedicata |
| Controllo a vista di C28 | colonna destra 64,4 kNm in testa, zero al piede; traverso nullo alla cerniera e 2,6 kNm sotto P; colonna sinistra con massimo interno 13,8 kNm; frecce del vento sulla colonna e di P a 6 m al posto giusto |
| Modello grande | caricamento 1,1 s, calcolo e disegno 3,6 s, nessun errore |

| Scenario | 17/11 (Renata, Vittoria, Mariana; Chromium automatico) |
|---|---|
| S1–S36, combinazione | superati; S10 con la prova dedicata |
| Massimo interno (punto 85) | C28: etichetta 13,9 kNm (prima 13,8, massimo vero 13,86); C29: etichetta 90,6 kNm (massimo vero 90,62, valore campionato a 3 m 90,0) |
| Controllo a vista di C29 | trapezio con frecce crescenti; colonne senza diagramma; deformata della trave superiore inclinata per il cedimento del piede destro |
| Modello grande | caricamento 1,2 s, calcolo e disegno 4,1 s, nessun errore |

| Scenario | 18/11 (Lucia, Renata, Vittoria; Chromium automatico) |
|---|---|
| S1–S36, combinazione | superati; S10 con la prova dedicata |
| **S37, pannello di modifica su C2** (`06-TESTING/scenari/s37_pannello.js`, primo scenario salvato nel repository) | trapezio 10→20 kN/m dal pannello: Ry 10 → 55 kN, Mz 30 → 105 kNm, come a mano; Ctrl+Z riporta a 10 e 30; ΔT senza α del materiale: messaggio «Manca α»; cedimento di −10 mm sull'incastro: reazioni invariate, freccia 11,61 → 21,61 mm; Ctrl+Z torna a 11,61; 8 controlli superati, nessun errore di console |
| Controllo a vista di C30 | M travi 69,3 / 117 / 219 kNm, colonne senza flessione. Alla prima prova l'etichetta del 1° piano diceva 70,9 kNm invece di 69,33 (D28) |
| Modello grande | caricamento 1,5 s, calcolo e disegno 5,3 s, nessun errore |

| Scenario | 19/11 (Renata, Vittoria; Chromium automatico) |
|---|---|
| Tutti gli scenari con `06-TESTING/scenari/esegui_scenari.py` | 16 script superati su 16 in 3 minuti; il controllo è provato anche su esiti negativi fittizi |
| Punto 90 | diagrammi con il punto sotto la forza concentrata; C30 invariato (69,3 kNm) |

| Scenario | 20/11 (Renata, Vittoria; `esegui_scenari.py`) |
|---|---|
| 16 script | superati; S34 esteso a C31 |
| Controllo a vista di C31 | reazioni 245,17 e 253,83 kN; M 69,3 / 117 / 219 kNm; colonne senza flessione. Due difetti minori (D29, D30) |

| Scenario | 21/11 (Renata, Vittoria; `esegui_scenari.py`) |
|---|---|
| 16 script | superati; S34 esteso a C32 |
| Controllo a vista di C32 | Rx −13,50 kN, Mz 110,25 kNm ai piedi; colonne 63 e 23,6 kNm ai piani; deformata a mensola; sforzo nelle travi 2,25 / 4,5 / 6,75 kN |

| Scenario | 22/11 (Renata, Vittoria; `esegui_scenari.py`) |
|---|---|
| 16 script | superati; viste estese a C33 |
| Controllo a vista di C33 | traverso 23,6 kNm al nodo rigido e zero alla cerniera; colonna sinistra 23,6 e 34,1 kNm con cambio di segno; colonna destra a mensola 22,3 kNm |

| Scenario | 24/11 (Renata, Vittoria; `esegui_scenari.py`) |
|---|---|
| 16 script | superati; viste estese a C36, C37, C38 |
| Controllo a vista | C37: frecce normali all'asta, M al piede 50 kNm (caso A); C36: molle a zig-zag e a spirale, M 30 kNm; C38: 120 e 60 kNm, tangente orizzontale al pattino. Due difetti minori di simboli (D31, D32) |

| Scenario | 25/11 (Renata, Vittoria; `esegui_scenari.py`) |
|---|---|
| 16 script | superati |
| Controllo a vista | C38: pattino con piastra e guide; C36: freccia orizzontale in punta visibile; C31 e C32: tabella in ordine d'asta; barra su due righe |

| Scenario | 28/11 (Renata, Vittoria; `esegui_scenari.py`, contenitore nuovo) |
|---|---|
| 16 script | superati; viste estese a C34 e C35, ora tutti i casi C33–C38 |
| Controllo a vista | C35: momenti d'incastro 11,7 e 5,8 kNm (rapporto 2:1 da rotazione impressa a un estremo), deformata con lo spostamento assiale impresso a destra; C34 (caso G, solo peso proprio): 3,4 kNm all'incastro, pari a qL²/2 con qL = 1,69 kN e L = 4 m; l'atteso di 10,6 kNm riguarda la combinazione SLU1. Nessun difetto nuovo |

| Scenario | 29/11 (Renata, Vittoria; `esegui_scenari.py`) |
|---|---|
| 17 script | superati; nuovo S38 |
| S38, pannello su C34 e C36 | C34, caso G: «Peso proprio: q = γ·A = 0,4224 kN/m verso −y globale (1,69 kN sull'asta)», pari a 78,5 · 0,005381 kN/m; C36, nodo 1: «Molle: kx = 10.000 kN/m · kr = 5000 kNm/rad». Prima il pannello non mostrava né il peso proprio né le molle (D33) |

| Scenario | 30/11 (Renata, Vittoria; `esegui_scenari.py`) |
|---|---|
| 17 script | superati, nessuna regressione |
| S38 esteso a C37 e C38 | C37: «Inclinazione 36,87° da x globale», pari ad atan(3/4) per l'asta da (0,0) a (4,3); C38, nodo 2: «pattino (uy libero)» con ux e rz impediti. Nessun difetto nuovo |

| Scenario | 01/12 (Renata, Vittoria; `esegui_scenari.py`) |
|---|---|
| 17 script | superati, nessuna regressione dopo i commit del giorno |
| Controllo a vista (Mariana) | C38: 120 e 60 kNm, pari a qL²/3 e qL²/6 con q = 10 kN/m e L = 6 m; C37, caso A: 50 kNm al piede. Nessun difetto nuovo |

| Scenario | 02/12 (Renata, Vittoria; `esegui_scenari.py`) |
|---|---|
| 17 script | superati; viste estese a C39 |
| Controllo a vista di C39 (Irene, Mariana) | tre molle sul nodo 1 (zig-zag orizzontale e verticale, spirale): leggibili insieme; momento 25 kNm al piede e 5 kNm in punta, come la soluzione a mano. Difetto minore D34 |

| Scenario | 03/12 (Renata, Vittoria; `esegui_scenari.py`) |
|---|---|
| 17 script | superati dopo la correzione delle frecce (D34), nessuna regressione |
| Controllo a vista (Irene, Mariana) | C39 e C36: la forza orizzontale in punta è disegnata a destra del nodo, sul lato libero; C3: freccia in testa al portale invariata, perché dietro il nodo non c'è un'asta |

| Scenario | 04/12 (Renata, Vittoria; `esegui_scenari.py`) |
|---|---|
| 17 script | superati dopo D36. La prima esecuzione dopo l'aggiunta di C40 e C41 dava 16 su 17: lo scenario generale falliva perché la pagina si apriva su C40 (D36) |
| Controllo a vista (Irene, Mariana) | C39: l'etichetta «5» non tocca più l'arco (D34 chiuso); C34 SLU1: 10,6 e 15 kNm; C40: 30 kNm agli incastri, forza assiale sul lato libero, pattino con guide orizzontali; C41: 15 kNm antisimmetrici, tangente orizzontale in punta, simbolo nuovo (D35) |

| Scenario | 05/12 (Renata, Vittoria; `esegui_scenari.py`) |
|---|---|
| 17 script | superati, nessuna regressione |
| S38 esteso | C40, nodo 2: «pattino (ux libero)»; C41, nodo 2: «sola rotazione impedita» (dicitura uniformata con `copertura.py`) |

| Scenario | 06/12 (Renata, Vittoria; `esegui_scenari.py`) |
|---|---|
| 17 script | superati; viste estese a C42 |
| Controllo a vista di C42 (Irene, Mariana) | cerniera con spirale della molla rotazionale al nodo 1; 22,5 kNm all'estremo cedevole e 34,5 kNm in campata (soluzione a mano 22,5 e 34,45) |

| Scenario | 07/12 (Renata, Vittoria; `esegui_scenari.py`) |
|---|---|
| 17 script | superati dopo l'avviso nuovo del servizio sulle molle ininfluenti; nessuna regressione |

| Scenario | 08/12 (Renata, Vittoria; `esegui_scenari.py`) |
|---|---|
| 17 script | superati; viste estese a C43 e C44 |
| Controllo a vista (Irene, Mariana), combinazione TOT | C43: momento 4 kNm al piede e 6 kNm a metà colonna (|M(2)| = qC·2·1 = 6 kNm), frecce assiali accanto alla colonna dopo D37; C44: 54,5 kNm al piede della falda |

| Scenario | 09/12 (Renata, Vittoria; `esegui_scenari.py`) |
|---|---|
| 17 script | superati; viste estese a C45 |
| Controllo a vista di C45, combinazione TOT (Irene, Mariana) | 33 kNm a metà campata come la soluzione a mano; frecce assiali disegnate di lato (D37). Il massimo vero è 33,08 kNm a √10 m: l'etichetta riporta il valore campionato perché sull'asta c'è una forza concentrata (D28), scarto 0,25 % |

| Scenario | 10/12 (Renata, Vittoria; `esegui_scenari.py`) |
|---|---|
| 17 script | superati; viste estese a C46 |
| Controllo a vista di C46, combinazione TOT (Irene, Mariana) | 8,5 kNm al piede come la soluzione a mano; frecce assiali del trapezio B di lato (D37). Le frecce del trapezio A (verso +x) cadono a sinistra, dallo stesso lato del diagramma, e lo coprono in parte; quelle di C e D (verso −x) sono a destra. Leggibile, nessun difetto registrato |

| Scenario | 11/12 (Renata, Vittoria; `esegui_scenari.py`) |
|---|---|
| 17 script | superati; viste estese a C47 |
| Controllo a vista di C47, combinazione TOT (Irene, Mariana) | trave definita da destra a sinistra: le frecce del carico locale_y positivo puntano in basso, come deve essere con y locale = (0; −1); 22,5 kNm a metà campata; frecce del trapezio assiale di lato (D37), crescenti verso il nodo 2 a sinistra |

| Scenario | 12/12 (Renata, Vittoria; `esegui_scenari.py`, prima e dopo D38) |
|---|---|
| 17 script | superati sia prima sia dopo la correzione D38 |
| Diagrammi di C47 nei casi A, B e TOT (Mariana) | N: −18 kN alla cerniera, andamento parabolico fino a 0 al carrello; V: +15 kN a sinistra e −15 kN a destra, lineare, nullo a metà; M: 22,5 kNm a metà campata dal lato delle fibre tese (sotto); pannello: \|M\| = 22,50, \|V\| = 15,00, \|N\| = 18,00 e freccia 4,81 mm = 5qL⁴/384EI. Con l'asta percorsa al contrario N e V sono disegnati sul semipiano +y locale, che qui sta in basso; le etichette riportano il segno, quindi la lettura è corretta |
| Vista 3D di C47 (Irene) | **D38**: la freccia più lunga del trapezio assiale, al nodo 2, cadeva sopra il simbolo del carrello. Il controllo dell'11/12 non l'aveva notato. Corretto in `vista.js`; ora le frecce assiali stanno sopra la trave, come in C45 |

| Scenario | 13/12 (Renata, Vittoria, Irene; `esegui_scenari.py` con `TELAIO2D_BIN` sul binario di rilascio) |
|---|---|
| 17 script | superati con il binario di rilascio, e di nuovo dopo l'estrazione di `latoFrecceAssiali` |
| Confronto delle 60 schermate pixel per pixel (Irene) | fra prima di D38, dopo D38, binario di rilascio e funzione estratta: **nessun pixel** con scarto di colore oltre 60 (somma dei tre canali). I file differiscono in byte solo per le sfumature dei bordi. D38 non cambia nessuna schermata degli scenari, perché nessuno mostra il caso B di C47: la scelta del lato è ora coperta dalle prove 9–12 di `prove_risultati.mjs` |

| Scenario | 14/12 (Renata, Vittoria; `esegui_scenari.py` con il binario di rilascio, poi di nuovo dopo D39) |
|---|---|
| 17 script | superati in entrambe le esecuzioni; `viste.js` comprende C48 |
| Controllo a vista di C48 (Irene, Mariana, Lucia) | caso G: 4,2 kNm all'incastro (−q_n·L²/2 = −4,224 kNm) dal lato delle fibre superiori, parabolico; deformata verso il basso a destra, come v·n con n = (−0,6; 0,8) e v < 0; TOT: piede spostato a destra di 10 mm e asta ruotata dalla rotazione impressa. **D39**: nel caso G il peso proprio non era disegnato |
| Confronto pixel prima/dopo D39 | cambiano solo `v_C34.png` e `v_C48.png`, nella fascia delle frecce; le altre 59 schermate sono invariate |

| Scenario | 15/12 (Renata, Vittoria; `esegui_scenari.py` con il binario di rilascio) |
|---|---|
| 17 script | superati; `viste.js` comprende C49 |
| Confronto pixel con il 14/12 (dopo D39) | nessuna schermata cambiata oltre la soglia; `v_C49.png` è nuova |
| Controllo a vista di C49, caso Q (Irene, Mariana, Lucia) | +60 kNm al nodo 1, dal lato delle fibre inferiori; −120 kNm al nodo 2, dal lato superiore; zero vicino a x = L/√3 = 3,46 m. Deformata: il nodo 1 scende con tangente orizzontale. Simboli: pattino con guide verticali nel nodo 1 (uy libero) e orizzontali nel nodo 2 (ux libero). Nessun difetto |

| Scenario | 16/12 (Renata, Vittoria; `esegui_scenari.py` con il binario di rilascio, poi dopo D40) |
|---|---|
| 17 script | superati in entrambe le esecuzioni; `viste.js` comprende C50 |
| Controllo a vista di C50 (Irene, Mariana) | trave: 19,7 kNm dal lato superiore al nodo 2 e 30,3 kNm dal lato inferiore in punta, zero a circa 1,97 m dal nodo 2 (Pb − X = 19,74 su P = 10 kN di taglio); colonna: da 0 al piede a 19,7 kNm in testa, dal lato esterno, come richiede il nodo rigido; deformata con la punta che scende a tangente orizzontale. **D40**: la linea del carrello orizzontale era dalla parte sbagliata del nodo |
| Confronto pixel prima/dopo D40 | cambiano solo `k_C9_.png` e `v_C50.png`, nella zona del carrello (riquadri di circa 54 × 36 px) |

| Scenario | 17/12 (Renata, Vittoria; `esegui_scenari.py` con il binario di rilascio, dopo il punto 164) |
|---|---|
| 17 script | superati; `viste.js` comprende C51 |
| Confronto pixel con il 16/12 (dopo D40) | nessuna schermata cambiata: l'estrazione di `geometriaCarrello` non modifica il disegno |
| Controllo a vista di C51, caso A (Irene, Mariana) | 86,2 kNm all'incastro, pari a Mz1 della combinazione (87,9) meno il contributo del caso B (1,67 kNm, calcolato a mano); diagramma dal lato superiore; frecce globale_x verso destra e globale_y verso il basso, fitte ma leggibili. Nessun difetto |

| Scenario | 18/12 (Renata, Vittoria; `esegui_scenari.py` con il binario di rilascio) |
|---|---|
| 17 script | superati; `viste.js` comprende C52 e C53; nessuna schermata esistente cambiata rispetto al 17/12 |
| Controllo a vista di C52 e C53, caso A (Irene, Mariana) | C52: 60,7 kNm al piede, pari a Mz1 della combinazione (55,42) più i 5,25 kNm che il caso B toglie (calcolati a mano); frecce globale_x a sinistra della colonna verso destra, globale_y spostate di lato (D37). C53: solo carichi assiali, quindi nessun diagramma di M; frecce sopra la trave anche con l'asta percorsa al contrario (D38); incastro a destra. Nessun difetto |

| Controllo del 19/12 (Irene, Mariana, Lucia; combinazione TOT, diagrammi N, V e M) | **C52**: pannello Rx = −24,50, Ry = 17,00 kN, Mz = 55,42 kNm come i valori a mano; N = −17 kN al piede (−Ry1), con il gradino della forza concentrata a 3 m. **C53**: \|V\| max = 5,00 kN subito prima della forza concentrata, esatto; \|M\| max = 8,00 kNm contro il massimo vero 8,0625 kNm a s = 1,25 m, dove V = 0 (integrazione indipendente dei carichi): è il valore campionato ogni 0,5 m, come previsto da D28 per le aste con forze concentrate (scarto 0,8 %). M dal lato superiore: oltre s = 1 m i carichi verso il basso danno 33 kNm contro i 25 kNm di quelli verso l'alto; la punta scende di 6,14 mm. Nessun difetto nuovo |

| Scenario | 20/12 (Renata, Vittoria; `esegui_scenari.py`, dopo il punto 172) |
|---|---|
| 17 script | superati |
| Confronto pixel con il 19/12 | cambiano solo piccole zone della tabella del pannello (circa 15 × 10 px) in `S21`, `avviso`, `comb`, `s34_C30`, `s34_C31`, `s34_C32`: il \|M\| massimo ora è interpolato come l'etichetta del diagramma |
| Verifica dei massimi (Mariana, Irene) | 242 aste di tutti i casi di carico confrontate con il risolutore di riferimento campionato in 2001 punti. 12 valori cambiano, tutti uguali al massimo fitto entro 10⁻⁴ e nessuno sopra (ad esempio C29 e C30–C32: 90,00 → 90,617 kNm; C53 B: 8,00 → 8,0625 kNm). Undici dei dodici sono su aste senza forze concentrate: l'etichetta era già interpolata, la tabella no |

| Scenario | 21/12 (Renata, Vittoria; dopo i punti 174 e 176) |
|---|---|
| 17 script | superati; nessuna schermata cambiata rispetto al 20/12 |
| Verifica dei massimi (Mariana, Irene) | 301 aste: ogni caso di carico e ogni combinazione, ciascuno con le proprie forze concentrate (punto 174), contro il risolutore di riferimento in 2001 punti. 20 valori interpolati, nessuna sovrastima, nessuna sottostima oltre lo 0,5 % (scarto massimo 0,37 %, sugli intervalli con forze concentrate). Il 21/12 la verifica ha trovato un limite precedente: su C8, con 3 punti per asta, il pannello dava 33,52 contro 34,25 kNm (punto 176, corretto) |
| C8 a vista (Irene) | dopo la correzione comparivano quattro etichette sovrapposte vicino al nodo della molla (33,5 e 34,3 per ciascuna asta). Ora l'etichetta d'estremità è tolta quando il massimo interno le è vicino (entro L/4) e quasi uguale (oltre il 95 %): restano i due 34,3. La regola tocca solo C8 e C52 (caso B); il momento d'incastro di C53 (6,5 kNm) resta |

| Scenario | 22/12 (Renata, Vittoria; binario di rilascio, dopo il punto 177) |
|---|---|
| 17 script | superati |
| Confronto pixel con il 21/12 | cambiano 51 schermate, quelle con un diagramma di M su aste con carichi distribuiti: la curva ora è disegnata con Hermite fra i campioni (da circa 10 a 1500 pixel per schermata). Valori ed etichette invariati |
| Controllo a vista (Irene, Mariana) | C13 (carico triangolare): curva regolare di 3° grado al posto della spezzata, estremi 24 e 36 kNm come prima. C7 (forza concentrata): spigolo sotto la forza conservato. C5: travi paraboliche, colonne rettilinee. **D41**, già presente prima del 22/12: in C5 l'etichetta «31,7» sta vicino all'estremo sinistro della trave del primo piano, e accanto al nodo compare un «3» troncato. Da capire a quale asta appartengano |

| Scenario | 23/12 (Renata, Vittoria; binario di rilascio, dopo D41) |
|---|---|
| 17 script | superati |
| Confronto pixel con il 22/12 | cambiano 19 schermate, solo nella posizione delle etichette di estremità ai nodi con più aste e vicino alle frecce dei carichi nodali; valori e diagrammi invariati. Controllati a vista C4, C5 e C30 |


## Difetti

| N. | Data | Scenario | Descrizione | Gravità | Stato | Assegnata a |
|---|---|---|---|---|---|---|
| D1 | 27/10 | S4 | Deformata interpolata solo dagli spostamenti nodali | bassa | **chiuso 28/10**: aggiunta l'inflessione dei carichi d'asta, esatta per aste senza cerniere (verificata su C1 e C7) | Mariana |
| D2 | 27/10 | S2 | Combinazioni di carico non calcolate | media | **chiuso 28/10**: sovrapposizione lineare nel servizio e scelta della combinazione nell'interfaccia | Natalia, Benedetta |
| D3 | 27/10 | S1 | Nessun valore numerico sui diagrammi | bassa | **chiuso 29/10**: valori alle estremità e massimo interno; M in valore assoluto (il lato del diagramma indica le fibre tese) | Mariana |
| D4 | 27/10 | — | Non si possono disegnare nodi e aste nuovi | alta per la versione alfa | **chiuso 29/10** in versione minima: nuovo modello, aggiunta ed eliminazione di nodi e aste per coordinate, carichi uniformi sulle aste. Resta da fare il disegno col mouse | Lucia, Irene |
| D5 | 28/10 | S9 | Nodi difficili da selezionare col mouse | bassa | **chiuso 28/10** | Irene |
| D6 | 28/10 | S10 | Il messaggio d'errore conteneva «STOP 2» | bassa | **chiuso 28/10** | Ottavia |
| D7 | 28/10 | S12 | Un modello aperto da file poteva inserire codice HTML nella pagina | alta | **chiuso 28/10** | Irene |
| D8 | 28/10 | S4 | Deformata approssimata sulle aste con cerniere interne | bassa | **chiuso 30/10**: il solutore restituisce le rotazioni d'estremità delle aste (`rotazioni_aste`), verificate su C6 con le formule chiuse; la deformata le usa ed è esatta | Mariana, Elisa |
| D9 | 29/10 | S15 | Il clic esattamente sull'asse di un'asta non la selezionava (spigolo del prisma di selezione sul piano del telaio) | bassa | **chiuso 29/10** | Irene |
| D10 | 29/10 | — | Disegno di nodi e aste direttamente col mouse | media | **chiuso 30/10** in versione minima: spezzata di aste con aggancio alla griglia e ai nodi esistenti; sezione dell'ultima asta | Irene, Lucia |
| D11 | 30/10 | S18 | Materiali e sezioni non inseribili dall'interfaccia (revisione 14) | media | **chiuso 30/10**: E, A, I modificabili; copia di materiale e sezione per una sola asta | Lucia |
| D12 | 30/10 | S17 | Durante il disegno la vista non si adatta ai nodi aggiunti fuori dall'inquadratura (va usata la rotella o ricaricata la vista) | bassa | **chiuso 02/11**: se il nodo cade fuori dal 95 % dell'inquadratura la vista si adatta al modello; non provato in automatico, da controllare a mano | Irene |
| D14 | 31/10 | S21 | «Spostamento massimo» nel pannello dei risultati considera solo i nodi: su una trave con due soli nodi vincolati indica 0 mm, mentre la freccia in campata è 10 mm | bassa | **chiuso 02/11**: massimo sui 21 punti per asta della deformata esatta (S26) | Mariana |
| D15 | 31/10 | S21 | I carichi trapezoidali si vedono nel pannello ma non si possono inserire dall'interfaccia (solo da file) | media | **chiuso 02/11**: «+ trapezio» sull'asta selezionata e «imposta» cedimento sul nodo, solo sulle componenti vincolate; il modello passa allo schema 1.1 | Lucia, Irene, Daniela |
| D16 | 03/11 | S30 | Nel pannello proprietà i residui numerici comparivano come 0,000000000000003887 kNm | bassa | **chiuso 03/11**: valori sotto 10⁻⁹ mostrati come 0 | Lucia |
| D17 | 03/11 | — | Le distorsioni termiche si vedono nel pannello ma si inseriscono solo da file | bassa | **chiuso 04/11**: «+ ΔT» sull'asta selezionata, α e h modificabili, avviso sul lato del ΔT a farfalla | Lucia, Irene |
| D18 | 06/11 | C19 | Diagramma di grandezze nulle disegnato con etichette «0» dovute a residui di arrotondamento (10⁻¹⁴) | bassa | **chiuso 06/11**: sotto 10⁻⁶ kN o kNm il diagramma non si disegna | Mariana |
| D19 | 07/11 | modello grande | Calcolo e disegno di 4681 nodi e 9150 aste in 12,7 s con 1,2 GB di memoria | media | **ridotto il 07/11** a 4,7 s e 0,79 GB: mappa dei nodi costruita una volta, geometrie e materiali condivisi, diagrammi e deformata in un'unica geometria, al massimo 150 etichette. Restano 1,3 s di validazione dello schema nel servizio e la tabella di 9150 righe | Irene, Mariana |
| D20 | 07/11 | C5 | Frecce dei carichi uniformi e concentrati lunghe |q| volte il dovuto (introdotto il 31/10 con i trapezi) | alta (leggibilità) | **chiuso 07/11**, ricontrollato a vista | Irene |
| D21 | 09/11 | C22 | Le molle sono disegnate come un anello, simbolo poco riconoscibile; quello consueto è una molla a zig-zag | bassa | **chiuso 10/11**: zig-zag con tratto di terra per ky (sotto il nodo) e kx (a sinistra), spirale per kr; ricontrollato a vista su C8, C9 e C22 | Irene |
| D22 | 10/11 | C13, C23 | Sulle travi doppiamente incastrate la deformata non compariva: la scala usava i soli spostamenti dei nodi, che sono nulli | media | **chiuso 10/11**: la scala considera i 21 punti per asta; sotto 10⁻⁹ m la deformata non si disegna (C14, spostamenti nulli). I massimi su elenchi lunghi sono calcolati con cicli, perché `Math.max(...elenco)` falliva sul modello da 9150 aste | Mariana |
| D23 | 11/11 | S34 | Su C24 l'etichetta del momento al nodo 3 («39,4») copre la freccia della forza orizzontale del primo piano | bassa | **chiuso 12/11**: le etichette d'estremità si spostano verso l'interno dell'asta e, se cadono su un'altra etichetta, scorrono lungo la propria asta; ricontrollato a vista su C5, C24, C25 | Irene |
| D24 | 13/11 | dati errati | Un modello con un numero NaN o infinito (accettato dal JSON di Python) o con un'asta di lunghezza nulla causava un errore interno 500 | media | **chiuso 13/11**: rifiuto con 422 e percorso del campo; asta di lunghezza nulla segnalata fra gli errori di coerenza | Natalia |
| D25 | 13/11 | dati errati | Con risultati oltre 10⁹⁹ il Fortran scriveva l'esponente senza la «E» (`-2.24+296`) e il convertitore non leggeva l'uscita | bassa | **chiuso 13/11**: formato `es25.16e3`, esponente sempre a tre cifre; i risultati non finiti sono rifiutati con 422 | Ottavia, Paola |
| D26 | 14/11 | S35 | Aprendo un modello da file, il menu dei casi continua a mostrare il caso scelto prima | bassa | **chiuso 15/11**: il modello da file o «Nuovo» compare in testa al menu come voce propria («File: …», «Modello nuovo»); scegliendo poi un caso dall'elenco si torna al caso | Irene |
| D27 | 14/11 | S35 | Con valori di 10⁹ le etichette dei diagrammi si sovrappongono e la tabella dei risultati esce dal pannello | bassa | aperto: legato al punto 70 | Irene, Lucia |
| D28 | 18/11 | C30 | Sulle aste con forze concentrate l'etichetta del massimo interno, calcolata dal 17/11 con l'interpolazione di Hermite, sovrastimava il momento (70,9 kNm invece di 69,33), perché il taglio salta sotto la forza | media | **chiuso 18/11**: su queste aste l'etichetta torna al valore campionato; corretto su C30, invariato C28 (13,9) | Irene, Mariana |
| D29 | 20/11 | S34 | Con un nome di combinazione lungo («1,3·G + 1,5·Q + 0,9·T») la barra dei comandi va su due righe e la vista si accorcia | bassa | **chiuso 25/11**: menu dei modelli e dei casi con larghezza massima (17 e 13 em); a 1300 px la barra torna su due righe come con i nomi brevi (prima tre) e il nome intero resta leggibile nel menu aperto | Irene |
| D30 | 20/11 | S34 | La tabella dei risultati elenca le aste nell'ordine del file (7, 9, 8, 10 in C31), non per numero | bassa | **chiuso 25/11**: righe ordinate per numero di nodo e d'asta | Lucia |
| D31 | 24/11 | C36 | Un vincolo con solo uy impedito (ux affidato a una molla) è disegnato come una cerniera; manca anche la freccia visibile della forza orizzontale in punta, coperta dal nodo | bassa | **chiuso 25/11**. La prima parte non era un difetto: il simbolo è un carrello, triangolo con linea di base, corretto per il solo uy impedito. La freccia restava nascosta nel cilindro dell'asta collineare; ora le frecce si disegnano sopra le aste | Irene |
| D32 | 24/11 | C38 | Il pattino (ux e rz impediti, uy libero) non ha un simbolo proprio: appare come un carrello orizzontale con una barra | bassa | **chiuso 25/11**: piastra con due guide parallele alla direzione libera | Irene |
| D33 | 29/11 | S38 | Il pannello dell'asta non mostrava il peso proprio del caso (C34) e scriveva «Nessuno» sotto una distorsione termica; il pannello del nodo non mostrava le molle (C36) | media (informazione mancante) | **chiuso 29/11**: peso proprio come q = γ·A, molle in sola lettura nelle unità dello schema | Lucia |
| D34 | 02/12 | C39, C36 | La forza orizzontale in punta, collineare con l'asta, è disegnata sopra l'asta stessa: visibile solo ingrandendo. Su C39 l'etichetta «5» del momento copre in parte l'arco della coppia applicata | bassa | **frecce chiuse il 03/12**: se dietro il nodo c'è un'asta collineare entro 10°, la freccia si disegna sul lato libero, con la coda sul nodo e la stessa direzione; se entrambi i lati sono occupati resta com'era. Prove in `prove_risultati.mjs`; a vista C39 e C36 corretti, C3 invariato. **Etichetta chiusa il 04/12**: l'arco di una coppia nodale è un ostacolo per le etichette, che scorrono lungo l'asta finché non lo liberano; a vista C39 («5» spostato a sinistra dell'arco) e C34 SLU1 (10,6 e 15 kNm) | Irene, Mariana |
| D35 | 04/12 | C41 | Un vincolo con la sola rotazione impedita non aveva simbolo (punto 109 del 25/11, lasciato perché nessun caso lo usava) | bassa | **chiuso 04/12**: quadrato pieno intorno al nodo; a vista C41 con la deformata a tangente orizzontale in punta | Irene |
| D36 | 04/12 | S1–S13 | Aggiunto C40, la pagina si apriva su C40 invece che sul portale C4: il modello iniziale era il primo nome che inizia con «C4», e «C40_…» precede «C4_…» in ordine (lo 0 viene prima del «_»). Lo scenario generale falliva a S7 (il clic sul traverso non trovava l'asta). Trovato dall'esecuzione automatica degli scenari | media | **chiuso 04/12**: prefisso esatto «C4_» in `app.js`; scenario generale di nuovo superato | Irene |
| D37 | 08/12 | C43 | I carichi d'asta paralleli all'asta (uniforme e concentrato assiali sulla colonna) erano disegnati sopra l'asta e quasi invisibili; stesso problema di D34 per i carichi d'asta | bassa | **chiuso 08/12**: frecce spostate di lato (semipiano +y locale) quando la direzione del carico è entro 10° dall'asse; a vista C43 con la combinazione TOT | Irene |
| D38 | 12/12 | C47 | Con l'asta percorsa da destra a sinistra le frecce dei carichi assiali (D37, semipiano +y locale) finivano sotto la trave: la più lunga copriva il carrello. La stessa trave definita da sinistra a destra (C45) le aveva sopra | bassa | **chiuso 12/12**: il lato non dipende più dal verso dell'asta. Le frecce vanno sul lato superiore; sulle aste verticali, sul lato sinistro come prima. Fra tutti i casi cambia solo il trapezio di C47. Controllati a vista C43, C45, C46 e C47; 17 scenari superati | Irene, Mariana |
| D39 | 14/12 | C48, C34 | Nel caso di carico con il solo peso proprio la vista non disegnava alcun carico, mentre nelle combinazioni (`casoEffettivo` in `app.js`) il peso proprio diventava un carico uniforme con le sue frecce. Il pannello lo mostrava già (D33) | bassa | **chiuso 14/12**: `disegnaCarichi` aggiunge q = −γ·A verso −y globale su ogni asta, come le combinazioni. Cambiano solo le schermate di C34 e C48; 17 scenari superati | Irene |
| D40 | 16/12 | C50, C9 | Nel carrello con il solo ux impedito il triangolo, ruotato di −90°, ha la base a sinistra del nodo, ma la linea del carrello era disegnata a destra e attraversava l'asta. Il difetto esisteva già su C9 (nodo 4, insieme alla molla) e non era stato notato | bassa | **chiuso 16/12**: linea a −1,7d, dietro il triangolo, come nel carrello verticale. Cambiano solo le schermate di C9 e C50; 17 scenari superati | Irene |
| D41 | 22/12 | C5 | Nel nodo sinistro del primo piano (0; 3,5) tre etichette di M sono corrette ma difficili da attribuire. «31,7» è l'estremo della trave (−31,73 kNm); «28,8», spostato lungo la trave, è il piede della colonna superiore; «3» è la testa della colonna inferiore (2,95 kNm, arrotondato a una cifra) ed è coperto in parte dalla freccia del carico orizzontale. Equilibrio del nodo: 31,73 = 28,78 + 2,95. Presente anche il 21/12 | bassa (posizione, non valore) | **chiuso 23/12**: (1) le frecce delle forze nodali sono ostacoli per le etichette, come gli archi delle coppie (D34); (2) dove arrivano più aste l'etichetta d'estremità si allontana dal nodo di 0,07·S lungo la propria asta (prima 0,04·S). C5: il «3» è sotto il nodo, lungo la colonna inferiore, e non più sotto la freccia; C30 e C4: le etichette delle colonne non stanno più all'altezza delle travi. Cambiano 19 schermate, solo nella posizione delle etichette. Stesso giorno, punto 180: l'ostacolo della freccia segue il lato in cui `vista.js` la disegna (`frecciaDalNodo`); 66 schermate identiche | Irene, Marisa |
| D42 | 31/12 | C43, C44, C46 | Nelle combinazioni TOT il massimo di \|V\| o \|N\|, in tabella e nell'etichetta del disegno, era il campione più grande e non il valore a destra di una forza concentrata: 4,50 invece di 6,0, 3,94 invece di 5,0, 2,40 invece di 3,0 kN | alta (a sfavore di sicurezza) | **chiuso 31/12** per la tabella (punto 185) e **01/01** per le etichette (punto 186); scenario S39 dal 02/01. Resta aperto il disegno del salto (185 bis) | Mariana, Renata |
| D13 | 30/10 | S17 | Nel disegno non si possono annullare l'ultimo nodo o l'ultima asta (solo «Elimina» dal pannello) | bassa | **chiuso 02/11**: pulsante «Annulla» e Ctrl+Z per ogni modifica (fino a 50) | Lucia |

| Scenario | 02/01/2027 (Renata, Mariana; `esegui_scenari.py`) |
|---|---|
| 18 script | superati; nuovo S39; le 66 schermate degli altri script sono identiche al 01/01 |
| S39, salti di V e N | C43 TOT: etichetta −6 e \|V\| max 6,00 in tabella; C46 TOT: 5 e 5,00; C44 TOT, N: 3 e 3,00. Con il codice precedente al punto 185 lo scenario dava −4,5, 3,9 e 2,4, quindi fallisce come deve. A vista, su C43, l'etichetta −6 resta staccata dal poligono di V (punto 185 bis, aperto) |
