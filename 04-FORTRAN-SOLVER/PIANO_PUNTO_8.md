# Punto 8: rigidezza assiale infinita esatta — valutazione e proposta (Elisa, Ottavia, Marisa, 21/12/2026)

## Il problema

Con `deformabilita_assiale: false` il convertitore non impone un vincolo cinematico. Usa un'area di calcolo A_c = max(A, R·12I/L²), con R = 10⁸ (10⁶ per le aste con una cerniera; punti 46 e 79). È un metodo di penalità: la soluzione tende a quella esatta per R → ∞, ma un R troppo grande peggiora il condizionamento della matrice. Il punto 8 della revisione (28/10) chiede il vincolo esatto.

## Quanto vale l'errore oggi

Misura del 21/12, con il binario di prova, sui 9 casi con la rigidezza assiale trascurata (C3, C4, C24, C27, C29–C33). Su 60 valori a mano:

| Grandezza | Scarto relativo massimo | Scarto assoluto |
|---|---|---|
| \|M\| piede destro di C33 | 2,7·10⁻⁷ | 6·10⁻⁶ kNm su 22,27 kNm |
| Rx nodo 1 di C32 | 2,1·10⁻⁷ | 2,8·10⁻⁶ kN su 13,5 kN |
| Rx nodo 1 di C24 | 2,1·10⁻⁷ | 3,9·10⁻⁶ kN su 18,75 kN |

L'equilibrio globale di tutti i casi è entro 10⁻⁶ della scala dei carichi (`prova_equilibrio.py`). La tolleranza delle verifiche è lo 0,5 %, cioè 5·10⁻³: l'errore attuale è circa 20 000 volte più piccolo.

## Le strade possibili

| Metodo | Che cosa richiede nel solutore | Rischi |
|---|---|---|
| **A. Eliminazione dei gradi di libertà** (master-slave): per ogni asta rigida, la componente dello spostamento lungo l'asse del nodo j è legata a quella del nodo i | una matrice di trasformazione T, con K* = Tᵀ K T. Con catene e maglie chiuse (portali, telai a più piani) i vincoli non sono indipendenti: servono una scelta dei gradi di libertà indipendenti (ad esempio con una fattorizzazione QR dei vincoli) e il ricalcolo della banda | il più lavoro, circa 3–5 giorni con le prove; cambia la numerazione dei gradi di libertà, su cui poggia la matrice a banda |
| **B. Moltiplicatori di Lagrange** | sistema aumentato [K Cᵀ; C 0], non più definito positivo | la fattorizzazione di Cholesky a banda non vale più: serve un altro risolutore (LDLᵀ con pivot) |
| **C. Penalità attuale, regolata** (come oggi) | nulla | errore già misurato in 10⁻⁷ |

## Raccomandazione

**Non fare il lavoro ora, e chiudere il punto 8 come «accettato con limite documentato».** Le ragioni:
- l'errore misurato è di sette ordini di grandezza sotto la precisione utile di un calcolo strutturale;
- le strade A e B toccano il cuore del solutore (numerazione, banda, fattorizzazione), che oggi supera 321 valori a mano, 107 equilibri e 73 sovrapposizioni senza scostamenti;
- il beneficio sarebbe solo formale, mentre il rischio di regressione è concreto.

Il punto andrebbe riaperto se:
- un modello reale desse avvisi di condizionamento o risultati instabili con la penalità (oggi nessun caso);
- si volessero aste rigide anche in flessione (corpi rigidi, nodi di dimensione finita): lì un vincolo cinematico vero sarebbe comunque necessario, e la strada A diventerebbe il lavoro giusto.

**Decisione di Marco**: accettare la raccomandazione e chiudere il punto 8, oppure pianificare la strada A, con 3–5 giorni di lavoro stimati, da verificare con le prove esistenti.
