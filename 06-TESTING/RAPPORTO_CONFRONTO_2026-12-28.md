# Rapporto di confronto del solutore — 28/12/2026

**Autrice**: Silvia (laboratorio di regressione) · sostituisce il rapporto del 26/12; il 27/12 non è stato prodotto

**Calcolo**: telaio2d v0.4, **binario di rilascio** (`TELAIO2D_BIN`), con il convertitore v0.5; schema v1.2.

**Tolleranze**:
- valori attesi: 0,5 % relativa, minimo 1·10⁻⁶ assoluto;
- confronto completo con il riferimento: 1·10⁻⁶ relativa, per identificativo.

| Caso | Valori attesi (servizio) | Scostamenti Fortran / riferimento | Scostamenti servizio / riferimento |
|---|---|---|---|
| C1 Trave appoggiata, carico uniforme | 6 superati, 0 non superati | 0 | 0 |
| C2 Mensola, carico in punta | 5 superati, 0 non superati | 0 | 0 |
| C3 Portale incastrato, forza orizzontale | 7 superati, 0 non superati | 0 | 0 |
| C4 Portale incastrato, carico uniforme sul traverso | 6 superati, 0 non superati | 0 | 0 |
| C5 Telaio a due piani | 3 superati, 0 non superati | 0 | 0 |
| C6 Trave Gerber, carico uniforme | 9 superati, 0 non superati | 0 | 0 |
| C7 Trave appoggiata, carico concentrato fuori mezzeria | 5 superati, 0 non superati | 0 | 0 |
| C8 Trave appoggiata con molla in mezzeria | 4 superati, 0 non superati | 0 | 0 |
| C9 Portale a tre cerniere con molla al piede | 7 superati, 0 non superati | 0 | 0 |
| C10 Trave appoggiata, combinazione SLU di due casi | 3 superati, 0 non superati | 0 | 0 |
| C11 Trave continua, cedimento dell'appoggio centrale | 6 superati, 0 non superati | 0 | 0 |
| C12 Trave appoggiata, carico trapezoidale parziale | 5 superati, 0 non superati | 0 | 0 |
| C13 Trave incastrata, carico triangolare | 4 superati, 0 non superati | 0 | 0 |
| C14 Trave incastrata, distorsioni termiche | 6 superati, 0 non superati | 0 | 0 |
| C15 Asta inclinata, carico verticale parziale | 6 superati, 0 non superati | 0 | 0 |
| C16 Trave Gerber, cedimento dell'appoggio | 6 superati, 0 non superati | 0 | 0 |
| C17 Asta inclinata, carico parziale normale all'asta | 6 superati, 0 non superati | 0 | 0 |
| C18 Trave appoggiata, ΔT a farfalla | 5 superati, 0 non superati | 0 | 0 |
| C19 Trave Gerber, ΔT a farfalla sulla mensola | 6 superati, 0 non superati | 0 | 0 |
| C20 Trave Gerber, trapezio parziale sul tratto appoggiato | 6 superati, 0 non superati | 0 | 0 |
| C21 Asta inclinata, trapezio verticale e cedimento | 5 superati, 0 non superati | 0 | 0 |
| C22 Trave Gerber su molla, trapezio parziale | 5 superati, 0 non superati | 0 | 0 |
| C23 Trave incastrata, combinazione di carico triangolare e distorsione termica | 5 superati, 0 non superati | 0 | 0 |
| C24 Telaio a due piani a travi incernierate, combinazione di carichi verticali e vento | 8 superati, 0 non superati | 0 | 0 |
| C25 Portale a tre cerniere, trapezio parziale e cedimento | 8 superati, 0 non superati | 0 | 0 |
| C26 Trave continua, combinazione di carico uniforme e cedimento | 5 superati, 0 non superati | 0 | 0 |
| C27 Telaio a due piani a travi incernierate, combinazione di carichi verticali, vento e ΔT a farfalla | 6 superati, 0 non superati | 0 | 0 |
| C28 Portale asimmetrico a tre cerniere, carichi misti | 8 superati, 0 non superati | 0 | 0 |
| C29 Telaio a due piani a travi incernierate, trapezio e cedimento | 7 superati, 0 non superati | 0 | 0 |
| C30 Telaio a tre piani a travi incernierate, carichi misti combinati con il vento | 8 superati, 0 non superati | 0 | 0 |
| C31 Telaio a tre piani a travi incernierate, carichi misti e ΔT | 5 superati, 0 non superati | 0 | 0 |
| C32 Telaio a tre piani a travi incernierate, carichi misti, ΔT e vento | 6 superati, 0 non superati | 0 | 0 |
| C33 Portale con traverso incernierato da un solo lato, assiale rigida | 7 superati, 0 non superati | 0 | 0 |
| C34 Mensola, peso proprio e momento nodale | 4 superati, 0 non superati | 0 | 0 |
| C35 Trave doppiamente incastrata, cedimenti rz e ux | 5 superati, 0 non superati | 0 | 0 |
| C36 Mensola su molle orizzontale e rotazionale | 6 superati, 0 non superati | 0 | 0 |
| C37 Mensola inclinata, carichi locali e orizzontali | 4 superati, 0 non superati | 0 | 0 |
| C38 Trave incastrata e a pattino, carico uniforme | 4 superati, 0 non superati | 0 | 0 |
| C39 Mensola su tre molle, senza vincoli rigidi | 11 superati, 0 non superati | 0 | 0 |
| C40 Trave incastrata e a pattino con scorrimento assiale | 8 superati, 0 non superati | 0 | 0 |
| C41 Mensola con la rotazione impedita in punta | 7 superati, 0 non superati | 0 | 0 |
| C42 Trave con incastro cedevole (cerniera e molla rotazionale) e carrello | 7 superati, 0 non superati | 0 | 0 |
| C43 Colonna a mensola, carichi assiali, orizzontali e locali | 7 superati, 0 non superati | 0 | 0 |
| C44 Falda inclinata, carichi verticali e orizzontali globali | 5 superati, 0 non superati | 0 | 0 |
| C45 Trave appoggiata, carichi assiali e in direzione locale | 7 superati, 0 non superati | 0 | 0 |
| C46 Colonna a mensola, trapezi e forza normale all'asta | 7 superati, 0 non superati | 0 | 0 |
| C47 Trave appoggiata percorsa da destra a sinistra, carico locale e trapezio assiale | 7 superati, 0 non superati | 0 | 0 |
| C48 Mensola inclinata, peso proprio e cedimenti dell'incastro | 8 superati, 0 non superati | 0 | 0 |
| C49 Trave tra due pattini | 7 superati, 0 non superati | 0 | 0 |
| C50 Telaio a L con carrello orizzontale e rotazione impedita in punta | 8 superati, 0 non superati | 0 | 0 |
| C51 Mensola inclinata, carichi globali e locali | 5 superati, 0 non superati | 0 | 0 |
| C52 Colonna a mensola, carichi globali e locali | 5 superati, 0 non superati | 0 | 0 |
| C53 Mensola orizzontale percorsa da destra a sinistra, carichi assiali e locali | 5 superati, 0 non superati | 0 | 0 |

**Novità del 28/12**
- **Il 27/12 l'esecuzione si è interrotta** dopo la copia dell'archivio, perché la sessione è stata trasferita in un nuovo contenitore. Il rapporto del 27/12 non esiste.
- **Nuovo contenitore**: gfortran 13.3.0 reinstallato; dipendenze del servizio installate dalle versioni fissate in `requirements.txt` (FastAPI 0.162.0). L'avviso di deprecazione di Starlette, comparso il 23/12, non c'è più: dipendeva dalle versioni più recenti presenti nel contenitore precedente, non dal codice.
- C1–C53 nei tre percorsi, con il binario di rilascio: 321 valori attesi, 0 non superati; nessun «✗» nelle tre uscite. Le uscite del 26/12 stavano nella cartella temporanea e sono andate perse, quindi oggi non c'è il confronto riga per riga con il giorno prima.
- Equilibrio globale 107 su 107; sovrapposizione 73 su 73 (34 funzioni su 34); README del solutore 10 blocchi su 10.
- Nuova prova `prova_massimi_m.py`: massimi di |M| dell'interfaccia su 242 aste, entro lo 0,5 % del riferimento campionato su 2001 punti.

**Altre prove**: `test_app.py` 49; `prove_modifica.mjs` 8 e `prove_risultati.mjs` 23; `esegui_scenari.py` 17 su 17. Le 66 schermate di due esecuzioni consecutive sono identiche (`confronta_schermate.js`); con il 26/12 non si confrontano, perché quelle schermate sono andate perse con il contenitore.
