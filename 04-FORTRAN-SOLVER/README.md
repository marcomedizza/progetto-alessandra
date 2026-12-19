# Solutore Fortran telaio2d — v0.4 (03/11/2026)

Telai piani, statica lineare, metodo degli spostamenti (Elisa, compilazione Ottavia).

- Sorgente: `src/telaio2d.f90` (Fortran 2008, nessuna libreria esterna)
- Compilazione: `./build.sh` (richiede gfortran) → `bin/telaio2d` (prova, con controllo dei limiti) e `bin/telaio2d_rilascio` (senza controllo); `./build.sh prova` o `./build.sh rilascio` per una sola. Il binario usato da convertitore e servizio si cambia con `TELAIO2D_BIN`
- Uso: `bin/telaio2d input.txt output.txt [piena]`; il formato dei file è descritto in testa al sorgente. L'opzione `piena` usa la matrice piena della v0.1, per confronto
- Uscita `ROTAZIONI_ASTE` (30/10, difetto D8): rotazioni delle due estremità di ogni asta. Alla cerniera interna sono ricavate dall'asta non condensata, imponendo il momento d'estremità nullo
- Chiamata da Python: `esegui.py` (Ottavia), con tempo massimo di calcolo e messaggi d'errore puliti
- Ingresso e uscita sono gestiti dal convertitore `03-BACKEND/converter/converti.py`
- Controlli in lettura (28/10): carichi su aste inesistenti, identificativi duplicati di nodi e aste

Gestisce (stato al 13/12, Elisa):
- aste inclinate e cerniere interne;
- vincoli rigidi in ogni combinazione di ux, uy, rz, con o senza molle kx, ky, kr;
- carichi nodali Fx, Fy, Mz;
- carichi d'asta uniformi, concentrati e trapezoidali parziali (tipi 1–3), già in componenti locali; la conversione dalle direzioni globali, anche sulle aste percorse al contrario, è nel convertitore;
- distorsioni termiche uniformi e a farfalla (tipo 4, v0.4);
- cedimenti dei gradi di libertà vincolati (v0.3);
- peso proprio (tramite il convertitore);
- deformabilità assiale escludibile (area di calcolo nel convertitore).

*Fino al 12/12 questa riga elencava solo le funzioni della v0.1.*

**Verifica (26/10/2026)**: `python3 06-TESTING/casi/verifica_casi.py --fortran` supera tutti i controlli sui casi C1–C5. Il confronto completo con il risolutore di riferimento Python dà zero scostamenti, anche su un caso misto con cerniera, molla, asta inclinata e peso proprio.

**v0.3 (31/10)**:
- carichi distribuiti lineari su un tratto dell'asta (tipo 3: parziali, trapezoidali, triangolari; Daniela), con forze d'incastro integrate con Gauss a 3 punti, esatto;
- sezione facoltativa `CEDIMENTI` (Carla): spostamenti impressi ai gradi di libertà vincolati, portati a secondo membro per asta. Un cedimento su un grado di libertà non vincolato è un errore.

**Cedimento su una molla** (punto 28 della revisione): non è ammesso. Il grado di libertà con molla resta un'incognita del sistema, il cui spostamento dipende dalla rigidezza della molla. Imporne il valore annullerebbe il significato della molla. Un cedimento noto va dato su un vincolo rigido; un terreno cedevole si rappresenta con la molla e i carichi. Il servizio respinge il modello con il messaggio «il nodo non ha uy vincolato» e il solutore con «cedimento su un grado di libertà non vincolato».

**Modello grande con cedimenti** (Carla, 02/11): telaio 20 × 100 (6363 gdl), cedimento di 10 mm di un piede, nessun carico. Le reazioni risultano autoequilibrate: somme delle forze e momento risultante nulli entro 10⁻⁵. Prova `test_modello_grande_con_cedimenti`.

I file della v0.2 restano validi. Verifica sui casi C11–C13 con soluzione a mano.

**v0.4 (03/11, Elisa e Paola)**: distorsioni termiche, carico di tipo 4 `asta 4 NT MT 0`. Il convertitore calcola NT = E·A·α·ΔTu e MT = E·I·α·ΔTg/h; il solutore li applica come forze d'incastro: f1 = +NT, f4 = −NT, f3 = +MT, f6 = −MT. Verifica: C14 (trave incastrata) e C18 (trave appoggiata) contro le formule chiuse. Il costo della soluzione non cambia, perché agisce solo sul secondo membro.

**Banda contro matrice piena con cedimenti e distorsioni** (Carla, Ottavia, 04/11): `prova_prestazioni.py --v04` aggiunge ai telai regolari un cedimento di 10 mm di un piede e ΔT = +20 °C uniforme e +10 °C a farfalla sulle travi.

| Telaio | gdl | Banda | Piena | Scarto |
|---|---|---|---|---|
| 10 × 40 | 1353 | 0,026 s | 0,088 s | 5·10⁻¹⁴ |
| 12 × 50 | 1989 | 0,027 s | 0,200 s | 2·10⁻¹² |
| 20 × 100 | 6363 | 0,232 s | — | — |
| 30 × 150 | 14 043 | 0,598 s | — | — |

Le reazioni verticali equilibrano sempre il carico: cedimento e distorsioni producono reazioni autoequilibrate. I tempi sono dello stesso ordine della prova senza cedimenti; le differenze rientrano nella variabilità della macchina.

**Tutti i casi di prova con banda e con matrice piena** (Elisa, 04/11, `prova_prestazioni.py --casi`): scarto massimo sugli spostamenti ≤ 1,2·10⁻¹⁶ m in tutti i casi tranne due.
- C3: scarto 1,2·10⁻¹⁰ m. È l'unico caso con deformabilità assiale trascurata (A × 10⁶): la matrice è mal condizionata e i due metodi differiscono di circa 10⁻⁸ in termini relativi, sotto la tolleranza delle verifiche.
- C9: scarto 9·10⁻¹⁵ m.

In particolare C6 (cerniera) dà 1,2·10⁻¹⁶ m e C8 (molla) 5·10⁻¹⁸ m.

**Deformabilità assiale trascurata (punto 46, Carla ed Elisa, 06/11)**: oggi si ottiene moltiplicando l'area per 10⁶. Ho studiato il fattore su C3 confrontando il momento al piede con la soluzione chiusa ad assiale rigida (21,9894 kNm) e i due metodi di soluzione tra loro.

| Fattore su A | Errore sul momento | Banda contro piena (relativo) |
|---|---|---|
| 1 (assiale deformabile) | 3·10⁻³ | 4·10⁻¹⁹ |
| 10² | 3·10⁻⁵ | 2·10⁻¹² |
| 10⁴ | 3·10⁻⁷ | 1·10⁻¹⁰ |
| 10⁶ (in uso) | 6·10⁻⁹ | 1·10⁻⁸ |
| 10⁸ | 3·10⁻⁶ | 2·10⁻⁶ |
| 10¹⁰ | — | matrice dichiarata singolare |

L'errore di modello scende come 1/fattore; l'arrotondamento cresce con il fattore e oltre 10⁸ prevale. Il fattore 10⁶ è vicino all'ottimo per la doppia precisione, con errore 10⁻⁸: sei ordini sotto qualunque tolleranza di progetto.

**Proposta**: mantenere la penalità e non introdurre ora vincoli esatti di inestensibilità. Questi richiederebbero l'eliminazione di gradi di libertà dipendenti con il riconoscimento dei vincoli ridondanti nei telai a più campate: lavoro e rischio non giustificati da un guadagno di precisione di 10⁻⁸. Per robustezza conviene invece rendere il fattore relativo all'asta, cioè EA/L pari a circa 10⁶ volte la rigidezza flessionale 12EI/L³, così il condizionamento non dipende dalle dimensioni. Da fare nella v0.5, con nuova verifica di C3, C4 e del telaio di prova; la versione sperimentale senza A × 10⁶ non è stata scritta, per i motivi detti.

**v0.5 (07/11, Carla, Elisa, Paola): fattore relativo all'asta.** Con deformabilità assiale trascurata l'area di calcolo è ora max(A, 10⁸·12I/L²): la rigidezza assiale di ogni asta vale 10⁸ volte quella flessionale. La regola è nel convertitore (`area_di_calcolo`) e nel risolutore di riferimento; il solutore Fortran non cambia.

Verifica su C3 al variare delle luci, con la forza orizzontale fissa. Errore relativo sul momento al piede rispetto alla soluzione chiusa ad assiale rigida:

| Luci × | A × 10⁶ (fino al 06/11) | Fattore relativo (v0.5) |
|---|---|---|
| 0,05 | 1,2·10⁻⁶ | 1,0·10⁻⁸ |
| 0,25 | 4,9·10⁻⁸ | 2,4·10⁻⁹ |
| 1 | 6,2·10⁻⁹ | 2,4·10⁻⁹ |
| 5 | 3,0·10⁻⁷ | 7,2·10⁻⁹ |
| 25 | 8,9·10⁻⁶ | 6,9·10⁻⁹ |

Con il fattore fisso l'errore dipende dalle dimensioni: per aste corte prevale l'errore di modello, per aste lunghe l'arrotondamento. Con il fattore relativo resta tra 2·10⁻⁹ e 1·10⁻⁸. C1–C20 restano superati nei tre percorsi; banda contro piena su C3 6,8·10⁻⁹ e su C4 2,8·10⁻⁹. Il punto 46 è chiuso.

**Build dopo la v0.5** (Ottavia, 07/11): la v0.5 cambia solo il convertitore. `build.sh` ricompila il solutore v0.4 senza avvisi nuovi, e C1–C20 e le prestazioni restano invariati.

**Limiti residui della v0.5** (Carla, 08/11): banda contro piena su C1–C21, scarto massimo 6,1·10⁻¹¹ m su C3, prima 1,2·10⁻¹⁰ m. Restano due limiti:
- con molle molto cedevoli accanto ad aste assialmente rigide, la soglia di labilità (10⁻¹² del massimo termine diagonale) può ancora dare un falso «labile» (punto 19, non ancora coperto da un caso);
- il fattore 10⁸ è stato provato su telai in acciaio: per aste in cemento armato molto tozze vale comunque max(A, …), quindi l'area reale non viene mai ridotta.

**Punto 56 (Natalia, Ottavia, 08/11)**: la richiesta di calcolo sul modello da 9150 aste scende da 2,0 a 0,77 s con la validazione rapida (jsonschema-rs). Nel navigatore calcolo e disegno passano da 4,7 a 3,5 s.

**Prove dell'11/11 (Carla, Ottavia)**:
- `--casi` su C1–C24, 27 casi di carico: scarto massimo banda contro piena 1,5·10⁻⁹ m sul caso W di C24, con spostamento massimo 0,13 m, quindi circa 10⁻⁸ relativo. C24 ha deformabilità assiale trascurata su tutte le aste, quindi è il caso peggio condizionato; lo scarto resta nei limiti indicati per il punto 46. C21–C23 sotto 2·10⁻¹⁷ m.
- Matrice piena oltre 1000 nodi (`--piena-fino-a 7000`): sul telaio 20×100 (2121 nodi, 6363 gdl) banda 0,20 s, piena 12,5 s, scarto relativo 3,7·10⁻¹². Il risultato della banda è quindi confermato anche oltre 1000 nodi. Il telaio 30×150 (14 043 gdl) non è stato confrontato: con la matrice piena servirebbero circa 1,6 GB.
- I limiti del servizio (5000 nodi, 10 000 aste) restano invariati: il modello più grande si risolve in 0,48 s.

**Limite corretto dell'area fittizia (punto 79; Elisa, Ottavia, 15/11)**: il limite 2·10⁻⁹–1·10⁻⁸ indicato sopra vale per i telai a nodi rigidi come C3. Non vale in generale. `studio_area_fittizia.py` misura lo scarto massimo sulle grandezze con soluzione rigida esatta (reazioni, momento al piede, sforzo nelle travi) al variare del rapporto R.

| R | C3, nodi rigidi [kNm] | C24 vento, travi incernierate [kN] | travi incernierate divise (C27 con vento) [kN] |
|---|---|---|---|
| 10⁶ | 1,3·10⁻⁵ | 6,3·10⁻⁶ | 1,6–1,8·10⁻⁶ |
| 10⁷ | 1,3·10⁻⁶ | 6,6–7,0·10⁻⁷ | 1,9·10⁻⁶ |
| 10⁸ (in uso) | 5–10·10⁻⁸ | 4,8·10⁻⁷ (Fortran) – 1,3·10⁻⁵ (riferimento) | 3,4–9,6·10⁻⁵ |
| 10⁹ | 5–7·10⁻⁷ | 4–5·10⁻⁵ | 1,5–5,8·10⁻⁴ |

(Per ogni R: valore del riferimento Python e del Fortran; dove sono vicini è indicato l'intervallo.)

Lettura:
- Nei telai a nodi rigidi l'ottimo è intorno a 10⁸.
- Con le aste incernierate agli estremi l'arrotondamento prevale già da 2·10⁷. La regola lega EA alla rigidezza flessionale 12EI/L³ della stessa asta, ma in un'asta incernierata la flessione non entra nella matrice: il rapporto con la rigidezza effettiva del telaio diventa molto più grande.
- Fra 2·10⁷ e 5·10⁷ lo scarto sulle travi divise è irregolare (8·10⁻⁶–3·10⁻⁵ kN). Nessun valore unico è ottimo per tutte le strutture.

**Decisione**: R resta 10⁸. Il caso peggiore misurato è 10⁻⁴ kN su forze di 5–10 kN, cioè 10⁻⁵ relativo, senza effetto sui valori di progetto. Il limite dichiarato diventa «10⁻⁸ relativo nei telai a nodi rigidi, fino a 10⁻⁵ con aste incernierate agli estremi».

Possibile miglioramento, non fatto: un R più basso, intorno a 10⁷, per le aste con cerniere, oppure vincoli esatti di inestensibilità. Va valutato solo se servisse più precisione. Il confronto completo Fortran/riferimento (tolleranza 10⁻⁶ relativa) non è adatto a queste strutture, per questo C27 è stato preparato senza vento.

**Aste incernierate, R ridotto (Elisa, Ottavia, Carla, 21/11)**: le aste con almeno una cerniera (`rz_i` o `rz_j`) e deformabilità assiale trascurata usano ora R = 10⁶ (`RAPPORTO_ASSIALE_CERNIERE`, nel convertitore e nel riferimento); le altre restano a 10⁸. Vento sul telaio a travi incernierate, scarto massimo sulle grandezze con soluzione esatta:

| | prima (R = 10⁸ per tutte) | dopo (10⁶ per le incernierate) |
|---|---|---|
| C24, riferimento / Fortran | 1,3·10⁻⁵ / 4,8·10⁻⁷ kN | 6,3·10⁻⁶ / 6,3·10⁻⁶ kN |
| travi divise (C27), riferimento / Fortran | 3,4·10⁻⁵ / 9,6·10⁻⁵ kN | 1,8·10⁻⁶ / 1,6·10⁻⁶ kN |
| differenza tra i due solutori, C24 / travi divise | 1,3·10⁻⁵ / 6,2·10⁻⁵ kN | 8·10⁻⁹ / 2,9·10⁻⁷ kN |

Il caso peggiore migliora di un ordine di grandezza e i due solutori tornano a concordare entro la tolleranza del confronto completo. Per questo C32 contiene il vento escluso da C27, C30 e C31. Banda contro piena: il 21/11 era stato indicato uno scarto massimo di 1,2·10⁻¹⁰ m, ma la misura era stata fatta prima di aggiungere C32. Su C1–C33 lo scarto massimo è 1,5·10⁻⁸ m, nel caso W di C32, con spostamenti di 0,47 m: 3·10⁻⁸ relativo. Seguono C30 (1,8·10⁻⁹) e C27 (8,4·10⁻¹⁰). Per C24 1,2·10⁻¹⁰, prima 1,5·10⁻⁹. Lo studio `studio_area_fittizia.py` varia solo R delle aste senza cerniere. Il limite dichiarato diventa 10⁻⁸ relativo nei telai a nodi rigidi e circa 10⁻⁶ con aste incernierate.

**Formato d'uscita (Ottavia, Paola, 13/11, D25)**: i numeri sono scritti con `es25.16e3`, cioè esponente sempre a tre cifre (`1.0000000000000000E+000`). Con `es24.16` gfortran ometteva la «E» per esponenti oltre 99, e il convertitore non leggeva il file. Banda contro piena su C1–C26 invariata (scarto massimo 1,5·10⁻⁹ m su C24).

**Compilazione (Ottavia, 12/11)**: `build.sh` con GNU Fortran 13.3.0 in 2,9 s su una macchina appena avviata. Rimane un solo avviso, `-Wcompare-reals`, per un confronto di uguaglianza tra numeri reali. È voluto, ma va ricontrollato alla prossima revisione del solutore. C1–C25 superati con il binario appena compilato.

**Compilazione (Ottavia, 28/11)**: su un contenitore nuovo gfortran va installato (`apt-get install gfortran`, GNU Fortran 13.3.0). `build.sh` richiede 1,0 s; il 26/11 era stato misurato 3,8 s a freddo. Gli avvisi `-Wcompare-reals` sono **due**, non uno come scritto il 12/11, ed esistono entrambi dal 31/10:
- riga 165, `ced(a,k) /= 0`: un cedimento nullo nel file significa «componente non imposta». Il confronto esatto con zero è corretto, perché il valore è letto dal file e non calcolato;
- riga 504, `fct /= 0` (eliminazione di Gauss del percorso a matrice piena): salta le righe con coefficiente già nullo. È solo un risparmio di operazioni, e un valore piccolo ma non nullo dà comunque il risultato corretto.

Nessuno dei due è un difetto. Con il binario appena compilato C1–C38 sono superati nei tre percorsi; D25 (esponente a tre cifre) è verificato da `test_esponente_a_tre_cifre`. Scarto banda/piena su C1–C38 (misura del 26/11): massimo 1,5·10⁻⁸ m su C32 (vento), poi C30 (1,8·10⁻⁹) e C27 (8,4·10⁻¹⁰); negli altri casi resta sotto 10⁻¹⁰.

**Prossimi passi** vincolari (C11), P-Delta. Le combinazioni sono calcolate dal servizio per sovrapposizione.

## Prestazioni (Ottavia, 29/10/2026)

`python3 04-FORTRAN-SOLVER/prova_prestazioni.py` — telai regolari, campate da 6 m, piani da 3,5 m, matrice piena:

| Telaio | Nodi | Aste | Gradi di libertà | Tempo |
|---|---|---|---|---|
| 1 × 10 | 22 | 30 | 66 | 0,005 s |
| 5 × 20 | 126 | 220 | 378 | 0,012 s |
| 10 × 40 | 451 | 840 | 1353 | 0,11 s |
| 12 × 50 | 663 | 1250 | 1989 | 0,23 s |

In tutti i casi la somma delle reazioni verticali coincide con il carico applicato. Il tempo cresce circa con il cubo dei gradi di libertà e la memoria con il quadrato (tre matrici piene). Il servizio accetta quindi al massimo 1000 nodi (circa 216 MB, meno di 1 s); il limite si alzerà con la matrice a banda.

## Matrice a banda (Elisa, Ottavia, 30/10/2026)

Il sistema K·u = F sui soli gradi di libertà liberi si risolve con la fattorizzazione di Cholesky in forma a banda: K = Uᵀ·U, con memoria n·(b+1) e tempo proporzionale a n·b², dove b è la semibanda. La semibanda dipende dalla numerazione dei nodi: con la numerazione per piani dei telai regolari vale circa 3·(campate + 2). Il convertitore scrive i nodi nell'ordine di Cuthill-McKee inverso, quindi la semibanda resta piccola anche per modelli disegnati a mano: su un telaio 20 × 100 con nodi mescolati passa da 6203 a 71. Se un file scritto a mano richiede più di 5·10⁷ termini di banda (400 MB), il solutore si ferma con il messaggio «semibanda troppo grande». Un pivot non positivo, o minore di 10⁻¹² volte il massimo termine diagonale, segnala una struttura labile con lo stesso messaggio della v0.1. Le reazioni si ricavano sommando ai nodi le forze d'estremità delle aste, così non serve conservare la matrice completa.

| Telaio | Nodi | Aste | Gradi di libertà | Banda | Matrice piena | Scarto relativo |
|---|---|---|---|---|---|---|
| 1 × 10 | 22 | 30 | 66 | 0,004 s | 0,004 s | 5·10⁻¹⁴ |
| 5 × 20 | 126 | 220 | 378 | 0,006 s | 0,007 s | 2·10⁻¹³ |
| 10 × 40 | 451 | 840 | 1353 | 0,012 s | 0,125 s | 2·10⁻¹² |
| 12 × 50 | 663 | 1250 | 1989 | 0,029 s | 0,350 s | 6·10⁻¹³ |
| 20 × 100 | 2121 | 4100 | 6363 | 0,106 s | — | — |
| 30 × 150 | 4681 | 9150 | 14 043 | 0,260 s | — | — |

**Ripetizione con la v0.3** (Elisa, Ottavia, 02/11), nell'ordine dei nodi di Cuthill-McKee:

| Telaio | gdl | Banda | Piena | Scarto |
|---|---|---|---|---|
| 10 × 40 | 1353 | 0,019 s | 0,080 s | 5·10⁻¹⁴ |
| 12 × 50 | 1989 | 0,020 s | 0,183 s | 2·10⁻¹² |
| 20 × 100 | 6363 | 0,103 s | — | — |
| 30 × 150 | 14 043 | 0,458 s | — | — |

L'equilibrio verticale è esatto in tutti i casi. I tempi variano di un fattore fino a 2 da un'esecuzione all'altra, per il carico della macchina di prova. La v0.3 non cambia il costo della soluzione: trapezi e cedimenti agiscono solo sul secondo membro.

Lo scarto relativo è quello tra gli spostamenti dei due metodi. In tutti i casi la somma delle reazioni verticali coincide con il carico. Il percorso completo del servizio (convertitore compreso) sul telaio 30 × 150 richiede 0,5 s e produce 3,4 MB di risultati. Il servizio accetta ora fino a 5000 nodi e 10 000 aste. Il limite pratico diventa la vista 3D del navigatore, non provata oltre qualche centinaio di aste.

**Sovrapposizione con cedimenti (Carla, 29/11)**: `prova_sovrapposizione.py` costruisce per ogni combinazione un unico caso con carichi, cedimenti e distorsioni termiche già moltiplicati per i coefficienti. Lo fa risolvere al Fortran e confronta il risultato con la somma dei casi calcolata dal servizio (`converti.combina`). Le 9 combinazioni di C1–C38 coincidono: scarto relativo massimo 2,1·10⁻⁹ (C32), dovuto all'area fittizia delle travi incernierate. Quattro di queste combinazioni contengono cedimenti (C26, C30, C31, C32). C34 è esclusa perché il peso proprio non si scala. Prova negativa: togliendo i cedimenti dal caso unico, le quattro combinazioni con cedimenti falliscono. La prova è anche in `test_app.py`.

**Combinazioni sintetiche (Carla, 30/11)**: la prova di sovrapposizione aggiunge a ogni modello una combinazione «SINT» di tutti i suoi casi senza peso proprio, con coefficienti 1,3 · 1,5 · 0,9 · 1,2 a rotazione. Le combinazioni provate passano da 9 a 47 e coincidono tutte; 14 contengono cedimenti (C11, C16, C21, C25, C26, C29, C30, C31, C32, C35).
- **Soglia di nullo**: sotto 10⁻⁹ una grandezza è considerata nulla. Sulle strutture isostatiche con cedimento o ΔT (C15, C16, C18, C19, C21) reazioni e sollecitazioni valgono circa 10⁻¹⁴, e il solo scarto relativo dava cinque falsi errori. Non erano difetti del solutore.
- **Prove negative**: togliendo i cedimenti dal caso unico falliscono tutte le 14 combinazioni che li contengono. Sommando i cedimenti senza moltiplicarli per il coefficiente ne falliscono 13: passa solo C26 SLU1, che ha coefficiente 1 sul cedimento e per questo non poteva rilevare l'errore. Per questo servono le combinazioni sintetiche.

**Peso proprio e copertura (Carla, 01/12)**: nella prova di sovrapposizione il peso proprio non è più escluso. Nel caso unico diventa, asta per asta, un carico uniforme q = −f·γ·A verso −y globale, come nell'interfaccia. Risultati:
- le combinazioni provate sono 48, compresa C34 SLU1, e coincidono tutte;
- la prova controlla anche che il solutore applichi il peso proprio come γ·A;
- prova negativa: con il peso proprio non moltiplicato per il coefficiente, le due combinazioni di C34 falliscono (scarto 23 %);
- la prova ora indica quali funzioni dello schema compaiono nelle combinazioni superate. Sono 32 su 32, compresi trapezi parziali, molle kx, ky e kr, cerniere e carichi locali delle aste inclinate (C34–C38).

**Due configurazioni di compilazione (Ottavia, 12/12, punto 9)**: `build.sh` produce due binari dallo stesso sorgente.
- `bin/telaio2d` (prova) mantiene `-fcheck=bounds` e resta il predefinito per prove, servizio e interfaccia.
- `bin/telaio2d_rilascio` è compilato senza controllo dei limiti.

Verifiche del binario di rilascio (`TELAIO2D_BIN=…/telaio2d_rilascio`):
- `verifica_casi.py --fortran`: C1–C47 superati;
- `prova_equilibrio.py --fortran`: 91 casi e combinazioni su 91;
- `prova_prestazioni.py`: stessi scarti e stesse somme delle reazioni.

| Telaio | gdl | Prova [s] | Rilascio [s] |
|---|---|---|---|
| 12×50 (banda) | 1989 | 0,030 | 0,019 |
| 12×50 (matrice piena) | 1989 | 0,258 | 0,188 |
| 20×100 (banda) | 6363 | 0,092 | 0,106 |
| 30×150 (banda) | 14043 | 0,320 | 0,238 |

Il guadagno è modesto, circa il 25 % sui modelli più grandi, e dentro il rumore della misura su 20×100. Un solo passaggio, quindi le cifre sono indicative. Con tempi sotto il mezzo secondo anche a 14 000 gradi di libertà, il controllo dei limiti costa poco. **Raccomandazione**: il servizio resta sul binario di prova, che intercetta un indice fuori dai limiti invece di produrre risultati sbagliati in silenzio. Il binario di rilascio va usato solo se un modello reale ne dimostra il bisogno.

Compilazione del 12/12: 6,6 s per i due binari; solo i due avvisi `-Wcompare-reals` voluti (righe 165 e 504).

**Compilazione separata (Ottavia, 13/12)**: con la macchina già avviata, `./build.sh prova` richiede 1,08 s e `./build.sh rilascio` 0,91 s. Il 12/12 erano 6,6 s per entrambi, alla prima compilazione su un contenitore nuovo. Ogni configurazione dà gli stessi due avvisi `-Wcompare-reals` voluti. Dimensioni: 55 136 byte il binario di prova, 38 520 byte quello di rilascio. Il 13/12 l'intera catena (C1–C47 nei tre percorsi, equilibrio 91 su 91, 46 prove del servizio, 62 combinazioni, 17 scenari) è stata superata anche con il binario di rilascio, senza differenze.

## Esempio d'uso completo (Elisa, 16/12)

Caso C2: mensola HE 200 A, L = 3 m, incastrata nel nodo 1, forza di 10 kN verso il basso in punta. Il file d'ingresso è quello che scrive il convertitore (`converti.scrivi_input(modello, "Q")`):

```
TELAIO2D 1
NODI 2
2 3 0
1 0 0
ASTE 1
1 1 2 210000000.0 0.005383 3.692e-05 0 0
VINCOLI 1
1 1 1 1 0.0 0.0 0.0
CARICHI_NODALI 1
2 0.0 -10.0 0.0
CARICHI_ASTE 0
FINE
```

Da notare:
- i nodi sono scritti nell'ordine di Cuthill-McKee inverso (prima il 2, poi l'1), quindi vanno letti per identificativo;
- l'asta riporta E [kN/m²], A [m²], I [m⁴] e i due indicatori di cerniera;
- il vincolo riporta ux uy rz impediti (1 1 1) e le tre rigidezze delle molle, qui nulle.

Esecuzione: `bin/telaio2d ingresso.txt uscita.txt`, codice d'uscita 0. Uscita:

```
SPOSTAMENTI 2
2   0.0000000000000000E+000  -1.1608110199659486E-002  -5.8040550998297432E-003
1   0.0000000000000000E+000   0.0000000000000000E+000   0.0000000000000000E+000
REAZIONI 1
1   0.0000000000000000E+000   9.9999999999999929E+000   2.9999999999999964E+001
ESTREMITA 1
1   0.0000000000000000E+000   9.9999999999999929E+000   2.9999999999999964E+001   0.0000000000000000E+000  -9.9999999999999929E+000  -1.4210854715202004E-014
ROTAZIONI_ASTE 1
1   0.0000000000000000E+000  -5.8040550998297432E-003
FINE
```

Confronto con la soluzione a mano (`06-TESTING/casi/C2_mensola.atteso.json`):
- reazioni del nodo 1: Ry = P = 10 kN, Mz = PL = 30 kNm;
- forze d'estremità locali dell'asta (`ESTREMITA`, f1…f6 agenti sull'asta): M_i = +30 e M_j ≈ 0; nella convenzione dei diagrammi il convertitore le rende come M(0) = −30 kNm, fibre superiori tese;
- freccia in punta: PL³/3EI = 10·27/(3·210·10⁶·3,692·10⁻⁵) = 0,011608 m, uguale al valore di `SPOSTAMENTI`;
- rotazione in punta: PL²/2EI = 0,005804 rad.

I residui di 10⁻¹⁴ sono arrotondamenti.

## Vincoli parziali: pattini, carrello orizzontale, sola rotazione impedita (Elisa, 17/12)

Ogni riga della sezione `VINCOLI` porta tre indicatori (ux, uy, rz: 1 impedito, 0 libero) e tre rigidezze di molla. Il solutore non distingue «tipi» di vincolo: ogni grado di libertà con indicatore 1 è tolto dalle incognite e ne nasce una reazione; quelli con indicatore 0 restano incogniti (con la molla, se c'è). Pattini, carrelli e la sola rotazione impedita sono quindi solo combinazioni diverse degli stessi indicatori; i nomi li assegnano `copertura.py` e il pannello dell'interfaccia.

Righe reali scritte dal convertitore (16–17/12):

C49, trave tra due pattini:
```
VINCOLI 2
1 1 0 1 0.0 0.0 0.0
2 0 1 1 0.0 0.0 0.0
```
nodo 1: ux e rz impediti (pattino con uy libero); nodo 2: uy e rz impediti (pattino con ux libero).

C50, telaio a L:
```
VINCOLI 3
1 1 1 0 0.0 0.0 0.0
2 1 0 0 0.0 0.0 0.0
3 0 0 1 0.0 0.0 0.0
```
nodo 1: cerniera (ux, uy); nodo 2: carrello con il solo ux impedito; nodo 3: sola rotazione impedita. Nel nodo 3 nasce solo la reazione Mz, che in C50 è il momento iperstatico X = 30,26 kNm.

**Labilità**: se gli indicatori non bastano a impedire i moti rigidi, la matrice ridotta è singolare. Il solutore termina con «matrice singolare: struttura labile o vincoli insufficienti», che il servizio restituisce con il codice 422. Verificato il 15/12 su C49: senza le due rotazioni impedite la trave è labile, con una sola resta isostatica.

## Carichi d'asta su un'asta inclinata: come arrivano al solutore (Elisa, 18/12)

Il solutore riceve i carichi d'asta **già in componenti locali** (wx lungo l'asta, wy normale). La scomposizione la fa il convertitore, con c = cos α e s = sen α dell'asta:
- globale_x → (q·c, −q·s);
- globale_y → (q·s, q·c);
- locale_y → (0, q).

Righe reali di C51 (mensola da (0; 0) a (3; 4), c = 0,6, s = 0,8). Formato: `asta tipo wx wy a` per uniformi (1) e concentrati (2); `asta 3 wxi wyi a wxj wyj b` per i trapezi.

Caso A (direzioni globali):
```
CARICHI_ASTE 5
1 1 1.2 -1.6 0.0
1 1 -2.4000000000000004 -1.7999999999999998 0.0
1 2 3.0 -4.0 4.0
1 2 -4.800000000000001 -3.5999999999999996 4.0
1 3 0.6 -0.8 3.0 1.7999999999999998 -2.4000000000000004 5.0
```
Caso B (direzione locale y):
```
CARICHI_ASTE 3
1 1 0.0 -2.0 0.0
1 2 0.0 4.0 4.0
1 3 0.0 2.0 3.0 0.0 0.0 5.0
```

Lettura delle righe:
- l'uniforme globale_x +2 kN/m diventa wx = 2·0,6 = 1,2 e wy = −2·0,8 = −1,6;
- l'uniforme globale_y −3 kN/m diventa wx = −3·0,8 = −2,4 e wy = −3·0,6 = −1,8;
- i carichi locale_y passano invariati in wy.

Un errore di questa scomposizione (segno, seno al posto del coseno) cambierebbe la risultante. Lo rilevano sia `prova_equilibrio.py` sia i valori a mano di C51–C53, ricavati con la sola statica.

## Colonna e asta percorsa al contrario: C52 e C53 (Elisa, 19/12)

Le stesse regole di scomposizione della sezione precedente, sui due casi limite dell'orientamento.

**C52, colonna da (0; 0) a (0; 4)**: c = 0, s = 1, quindi globale_x → (0, −q) e globale_y → (q, 0). Un carico orizzontale diventa **normale** all'asta, uno verticale diventa **assiale**.

Caso A:
```
CARICHI_ASTE 6
1 1 0.0 -3.0 0.0
1 1 -2.0 -0.0 0.0
1 2 0.0 -6.0 3.0
1 2 -5.0 -0.0 3.0
1 3 0.0 -2.0 2.0 0.0 -4.0 4.0
1 3 -1.0 -0.0 2.0 -3.0 -0.0 4.0
```
Caso B (locale_y):
```
CARICHI_ASTE 3
1 1 0.0 -1.5 0.0
1 2 0.0 4.0 3.0
1 3 0.0 0.0 2.5 0.0 2.0 4.0
```
L'uniforme globale_x +3 kN/m compare come wy = −3: l'asse y locale della colonna che sale punta verso −x, quindi un carico verso +x è negativo in locale.

**C53, mensola da (6; 0) a (0; 0)**: c = −1, s = 0, quindi globale_x → (−q, 0). Un carico verso +x è assiale e diretto verso il nodo i, cioè di compressione per una mensola incastrata in i.

Caso A:
```
CARICHI_ASTE 3
1 1 -2.0 -0.0 0.0
1 2 -4.0 -0.0 4.0
1 3 -1.0 -0.0 3.0 -3.0 -0.0 6.0
```
Caso B (locale_y):
```
CARICHI_ASTE 3
1 1 0.0 -2.0 0.0
1 2 0.0 5.0 4.0
1 3 0.0 0.0 3.0 0.0 3.0 6.0
```

Gli zeri con segno (`-0.0`) sono il prodotto di un valore negativo per uno zero esatto: c e s sono ricavati dalle coordinate, che qui danno 0 senza arrotondamenti. Il solutore li legge come zero. I valori a mano di C52 (Rx1 = −24,5 kN, N(2) = −13 kN) e di C53 (N(3) = −16 kN, compressione) confermano i segni.

