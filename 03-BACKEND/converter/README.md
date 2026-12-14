# Convertitore JSON ↔ solutore Fortran (Paola)

`converti.py` legge un modello conforme a `01-ARCHITETTURA/DATA_SCHEMA.json`, scrive il file di ingresso del solutore, lo esegue e restituisce il blocco `risultati` dello schema (spostamenti, reazioni, N-V-M lungo le aste).

    python3 converti.py ../../06-TESTING/casi/C4_portale_carico_uniforme.json

Il solutore si compila con `04-FORTRAN-SOLVER/build.sh`; il percorso si può cambiare con la variabile `TELAIO2D_BIN`.

## Interfaccia con il servizio (concordata con Natalia, 28/10/2026)

- `risultati(modello, caso)` → blocco `risultati` dello schema per un caso di carico
- `combina(modello, combinazione)` → risultati di una combinazione per sovrapposizione lineare
- La chiamata al solutore è nel modulo di Ottavia `04-FORTRAN-SOLVER/esegui.py`
- Dal 30/10 i risultati contengono anche `rotazioni_aste` (asta, phi_i, phi_j), cioè le rotazioni d'estremità delle aste. Alla cerniera interna sono diverse da quella del nodo (D8). Le combinazioni le sommano come gli altri risultati.
- Dal 03/11 (schema v1.2): le `carichi_termici` del caso diventano carichi di tipo 4 con NT = E·A·α·ΔTu e MT = E·I·α·ΔTg/h. Questi valori sono calcolati nel convertitore perché richiedono dati di materiale e sezione che il file del solutore non contiene. Le distorsioni non aggiungono termini ai diagrammi lungo l'asta, perché agiscono solo sulle forze d'estremità.
- Dal 31/10 (schema v1.1): i carichi `distribuito_trapezio` diventano carichi di tipo 3 del solutore e i `cedimenti` del caso la sezione `CEDIMENTI`. I diagrammi N, V, M tengono conto del trapezio con la regola di Simpson, che per un carico lineare è esatta.
- Dal 30/10 i nodi sono scritti per il solutore nell'ordine di Cuthill-McKee inverso (`ordine_nodi`), che riduce la semibanda della matrice. Spostamenti e reazioni sono poi rimessi nell'ordine del modello.
  - Telaio 20 × 100 con nodi mescolati: semibanda da 6203 a 71 gradi di libertà.
  - Verificato su C1–C10 (casi C9 e C10 compresi), su identificativi non consecutivi e su modelli disegnati a mano.

## Campi in dubbio

- **Ordine dei risultati**: spostamenti e reazioni escono nell'ordine dei nodi del modello. Vanno letti per identificativo, non per posizione.
- **Peso proprio**: è convertito in carico uniforme verticale γ·A per unità di lunghezza dell'asta; sulle aste inclinate agisce sulla lunghezza reale, non sulla proiezione orizzontale.
- **Carico concentrato all'estremità di un'asta**: è accettato (a = 0 o a = L) ma è preferibile applicarlo come carico nodale.
- **Deformabilità assiale trascurata**: area di calcolo A_c = max(A, R·12I/L²), cioè rigidezza assiale EA_c/L pari a R volte la flessionale 12EI/L³ della stessa asta. R = 10⁸ (`RAPPORTO_ASSIALE`), 10⁶ per le aste con una cerniera (`RAPPORTO_ASSIALE_CERNIERE`, punto 79). La regola vale dal 07/11 (v0.5, punto 46); prima l'area era moltiplicata per 10⁶. *Corretto il 13/12 (Paola): fino a questa data il README riportava ancora la regola vecchia.* Il riferimento Python usa lo stesso rapporto (`test_rapporto_assiale_uguale`). L'errore residuo rispetto alla soluzione rigida esatta è circa 1e-5 kN sulle aste incernierate (punto 8 della revisione).

## Funzioni dello schema tradotte (Paola, 13/12)

| Funzione dello schema | Come la scrive il convertitore per il solutore |
|---|---|
| carichi d'asta `globale_x`, `globale_y`, `locale_y` | componenti locali (wx, wy) con c = cos α, s = sen α dell'asta: globale_y → (q·s, q·c), globale_x → (q·c, −q·s), locale_y → (0, q). Con l'asta percorsa da destra a sinistra (C47) c = −1, quindi locale_y positivo agisce verso il basso |
| uniforme, concentrato, trapezio | tipi 1, 2 e 3 del solutore; a e b misurati dal nodo_i lungo l'asta |
| peso proprio | uniforme globale_y q = −γ·A su ogni asta, per unità di lunghezza reale |
| distorsioni termiche | tipo 4 con NT = E·A·α·ΔTu e MT = E·I·α·ΔTg/h, calcolati qui perché il file del solutore non contiene α e h |
| cedimenti | sezione `CEDIMENTI` (ux, uy, rz) |
| vincoli e molle | per ogni vincolo: tre indicatori (ux, uy, rz) e le rigidezze kx, ky, kr; una componente può essere impedita e avere anche una molla, e in quel caso il servizio dà un avviso |
| cerniere interne | indicatori rz_i e rz_j dell'asta |
| deformabilità assiale trascurata | area di calcolo A_c (vedi «Campi in dubbio») |

**Copertura**: tutte le 34 funzioni dello schema e le 27 combinazioni di carico (tipo, direzione e orientamento dell'asta) sono usate da almeno un caso (`06-TESTING/casi/copertura.py`). C1–C47 passano per il convertitore nei percorsi `--fortran` e `--api` con 0 scostamenti dal riferimento Python. Dal 12/12 la prova `prova_equilibrio.py --fortran` controlla l'equilibrio globale di tutti i 91 casi e combinazioni. Il 13/12 tutto è stato superato anche con il binario di rilascio.

**Punto 154, chiuso il 14/12**: con la rigidezza assiale infinita `carichi_locali` calcolava NT con A × 10⁶, regola anteriore al 07/11. Ora il convertitore rifiuta un ΔT uniforme con la rigidezza assiale infinita, con lo stesso messaggio del servizio (`ValueError`); il ΔT a farfalla resta ammesso (C27). Prova: `test_convertitore_rifiuta_dtu_con_assiale_rigida`.

