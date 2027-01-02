# Revisione del codice — 28/10/2026

**Revisora**: Marisa (qualità tech) · **Oggetto**: codice del prototipo (commit fino a cd45432 più le correzioni di oggi)

| # | File | Problema | Gravità | Esito |
|---|---|---|---|---|
| 1 | `06-TESTING/casi/verifica_casi.py` | Il confronto completo Fortran/riferimento abbinava i risultati per posizione: con nodi non numerati in ordine (C9) segnalava 9 scostamenti inesistenti | media | **corretto oggi**: confronto per identificativo |
| 2 | `04-FORTRAN-SOLVER/src/telaio2d.f90` | Un carico riferito a un'asta inesistente veniva ignorato senza avviso; nessun controllo su identificativi duplicati | media | **corretto oggi**: errore esplicito |
| 3 | `04-FORTRAN-SOLVER/esegui.py` | Il messaggio d'errore mostrato all'utente conteneva «STOP 2» e il prefisso interno | bassa | **corretto oggi** |
| 4 | `02-FRONTEND-3D/app.js` | Nomi di casi e modelli inseriti nella pagina senza protezione: un modello aperto da file poteva iniettare codice HTML | alta | **corretto oggi**: testi protetti |
| 5 | `02-FRONTEND-3D/vista.js` | Nodi difficili da selezionare col mouse (sfera di pochi pixel) | bassa | **corretto oggi**: area di selezione più ampia |
| 6 | `04-FORTRAN-SOLVER/src/telaio2d.f90` | Matrice piena ed eliminazione di Gauss: memoria e tempo crescono con il cubo dei gradi di libertà. Adeguato per il prototipo, non per modelli reali (oltre qualche centinaio di nodi) | media | aperto: matrice a banda o LAPACK (Elisa) |
| 7 | `04-FORTRAN-SOLVER/src/telaio2d.f90` | L'uscita segue l'ordine di ingresso dei nodi; il riferimento Python li ordina per identificativo. Chi legge i risultati deve usare gli identificativi | bassa | **chiuso 19/12**: il solutore resta così, ma il convertitore rimette i risultati nell'ordine del modello (`converti.py`, riga 241) e `test_nodi_in_ordine_qualsiasi` lo controlla con 4681 nodi mescolati; verifiche, servizio e interfaccia leggono per identificativo |
| 8 | `03-BACKEND/converter/converti.py` | La deformabilità assiale trascurata si ottiene moltiplicando l'area per 10⁶: funziona ma peggiora il condizionamento (scarti dell'ordine di 10⁻⁹ kN sulle somme delle reazioni) | bassa | aperto: vincolo cinematico esatto nella versione successiva |
| 9 | `04-FORTRAN-SOLVER/build.sh` | Compilazione unica con controllo dei limiti degli array: utile in prova, rallenta l'uso reale | bassa | **chiuso 12/12**: due configurazioni (prova e rilascio); il rallentamento misurato è circa il 25 % (vedi punto 152) |
| 10 | `03-BACKEND/servizio/app.py` | Nessun limite alla dimensione del modello ricevuto | media | aperto: limite di nodi e aste prima della messa in rete |
| 11 | `02-FRONTEND-3D/risultati.js` | Deformata lungo le aste con cerniere interne ancora approssimata (rotazione di estremità non restituita dal solutore) | bassa | aperto (Mariana, Elisa) |

**Verifiche eseguite dopo le correzioni**: `verifica_casi.py` (riferimento, `--fortran`, `--api`) su C1–C9 superati; `test_app.py` 9 prove superate; scenari S1–S13 superati nel navigatore.


## Aggiornamento del 29/10/2026 (Marisa)

**Stato dei punti aperti del 28/10**

| # | Stato al 29/10 |
|---|---|
| 6 | aperto, ma misurato: 1989 gdl in 0,23 s (`04-FORTRAN-SOLVER/prova_prestazioni.py`). Il servizio ora rifiuta modelli oltre 1000 nodi o 3000 aste |
| 7 | aperto, documentato: verifiche, servizio e interfaccia leggono i risultati per identificativo |
| 8 | aperto |
| 9 | aperto |
| 10 | **chiuso**: limite di dimensione nel servizio, con prova |
| 11 | aperto (D8) |

**Revisione del codice nuovo del 29/10**

| # | File | Osservazione | Gravità | Esito |
|---|---|---|---|---|
| 12 | `02-FRONTEND-3D/vista.js` | Il prisma di selezione delle aste aveva uno spigolo sul piano del telaio: il clic esattamente sull'asse non selezionava l'asta | bassa | corretto (rotazione di 30°) |
| 13 | `02-FRONTEND-3D/modifica.js` | L'eliminazione di un nodo elimina anche aste, vincoli e carichi collegati: corretto, ma non c'è annullamento | bassa | aperto: aggiungere «Annulla» |
| 14 | `02-FRONTEND-3D/modifica.js` | Il nuovo modello usa un solo materiale (S275) e due profili: per modelli reali serve l'inserimento di materiali e sezioni | media | aperto |
| 15 | `02-FRONTEND-3D/risultati.js` | Etichette di M in valore assoluto e di N, V con segno: scelta coerente con la pratica (diagramma dal lato teso) | — | nessun intervento |
| 16 | `06-TESTING/casi/verifica_casi.py` | Gestisce ora anche le combinazioni (C10) in tutti e tre i percorsi | — | nessun intervento |
| 17 | `03-BACKEND/servizio/app.py` | Il limite di dimensione è nel controllo di coerenza: il messaggio arriva sia da /api/valida sia da /api/calcola | — | nessun intervento |


## Aggiornamento del 30/10/2026 (Marisa)

**Stato dei punti aperti**

| # | Stato al 30/10 |
|---|---|
| 6 | **chiuso**: Cholesky a banda (solutore v0.2), confrontato con la matrice piena fino a 1989 gdl (scarto ≤ 2,4·10⁻¹²); limite del servizio portato a 5000 nodi e 10 000 aste |
| 7 | aperto, documentato |
| 8 | aperto |
| 9 | aperto |
| 11 | **chiuso** (D8): rotazioni d'estremità restituite dal solutore e usate nella deformata |
| 13 | aperto: nessun «Annulla», ora anche per il disegno col mouse (D13) |
| 14 | **chiuso** (D11): E, A, I modificabili e copia di materiale e sezione |

**Revisione del codice nuovo del 30/10**

| # | File | Osservazione | Gravità | Esito |
|---|---|---|---|---|
| 18 | `04-FORTRAN-SOLVER/src/telaio2d.f90` | La semibanda dipende dall'ordine dei nodi. Un modello disegnato a mano, con nodi aggiunti in coda e collegati ai primi, porta la banda vicino al numero totale di gdl: con 5000 nodi sarebbero circa 1,8 GB | alta | corretto lo stesso giorno: riordino di Cuthill-McKee inverso nel convertitore (semibanda da 6203 a 71 sul telaio di prova) e limite di 5·10⁷ termini nel solutore, con messaggio leggibile; due prove nuove |
| 19 | `04-FORTRAN-SOLVER/src/telaio2d.f90` | Soglia di labilità relativa al massimo termine diagonale (10⁻¹²). Con molle molto cedevoli accanto ad aste con deformabilità assiale trascurata (A × 10⁶) il rapporto tra i termini può avvicinarsi alla soglia e dare un falso «labile» | bassa | aperto: aggiungere un caso di prova con molla di 1 kN/m e aste assialmente rigide |
| 20 | `04-FORTRAN-SOLVER/src/telaio2d.f90` | Rotazioni alle cerniere ricavate dall'asta non condensata con momento d'estremità nullo; con due cerniere sulla stessa asta si risolve un sistema 2 × 2 (biella) | — | verificato su C6 con le formule chiuse e su C9 con il riferimento |
| 21 | `02-FRONTEND-3D/app.js` | Il disegno assegna alla nuova asta la sezione dell'ultima asta e il primo materiale del modello, senza dirlo | bassa | aperto: mostrare sezione e materiale nel messaggio di disegno |
| 22 | `02-FRONTEND-3D/vista.js` | La vista si reinquadra solo cambiando vista; durante il disegno i nodi fuori dall'inquadratura restano invisibili (D12) | bassa | aperto |
| 23 | `02-FRONTEND-3D/proprieta.js` | Cambiare A o I di una sezione da sagomario toglie W e la fonte: corretto, perché W non sarebbe più coerente. Il pannello indica quante aste usano la sezione | — | nessun intervento |
| 24 | `01-ARCHITETTURA/DATA_SCHEMA.json` | Campo facoltativo `rotazioni_aste` aggiunto ai risultati senza cambiare versione: compatibile, perché è un'uscita facoltativa | — | nessun intervento, motivato in SCHEMA_DATI_v1.0.md |

**Verifiche eseguite**:
- `verifica_casi.py` nei tre percorsi su C1–C10: superati;
- `test_app.py`: 16 prove superate;
- scenari S1–S19 nel navigatore: superati.


## Aggiornamento del 31/10/2026 (Marisa)

**Revisione del codice nuovo del 31/10** (solutore v0.3, schema v1.1)

| # | File | Osservazione | Gravità | Esito |
|---|---|---|---|---|
| 25 | `04-FORTRAN-SOLVER/src/telaio2d.f90` | Forze d'incastro del trapezio con Gauss a 3 punti: l'integrando è di quarto grado (funzione di forma cubica per carico lineare) e la regola è esatta fino al quinto | — | verificato su C13 (formule tabellate) e con il modello di controllo a 60 aste |
| 26 | `04-FORTRAN-SOLVER/src/telaio2d.f90` | Cedimenti portati a secondo membro asta per asta (kg·u impresso), senza conservare la matrice completa; le reazioni includono l'effetto del cedimento | — | verificato su C11 |
| 27 | `04-FORTRAN-SOLVER/src/telaio2d.f90` | Una riga dei carichi d'asta è letta in un buffer di 1024 caratteri: sufficiente per 8 numeri in notazione esponenziale | — | nessun intervento |
| 28 | `04-FORTRAN-SOLVER/src/telaio2d.f90` | Cedimento su una molla rifiutato («grado di libertà non vincolato»): corretto, perché la molla ha già uno spostamento incognito; da spiegare nel manuale | bassa | aperto: documentazione |
| 29 | `03-BACKEND/servizio/app.py` | Le regole della v1.1 sono nel controllo di coerenza: versione, componenti vincolate, trapezio dentro l'asta. Un modello v1.0 con questi campi è rifiutato con un messaggio chiaro | — | nessun intervento |
| 30 | `02-FRONTEND-3D/risultati.js` | Deformata dei trapezi: integrale della funzione di Green diviso nel punto angoloso | — | verificato: scarto ≤ 4·10⁻¹³ m |
| 31 | `02-FRONTEND-3D/risultati.js` | «Spostamento massimo» calcolato sui soli nodi (D14) | bassa | aperto |

**Verifiche eseguite**:
- `verifica_casi.py` nei tre percorsi su C1–C13: superati;
- `test_app.py`: 18 prove superate;
- scenari S1–S22 nel navigatore: superati.


## Aggiornamento del 02/11/2026 (Marisa)

**Punti aperti precedenti**: 13 **chiuso** (Annulla, D13); 28 **chiuso** (cedimento su molla spiegato nel README del solutore e coperto da una prova); 31 **chiuso** (D14).

**Revisione del codice nuovo del 02/11**

| # | File | Osservazione | Gravità | Esito |
|---|---|---|---|---|
| 32 | `02-FRONTEND-3D/modifica.js` | Il trapezio dal pannello è sempre verticale (`globale_y`). Per carichi normali all'asta inclinata, come vento o pressione, serve `locale_y`, che oggi si inserisce solo da file | bassa | aperto: aggiungere la scelta della direzione |
| 33 | `02-FRONTEND-3D/modifica.js` | Aggiungere un trapezio o un cedimento porta il modello a `schema_version` 1.1; togliendolo non torna a 1.0. È corretto: la 1.1 accetta anche i modelli 1.0 | — | nessun intervento |
| 34 | `02-FRONTEND-3D/app.js` | «Annulla» conserva copie complete del modello in JSON, fino a 50. Per 5000 nodi sono qualche decina di MB: accettabile, da rivedere se il limite sale | bassa | aperto, da tenere d'occhio |
| 35 | `02-FRONTEND-3D/app.js` | Ctrl+Z è ignorato quando il cursore è in un campo di testo, dove il navigatore annulla la digitazione: comportamento atteso | — | nessun intervento |
| 36 | `02-FRONTEND-3D/risultati.js` | La deformata è calcolata una volta per il disegno e una per la tabella: costo doppio trascurabile fino a migliaia di aste | — | nessun intervento |
| 37 | `02-FRONTEND-3D/vista.js` | La reinquadratura del disegno (D12) non è coperta dalle prove automatiche, perché la posizione dei clic dipende dall'inquadratura | bassa | aperto: prova a mano |

**Verifiche eseguite**:
- `verifica_casi.py` nei tre percorsi su C1–C16: superati;
- `test_app.py`: 20 prove superate;
- scenari S1–S26 nel navigatore: superati.


## Aggiornamento del 03/11/2026 (Marisa)

**Punti aperti precedenti**: 32 **chiuso**: direzione del trapezio scelta nel pannello, coperta da C17 e S27. 34 e 37 restano aperti.

**Revisione del codice nuovo del 03/11** (solutore v0.4, schema v1.2)

| # | File | Osservazione | Gravità | Esito |
|---|---|---|---|---|
| 38 | `03-BACKEND/converter/converti.py` | NT e MT sono calcolati nel convertitore, non nel solutore: il file del solutore resta senza α e h. Scelta corretta, ma il formato di tipo 4 è valido solo con quei valori precalcolati: va scritto nel README del solutore | — | fatto (README v0.4) |
| 39 | `03-BACKEND/servizio/app.py` | Il ΔT uniforme è rifiutato con deformabilità assiale trascurata (A × 10⁶ darebbe una forza fittizia enorme): il messaggio è chiaro e coperto da una prova | — | nessun intervento |
| 40 | `01-ARCHITETTURA/DATA_SCHEMA.json` | La convenzione di `dT_g` (lato −y meno lato +y) dipende dal verso dell'asta: invertendo nodo_i e nodo_j cambia il lato. Va spiegato all'utente, perché è facile sbagliare il segno | media | aperto: nota nell'interfaccia quando le distorsioni saranno inseribili (D17) |
| 41 | `04-FORTRAN-SOLVER/src/telaio2d.f90` | Con una cerniera interna la condensazione tratta correttamente anche le forze termiche, che passano dallo stesso vettore delle forze d'incastro | bassa | aperto: manca un caso di prova con cerniera e ΔT a farfalla |
| 42 | `02-FRONTEND-3D/proprieta.js` | I residui numerici erano mostrati con 16 cifre (D16) | bassa | corretto |

**Verifiche eseguite**:
- `verifica_casi.py` nei tre percorsi su C1–C18: superati;
- `test_app.py`: 22 prove superate;
- scenari S1–S30 nel navigatore: superati.


## Aggiornamento del 04/11/2026 (Marisa)

**Punti aperti precedenti**
- 40 **chiuso**: convenzione documentata in SCHEMA_DATI; il pannello indica il lato per l'asta selezionata.
- 41 **chiuso**: caso C19, condensazione delle forze termiche alla cerniera verificata.
- 34 e 37 restano aperti.

**Revisione del codice nuovo del 04/11**

| # | File | Osservazione | Gravità | Esito |
|---|---|---|---|---|
| 43 | `02-FRONTEND-3D/modifica.js` | L'aggiunta di trapezi o cedimenti portava sempre lo schema a 1.1, anche da 1.2: un modello con distorsioni termiche sarebbe stato poi rifiutato | media | corretto prima della consegna: la versione sale soltanto, da 1.0 a 1.1 |
| 44 | `02-FRONTEND-3D/modifica.js` | «Nuovo» assegna ora α = 1,2·10⁻⁵ all'acciaio e h ai due profili da sagomario (IPE 300 = 300 mm, HE 200 A = 190 mm) | — | nessun intervento |
| 45 | `02-FRONTEND-3D/proprieta.js` | Cambiare h non cancella W né la fonte del sagomario, a differenza di A e I: corretto, perché h non entra in W del sagomario | — | nessun intervento |
| 46 | `04-FORTRAN-SOLVER/prova_prestazioni.py` | Su C3 banda e piena differiscono di 1,2·10⁻¹⁰ m per il cattivo condizionamento della deformabilità assiale trascurata (A × 10⁶). Resta sotto la tolleranza, ma è un limite del metodo | bassa | aperto: valutare vincoli di inestensibilità al posto di A × 10⁶ |
| 47 | `05-RICERCA/licenze_componenti.md` | Due dubbi dichiarati: licenze delle librerie Rust incluse in rpds-py e pydantic-core; origine di opentelemetry-api | bassa | aperto |

**Verifiche eseguite**:
- `verifica_casi.py` nei tre percorsi su C1–C19: superati;
- `test_app.py`: 24 prove superate;
- scenari S1–S33 nel navigatore: superati.


## Aggiornamento del 06/11/2026 (Marisa)

Il 05/11 l'esecuzione si è interrotta per un riavvio della macchina di lavoro dopo la generazione di C20, che è stato completato e salvato oggi.

**Punti aperti precedenti**
- 34 **chiuso**: «Annulla» limitato a 50 copie e 20 milioni di caratteri, circa 14 annullamenti su un modello da 4681 nodi; restano sempre le ultime due copie.
- 46 **chiuso come studio**: il fattore 10⁶ è vicino all'ottimo, errore 6·10⁻⁹. Proposta per la v0.5: fattore relativo all'asta.
- 47 **chiuso**: licenze Rust da SBOM, opentelemetry-api richiesto da FastAPI.
- 37 resta aperto: D12 da provare a mano.

**Revisione del codice nuovo**

| # | File | Osservazione | Gravità | Esito |
|---|---|---|---|---|
| 48 | `02-FRONTEND-3D/prove_modifica.mjs` | Prima prova automatica dell'interfaccia eseguibile con node, senza navigatore: copre il punto 43 e le regole dei pannelli | — | nessun intervento |
| 49 | `02-FRONTEND-3D/risultati.js` | La soglia di 10⁻⁶ per i diagrammi nulli è assoluta (kN, kNm): adatta alle unità del progetto; con unità diverse andrebbe resa relativa | bassa | aperto, da ricordare se cambiano le unità |
| 50 | `02-FRONTEND-3D/app.js` | Il limite dell'«Annulla» conta i caratteri della stringa JSON, non i byte: in JavaScript ogni carattere occupa 2 byte, quindi 20 milioni di caratteri sono circa 40 MB | — | nessun intervento, scritto nel commento |
| 51 | `03-BACKEND/servizio/test_app.py` | La prova sugli identificativi non consecutivi copre ora anche distorsioni termiche e rotazioni alle cerniere (C14, C18, C19) | — | nessun intervento |

**Verifiche eseguite**:
- `verifica_casi.py` nei tre percorsi su C1–C20: superati;
- `test_app.py`: 26 prove superate;
- `prove_modifica.mjs`: 5 prove superate;
- scenari S1–S33 nel navigatore: superati.


## Aggiornamento del 07/11/2026 (Marisa)

**Punti aperti precedenti**
- 46 **chiuso con modifica**: fattore relativo all'asta (v0.5 del convertitore), verificato sulla scala delle luci.
- 49 **chiuso senza modifica**: le unità sono fissate dallo schema (m, kN), quindi la soglia assoluta di 10⁻⁶ kN o kNm è coerente. Una soglia relativa ai risultati fallirebbe proprio sui casi da distorsione su struttura isostatica come C19, dove tutte le grandezze sono residui di arrotondamento.
- 41: già chiuso con C19; il compito ripetuto oggi era un doppione.
- 37 resta aperto (D12 a mano).

**Revisione del codice nuovo del 07/11**

| # | File | Osservazione | Gravità | Esito |
|---|---|---|---|---|
| 52 | `03-BACKEND/converter/converti.py` | `area_di_calcolo` prende il massimo tra A e 10⁸·12I/L²: non riduce mai l'area reale, quindi un'asta tozza resta con la sua EA | — | nessun intervento |
| 53 | `02-FRONTEND-3D/vista.js` | Frecce dei carichi con lunghezza divisa per un riferimento pari a 1 (D20, dal 31/10): errore di presentazione grave, non rilevato dalle prove automatiche | alta | corretto; aggiunto il controllo a vista alla procedura di consegna |
| 54 | `02-FRONTEND-3D/risultati.js` | `geometriaAsta` ricostruiva la mappa dei nodi a ogni chiamata: costo n_aste × n_nodi (D19) | media | corretto |
| 55 | `02-FRONTEND-3D/vista.js` | Geometrie condivise e scalate: la selezione col mouse usa la geometria scalata ed è stata riprovata negli scenari S6, S9 e S17 | — | nessun intervento |
| 56 | `03-BACKEND/servizio/app.py` | La validazione con jsonschema costa 1,3 s sul modello da 9150 aste: è la parte più lenta del servizio | bassa | aperto: valutare un validatore compilato o la validazione per parti |

**Verifiche eseguite**:
- `verifica_casi.py` nei tre percorsi su C1–C20: superati;
- `test_app.py`: 27 prove superate; `prove_modifica.mjs`: 5 superate;
- scenari S1–S33 nel navigatore: superati;
- controllo a vista di C5, C7, C12, C19 e C20.


## Aggiornamento dell'08/11/2026 (Marisa)

**Punti aperti precedenti**: 56 **chiuso** con la validazione rapida; 37 resta aperto (D12 a mano).

**Revisione del codice nuovo dell'08/11**

| # | File | Osservazione | Gravità | Esito |
|---|---|---|---|---|
| 57 | `03-BACKEND/servizio/app.py` | La via rapida decide solo se il modello è valido. Se non lo è, si torna a jsonschema per i messaggi, quindi l'utente vede gli stessi errori di prima. Concordanza provata su 120 modelli e in una prova del servizio | — | nessun intervento |
| 58 | `03-BACKEND/servizio/app.py` | Se due validatori discordassero su un modello valido per jsonschema e non per la via rapida, la risposta conterrebbe un elenco di errori vuoto ma non validato. Va escluso con un controllo | bassa | aperto: se la via rapida dice «non valido» e jsonschema non trova errori, accettare il modello e registrare l'anomalia |
| 59 | `03-BACKEND/servizio/requirements.txt` | Primo file dei requisiti con versioni fissate: risolve l'indicazione di Veronica del 02/11 | — | nessun intervento |

**Verifiche eseguite**:
- `verifica_casi.py` nei tre percorsi su C1–C21: superati;
- `test_app.py`: 29 superate; `prove_modifica.mjs`: 5 superate;
- scenari S1–S33 e controllo a vista di 5 casi.


## Aggiornamento del 09/11/2026 (Marisa)

**Punti aperti precedenti**: 58 **chiuso**. Se la via rapida rifiuta e jsonschema non trova errori, fa fede jsonschema: il modello è accettato e la discordanza è registrata nel log e in `ANOMALIE_VALIDAZIONE`; c'è una prova con una via rapida simulata. Il punto 37 resta aperto (D12 a mano).

**Revisione del codice nuovo del 09/11**

| # | File | Osservazione | Gravità | Esito |
|---|---|---|---|---|
| 60 | `03-BACKEND/servizio/app.py` | `ANOMALIE_VALIDAZIONE` è una lista in memoria: si azzera al riavvio e cresce senza limite in un servizio sempre acceso | bassa | **chiuso 10/11** (Natalia): `deque` di 100 voci, il resto è nel log; prova in `test_validatori_discordi` |
| 61 | `03-BACKEND/servizio/test_app.py` | La prova degli identificativi non consecutivi rinumera ora anche carichi d'asta e cedimenti: copre C20 e C21 | — | nessun intervento |

**Verifiche eseguite**:
- `verifica_casi.py` nei tre percorsi su C1–C22: superati;
- `test_app.py`: 30 prove; `prove_modifica.mjs`: 5;
- scenari S1–S33 e controllo a vista di 6 casi.

**Revisione del codice nuovo del 10/11** (Marisa)

| # | File | Osservazione | Gravità | Esito |
|---|---|---|---|---|
| 62 | `02-FRONTEND-3D/risultati.js` | La prima correzione di D22 usava `Math.max(...flatMap(...))`: sul modello da 9150 aste supera il limite di argomenti e il disegno si interrompe | media | **chiuso 10/11**: cicli espliciti; modello grande riprovato |
| 63 | `02-FRONTEND-3D/risultati.js`, `vista.js` | Lo stesso costrutto era nella scala dei diagrammi e nell'inquadratura; oggi non falliva, ma il limite dipende dal motore del browser | bassa | **chiuso 10/11**: sostituito con cicli |
| 64 | `06-TESTING/casi/genera_casi.py` | C23 ereditava la data del 03/11 dalla funzione `v12`, e il commento presentava 0,9 come coefficiente normativo; con la temperatura come unica azione variabile il coefficiente normativo sarebbe 1,5 | bassa | **chiuso 10/11**: data corretta; commento e README chiariscono che il caso prova la sovrapposizione |
| 65 | `02-FRONTEND-3D/vista.js` | Le molle creano un `LineBasicMaterial` per nodo invece di condividerlo come gli altri simboli (D19) | bassa | **chiuso 11/11**: un materiale di superficie e uno di linea per tutti i vincoli; schermate delle molle invariate |

**Verifiche eseguite**:
- `verifica_casi.py` nei tre percorsi su C1–C23: superati;
- `test_app.py`: 30 prove; `prove_modifica.mjs`: 5;
- scenari S1–S33, modello grande e controllo a vista.

**Revisione del codice nuovo dell'11/11** (Marisa)

| # | File | Osservazione | Gravità | Esito |
|---|---|---|---|---|
| 66 | `02-FRONTEND-3D/vista.js` | I materiali condivisi dei vincoli vengono rilasciati da `svuota()` a ogni ridisegno e riusati: three.js li ricarica, ma il comportamento dipende da questa proprietà della libreria | bassa | accettato: le prove sul modello grande e le schermate non mostrano errori; da ricontrollare a ogni aggiornamento di three.js |
| 67 | `06-TESTING/casi/genera_casi.py` | C24 usa la deformabilità assiale trascurata su tutte le aste: è il caso peggio condizionato (banda contro piena 10⁻⁸ relativo), ma resta nei limiti del punto 46 | — | nessun intervento |
| 68 | `04-FORTRAN-SOLVER/prova_prestazioni.py` | `--piena-fino-a` senza valore numerico dà un errore Python non spiegato | bassa | aperto: è uno strumento di prova interno |
| 69 | `03-BACKEND/servizio/test_app.py` | Le prove nuove confrontano la combinazione con i casi punto per punto (C23) e con la soluzione esatta (C24) | — | nessun intervento |

**Verifiche eseguite**:
- `verifica_casi.py` nei tre percorsi su C1–C24: superati;
- `test_app.py`: 32 prove; `prove_modifica.mjs`: 5;
- banda contro piena su 27 casi di carico e fino a 2121 nodi;
- scenari S1–S34.

**Revisione del codice nuovo del 12/11** (Marisa)

| # | File | Osservazione | Gravità | Esito |
|---|---|---|---|---|
| 70 | `02-FRONTEND-3D/risultati.js` | Le dimensioni delle etichette per il controllo delle sovrapposizioni sono stimate in proporzione al modello, non misurate sullo schermo. Con lo zoom forte possono ancora sovrapporsi o restare troppo distanti | bassa | accettato per ora: una misura vera richiede il calcolo nella vista a ogni fotogramma |
| 71 | `02-FRONTEND-3D/risultati.js` | Un'etichetta d'estremità spostata lungo l'asta può essere letta come valore del punto in cui si trova | bassa | aperto: valutare un tratto di richiamo verso il nodo |
| 72 | `06-TESTING/casi/genera_casi.py` | C25 rilegge la data dopo `v11`, come C23 dopo `v12` (punto 64) | — | nessun intervento |
| 73 | `03-BACKEND/servizio/test_app.py` | La prova su C25 controlla anche il rifiuto del cedimento su una rotazione non vincolata | — | nessun intervento |

**Verifiche eseguite**:
- `verifica_casi.py` nei tre percorsi su C1–C25: superati;
- `test_app.py`: 33 prove; `prove_modifica.mjs`: 5;
- scenari S1–S34 e controllo a vista di C5, C24, C25.

**Revisione del codice nuovo del 13/11** (Marisa)

| # | File | Osservazione | Gravità | Esito |
|---|---|---|---|---|
| 74 | `03-BACKEND/servizio/app.py` | Il controllo dei numeri non finiti precede i validatori: senza di esso jsonschema-rs rifiutava il NaN e jsonschema lo accettava, quindi la discordanza veniva registrata e il calcolo falliva | — | chiuso con D24 |
| 75 | `03-BACKEND/servizio/app.py` | Il controllo delle aste di lunghezza nulla usa la mappa delle coordinate costruita una volta; la prima stesura la ricostruiva per ogni asta, con tempo quadratico sul modello da 9150 aste | — | corretto prima del salvataggio |
| 76 | `03-BACKEND/servizio/app.py` | Non c'è un limite di plausibilità sulle grandezze. Un carico di 10³⁰⁰ kN/m viene calcolato e restituisce spostamenti di 10²⁹⁶ m; una coordinata di 10³⁰⁸ m dà «struttura labile», un messaggio che non indica la causa | bassa | **proposta in prova dal 14/11**: avvisi non bloccanti oltre 10⁴ m e 10⁸ kN, mostrati nella riga di stato; se Marco li vuole bloccanti basta trasformarli in errori di coerenza |
| 77 | `04-FORTRAN-SOLVER/esegui.py` | L'avviso di gfortran sulle eccezioni in virgola mobile non entra più nel messaggio per l'utente | — | nessun intervento |
| 78 | `04-FORTRAN-SOLVER/src/telaio2d.f90` | Il formato `es25.16e3` allunga ogni numero di un carattere: l'uscita del modello grande cresce di circa il 4 % | — | accettato |

**Verifiche eseguite**:
- `verifica_casi.py` nei tre percorsi su C1–C26: superati;
- `test_app.py`: 35 prove; `prove_modifica.mjs`: 5;
- banda contro piena su C1–C26;
- scenari S1–S34 e S34 esteso a C26.

**Revisione del codice nuovo del 14/11** (Marisa)

| # | File | Osservazione | Gravità | Esito |
|---|---|---|---|---|
| 79 | metodo dell'area fittizia (`converti.py`, punto 46) | Su C27 con il vento, cioè travi incernierate divise in due aste da 3 m e deformabilità assiale trascurata, l'errore sui valori esatti è 3·10⁻⁵ kN nel riferimento e 1·10⁻⁴ kN nel Fortran, circa 10⁻⁵ relativo. Il README dichiara 2·10⁻⁹–1·10⁻⁸. Su C24, con le travi intere, l'errore è 10⁻⁵ e 5·10⁻⁷ kN | media | **chiuso 15/11** (Elisa, Ottavia): `studio_area_fittizia.py`. L'ottimo di R dipende dalla struttura: 10⁸ per i nodi rigidi, circa 10⁷ con aste incernierate. R resta 10⁸ e il limite nel README è corretto in «fino a 10⁻⁵ relativo con aste incernierate» |
| 80 | `03-BACKEND/servizio/app.py` | Gli avvisi di plausibilità controllano coordinate e carichi, non le rigidezze, per esempio E in MPa al posto di kN/m² | bassa | aperto: estendere se Marco conferma l'approccio |
| 81 | `02-FRONTEND-3D/app.js` | L'avviso sostituisce il nome del solutore nella riga di stato | — | accettato: il nome resta nel pannello dei risultati |

**Verifiche eseguite**:
- `verifica_casi.py` nei tre percorsi su C1–C27: superati;
- `test_app.py`: 37 prove; `prove_modifica.mjs`: 5;
- scenari S1–S35.

**Revisione del codice nuovo del 15/11** (Marisa)

| # | File | Osservazione | Gravità | Esito |
|---|---|---|---|---|
| 82 | `06-TESTING/riferimento/telaio2d.py` | Il rapporto 10⁸ era scritto nella formula; ora è la costante `RAPPORTO_ASSIALE`, come nel convertitore. I due valori vanno tenuti uguali a mano | bassa | **chiuso 16/11**: `test_rapporto_assiale_uguale` |
| 83 | `04-FORTRAN-SOLVER/studio_area_fittizia.py` | Lo studio modifica la costante dei moduli e la ripristina alla fine; un'eccezione a metà la lascerebbe cambiata nello stesso processo | bassa | accettato: è uno strumento a sé, non importato dalle prove |
| 84 | `02-FRONTEND-3D/app.js` | La voce «File: …» usa `textContent`, quindi un nome di progetto con codice HTML non viene interpretato (coerente con D7) | — | nessun intervento |

**Verifiche eseguite**:
- `verifica_casi.py` nei tre percorsi su C1–C27, anche con R = 10⁷ al posto di 10⁸: superati in entrambi i casi;
- `test_app.py`: 37 prove; `prove_modifica.mjs`: 5;
- scenari S1–S36.

**Revisione del codice nuovo del 16/11** (Marisa)

| # | File | Osservazione | Gravità | Esito |
|---|---|---|---|---|
| 85 | `02-FRONTEND-3D/risultati.js` | L'etichetta del massimo interno mostra il valore del punto campionato più vicino, non il massimo vero. Su C28 indica 13,8 kNm a 2,5 m; il massimo è 13,86 kNm a 2,63 m. Con 21 punti per asta lo scarto resta piccolo, ma l'etichetta non è il massimo | bassa | **chiuso 17/11**: `massimoInterno`, interpolazione di Hermite su M e V nei tratti in cui V cambia segno; 4 prove in `prove_risultati.mjs` |
| 86 | `06-TESTING/casi/genera_casi.py` | C28 ricava i valori attesi risolvendo il sistema 2×2 nel generatore, non scrivendoli a mano. Le due equazioni sono riportate in `formule` e nel README e sono controllabili a mano | — | nessun intervento |

**Verifiche eseguite**:
- `verifica_casi.py` nei tre percorsi su C1–C28: superati;
- `test_app.py`: 38 prove; `prove_modifica.mjs`: 5;
- banda contro piena su C28: 1,1·10⁻¹⁵ m;
- scenari S1–S36 e controllo a vista di C28.

**Revisione del codice nuovo del 17/11** (Marisa)

| # | File | Osservazione | Gravità | Esito |
|---|---|---|---|---|
| 87 | `02-FRONTEND-3D/risultati.js` | `massimoInterno` è esatta per M di grado fino a 3. Con un carico concentrato dentro il tratto vicino al massimo V salta e l'interpolazione approssima. Lì però il massimo cade sotto il carico, che è già un punto del diagramma | ~~bassa~~ media | **riaperto e chiuso 18/11** (D28): la valutazione del 17/11 era sbagliata. L'interpolazione non si limita ad approssimare, sovrastima: 70,9 kNm invece di 69,33 su C30. Ora le aste con forze concentrate usano il valore campionato |
| 88 | `02-FRONTEND-3D/prove_risultati.mjs` | La funzione è estratta dal sorgente come testo, perché `risultati.js` importa three dal navigatore. Se la funzione viene spostata o rinominata la prova fallisce, che è il comportamento voluto | — | nessun intervento |
| 89 | `06-TESTING/casi/genera_casi.py` | C29 prende il telaio da C24 e ne toglie casi e combinazioni: una modifica a C24 si propaga a C27 e C29 | bassa | accettato: i tre casi vanno rigenerati insieme, e `genera_casi.py` lo fa |

**Verifiche eseguite**:
- `verifica_casi.py` nei tre percorsi su C1–C29: superati;
- `test_app.py`: 38 prove; `prove_modifica.mjs`: 5; `prove_risultati.mjs`: 4;
- scenari S1–S36 e controllo a vista di C28 e C29.

**Revisione del codice nuovo del 18/11** (Marisa)

| # | File | Osservazione | Gravità | Esito |
|---|---|---|---|---|
| 90 | `02-FRONTEND-3D/risultati.js` | Sulle aste con forze concentrate l'etichetta mostra il massimo campionato. Se la forza non cade su un punto di campionamento, il valore è di poco inferiore al vero, come prima del 17/11 | bassa | **chiuso 19/11**: `punti_asta` nel convertitore e lo stesso calcolo nel riferimento aggiungono le ascisse delle forze concentrate di tutti i casi; prova `test_punto_della_forza_concentrata` |
| 91 | `06-TESTING/scenari/s37_pannello.js` | Primo scenario salvato nel repository con controlli e codice d'uscita; gli altri script dei giorni precedenti stanno ancora solo nella cartella di lavoro e si perdono a ogni riavvio | media | **chiuso 19/11**: 16 script in `06-TESTING/scenari/` con l'esecutore `esegui_scenari.py` |
| 92 | `06-TESTING/scenari/s37_pannello.js` | La selezione col mouse cerca l'asta e il nodo con una scansione di clic. È robusta rispetto all'inquadratura, ma lenta (alcuni secondi) | bassa | accettato |

**Verifiche eseguite**:
- `verifica_casi.py` nei tre percorsi su C1–C30: superati;
- `test_app.py`: 38 prove; `prove_modifica.mjs`: 5; `prove_risultati.mjs`: 4;
- scenari S1–S37 e controllo a vista di C28 e C30.

**Revisione del codice nuovo del 19/11** (Marisa)

| # | File | Osservazione | Gravità | Esito |
|---|---|---|---|---|
| 93 | `03-BACKEND/converter/converti.py`, `06-TESTING/riferimento/telaio2d.py` | Le ascisse delle forze concentrate sono calcolate in due punti con la stessa regola, per tenere indipendente il riferimento. Una differenza tra le due farebbe fallire il confronto completo, quindi verrebbe scoperta subito | — | nessun intervento |
| 94 | `06-TESTING/scenari/esegui_scenari.py` | Il controllo generico (errori di console, `false`) non verifica i valori degli script che li stampano soltanto (`s34`, `d3_d4`); per quelli resta il controllo a vista | bassa | aperto: aggiungere i valori attesi agli script, come in `s37` |
| 95 | `06-TESTING/scenari/*.js` | Gli script non indicano più il percorso del Chromium della macchina e usano quello di Playwright, così girano anche altrove | — | nessun intervento |

**Verifiche eseguite**:
- `verifica_casi.py` nei tre percorsi su C1–C30, con i riferimenti rigenerati: nessun file cambiato;
- `test_app.py`: 39 prove; `prove_modifica.mjs`: 5; `prove_risultati.mjs`: 4;
- `esegui_scenari.py`: 16 script su 16.

**Revisione del codice nuovo del 20/11** (Marisa)

| # | File | Osservazione | Gravità | Esito |
|---|---|---|---|---|
| 96 | `06-TESTING/casi/genera_casi.py` | C31 deriva da C30, che deriva dai dati di C24: tre livelli di dipendenza. Le reazioni attese di C31 ricalcolano i carichi di C30 con numeri scritti di nuovo e non li leggono da C30; se C30 cambiasse, C31 fallirebbe e lo segnalerebbe | bassa | accettato |
| 97 | `03-BACKEND/servizio/test_app.py` | La prova su C31 controlla anche che l'asta con la forza concentrata abbia il punto sotto la forza nella combinazione (punto 90) | — | nessun intervento |

**Verifiche eseguite**:
- `verifica_casi.py` nei tre percorsi su C1–C31: superati;
- `test_app.py`: 40 prove; `prove_modifica.mjs`: 5; `prove_risultati.mjs`: 4;
- `esegui_scenari.py`: 16 script.

**Revisione del codice nuovo del 21/11** (Marisa)

| # | File | Osservazione | Gravità | Esito |
|---|---|---|---|---|
| 98 | `converti.py`, `telaio2d.py` | R = 10⁶ per le aste con almeno una cerniera. Il criterio vale anche per un'asta con una sola cerniera, che conserva rigidezza flessionale (3EI/L³ invece di 12EI/L³). Non è stato provato su un caso con aste a una sola cerniera e assiale rigida, oltre a C25 e C28, che sono a deformabilità assiale | bassa | **chiuso 22/11**: C33. Con R = 10⁶ l'errore su Δ è 1,0·10⁻⁷ relativo (10⁻⁹–10⁻⁸ con 10⁸); i solutori concordano |
| 99 | `03-BACKEND/servizio/test_app.py` | La tolleranza di `test_combinazione_due_piani` passa da 10⁻⁶ a 10⁻⁴ kN. Il confronto è con la soluzione rigida esatta, quindi misura l'errore del metodo, documentato in circa 10⁻⁵ kN. Prima la prova passava solo per l'errore casualmente piccolo del Fortran. Non nasconde un difetto: il confronto completo tra i due solutori resta a 10⁻⁶ relativo | — | motivato nel commento della prova |
| 100 | `04-FORTRAN-SOLVER/studio_area_fittizia.py` | Lo studio varia solo `RAPPORTO_ASSIALE`; le righe delle strutture incernierate sono ora costanti | bassa | aperto: aggiungere una colonna per `RAPPORTO_ASSIALE_CERNIERE` |

**Verifiche eseguite**:
- `verifica_casi.py` nei tre percorsi su C1–C32, riferimento di C24 rigenerato: superati;
- `test_app.py`: 40 prove; `prove_modifica.mjs`: 5; `prove_risultati.mjs`: 4;
- banda contro piena: 1,2·10⁻¹⁰ m;
- `esegui_scenari.py`: 16 script.

**Revisione del codice nuovo del 22/11** (Marisa)

| # | File | Osservazione | Gravità | Esito |
|---|---|---|---|---|
| 101 | `04-FORTRAN-SOLVER/README.md` | Il 21/11 lo scarto banda contro piena era stato indicato in 1,2·10⁻¹⁰ m su C1–C32, ma la misura precedeva C32. Il valore corretto è 1,5·10⁻⁸ m (C32, 3·10⁻⁸ relativo) | bassa | **corretto 22/11** nel README |
| 102 | `06-TESTING/casi/genera_casi.py` | C31 toglie il caso W ereditato da C30 e ricostruisce la descrizione con una sostituzione di testo; i file di C31 e C32 sono rimasti identici, verificato con `git status` | — | nessun intervento |

**Verifiche eseguite**:
- `verifica_casi.py` nei tre percorsi su C1–C33: superati;
- `test_app.py`: 40 prove;
- banda contro piena: 1,5·10⁻⁸ m al massimo;
- `esegui_scenari.py`: 16 script.

**Revisione del lavoro del 23/11** (Marisa)

| # | File | Osservazione | Gravità | Esito |
|---|---|---|---|---|
| 103 | `01-ARCHITETTURA/CONFRONTO_SCHEMA_EPJSON.md` | La conversione dei nomi dei campi IDF in nomi epJSON (minuscole e trattini bassi) è dichiarata come non verificata; la fonte è il ramo `develop`, non una versione rilasciata. Entrambe le cose sono scritte nel documento | — | nessun intervento |
| 104 | `03-BACKEND/servizio/test_app.py` | La prova su C33 controlla l'equilibrio orizzontale e il momento nullo alla cerniera; C27 e C30 con il vento hanno ora una prova dal servizio | — | nessun intervento |

**Verifiche eseguite**:
- `verifica_casi.py` nei tre percorsi su C1–C33: superati;
- `test_app.py`: 41 prove; `prove_modifica.mjs`: 5; `prove_risultati.mjs`: 4;
- `esegui_scenari.py`: 16 script.

**Revisione del lavoro del 24/11** (Marisa)

| # | File | Osservazione | Gravità | Esito |
|---|---|---|---|---|
| 105 | `06-TESTING/casi/copertura.py` | L'elenco `ATTESE` è scritto a mano: una funzione aggiunta allo schema non vi entra da sola | bassa | **chiuso 25/11**: `attese_dallo_schema()` ricava 21 voci dallo schema (carichi d'asta, nodali, cedimenti, termici, molle, peso proprio); la prova del servizio verifica che siano tutte in `ATTESE`. La prova negativa, togliendo «molla kr», la segnala |
| 106 | `06-TESTING/casi/genera_casi.py` | C37 combina quattro casi con coefficiente 1 e tipo `SLE_rara`; la prima stesura usava `SLE`, rifiutato dallo schema, e la verifica l'ha segnalato | — | corretto |
| 107 | `01-ARCHITETTURA/PROPOSTA_TERMICHE.md` | La proposta non aggiunge campi allo schema, coerente con la decisione del 29/10. I valori di conducibilità non sono scritti a memoria | — | nessun intervento |

**Verifiche eseguite**:
- `verifica_casi.py` nei tre percorsi su C1–C38: superati;
- `test_app.py`: 42 prove;
- `copertura.py`: 32 funzioni su 32;
- banda contro piena: 1,5·10⁻⁸ m al massimo;
- `esegui_scenari.py`: 16 script.

**Revisione del codice nuovo del 25/11** (Marisa)

| # | File | Osservazione | Gravità | Esito |
|---|---|---|---|---|
| 108 | `02-FRONTEND-3D/vista.js` | Le frecce dei carichi ignorano la profondità: in vista assonometrica una freccia dietro un'asta appare davanti. Per un telaio piano l'effetto è trascurabile | bassa | accettato |
| 109 | `02-FRONTEND-3D/vista.js` | Il pattino è riconosciuto da rz più una sola traslazione; un vincolo con solo rz (traslazioni libere) cade nel ramo senza simbolo, ma da solo renderebbe labile la struttura | — | nessun intervento |
| 110 | `02-FRONTEND-3D/index.html` | Le larghezze massime dei menu sono in em: con un carattere più grande la barra può tornare su tre righe | bassa | accettato |

**Verifiche eseguite**:
- `verifica_casi.py` nei tre percorsi su C1–C38: superati;
- `test_app.py`: 42 prove; `prove_modifica.mjs` e `prove_risultati.mjs`: 9;
- `esegui_scenari.py`: 16 script; controllo a vista di C31, C32, C36, C38.

**Revisione del codice nuovo del 28/11** (Marisa)

Il lavoro del 26/11 era pronto ma non è stato inviato al remoto prima della sostituzione del contenitore ed è andato perso. Il 27/11 non ci sono commit. Oggi è stato rifatto e inviato dopo ogni passo.

| # | File | Osservazione | Gravità | Esito |
|---|---|---|---|---|
| 111 | `03-BACKEND/servizio/test_app.py` | La prova `test_casi_c34_c38_dal_servizio` riusa `LETTURE` e le tolleranze di `verifica_casi.py`: nessuna seconda copia dei valori attesi. Il numero di valori controllati è fissato a 23, così un atteso svuotato per errore fa fallire la prova invece di passare a vuoto | — | nessun intervento |
| 112 | `03-BACKEND/servizio/test_app.py` | L'importazione di `verifica_casi` legge `sys.argv`: lanciando `test_app.py` con `--api` si creerebbe un secondo client. Oggi nessuno lo fa | bassa | accettato |
| 113 | `04-FORTRAN-SOLVER/README.md` | La nota del 12/11 parlava di un solo avviso `-Wcompare-reals`; gli avvisi sono due, entrambi presenti dal 31/10 e voluti (riga 165, cedimento nullo letto dal file; riga 504, salto dei coefficienti nulli). Il README è stato corretto | bassa | **chiuso 28/11** |
| 114 | — | Il lavoro non inviato al remoto si perde quando il contenitore viene sostituito; è successo il 26/11 | media | **regola dal 28/11**: commit e invio subito dopo ogni prodotto, non a fine giornata |

**Punti 6–11 ricontrollati**: 6, 10 e 11 sono già chiusi. Restano aperti:
- 7, ordine d'uscita dei nodi, documentato e gestito leggendo per identificativo;
- 8, area fittizia per la deformabilità assiale trascurata, misurata con `studio_area_fittizia.py`;
- 9, una sola configurazione di compilazione con il controllo dei limiti (la compilazione dura 1 s, il solutore 0,23 s su 1989 gdl: il costo non è ancora rilevante).

108 e 110 sono accettati, 109 senza intervento. Il codice nuovo non ne peggiora nessuno.

**Verifiche eseguite**:
- `verifica_casi.py` nei tre percorsi su C1–C38: superati, 217 valori, 0 scostamenti;
- `test_app.py`: 43 prove;
- banda contro piena: 1,5·10⁻⁸ m al massimo (C32).

**Revisione del codice nuovo del 29/11** (Marisa)

| # | File | Osservazione | Gravità | Esito |
|---|---|---|---|---|
| 115 | `04-FORTRAN-SOLVER/prova_sovrapposizione.py` | Il caso unico somma le componenti dei cedimenti dello stesso nodo, perché il solutore accetta un solo cedimento per nodo. Il peso proprio non si scala ed è escluso (C34): una sua scalatura errata non sarebbe rilevata da questa prova, ma la combinazione di C34 è già controllata dai valori a mano | bassa | accettato |
| 116 | `04-FORTRAN-SOLVER/prova_sovrapposizione.py` | Tolleranza relativa 10⁻⁷ sul massimo di ogni grandezza: lo scarto più alto (2,1·10⁻⁹, C32) viene dall'area fittizia delle travi incernierate. La prova negativa (cedimenti tolti dal caso unico) fa fallire le quattro combinazioni con cedimenti | — | nessun intervento |
| 117 | `02-FRONTEND-3D/proprieta.js` | Prima il pannello dell'asta scriveva «Nessuno» sotto una distorsione termica e non mostrava il peso proprio; il pannello del nodo non mostrava le molle. Ora sono mostrati tutti e tre; le molle solo in lettura, come i trapezi | media (informazione mancante) | **chiuso 29/11**, prova in `prove_modifica.mjs` e scenario S38 |
| 118 | `02-FRONTEND-3D/proprieta.js` | Togliendo tutti i vincoli rigidi a un nodo con molle, il vincolo resta (con le sole molle): comportamento corretto, già presente prima | — | nessun intervento |

**Revisione del codice nuovo del 30/11** (Marisa)

| # | File | Osservazione | Gravità | Esito |
|---|---|---|---|---|
| 119 | `04-FORTRAN-SOLVER/prova_sovrapposizione.py` | La versione del 29/11 provava i cedimenti solo in combinazioni dove il loro coefficiente è 1 (C26) o in casi già combinati (C30–C32): un cedimento non moltiplicato per il coefficiente sarebbe passato su C26. La combinazione sintetica, con coefficienti diversi da 1, lo rileva su 13 combinazioni (prova negativa) | media | **chiuso 30/11** |
| 120 | `04-FORTRAN-SOLVER/prova_sovrapposizione.py` | Con il solo scarto relativo, cinque combinazioni sintetiche su strutture isostatiche fallivano con grandezze di 10⁻¹⁴ (C15, C16, C18, C19, C21). Non è un difetto del solutore: la soglia di nullo di 10⁻⁹ è la stessa del pannello (D16) | — | corretto prima del commit |
| 121 | `02-FRONTEND-3D/proprieta.js` | `tipoVincolo` ripete la classificazione di `copertura.py` in un altro linguaggio: se cambia una delle due, l'altra non segue. Va bene finché lo schema non aggiunge tipi di vincolo | bassa | accettato |
| 122 | `02-FRONTEND-3D/proprieta.js` | L'inclinazione è misurata da i verso j, come l'asse locale x: per un'asta disegnata da destra a sinistra vale ±180°, coerente con la direzione locale_y dei carichi | — | nessun intervento |

**Revisione del codice nuovo del 01/12** (Marisa)

| # | File | Osservazione | Gravità | Esito |
|---|---|---|---|---|
| 123 | `04-FORTRAN-SOLVER/prova_sovrapposizione.py` | Il peso proprio nel caso unico è convertito con −f·γ·A, la stessa formula di `casoEffettivo` nell'interfaccia: se una delle due cambiasse, la prova seguirebbe questa e non quella. La prova negativa (f omesso) fa fallire C34 con uno scarto del 23 % | bassa | accettato |
| 124 | `04-FORTRAN-SOLVER/prova_sovrapposizione.py` | «combinazione di casi» è aggiunta alla copertura per costruzione: è vera, ma non è una verifica. Le altre 31 voci vengono dai modelli | — | nessun intervento |
| 125 | `02-FRONTEND-3D/proprieta.js` | Un vincolo con sole molle (C8, C22) era nominato «nessun vincolo rigido, con molle»; ora «solo molle». La prova su tutti i 38 casi controlla che nessun vincolo resti senza nome | bassa | **chiuso 01/12** |

**Punti aperti**: 7, 8 e 9 restano aperti come descritto il 28/11; 108, 110, 112, 115 e 121 sono accettati. Il codice del giorno non ne peggiora nessuno.

**Revisione del codice nuovo del 02/12** (Marisa)

| # | File | Osservazione | Gravità | Esito |
|---|---|---|---|---|
| 126 | `06-TESTING/casi/genera_casi.py` | C39 ha il nodo 1 senza vincoli rigidi: la struttura è stabile solo grazie alle molle. Verificato il 02/12: azzerando kx, ky o kr il servizio risponde 422, «matrice singolare: struttura labile o vincoli insufficienti». Valori attesi in forma chiusa, con equilibrio e spostamenti delle molle verificabili a mano | — | nessun intervento |
| 127 | `02-FRONTEND-3D/prove_modifica.mjs` | La prova sul pannello controlla un numero fisso di casi (39): ogni caso nuovo la fa fallire finché non si aggiorna il numero. È voluto, perché obbliga a ricontrollare il pannello sul caso nuovo, come è successo oggi con C39 | — | nessun intervento |
| 128 | `03-BACKEND/servizio/test_app.py` | `test_casi_c34_c38_dal_servizio` rinominata `test_casi_c34_c39_dal_servizio`, con 34 valori invece di 23 | — | nessun intervento |

**Punti aperti**: 7, 8 e 9 restano come descritto il 28/11; il codice del giorno non tocca il solutore né il convertitore. D34 (leggibilità delle frecce collineari) è registrato in `flusso.md`.

**Revisione del codice nuovo del 03/12** (Marisa)

| # | File | Osservazione | Gravità | Esito |
|---|---|---|---|---|
| 129 | `02-FRONTEND-3D/vista.js` | `frecciaDalNodo` considera collineare un'asta entro 10°. Un'asta quasi collineare (per esempio 15°) lascia la freccia sovrapposta solo in parte, e resta leggibile. La funzione non usa three.js e viene estratta dal sorgente per le prove, come `massimoInterno` | — | nessun intervento |
| 130 | `02-FRONTEND-3D/vista.js` | Le direzioni delle aste si ricalcolano per ogni carico nodale scorrendo tutte le aste: il costo è O(carichi × aste). Sul modello grande (4681 nodi, 9150 aste, 150 carichi nodali) sono circa 1,4 milioni di confronti, cioè pochi millisecondi. Lo scenario `modello_grande.js` ha impiegato 13,3 s, contro 14–17 s nei giorni precedenti | bassa | accettato |
| 131 | `02-FRONTEND-3D/vista.js` | Con la freccia sul lato libero, la coda tocca il nodo e la punta è lontana: la convenzione cambia rispetto alle altre frecce, ma la direzione resta quella della forza | — | nessun intervento |

**Punti aperti**: 7, 8 e 9 invariati, perché solutore e convertitore non sono cambiati. D34: resta aperta l'etichetta che tocca l'arco della coppia su C39.

**Revisione del codice nuovo del 04/12** (Marisa)

| # | File | Osservazione | Gravità | Esito |
|---|---|---|---|---|
| 132 | `02-FRONTEND-3D/app.js` | D36: un confronto per prefisso («C4») ha smesso di funzionare all'arrivo di C40. Gli scenari l'hanno trovato nella stessa giornata. Vanno cercati altri confronti per prefisso fragili: in `02-FRONTEND-3D` non ce ne sono altri sui nomi dei casi (cercato `startsWith('C`) | media | **chiuso 04/12** |
| 133 | `02-FRONTEND-3D/risultati.js` | Le coppie nodali sono ostacoli per le etichette solo nel caso visualizzato: in una combinazione `casoEffettivo` riporta i carichi nodali scalati, quindi le coppie ci sono anche lì (verificato su C34 SLU1) | — | nessun intervento |
| 134 | `02-FRONTEND-3D/vista.js` | Il simbolo della sola rotazione impedita (quadrato pieno) non ha un simbolo «a terra»: è corretto, perché il nodo trasla liberamente. Un vincolo con rz e molle mostra quadrato e molle insieme | — | nessun intervento |
| 135 | `06-TESTING/casi/copertura.py` | `funzioni` classifica un vincolo con la sola rz anche come «pattino» (la condizione è «rz senza incastro»). Non cambia il conteggio delle 32 funzioni, ma l'etichetta è imprecisa | bassa | aperto |

**Punti aperti**: 7, 8 e 9 invariati (solutore e convertitore non toccati); 135 nuovo.

**Revisione del codice nuovo del 05/12** (Marisa)

| # | File | Osservazione | Gravità | Esito |
|---|---|---|---|---|
| 135 | `06-TESTING/casi/copertura.py` | (dal 04/12) Il vincolo con la sola rz era contato anche come «pattino» | bassa | **chiuso 05/12**: una voce per ciascuna delle 7 combinazioni non vuote di ux, uy, rz, ricavate dallo schema; 34 funzioni su 34; prova negativa superata |
| 136 | `06-TESTING/casi/copertura.py`, `02-FRONTEND-3D/proprieta.js` | I nomi dei vincoli sono scritti due volte, in Python e in JavaScript (vedi 121). Il 05/12 le due versioni differivano («solo» e «sola rotazione impedita»); ora coincidono, ma il problema di fondo resta | bassa | accettato; da rivedere se i nomi cambiano ancora |
| 137 | `06-TESTING/scenari/s38_pannello_c34_c36.js` | Il nome del file non dice più cosa prova (ora C34, C36, C37, C38, C40, C41). Rinominarlo cambierebbe l'elenco in `esegui_scenari.py` e i riferimenti in `flusso.md` | — | nessun intervento |

**Punti aperti**: 7, 8 e 9 invariati.

**Revisione del codice nuovo del 06/12** (Marisa)

| # | File | Osservazione | Gravità | Esito |
|---|---|---|---|---|
| 136 | `06-TESTING/casi/copertura.py`, `02-FRONTEND-3D/proprieta.js` | (dal 05/12) Nomi dei vincoli scritti due volte | bassa | **chiuso 06/12**: nomi allineati («carrello (uy impedito)» al posto di «carrello verticale» anche in `copertura.py`); `test_nomi_dei_vincoli_uguali_nel_pannello` legge la mappa dal sorgente JavaScript e la confronta con quella Python. Prova negativa: cambiando un nome nel pannello la prova fallisce |
| 138 | `03-BACKEND/servizio/test_app.py` | La prova legge `proprieta.js` con un'espressione regolare fra «{ uxuyrz» e «}[k]»: se la forma della mappa cambia, la prova fallisce con un errore di indice invece che con un messaggio chiaro. È accettabile, perché un fallimento obbliga comunque a guardare | bassa | accettato |
| 139 | `06-TESTING/casi/genera_casi.py` | C42 sceglie kr = 3EI/L in modo che M1 = qL²/16 sia un valore tondo; i limiti kr → 0 e kr → ∞ sono annotati nel README ma non provati come casi | — | nessun intervento |

**Punti aperti**: 7, 8 e 9 invariati.

**Revisione del codice nuovo del 07/12** (Marisa)

| # | File | Osservazione | Gravità | Esito |
|---|---|---|---|---|
| 140 | `03-BACKEND/servizio/app.py` | Avviso per una molla su una componente già impedita: il solutore la ignora, il vincolo rigido prevale, e i risultati coincidono (verificato su C1 con ky = 1000 kN/m al carrello). È un avviso e non un rifiuto, coerente con gli altri avvisi del punto 76 in attesa della decisione di Marco | — | nessun intervento |
| 141 | `01-ARCHITETTURA/CONFRONTO_SCHEMA_EPJSON.md` | Il 06/12 era stata scritta come deduzione una cosa che la documentazione smentisce (la U del vetro semplificato può comprendere il telaio). La deduzione era dichiarata non verificata; il 07/12 è stata corretta appena trovata la fonte. Le deduzioni devono continuare a essere scritte come tali | — | corretto |

**Punti aperti**: 7, 8 e 9 invariati.

**Revisione del codice nuovo del 08/12** (Marisa)

| # | File | Osservazione | Gravità | Esito |
|---|---|---|---|---|
| 142 | `06-TESTING/casi/copertura.py` | `carichi_per_orientamento` è informativo e non entra in `ATTESE`: le 10 combinazioni scoperte non fanno fallire nessuna prova. È voluto, perché non tutte meritano un caso (per esempio un trapezio in direzione locale su un'asta orizzontale equivale a uno globale_y), ma va rivisto quando le coperte saranno abbastanza | bassa | accettato |
| 143 | `02-FRONTEND-3D/vista.js` | D37: le frecce parallele all'asta si spostano sul semipiano +y locale. Sulla colonna di C43 cadono dal lato opposto al diagramma del momento, che qui è disegnato sul lato −y; su altre aste potrebbero cadere dallo stesso lato del diagramma. Non è un errore, ma da guardare se capita | bassa | accettato |
| 144 | `06-TESTING/casi/genera_casi.py` | C43 e C44 controllano i segni di reazioni, sforzo normale e spostamenti, non solo i valori assoluti: un errore di proiezione dei carichi su aste verticali o inclinate farebbe fallire la prova | — | nessun intervento |

**Punti aperti**: 7, 8 e 9 invariati; 140 e 141 chiusi il 07/12.

**Revisione del codice nuovo del 09/12** (Marisa)

| # | File | Osservazione | Gravità | Esito |
|---|---|---|---|---|
| 145 | `06-TESTING/casi/genera_casi.py` | C45: tutti gli assiali vanno alla cerniera perché il carrello lascia ux libero; il caso prova così anche che il carrello non assorbe forze assiali (Rx2 = 0 nel risultato di riferimento) | — | nessun intervento |
| 146 | `02-FRONTEND-3D/risultati.js` | Su C45 l'etichetta del massimo in campata riporta 33 kNm (valore campionato) invece di 33,08 (massimo vero), per la regola D28 sulle aste con forze concentrate. È lo scarto atteso da quella regola; un massimo interno esatto anche con forze concentrate richiederebbe di spezzare l'interpolazione nei punti di carico | bassa | accettato |

**Punti aperti**: 7, 8 e 9 invariati; 142–144 senza novità.

**Revisione del codice nuovo del 10/12** (Marisa)

| # | File | Osservazione | Gravità | Esito |
|---|---|---|---|---|
| 147 | `06-TESTING/casi/genera_casi.py` | C46 calcola il momento interno a 2 m con i baricentri dei tratti di trapezio sopra la sezione (28/9 e 19/6 m), scritti come numeri ricavati a mano e non con una formula generale. È una scelta corretta per un valore atteso, perché resta indipendente dal codice da provare | — | nessun intervento |
| 148 | `06-TESTING/casi/copertura.py` | Restano 2 combinazioni di carico scoperte su 27 (uniforme locale_y e trapezio globale_x su asta orizzontale). La prima equivale a un uniforme globale_y già provato, se l'asta va da sinistra a destra; la seconda è un trapezio assiale su trave, come C46 B ma in orizzontale | bassa | accettato |

**Punti aperti**: 7, 8 e 9 invariati.

**Revisione del codice nuovo del 11/12** (Marisa)

| # | File | Osservazione | Gravità | Esito |
|---|---|---|---|---|
| 148 | `06-TESTING/casi/copertura.py` | (dal 10/12) Due combinazioni di carico scoperte | bassa | **chiuso 11/12**: C47 le copre (27 su 27). Ha anche chiarito il dubbio sull'asta percorsa al contrario: il carico locale_y cambia verso, e convertitore, solutore e vista lo trattano allo stesso modo |
| 149 | `03-BACKEND/servizio/test_app.py` | La copertura dei carichi è ora una condizione della prova di copertura: un caso tolto o modificato che lasci scoperta una combinazione la fa fallire (prova negativa: togliendo C47 la prova fallisce) | — | nessun intervento |
| 150 | `06-TESTING/casi/genera_casi.py` | L'accorciamento di C47 è scritto come (qx/L)·(L³ − L³/3)/2/EA: è corretto (72/EA), ma la forma nasconde ∫(36 − s²)/2 ds. Andrebbe semplificato in un commento se lo si tocca ancora | bassa | accettato |

**Punti aperti**: 7, 8 e 9 invariati.

**Revisione del codice nuovo del 12/12** (Marisa)

| # | File | Osservazione | Gravità | Esito |
|---|---|---|---|---|
| 151 | `06-TESTING/casi/prova_equilibrio.py` | Le risultanti dei carichi sono integrate dai dati del caso, senza le forze d'incastro del solutore: la prova è indipendente da `carichi_locali` di riferimento, convertitore e Fortran. Una direzione o un tipo di carico non previsto solleva un errore invece di essere ignorato. Due prove negative: y locale invertito (14 controlli falliti) e coppie nodali ignorate (3). Limite: l'equilibrio globale non rileva gli errori che lasciano invariate le reazioni, ad esempio un diagramma interno sbagliato; restano necessari i valori a mano e il confronto completo | — | nessun intervento |
| 152 | `04-FORTRAN-SOLVER/build.sh` | Punto 9 chiuso con due binari. Un argomento sconosciuto termina con codice 2 invece di compilare in silenzio. Il binario di rilascio dà risultati identici (C1–C47, equilibrio, prestazioni). Il guadagno di tempo è modesto: il servizio resta sul binario di prova | bassa | accettato |
| 153 | `02-FRONTEND-3D/vista.js` | D38: il lato delle frecce assiali è scelto in coordinate globali (sopra; a sinistra per le aste verticali), non più dal verso dell'asta. Fra tutti i casi cambia solo il trapezio di C47. Per N e V resta la convenzione del semipiano +y locale, quindi in C47 sono disegnati sotto; è corretto perché le etichette portano il segno | bassa | accettato |

**Punto 7**: invariato e documentato. **Punto 8** (area ×10⁶ per la rigidezza assiale infinita): la prova dell'equilibrio comprende C33 e gli altri casi con `deformabilita_assiale` falsa. Il residuo resta sotto 1e-6 della scala dei carichi, quindi il condizionamento non pregiudica l'equilibrio globale. Il vincolo cinematico esatto resta da fare.

**Punti aperti**: 7 e 8.


**Revisione del 13/12** (Marisa)

| # | File | Osservazione | Gravità | Esito |
|---|---|---|---|---|
| 154 | `03-BACKEND/converter/converti.py`, `carichi_locali` | Con la rigidezza assiale infinita la forza termica è NT = E·A·10⁶·α·ΔTu, mentre la rigidezza usa dal 07/11 l'area A_c = max(A, R·12I/L²). L'allungamento libero imposto è quindi NT·L/(E·A_c), non α·ΔTu·L. Non si raggiunge dal servizio, che rifiuta ΔTu con la rigidezza assiale infinita (`test_combinazione_carico_e_termica`), ma sì chiamando direttamente il convertitore | bassa | **chiuso 14/12**: `carichi_locali` solleva lo stesso errore del servizio; prova `test_convertitore_rifiuta_dtu_con_assiale_rigida` |
| 155 | `02-FRONTEND-3D/vista.js` | La scelta del lato di D38 è estratta in `latoFrecceAssiali` e provata in `prove_risultati.mjs` (prove 9–12, compresa una sul perpendicolare e unitario). Prova negativa: con il lato +y locale di prima la prova fallisce. Le 60 schermate degli scenari sono invariate al pixel | — | nessun intervento |
| 156 | README di servizio e convertitore | Erano rimasti indietro: il servizio indicava 8 prove invece di 46; il convertitore descriveva la deformabilità assiale trascurata con A × 10⁶. Aggiornati il 13/12 (Natalia, Paola) | bassa | chiuso 13/12 |

**Correzione del punto 8**: il testo originale (28/10) e la nota del 12/12 parlano di «area moltiplicata per 10⁶». Dal 07/11 (v0.5, punto 46) l'area di calcolo è A_c = max(A, R·12I/L²), con R = 10⁸ o 10⁶ per le aste con una cerniera. Il problema di condizionamento resta, attenuato. La nota del 12/12 ha ripetuto la regola vecchia senza controllare il codice. La conclusione non cambia: l'equilibrio globale è entro 1e-6 e il vincolo cinematico esatto resta da fare.

**Punti aperti**: 7, 8 e 154.

**Revisione del 14/12** (Marisa)

| # | File | Osservazione | Gravità | Esito |
|---|---|---|---|---|
| 157 | `06-TESTING/casi/genera_casi.py`, `c48` | I valori attesi vengono da statica, formule chiuse della mensola e moto rigido, non dal metodo degli spostamenti; le componenti locali sono scritte con gli stessi versori (e, n) usati dallo schema. Il peso proprio su un'asta inclinata e i cedimenti su una struttura isostatica non erano provati prima. 8 valori superati al primo calcolo | — | nessun intervento |
| 158 | `02-FRONTEND-3D/vista.js` | D39: il peso proprio è disegnato con la stessa regola di `casoEffettivo` (`app.js`), ma il codice è duplicato in due punti. Se cambia la regola (ad esempio un coefficiente) vanno corretti entrambi | bassa | **chiuso 15/12**: la regola è solo in `pesoProprioAsta` (`proprieta.js`), usata da `vista.js`, `app.js` e `risultati.js`; le schermate sono invariate al pixel |
| 159 | `03-BACKEND/converter/converti.py` | Punto 154 chiuso: con `rigida` e `dT_u` il convertitore solleva `ValueError`. Il ramo con il fattore 10⁶ è rimosso, quindi NT = E·A·α·ΔTu vale solo con la deformabilità assiale | — | nessun intervento |

**Punti aperti**: 7, 8 e 158.

**Revisione del 15/12** (Marisa)

| # | File | Osservazione | Gravità | Esito |
|---|---|---|---|---|
| 160 | `02-FRONTEND-3D/risultati.js` | Il peso proprio era calcolato in quattro punti, non in due come scritto al punto 158: c'era anche il calcolo dei diagrammi in `risultati.js`. Ora tutti usano `pesoProprioAsta`, già provata in `prove_modifica.mjs` | bassa | chiuso 15/12 |
| 161 | `03-BACKEND/servizio/test_app.py` | Il 14/12 la sostituzione del commento «di C1-C47» non era andata a buon fine, senza segnalazione, perché lo script non controllava di aver trovato il testo; il commento è stato corretto il 15/12. Le sostituzioni del 15/12 controllano ciascuna di trovare il testo una sola volta | bassa | chiuso 15/12 |
| 162 | `06-TESTING/casi/genera_casi.py`, `c49` | Valori attesi ricavati per congruenza (mensola con rotazione nulla all'estremo guidato), non con il metodo degli spostamenti. Primo caso con due pattini senza incastro. Togliendo uno dei due rz la trave resta stabile e diventa isostatica; togliendoli entrambi è labile, perché nessun vincolo ne impedisce la rotazione rigida. Verificato il 15/12 dal servizio: senza uno dei due rz la risposta è 200, con Mz = −180 kNm all'altro estremo come dà la statica; senza entrambi è 422, «matrice singolare: struttura labile». Può servire come base per una prova del controllo di labilità | — | nessun intervento |

**Punti aperti**: 7 e 8.


**Revisione del 16/12** (Marisa)

| # | File | Osservazione | Gravità | Esito |
|---|---|---|---|---|
| 163 | `06-TESTING/casi/genera_casi.py`, `c50` | X = δ10/δ11 è scritto con le formule chiuse degli integrali (b²/2 + bh/3 e b + h/3), non calcolato numericamente; la freccia usa lo stesso schema più l'accorciamento della colonna. La trave non ha forza normale, quindi l'assenza della sua deformabilità assiale nella formula è esatta. 8 valori al primo calcolo | — | nessun intervento |
| 164 | `02-FRONTEND-3D/vista.js`, `simboloVincolo` | D40: la posizione della linea del carrello orizzontale era sbagliata da quando esiste il simbolo, ed era visibile su C9 negli scenari (`k_C9_.png`) senza che nessuno la notasse. I controlli a vista esaminano il caso nuovo, non i simboli già presenti. Proposta: ricavare dal triangolo ruotato, in una funzione pura come `latoFrecceAssiali`, la posizione della base e provarla per i quattro orientamenti | bassa | **chiuso 17/12**: `geometriaCarrello` restituisce rotazione, base del triangolo e linea; 3 prove in `prove_risultati.mjs`, che falliscono se si reintroduce D40 |
| 165 | `04-FORTRAN-SOLVER/build.sh` | La compilazione di prova richiede circa 2,8 s dal 15/12, contro 1,0 s fino al 14/12; quella di rilascio resta intorno a 0,7–0,8 s. Il sorgente e le opzioni non sono cambiati, quindi la differenza viene dalla macchina; da tenere d'occhio, non da correggere | — | osservazione |

**Punti aperti**: 7, 8 e 164.

**Revisione del 17/12** (Marisa)

| # | File | Osservazione | Gravità | Esito |
|---|---|---|---|---|
| 166 | `06-TESTING/casi/genera_casi.py`, `c51` | I valori attesi sono calcolati con una piccola statica vettoriale dentro la funzione: risultanti nei baricentri e momenti r × F. È lo stesso principio di `prova_equilibrio.py`, ma il codice è separato. In più c'è la parte che quella prova non copre: N e M nella sezione interna, che dipendono dalla distribuzione. Il segno di M è fissato sul caso C2 e scritto nel commento | — | nessun intervento |
| 167 | `06-TESTING/casi/README.md` | Il 13/12 le combinazioni di carico con un solo caso erano indicate in 22, ma l'elenco delle eccezioni ne contava 4, quindi 23. Il numero è stato ripetuto nei rapporti fino al 16/12. Corretto il 17/12; il numero corretto ora viene dal conto di `carichi_per_orientamento` | bassa | chiuso 17/12 |
| 168 | `04-FORTRAN-SOLVER/build.sh` | Tempi di compilazione del 17/12: prova 3,24 s, rilascio 1,17 s, entrambi in crescita rispetto al 16/12 con sorgente invariato. Conferma che la variazione viene dalla macchina (punto 165) | — | osservazione |

**Punti aperti**: 7 e 8.


**Revisione del 18/12** (Marisa)

| # | File | Osservazione | Gravità | Esito |
|---|---|---|---|---|
| 169 | `06-TESTING/casi/genera_casi.py`, `statica_mensola` | La statica di C51 è spostata in una funzione comune, usata anche da C52 e C53, che legge i carichi nel formato dello schema. Prova di non regressione: dopo lo spostamento i file di C51 sono identici al 17/12. La funzione impone che i trapezi stiano tutti oltre la sezione (`assert`), quindi non si può usare per un trapezio a cavallo senza estenderla | — | nessun intervento |
| 170 | `06-TESTING/casi/genera_casi.py`, `statica_mensola` | La funzione usa per locale_y lo stesso versore n = (−e_y; e_x) del convertitore e del riferimento. Un errore comune a tutti e tre non verrebbe rilevato dai valori di C51–C53, ma lo rileverebbe il caso C47, la cui convenzione era stata ricavata dalla geometria e controllata a vista. Il segno di M è fissato su C2, che è più vecchio della funzione | bassa | osservazione: le prove non sono del tutto indipendenti per locale_y |
| 171 | `06-TESTING/casi/README.md` | Il 18/12 ogni combinazione di carico d'asta e ogni funzione dello schema hanno almeno due casi. Il controllo automatico (`test_copertura_dei_casi`) chiede però solo «almeno uno». Proposta: portarlo a «almeno due», così una regressione della copertura sarebbe segnalata | bassa | **chiuso 18/12** (Natalia): `test_copertura_dei_casi` chiede almeno due casi per funzione e per combinazione di carico; prova negativa: senza C53 fallisce |

**Punti aperti**: 7 e 8.

**Revisione del 19/12** (Marisa)

| # | File | Osservazione | Gravità | Esito |
|---|---|---|---|---|
| 7 | vedi tabella iniziale | Chiuso: l'ordine d'uscita del solutore non arriva mai all'utente, perché il convertitore lo riporta all'ordine del modello. È controllato dalla prova con i nodi mescolati | — | chiuso |
| 172 | `02-FRONTEND-3D/risultati.js` (D28) | Su C53, con una forza concentrata sull'asta, l'etichetta del massimo di M riporta il valore campionato, 8,00 kNm, contro il massimo vero 8,0625 kNm (V = 0 a 1,25 m; integrazione indipendente del 19/12). Scarto 0,8 %, conforme alla scelta di D28. Con più punti di diagramma lo scarto si riduce, ma non sparisce | bassa | **chiuso 20/12**: l'interpolazione salta solo gli intervalli che contengono una forza concentrata (estremi compresi); stessa funzione `momentoMassimo` per etichetta e tabella. C53: 8,0625 kNm. Verificato su 242 aste contro il riferimento in 2001 punti: nessuna sovrastima |
| 173 | `04-FORTRAN-SOLVER/README.md` | Le sezioni del 17–19/12 riportano righe d'ingresso reali, prodotte dal convertitore in quel momento. Se il formato cambia, vanno rigenerate: oggi nessuna prova controlla che il README resti allineato | bassa | **chiuso 20/12** (Paola, Elisa): `prova_readme.py` rigenera ogni blocco e lo confronta; è anche in `test_readme_del_solutore_allineato`. Prova negativa: con un segno alterato fallisce (9 blocchi su 10) |

**Punti aperti**: 8 e 172.


**Revisione del 20/12** (Marisa)

| # | File | Osservazione | Gravità | Esito |
|---|---|---|---|---|
| 174 | `02-FRONTEND-3D/risultati.js`, `momentoMassimo` | Punto 172 chiuso. Le forze concentrate di un'asta sono raccolte da tutti i casi del modello: in un caso che non le ha, l'intervallo attorno alla loro ascissa resta escluso e vale il valore campionato. L'errore va solo nel senso della sottostima, entro quella di D28. Accettabile; per eliminarlo servirebbe passare il caso attuale | bassa | **chiuso 21/12**: `forzeConcentrate(modello, caso)` usa il caso mostrato (per le combinazioni quello di `casoEffettivo`, con i carichi scalati; le forze a coefficiente nullo sono ignorate) |
| 175 | `04-FORTRAN-SOLVER/prova_readme.py` | Punto 173 chiuso. La prova riconosce i blocchi dalla prima parola (`TELAIO2D`, `VINCOLI`, `CARICHI_ASTE`, `SPOSTAMENTI`…): un blocco con un'altra intestazione non verrebbe controllato. Ogni blocco deve inoltre comparire identico in almeno un ingresso, quindi la prova non controlla che il caso citato nel testo sia proprio quello | bassa | osservazione |
| 8 | `03-BACKEND/converter/converti.py` | Area fittizia per la rigidezza assiale infinita: residuo di circa 1e-5 kN sulle aste incernierate, equilibrio entro 1e-6. Il vincolo cinematico esatto richiede di modificare il solutore (equazioni di vincolo o condensazione dei gradi di libertà assiali); è un lavoro di più giorni, da pianificare con Marco | bassa | aperto |

**Punti aperti**: 8.

**Revisione del 21/12** (Marisa)

| # | File | Osservazione | Gravità | Esito |
|---|---|---|---|---|
| 176 | `02-FRONTEND-3D/risultati.js`, `massimoAsta` | Trovato verificando il punto 174 su tutte le combinazioni. Con pochi punti di diagramma (C8: 3 per asta) il campione più grande era all'estremo, e il massimo vero, nell'ultimo intervallo, sfuggiva: 33,52 invece di 34,25 kNm (−2,1 %). Ora si esaminano tutti gli intervalli in cui il taglio cambia segno. Prova 19 di `prove_risultati.mjs`; 301 aste verificate, nessuno scarto oltre lo 0,5 % | media (valore sottostimato nel pannello) | chiuso 21/12 |
| 177 | `02-FRONTEND-3D/risultati.js` | Con 3 punti per asta il **disegno** del diagramma di C8 non mostra il minimo locale sul nodo della molla, perché unisce i campioni con segmenti. L'etichetta 34,3 sta sopra un tratto disegnato più basso. Il numero è giusto, la forma è approssimata | bassa | **chiuso 22/12**: `curvaM` disegna M con Hermite (pendenza V) negli intervalli senza forze concentrate, esatto per carichi uniformi e trapezoidali; prove 20–21 (C8 passa per 34,25 kNm; parabola esatta) |
| 175 | `04-FORTRAN-SOLVER/prova_readme.py` | Il 21/12 la prova controlla anche i blocchi senza intestazione nota: ogni blocco di codice del README senza indicazione di linguaggio deve essere riconosciuto, altrimenti la prova fallisce | — | **chiuso 21/12**: un blocco non riconosciuto fa fallire la prova; prova negativa con un blocco «RIGA SCONOSCIUTA» (10 su 11). Resta il limite che la prova non controlla quale caso il testo attribuisce al blocco |

**Punti aperti**: 8.

**Punto 8, 21/12** (Marisa, con Elisa e Ottavia): valutazione in `04-FORTRAN-SOLVER/PIANO_PUNTO_8.md`. Lo scarto massimo sui 60 valori a mano dei casi con la rigidezza assiale trascurata è 2,7·10⁻⁷ (relativo). Raccomandazione: chiudere come «accettato con limite documentato» e non toccare il solutore. La decisione spetta a Marco; fino ad allora il punto resta aperto.


**Revisione del 22/12** (Marisa)

| # | File | Osservazione | Gravità | Esito |
|---|---|---|---|---|
| 177 | `02-FRONTEND-3D/risultati.js`, `curvaM` | Chiuso. L'interpolazione di Hermite usa V come pendenza di M: è la stessa ipotesi di `massimoInterno`, verificata il 21/12 su 301 aste contro il riferimento. Per i carichi distribuiti è esatta, perché M è di 2° o 3° grado. Le distorsioni termiche non aggiungono termini lungo l'asta (README del convertitore), quindi lì M è lineare e Hermite lo riproduce | — | chiuso |
| 178 | `01-ARCHITETTURA/controlla_nomi_epjson.py` | Lo script dipende da uno schema non salvato nel repository e non entra nelle prove giornaliere. È uno strumento da lanciare quando si aggiungono oggetti al documento | — | osservazione |
| 179 | `04-FORTRAN-SOLVER/build.sh` | Tempi del 22/12: prova 4,61 s, rilascio 1,77 s, i più alti misurati, con sorgente invariato. Coerente con i punti 165 e 168 (macchina); nessuna azione | — | osservazione |

D41 (etichette di C5) è nell'elenco dei difetti di `flusso.md`: valori corretti, posizione da migliorare.

**Punti aperti**: 8 (in attesa di Marco).


**Revisione del 23/12** (Marisa)

| # | File | Osservazione | Gravità | Esito |
|---|---|---|---|---|
| D41 | `02-FRONTEND-3D/risultati.js` | Riletta la modifica del 23/12 (ab59ee9). Il grado dei nodi conta le aste che vi arrivano; la soglia `>= 2` vale per ogni nodo con almeno due aste, quindi anche per un semplice angolo di portale, non solo per i nodi «affollati». È voluto: anche in un angolo le etichette delle due aste si sovrappongono. Valori invariati, cambia solo la posizione | — | chiuso 23/12 |
| 180 | `02-FRONTEND-3D/risultati.js`, ostacolo delle frecce nodali | La modifica D41 metteva l'ostacolo della freccia sempre dal lato opposto alla forza. `vista.js` (D34) invece sposta la freccia sul lato libero quando dietro il nodo c'è un'asta allineata, per esempio H in punta a una trave (C36, C39). In quel caso l'ostacolo cadeva sull'asta e la freccia vera restava scoperta | bassa (solo posizione delle etichette) | **chiuso 23/12**: `segmentiFrecceNodali` usa la stessa `frecciaDalNodo`, ora esportata da `vista.js`, per cui i due moduli non possono divergere. Prove 22–23 di `prove_risultati.mjs`; la 22 fallisce con il lato fisso di prima. Le 66 schermate degli scenari risultano identiche a quelle del mattino: la correzione non cambia nessun caso attuale |
| 181 | `01-ARCHITETTURA/controlla_campi_epjson.py` | Il nuovo controllo usa un analizzatore del dizionario scritto apposta, verificato contro lo schema (881 oggetti, stesso numero di campi). Come il punto 178, dipende da file non salvati nel repository e non entra nelle prove giornaliere | — | osservazione |

**Punti aperti**: 8 (in attesa di Marco).


**Revisione del 24/12** (Marisa)

| # | File | Osservazione | Gravità | Esito |
|---|---|---|---|---|
| 178, 181 | `01-ARCHITETTURA/prepara_schema_epjson.sh` | I due controlli epJSON dipendevano da file non salvati nel repository. Lo script li scarica a un tag fissato (`v26.2.0`) e rigenera lo schema: chiunque ottiene lo stesso risultato (42 nomi su 42, 482 campi su 482). Restano fuori dalle prove giornaliere, perché richiedono la rete e non riguardano il codice del prototipo. Lo script esegue codice scaricato: va lanciato solo con il tag fissato, non con un ramo | — | **chiusi 24/12** |
| 179 | `04-FORTRAN-SOLVER/build.sh` | Tempi del 24/12: prova 3,93 s, rilascio 1,47 s; il 23/12 erano 1,11–1,45 s. Sorgente e opzioni sono invariati, quindi la variabilità è della macchina (punti 165, 168). Non serve altro controllo; i tempi si annotano solo se superano 10 s | — | **chiuso 24/12** come osservazione |
| — | commit del 23/12 | Riletti 09435e3 (controllo dei campi), 15f8560 (punto 180), e883068 e a3542c6 (rapporti). Nessun nuovo difetto. In 15f8560 `vista.js` esporta ora `frecciaDalNodo`: la prova 5 la estrae ancora dal sorgente, con l'inizio `function frecciaDalNodo`, e funziona perché `export ` precede il testo cercato | — | osservazione |

**Nota per il cruscotto**: i punti 178, 179 e 181 erano osservazioni, non difetti aperti; ora sono chiusi.

**Punti aperti**: 8 (in attesa di Marco).


**Revisione del 25/12** (Marisa)

| # | File | Osservazione | Gravità | Esito |
|---|---|---|---|---|
| 182 | `01-ARCHITETTURA/prepara_schema_epjson.sh` | La variabile `EPLUS_VERSIONE` permette di scegliere un ramo al posto del tag, e allora si esegue codice scaricato che può cambiare da un giorno all'altro. La revisione del 24/12 raccomandava di usare solo il tag fissato. Lo script non è nelle prove giornaliere e non gira da solo, quindi basta la regola scritta | bassa | osservazione: usare `EPLUS_VERSIONE` solo con un tag |
| — | commit del 24/12 e del 25/12 | Riletti 38cf815 e 2a4ced9 (epJSON), f2803ac e 4ee7cc3 (rapporti di confronto), 09a8f7a (revisione). Nessun difetto. La nota su `ZoneControl:Thermostat` è confermata dallo schema: è l'unico oggetto citato con campi in ordine diverso | — | osservazione |

**Punti aperti**: 8 (in attesa di Marco).


**Revisione del 26/12** (Marisa)

| # | File | Osservazione | Gravità | Esito |
|---|---|---|---|---|
| — | commit del 25/12 e del 26/12 | Riletti 2a4ced9 e 2d0f0be (epJSON), 4ee7cc3 e c546357 (rapporti di confronto), 8e903ce (revisione), f7280d5 (scheda di Katia). Nessun difetto di codice: oggi non è cambiato codice del prototipo. Nella tabella del 26/12 le differenze tra versioni sono ricavate dai nomi dei campi, e il testo lo dichiara | — | osservazione |
| — | `05-RICERCA/concorrenti.md` | Prima consegna del team business nel repository. I campi senza fonte sono marcati «non verificato» e non sono stati completati a memoria: è il comportamento corretto. Non è codice, quindi non ha prove | — | osservazione |

**Punti aperti**: 8 (in attesa di Marco).


**Revisione del 28/12** (Marisa)

| # | File | Osservazione | Gravità | Esito |
|---|---|---|---|---|
| 183 | strumenti di verifica | Il 27/12 la sessione è passata a un nuovo contenitore e si sono persi gli strumenti tenuti solo nella cartella temporanea: confronto pixel, verifica dei massimi di M e uscite dei giorni precedenti. Le verifiche dichiarate nei rapporti fino al 26/12 restano valide, ma non erano ripetibili da chi legge il repository | media (verifiche non riproducibili) | **chiuso 28/12**: `06-TESTING/scenari/confronta_schermate.js` (prova positiva e negativa) e `06-TESTING/casi/prova_massimi_m.py` con `02-FRONTEND-3D/prove_massimi_m.mjs`, inclusa nelle prove del servizio (49). La prova negativa ritrova l'errore di C8 del punto 176 |
| — | commit del 26/12 | Riletti 2d0f0be, c546357 e f7280d5: nessun difetto | — | osservazione |
| — | cruscotto | L'assegnazione di oggi cita come aperto il punto 7, chiuso nella settimana al 20/12. L'unico punto aperto è l'8 | — | osservazione |

**Punti aperti**: 8 (in attesa di Marco).


**Revisione del 29/12** (Marisa)

| # | File | Osservazione | Gravità | Esito |
|---|---|---|---|---|
| 184 | `06-TESTING/casi/prova_massimi_m.py` | Per le combinazioni la prova somma i diagrammi del riferimento con i coefficienti. È lecito perché il solutore è lineare, e la prova verifica che le ascisse dei casi coincidano. Ricostruisce le forze concentrate come `casoEffettivo` di `app.js`, cioè P per il coefficiente; i casi con coefficiente nullo sono esclusi. Limite: non prova `casoEffettivo` stesso, che resta coperto dagli scenari. Risultato: 301 aste, coerente con il 23/12 (0,375 % contro 0,37 %) | — | osservazione |
| — | rapporto di confronto | Le impronte SHA-256 permettono il confronto fra giorni anche dopo un cambio di contenitore. Cambiano se cambia anche solo un numero dell'uscita, quindi un'impronta diversa va spiegata leggendo le uscite | — | osservazione |
| — | commit del 28/12 | Riletti 4936ed4, a614f0e, 77e7e36, 2207b71, b78486c e 8206498: nessun difetto | — | osservazione |

**Punti aperti**: 8 (in attesa di Marco).


**Revisione del 30/12** (Marisa)

| # | File | Osservazione | Gravità | Esito |
|---|---|---|---|---|
| — | commit del 29/12 | Riletti 750cff8, 60ad871 e 86d39a2: nessun difetto. In 750cff8 i carichi concentrati di una combinazione hanno P moltiplicato per il coefficiente, come in `casoEffettivo` di `app.js` | — | osservazione |
| — | `05-RICERCA/licenze_componenti.md` (bc14bc9) | Le licenze di httpx e Playwright sono lette dai file dei pacchetti installati, non dedotte; sono strumenti di prova che non entrano nel programma distribuito | — | osservazione |
| — | `05-RICERCA/concorrenti.md` | Nella scheda MIDAS Gen il prezzo trovato è dichiarato non attendibile e non usato. È corretto non riportarlo come dato | — | osservazione |

**Punti aperti**: 8 (in attesa di Marco).


**Revisione del 31/12** (Marisa)

| # | File | Osservazione | Gravità | Esito |
|---|---|---|---|---|
| 185 | `02-FRONTEND-3D/risultati.js`, `tabellaRisultati` | La prova dei massimi, estesa a \|V\| e \|N\|, ha trovato 3 aste in cui la tabella sottostimava il massimo: C43 TOT, \|V\| 4,50 invece di 6,0 kN (−25 %); C46 TOT, \|V\| 3,94 invece di 5,0; C44 TOT, \|N\| 2,40 invece di 3,0. Causa: nel punto di una forza concentrata il diagramma ha un solo valore, quello a sinistra del salto. La tabella prendeva il massimo dei soli campioni. Correzione (Mariana): `valoreMassimo` stima il valore a destra estrapolando i campioni seguenti (parabola su 3, retta su 2, senza altre forze in mezzo). Esito: 301 aste su 301 per \|V\| e \|N\|, scarto massimo 0,1 %, che è il passo del campionamento fitto | alta: errore a sfavore di sicurezza | chiuso per la tabella |
| 185 bis | diagrammi disegnati di V e N | Lo stesso valore mancante fa disegnare il salto come un segmento inclinato fra la forza e il campione seguente. La correzione giusta è nell'uscita del solutore: due valori nel punto della forza, a sinistra e a destra. Cambia però il formato dei risultati, i tre percorsi e i file attesi, quindi la decide Marco | media | aperto |

**Punti aperti**: 8 e 185 bis (in attesa di Marco).


**Revisione del 01/01** (Marisa)

| # | File | Osservazione | Gravità | Esito |
|---|---|---|---|---|
| 186 | `02-FRONTEND-3D/risultati.js`, `disegnaDiagramma` | Le etichette del massimo interno di V e N avevano lo stesso difetto del punto 185: prendevano il campione più grande e non il valore a destra di una forza concentrata (C43: 4,5 invece di −6,0). Ora usano `estremoValore`, la stessa funzione della tabella, che dà anche ascissa e segno. L'etichetta sta nel punto della forza; il segmento inclinato del disegno resta il punto 185 bis | alta: valore letto sul disegno a sfavore di sicurezza | chiuso |
| — | `prove_risultati.mjs` | Prove 24–27 di `estremoValore`: salto di C43 (−6,0 a 2 m); senza la forza nell'elenco resta il massimo dei campioni; parabola esatta (−8, dove la retta darebbe −10); nessuna estrapolazione su campioni che contengono un'altra forza | — | osservazione |
| — | commit del 31/12 | Riletti bbdf3f4, f9bccbd, 2218149 e 3841c76: nessun difetto oltre al punto 186, emerso rileggendo f9bccbd | — | osservazione |

**Punti aperti**: 8 e 185 bis (in attesa di Marco).


**Revisione del 02/01** (Marisa)

| # | File | Osservazione | Gravità | Esito |
|---|---|---|---|---|
| — | `06-TESTING/scenari/s39_salti_v_n.js` | Nuovo scenario per i punti 185 e 186: nelle combinazioni TOT di C43, C44 e C46 il navigatore mostra −6, 5 e 3 sia nelle etichette sia in tabella. Con `risultati.js` precedente al punto 185 lo scenario fallisce (−4,5, 3,9 e 2,4), quindi distingue il difetto | — | osservazione |
| 185 bis | diagrammi disegnati | Nella schermata di C43 l'etichetta −6 resta staccata dal poligono, che si ferma a 4,0 e −4,5 ai lati del salto. È il sintomo visibile del punto ancora aperto | media | aperto |
| — | commit del 01/01 | Riletti 334fe40, ed6a373, 4d6d76b e 44f2caa: nessun difetto | — | osservazione |

**Punti aperti**: 8 e 185 bis (in attesa di Marco).

