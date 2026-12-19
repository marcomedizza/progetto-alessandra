# Casi di prova con soluzione nota

**Data**: 26/10/2026 (C1–C5), 27/10/2026 (C6–C8), 28/10/2026 (C9), 29/10/2026 (C10), 31/10/2026 (C11–C13) · **Schema**: `01-ARCHITETTURA/DATA_SCHEMA.json` v1.0; C11–C13 v1.1
**Da controllare**: Marco (i valori attesi sono la base di verifica del solutore Fortran)

| Caso | Modello | Verifica | Valori attesi principali |
|---|---|---|---|
| C1 | Trave appoggiata IPE 300, L = 6 m, q = 10 kN/m | formule chiuse | R = 30 kN; M = qL²/8 = 45,00 kNm; f = 5qL⁴/384EI = 9,617 mm |
| C2 | Mensola HE 200 A, L = 3 m, P = 10 kN in punta | formule chiuse | M incastro = −30,00 kNm; f = PL³/3EI = 11,608 mm |
| C3 | Portale incastrato, h = 4 m, L = 6 m, H = 20 kN | formule chiuse, k = (Ib/L)/(Ic/h) = 1,509 | M piede = 21,99 kNm; M testa = 18,01 kNm; Rx = −10 kN per colonna |
| C4 | Stesso portale, q = 30 kN/m sul traverso | metodo delle rotazioni | M angolo = 51,30 kNm; M mezzeria = 83,70 kNm; M piede = 25,65 kNm; spinta = 19,24 kN |
| C5 | Telaio a due piani, una campata, q = 25 kN/m, H = 10 + 15 kN | equilibrio globale + valori numerici | ΣRy = 300 kN; ΣRx = −25 kN; momento risultante nullo |
| C6 | Trave Gerber IPE 300: incastro, cerniera interna a 4 m, appoggio a 6 m, q = 10 kN/m | statica (isostatica) | R1 = 50 kN; M incastro = −120,0 kNm; M cerniera = 0; M tratto appoggiato = 5,00 kNm; R3 = 10 kN |
| C7 | Trave appoggiata IPE 300, L = 6 m, P = 20 kN a 2 m | formule chiuse | R1 = 13,33 kN; R2 = 6,67 kN; M = Pab/L = 26,67 kNm |
| C8 | Trave appoggiata IPE 300, L = 6 m, q = 10 kN/m, molla ky = 1000 kN/m in mezzeria | congruenza | forza nella molla = 7,654 kN; freccia = 7,65 mm; M mezzeria = 33,52 kNm |
| C10 | Trave appoggiata IPE 300, L = 6 m: G2 q = 10 kN/m, Q P = 20 kN a 2 m; combinazione SLU 1,3·G2 + 1,5·Q | formule chiuse + sovrapposizione | R1 = 59 kN; R2 = 49 kN; M sotto il carico = 92 kNm |
| C11 | Trave continua su tre appoggi (2 × 6 m), cedimento dell'appoggio centrale δ = 10 mm (v1.1) | formule chiuse | RB = −4,874 kN; RA = RC = 2,437 kN; MB = 14,62 kNm; φA = −2,50 mrad |
| C12 | Trave appoggiata L = 6 m, trapezio da 10 kN/m in x = 1 m a 20 kN/m in x = 4 m (v1.1) | statica | R1 = 25 kN; R2 = 20 kN; M(1) = 25,00; M(3) = 50,56; M(4) = 40,00 kNm |
| C13 | Trave incastrata L = 6 m, carico triangolare da 0 a 20 kN/m (v1.1) | formule chiuse | RA = 3qL/20 = 18 kN; RB = 7qL/20 = 42 kN; MA = −qL²/30 = −24; MB = −qL²/20 = −36 kNm |
| C15 | Asta inclinata (0; 0)–(4; 3), cerniera e carrello, q = 10 kN/m verticale da 1 a 4 m lungo l'asta (v1.1) | statica | R1 = R2 = 15 kN; Rx = 0; M(2,5) = 21,0 kNm; N(0) = −9 kN; N(5) = +9 kN |
| C16 | Geometria di C6, nessun carico, cedimento di 10 mm dell'appoggio (v1.1) | isostatica | reazioni e momenti nulli; cerniera ferma; tratto 4–6 ruota di −δ/2 = −5 mrad |
| C17 | Geometria di C15, q = 10 kN/m normale all'asta (locale_y) da 1 a 4 m (v1.1, punto 32) | statica | Rx1 = −18 kN; Ry1 = 5,25 kN; Ry2 = 18,75 kN; M(2,5) = 26,25 kNm; N = +11,25 kN costante |
| C14 | Trave incastrata L = 6 m, ΔT uniforme +20 °C e a farfalla +10 °C (v1.2) | formule chiuse | N = −EAαΔTu = −271,2 kN; M = −EIαΔTg/h = −7,02 kNm costante; Rx1 = +271,2 kN |
| C18 | Trave appoggiata L = 6 m, ΔT a farfalla +10 °C (v1.2) | formule chiuse | nessuna reazione; uy(3) = −κL²/8 = −1,80 mm; φ = ∓κL/2 = ∓1,20 mrad |
| C19 | Geometria di C6, ΔT a farfalla +10 °C sulla mensola con cerniera in j (v1.2, punto 41) | isostatica | nessuna sollecitazione; uy cerniera = κa²/2 = +3,20 mm; φ mensola = κa = +1,60 mrad; tratto 4–6 −1,60 mrad |
| C20 | Geometria di C6, trapezio da 10 a 20 kN/m tra 0,5 e 2,0 m del tratto appoggiato (v1.1) | statica | R3 = 15,0 kN; R1 = 7,5 kN; M incastro = −30,0 kNm; M a 1 m dalla cerniera = 6,11 kNm; cerniera −9,12 mm |
| C21 | Geometria di C15, trapezio verticale da 10 a 20 kN/m tra 1 e 4 m lungo l'asta, cedimento del carrello di 10 mm (v1.1) | statica | R1 = 21 kN; R2 = 24 kN; Rx = 0; M(2,5) = 31,5 kNm; uy carrello = −10 mm |
| C22 | C20 con molla ky = 2000 kN/m al posto dell'appoggio a 6 m (v1.1) | isostatica | R3 = 15,0 kN (molla); R1 = 7,5 kN; M incastro 30,0 kNm; molla −7,5 mm; cerniera −9,12 mm |
| C33 | portale HE 200 A / IPE 300, h = 4 m, L = 6 m, traverso incastrato a sinistra e incernierato a destra, assiale rigida; H = 20 kN (v1.0) | iperstatica (metodo delle rotazioni) | Δ = 15,32 mm; rz = −2,695 mrad; M colonna sinistra 23,64 / 34,09 kNm; traverso 23,64 kNm; colonna destra al piede 22,27 kNm |
| C32 | C31 con il vento: caso W 5, 10, 15 kN ai piani; combinazione 1,3·G + 1,5·Q + 0,9·W + 0,9·T (v1.2) | iperstatica (soluzione esatta) | Ry come C31; Rx = −13,5 kN per piede; M piede 110,25 kNm; M colonna al 1° piano 63,0 kNm |
| C31 | C30 con la trave del 2° piano divisa in mezzeria (nodo 9) e caso T: ΔT a farfalla +20 °C su quella trave; combinazione 1,3·G + 1,5·Q + 0,9·T (v1.2) | iperstatica (soluzione esatta) | reazioni come C30; M 2° piano 117 kNm; freccia in mezzeria −34,74 mm |
| C30 | telaio a tre piani, colonne HE 200 A incastrate, travi IPE 300 incernierate agli estremi, assiale rigida; G: 40 kN a 2 m (1° piano), 20 kN/m (2°), trapezio 10→30 kN/m (3°), cedimento 10 mm del piede destro; Q: 15 kN/m in copertura; combinazione 1,3·G + 1,5·Q (v1.1) | iperstatica (soluzione esatta) | Ry = 245,17 e 253,83 kN; colonne senza flessione; M travi 69,33, 117,0 e 218,25 kNm; testa colonna destra −13 mm |
| C29 | telaio di C24; trapezio 10→30 kN/m sulla trave del primo piano; cedimento di 10 mm del piede destro (v1.1) | iperstatica (soluzione esatta) | Ry = 50 e 70 kN; Rx = 0; colonne senza flessione; M trave in x = 3 m 90,0 kNm, massimo 90,62 kNm in x = 3,24 m; testa della colonna destra −10 mm |
| C28 | portale asimmetrico a tre cerniere IPE 300, piedi A (0; 0) e B (8; 2), traverso a quota 5 con cerniera a 3 m; H = 12 kN in testa a sinistra, vento 4 kN/m sulla colonna sinistra, P = 30 kN sul traverso a 6 m (v1.0) | isostatica | VA = −0,882 kN; VB = 30,882 kN; HA = −10,529 kN; HB = −21,471 kN; M testa colonna destra 64,41 kNm; M sotto P e in testa a sinistra 2,647 kNm |
| C27 | telaio di C24 con travi divise in mezzeria; G: q = 25 kN/m; T: ΔT a farfalla +20 °C sulle travi; combinazione 1,3·G + 0,9·T (v1.2) | iperstatica (soluzione esatta) | Ry = 195 kN; Rx = 0; colonne senza flessione; M travi 146,25 kNm; freccia in mezzeria −34,49 mm |
| C26 | trave continua IPE 300 su tre appoggi, campate da 6 m; G: q = 20 kN/m; D: cedimento di 10 mm dell'appoggio centrale; combinazione 1,3·G + 1,0·D (v1.1) | iperstatica | R1 = R3 = 60,94 kN; R2 = 190,13 kN; M appoggio centrale −102,38 kNm; uy2 = −10 mm |
| C25 | portale a tre cerniere IPE 300, h = 4 m, L = 6 m, cerniera in mezzeria del traverso; trapezio 10→20 kN/m sulla metà sinistra; cedimento di 10 mm del piede destro (v1.1) | isostatica | VA = 32,5, VB = 12,5 kN; HA = −HB = 9,375 kN; M agli angoli 37,5 kNm; M a 1,5 m 1,875 kNm; reazioni invariate dal cedimento |
| C24 | telaio a due piani, colonne HE 200 A incastrate, travi IPE 300 incernierate agli estremi, deformabilità assiale trascurata; G: q = 25 kN/m, W: 10 e 15 kN; combinazione 1,3·G + 1,5·W | iperstatica (soluzione esatta per simmetria) | Ry = 195 kN e Rx = −18,75 kN per piede; M piede 105 kNm; M colonna al primo piano 39,375 kNm; M travi 146,25 kNm |
| C23 | trave incastrata IPE 300, L = 6 m: caso G triangolare 0–20 kN/m (C13), caso T con ΔTu 20 °C e ΔTg 10 °C (C14), combinazione 1,3·G + 0,9·T (v1.2) | iperstatica | Ry = 23,4 e 54,6 kN; M = −37,52 e −53,12 kNm; N = −244,08 kN |
| C9 | Portale a tre cerniere (cerniera in mezzeria del traverso), piede destro su molla verticale ky = 5000 kN/m, H = 20 kN | statica (isostatica) + molla | Ry4 = 13,33 kN; Rx1 = Rx4 = −10 kN; M testa colonna = 40,00 kNm; abbassamento della molla = 2,67 mm |

Materiale: acciaio, E = 210 000 MPa = 2,10·10⁸ kN/m². Profili: IPE 300 (A = 53,81 cm², I = 8356 cm⁴), HE 200 A (A = 53,83 cm², I = 3692 cm⁴), valori da sagomario da ricontrollare sulla tabella del produttore.

C3 e C4 trascurano la deformabilità assiale (`deformabilita_assiale: false`), come le formule usate. Con aste assialmente deformabili il momento al piede di C3 diventa 22,06 e 21,95 kNm, con differenze dello 0,3 % e asimmetria dovuta all'accorciamento delle colonne.

C5 non ha una soluzione chiusa semplice per la ripartizione interna. I valori in `C5_telaio_due_piani.riferimento.json` sono del risolutore di riferimento e vanno confermati con un programma commerciale (ModeSt).

## Valori da controllare per la revisione di Marco (Valentina, 30/10/2026)

Passaggi a mano dei casi C6–C10. EI dell'IPE 300 = 2,1·10⁸ × 8356·10⁻⁸ = 17 547,6 kNm².

**C6 · trave Gerber** (incastro in 0, cerniera interna in 4 m, appoggio in 6 m, q = 10 kN/m)
1. Tratto appoggiato 4–6, isostatico: R3 = q·2/2 = 10 kN; forza trasmessa alla cerniera Rs = 10 kN; M in x = 5 = q·2²/8 = 5,00 kNm.
2. Mensola 0–4 con q e Rs in punta: R1 = 10·4 + 10 = 50 kN; M incastro = −(10·4²/2 + 10·4) = −120,0 kNm.
3. Spostamenti (aggiunti il 30/10 per D8):
   - abbassamento della cerniera v2 = q·4⁴/(8EI) + Rs·4³/(3EI) = 533,33/EI = 30,39 mm;
   - rotazione della mensola alla cerniera = −(q·4³/(6EI) + Rs·4²/(2EI)) = −186,67/EI = −10,64 mrad;
   - rotazione del tratto appoggiato alla cerniera = v2/2 − q·2³/(24EI) = 15,01 mrad.

**C7 · trave appoggiata, P = 20 kN a 2 m** (L = 6 m)
R1 = P·b/L = 20·4/6 = 13,33 kN; R2 = 20·2/6 = 6,67 kN; M sotto il carico = P·a·b/L = 20·2·4/6 = 26,67 kNm.

**C8 · trave appoggiata con molla in mezzeria** (q = 10 kN/m, ky = 1000 kN/m)
1. Freccia senza molla: δ0 = 5qL⁴/(384EI) = 9,617 mm.
2. Cedevolezza della trave in mezzeria: f = L³/(48EI) = 0,2565 mm/kN.
3. Congruenza: X·(f + 1/ky) = δ0, quindi X = 9,617/(0,2565 + 1,000) = 7,654 kN; freccia = X/ky = 7,65 mm.
4. M in mezzeria = qL²/8 − X·L/4 = 45,00 − 11,48 = 33,52 kNm.

**C9 · portale a tre cerniere, molla verticale al piede destro** (h = 4 m, L = 6 m, H = 20 kN in testa)
1. Equilibrio alla rotazione attorno al piede sinistro: Ry4 = H·h/L = 20·4/6 = 13,33 kN; Ry1 = −13,33 kN.
2. Cerniera in mezzeria del traverso: il momento delle forze di destra attorno a essa è nullo, quindi Rx4·h = −Ry4·L/2, cioè Rx4 = −10 kN; Rx1 = −20 + 10 = −10 kN.
3. M in testa alla colonna = |Rx|·h = 40,00 kNm; abbassamento della molla = 13,33/5000 = 2,67 mm.

La molla non cambia le reazioni, perché la struttura resta isostatica.

**C10 · combinazione SLU su trave appoggiata** (G2: q = 10 kN/m; Q: P = 20 kN a 2 m; 1,3·G2 + 1,5·Q)
- G2: R1 = R2 = 30 kN; M in x = 2 = q·x·(L − x)/2 = 40 kNm.
- Q: R1 = 13,33 kN; R2 = 6,67 kN; M in x = 2 = 26,67 kNm.
- Combinazione:
  - R1 = 1,3·30 + 1,5·13,33 = 59,0 kN;
  - R2 = 1,3·30 + 1,5·6,67 = 49,0 kN;
  - M = 1,3·40 + 1,5·26,67 = 92,0 kNm.

## C11 · cedimento vincolare (preparato il 30/10, calcolato dal 31/10)

Trave continua su tre appoggi, IPE 300, due campate da 6 m, nessun carico, cedimento dell'appoggio centrale δ = 10 mm verso il basso.

Soluzione a mano: la reazione dell'appoggio centrale equivale alla forza che, in mezzeria di una trave appoggiata lunga 2L = 12 m, produce la freccia δ.
1. F = 48·EI·δ/(2L)³ = 48 × 17 547,6 × 0,010/1728 = 4,874 kN, diretta verso il basso: è l'appoggio che trattiene la trave.
2. Reazioni: RB = −4,874 kN; RA = RC = +2,437 kN.
3. Momento sull'appoggio centrale: |MB| = F·2L/4 = 14,62 kNm, con fibre tese in basso.

Dal 31/10 il caso è nei file JSON (schema v1.1, solutore v0.3). Si aggiunge anche la rotazione in A: φA = −F·(2L)²/(16EI) = −2,50 mrad.

## C12 · trapezio parziale (Daniela, 31/10)

Trave appoggiata, L = 6 m; carico verso il basso da q1 = 10 kN/m in a = 1 m a q2 = 20 kN/m in b = 4 m.
1. Risultante W = (b − a)·(q1 + q2)/2 = 3 × 30/2 = 45 kN.
2. Baricentro xg = a + (b − a)·(q1 + 2q2)/(3(q1 + q2)) = 1 + 3 × 50/90 = 2,667 m.
3. Reazioni: R2 = W·xg/L = 20,00 kN; R1 = 25,00 kN.
4. Momenti:
   - M(1) = R1·1 = 25,00 kNm;
   - M(4) = R2·2 = 40,00 kNm;
   - M(3), con t = 2: M = R1·3 − (q1·t²/2 + (q2 − q1)/3·t³/6) = 75 − (20 + 4,444) = 50,56 kNm.

Il massimo cade in x = 2,899 m e vale 50,64 kNm: non è un punto del diagramma a 7 punti.

## C13 · carico triangolare su trave incastrata (Daniela, 31/10)

Trave incastrata alle due estremità, L = 6 m, carico da 0 in x = 0 a q = 20 kN/m in x = 6 m. Formule tabellate:
- MA = qL²/30 = 24 kNm e MB = qL²/20 = 36 kNm, con fibre tese in alto (M = −24 e −36);
- RA = 3qL/20 = 18 kN e RB = 7qL/20 = 42 kN.

Verifica di equilibrio: RA + RB = qL/2 = 60 kN.

## C15 · carico parziale su asta inclinata (Daniela, 02/11)

Asta da (0; 0) a (4; 3), quindi L = 5 m, cos α = 0,8 e sin α = 0,6. Cerniera al piede, carrello in testa (solo uy impedito). Carico verticale q = 10 kN/m per metro d'asta, da s = 1 a s = 4 m.
1. W = q·3 = 30 kN; baricentro in s = 2,5 m, cioè x = 2,0 m.
2. Reazioni: R2 = 30 × 2/4 = 15 kN; R1 = 15 kN; nessuna reazione orizzontale, perché carichi e carrello sono verticali.
3. Componenti locali del carico: trasversale q·cos α = 8 kN/m, assiale q·sin α = 6 kN/m verso il piede.
4. M(2,5) = R1·cos α·2,5 − 8 × 1,5²/2 = 30 − 9 = 21,0 kNm. Con la proiezione orizzontale si ottiene lo stesso valore: 15 × 2 − 12,5 × 1,2²/2 = 21,0.
5. Sforzo normale: N(0) = −R1·sin α = −9 kN (compressione); N(5) = +R2·sin α = +9 kN; la differenza vale 6 × 3 = 18 kN.

## C16 · cedimento su struttura con cerniera (Silvia e Carla, 02/11)

Stessa geometria di C6, senza carichi; l'appoggio a 6 m cede di δ = 10 mm.
- La struttura è isostatica, quindi il cedimento non produce reazioni né sollecitazioni.
- La mensola resta indeformata (cerniera ferma, rotazione della mensola nulla).
- Il tratto 4–6 ruota rigidamente attorno alla cerniera di −δ/2 = −5 mrad.

Il caso controlla insieme cerniera interna, rotazioni d'estremità e cedimenti.

## C17 · carico normale all'asta inclinata (Daniela, 03/11)

Geometria e vincoli di C15; carico q = 10 kN/m perpendicolare all'asta, verso −y locale, cioè (sin α; −cos α) = (0,6; −0,8), da s = 1 a s = 4 m.
1. Risultante W = 30 kN, con componenti (18; −24) kN, applicata in s = 2,5 m, cioè nel punto (2; 1,5).
2. Momento attorno al piede: 4·R2 + (2 × (−24) − 1,5 × 18) = 0, quindi R2 = 75/4 = 18,75 kN.
3. Reazioni al piede: R1y = 24 − 18,75 = 5,25 kN; R1x = −18 kN.
4. Componente trasversale di R1: T1 = 18 × 0,6 + 5,25 × 0,8 = 15 kN. M(2,5) = 15 × 2,5 − 10 × 1,5²/2 = 26,25 kNm.
5. Sforzo normale costante, perché il carico non ha componente assiale: N = −(R1x·cos α + R1y·sin α) = −(−14,4 + 3,15) = +11,25 kN (trazione).

## C14 e C18 · distorsioni termiche (Valentina, 03/11)

Acciaio α = 1,2·10⁻⁵ /°C, IPE 300 con h = 0,300 m, EA = 1,130·10⁶ kN, EI = 17 547,6 kNm².

**C14, trave incastrata, ΔTu = +20 °C, ΔTg = +10 °C**
- Dilatazione impedita: N = −EA·α·ΔTu = −1,130·10⁶ × 1,2·10⁻⁵ × 20 = −271,2 kN (compressione). Gli incastri spingono verso l'interno: Rx1 = +271,2 kN, Rx2 = −271,2 kN.
- Curvatura impedita: κ = α·ΔTg/h = 1,2·10⁻⁵ × 10/0,3 = 4,0·10⁻⁴ 1/m. M = −EI·κ = −7,02 kNm costante, fibre tese in alto.

**C18, trave appoggiata, ΔTg = +10 °C**
- Struttura isostatica: nessuna reazione e nessun momento.
- Il lato inferiore, più caldo, si allunga e diventa il lato convesso: la trave si inflette verso il basso con v(x) = κ·x·(x − L)/2.
- v(3) = −κL²/8 = −4·10⁻⁴ × 36/8 = −1,80 mm; φ(0) = −κL/2 = −1,20 mrad; φ(6) = +1,20 mrad.

## C19 · cerniera interna e ΔT a farfalla (Valentina e Daniela, 04/11)

Geometria di C6; ΔTg = +10 °C (lato inferiore più caldo) solo sulla mensola 0–4 m, che ha la cerniera all'estremità j. κ = α·ΔTg/h = 4,0·10⁻⁴ 1/m.
- La struttura è isostatica: la distorsione non produce reazioni né momenti.
- Mensola: curvatura libera senza momento, quindi v(x) = κx²/2. Il lato inferiore, più lungo, rende la mensola concava verso l'alto e la punta sale: v(4) = 4·10⁻⁴ × 16/2 = +3,20 mm. Rotazione alla cerniera φ = κ·4 = +1,60 mrad.
- Tratto 4–6: ruota rigidamente attorno all'appoggio, φ = −3,20/2000 = −1,60 mrad. La rotazione è discontinua alla cerniera: +1,60 sulla mensola, −1,60 sul tratto appoggiato.

Il caso controlla che la condensazione statica della cerniera tratti anche le forze d'incastro termiche (punto 41 della revisione).

## C20 · trapezio parziale con cerniera interna (Daniela e Valentina, 05/11)

Geometria di C6. Sul tratto appoggiato 4–6 m c'è un carico verso il basso da q1 = 10 kN/m a q2 = 20 kN/m, tra a = 0,5 e b = 2,0 m dal nodo 2, cioè dalla cerniera.
1. Risultante W = 1,5 × 15 = 22,5 kN.
2. Baricentro xg = 0,5 + 1,5 × (10 + 40)/(3 × 30) = 1,333 m dalla cerniera.
3. Tratto appoggiato: R3 = 22,5 × 1,333/2 = 15,0 kN; forza trasmessa dalla cerniera Rs = 7,5 kN.
4. Mensola caricata in punta da Rs:
   - R1 = 7,5 kN;
   - M incastro = −7,5 × 4 = −30,0 kNm;
   - abbassamento della cerniera = Rs·4³/(3EI) = 7,5 × 64/(3 × 17 547,6) = 9,12 mm.
5. Momento a 1 m dalla cerniera, con t = 0,5: M = 7,5 × 1 − (10 × 0,5²/2 + 10/1,5 × 0,5³/6) = 7,5 − 1,389 = 6,11 kNm.

## C21 · trapezio su asta inclinata con cedimento (Daniela e Valentina, 08/11)

Geometria e vincoli di C15: asta da (0; 0) a (4; 3), cos α = 0,8. Carico verticale da q1 = 10 a q2 = 20 kN/m per metro d'asta, tra s = 1 e s = 4 m; il carrello in testa cede di δ = 10 mm.
1. W = 3 × 15 = 45 kN.
2. Baricentro lungo l'asta: sg = 1 + 3 × 50/90 = 2,667 m, cioè x = 2,133 m.
3. Reazioni: R2 = 45 × 2,133/4 = 24,0 kN; R1 = 21,0 kN; nessuna reazione orizzontale.
4. Momento in s = 2,5, con t = 1,5:
   - componente trasversale di R1: 21 × 0,8 = 16,8 kN;
   - carico trasversale: 0,8 × (10 × 1,5²/2 + 10/3 × 1,5³/6) = 0,8 × 13,125 = 10,5 kNm;
   - M = 16,8 × 2,5 − 10,5 = 31,5 kNm.
5. La struttura è isostatica, quindi il cedimento non cambia reazioni né momenti: compare solo come spostamento imposto, uy del carrello = −10 mm.

Il caso unisce asta inclinata, trapezio e cedimento, già provati separatamente in C15, C12 e C16.

## C22 · trapezio, cerniera e molla (Daniela e Valentina, 09/11)

C20 con l'appoggio a 6 m sostituito da una molla verticale ky = 2000 kN/m. La struttura resta isostatica: la molla sostituisce un vincolo senza aggiungerne. Reazioni e sollecitazioni sono quindi quelle di C20: R3 = 15,0 kN, Rs = 7,5 kN, M incastro 30,0 kNm.
- La molla si abbassa di R3/ky = 15/2000 = 7,5 mm.
- La cerniera si abbassa come in C20, perché la mensola porta lo stesso carico in punta: −9,12 mm.
- Il tratto 4–6 ha la stessa curvatura di C20, più una rotazione rigida diversa.

## C23 · combinazione di carico triangolare e distorsione termica (Daniela e Valentina, 10/11)

Primo caso che combina un carico con una distorsione termica. Il servizio somma i risultati dei casi G e T con i coefficienti 1,3 e 0,9.
- Caso G (come C13): MA = −qL²/30 = −24 kNm, MB = −qL²/20 = −36 kNm, RA = 3qL/20 = 18 kN, RB = 7qL/20 = 42 kN.
- Caso T (come C14): N = −E·A·α·ΔTu = −271,2 kN; M = −E·I·α·ΔTg/h = −7,02 kNm costante; nessuna reazione verticale.
- Combinazione: Ry = 1,3·18 = 23,4 kN e 1,3·42 = 54,6 kN; M = 1,3·(−24) + 0,9·(−7,02) = −37,52 kNm e 1,3·(−36) + 0,9·(−7,02) = −53,12 kNm; N = 0,9·(−271,2) = −244,08 kN.

**Coefficienti**: 0,9 = 1,5·ψ0 con ψ0 = 0,6 per le variazioni termiche (NTC 2018, tab. 2.5.I; valore citato a memoria, da ricontrollare sul testo). Vale per la temperatura come azione di accompagnamento. In C23 la temperatura è l'unica azione variabile, quindi in una combinazione normativa sarebbe l'azione principale con γ = 1,5. Il caso prova la sovrapposizione con coefficienti diversi tra loro, non la scelta normativa dei coefficienti.

## C24 · telaio a due piani a travi incernierate, combinazione (Daniela e Valentina, 11/11)

Telaio con le travi incernierate a entrambe le estremità e deformabilità assiale trascurata. Le travi sono bielle rigide tra due mensole uguali, quindi la soluzione è esatta senza risolvere il telaio.
- **Caso G** (q = 25 kN/m sulle due travi): ogni trave è appoggiata, M = qL²/8 = 112,5 kNm. Ogni colonna riceve qL/2 = 75 kN per piano, senza flessione, perché le cerniere non trasmettono momento. Ry = 150 kN per piede.
- **Caso W** (10 kN al primo piano, 15 kN al secondo): le bielle rigide impongono lo stesso spostamento orizzontale alle due mensole. Essendo uguali, ciascuna porta metà di ogni forza: 5 e 7,5 kN.
  - Rx = −12,5 kN per piede.
  - M al piede = 5·3,5 + 7,5·7 = 70 kNm.
  - M della colonna al primo piano = 7,5·3,5 = 26,25 kNm.
  - Nessuna reazione verticale.
  - Le travi sono compresse, perché portano alla colonna destra metà della forza di piano: 5 kN al primo piano, 7,5 kN al secondo.
- **Combinazione 1,3·G + 1,5·W**:
  - Ry = 195 kN;
  - Rx = −18,75 kN;
  - M piede = 105 kNm;
  - M colonna al primo piano = 39,375 kNm;
  - M travi = 146,25 kNm;
  - N colonna destra al piede = −195 kN;
  - N travi = 7,5 e 11,25 kN.

**Coefficienti**: 1,3 per i permanenti non strutturali e 1,5 per il vento come azione principale. È lo stesso schema dell'esempio di riferimento `ESEMPIO_PORTALE_2D.json`. Con G2 non compiutamente definiti le NTC prevedono 1,5 (tab. 2.6.I, citata a memoria, da ricontrollare sul testo), quindi anche qui i coefficienti servono a provare la sovrapposizione e non sono una scelta di progetto.

**Controllo nell'interfaccia** (11/11): reazioni, |M|, |V| e |N| per asta coincidono con i valori sopra.

## C25 · portale a tre cerniere, trapezio parziale e cedimento (Daniela e Valentina, 12/11)

Unisce cerniera interna, trapezio e cedimento, provati finora a coppie (C16, C20, C21, C22). La struttura è isostatica: appoggi fissi ai piedi A (0; 0) e B (6; 0), cerniera C (3; 4) in mezzeria del traverso.
1. Risultante del trapezio sulla metà sinistra (qi = 10, qj = 20 kN/m, a = 3 m): F = (10 + 20)/2 · 3 = 45 kN, a xF = 3·(10 + 40)/(3·30) = 1,667 m dal nodo 2.
2. Rotazione attorno ad A: VB · 6 = 45 · 1,667, quindi VB = 12,5 kN e VA = 32,5 kN.
3. M = 0 in C per la parte destra (colonna e mezza trave scariche): 3 · VB + 4 · HB = 0, quindi HB = −9,375 kN e HA = +9,375 kN.
4. Momenti agli angoli: HA · h = 37,5 kNm su entrambe le colonne.
5. Nel traverso, con x dal nodo 2: M(x) = VA·x − HA·h − (qi·x²/2 + (qj − qi)/a · x³/6). In x = 1,5 m vale 48,75 − 37,5 − 13,125 = −1,875 kNm; in x = 3 m vale 97,5 − 37,5 − 60 = 0, come deve alla cerniera.
6. Il cedimento di 10 mm del piede destro non cambia reazioni né sollecitazioni, perché la struttura è isostatica: dà solo un moto rigido. La prova del servizio `test_tre_cerniere_cedimento_isostatico` lo controlla confrontando il calcolo con e senza cedimento.

## C26 · trave continua, combinazione di carico uniforme e cedimento (Daniela e Valentina, 13/11)

È la prima combinazione che contiene un caso di soli cedimenti. Il solutore e il servizio sommano anche gli spostamenti impressi con il loro coefficiente.
- **Caso G** (q = 20 kN/m, L = 6 m): R1 = R3 = 3qL/8 = 45 kN; R2 = 10qL/8 = 150 kN; M2 = −qL²/8 = −90 kNm.
- **Caso D** (δ = 10 mm all'appoggio centrale): togliendo l'appoggio centrale resta una trave appoggiata di luce 2L. Il cedimento equivale a una forza P in mezzeria con δ = P(2L)³/(48EI), quindi P = 6EIδ/L³.
  - Con EI = 2,1·10⁸ · 8356·10⁻⁸ = 17 548 kNm²: P = 6 · 17 548 · 0,01 / 216 = 4,874 kN.
  - La forza tira la trave verso il basso: R2 = −4,874 kN, R1 = R3 = +2,437 kN, M2 = +PL/2 = +14,62 kNm.
- **Combinazione 1,3·G + 1,0·D**:
  - R1 = R3 = 58,5 + 2,437 = 60,94 kN;
  - R2 = 195 − 4,874 = 190,13 kN;
  - M2 = −117 + 14,62 = −102,38 kNm;
  - uy2 = −10 mm.

**Coefficiente 1,0 sul cedimento**: scelto per provare la sovrapposizione. Il coefficiente normativo per le distorsioni impresse non è stato controllato sul testo delle NTC.

## C27 · telaio a travi incernierate, carichi verticali e ΔT a farfalla (Daniela e Valentina, 14/11)

È il telaio di C24, con le travi divise in mezzeria (nodi 7 e 8) per leggere la freccia. Le cerniere restano agli estremi delle travi.
- **Caso G**: travi appoggiate, M = qL²/8 = 112,5 kNm. Le colonne, assialmente rigide e senza flessione, non si accorciano, quindi gli estremi delle travi restano fermi. Freccia in mezzeria −5qL⁴/(384EI) = −5·25·6⁴/(384·17 548) = −24,04 mm.
- **Caso T** (ΔTg = +20 °C, lato inferiore più caldo): κ = α·ΔTg/h = 1,2·10⁻⁵·20/0,30 = 8·10⁻⁴ 1/m.
  - Le fibre inferiori si allungano e la trave si incurva verso il basso: freccia −κL²/8 = −3,60 mm, nello stesso verso di C18.
  - Le travi sono isostatiche, quindi non nascono reazioni né sollecitazioni.
- **Combinazione 1,3·G + 0,9·T**: freccia 1,3·(−24,04) + 0,9·(−3,60) = −34,49 mm; M travi 146,25 kNm; Ry = 195 kN.

Nella prima stesura il segno del caso T era sbagliato (freccia verso l'alto): l'ha mostrato il confronto con il calcolo, e il caso atteso è stato corretto.

**Perché il vento di C24 non c'è**: con le travi divise e la deformabilità assiale trascurata, nel caso W entrambi i solutori si scostano dai valori esatti di circa 10⁻⁵ in senso relativo (3·10⁻⁵ kN il riferimento, 1·10⁻⁴ kN il Fortran), oltre la tolleranza 10⁻⁶ del confronto completo. È un limite dell'area fittizia, punto 79 della revisione.

## C28 · portale asimmetrico a tre cerniere, carichi misti (Daniela e Valentina, 16/11)

Primo caso con piedi a quote diverse e tre tipi di carico insieme: forza nodale, carico distribuito orizzontale su una colonna e forza concentrata sul traverso. La struttura è isostatica: A (0; 0), D (0; 5), cerniera C (3; 5), E (8; 5), B (8; 2).
1. Rotazione attorno ad A, antioraria positiva. Il vento ha risultante 4·5 = 20 kN a quota 2,5: 8·VB − 2·HB − 5·12 − 2,5·20 − 6·30 = 0, cioè 8·VB − 2·HB = 290.
2. M = 0 in C per la parte destra (traverso CE con P, colonna EB): (8 − 3)·VB − (2 − 5)·HB − (6 − 3)·30 = 0, cioè 5·VB + 3·HB = 90.
3. Soluzione: VB = 1050/34 = 30,882 kN; HB = (90 − 5·VB)/3 = −21,471 kN.
4. Equilibrio: HA = −(12 + 20) − HB = −10,529 kN; VA = 30 − VB = −0,882 kN. La reazione verticale in A è verso il basso: il vento e la forza H tendono a sollevare il piede sinistro.
5. Momenti:
   - testa della colonna destra: |3·HB| = 64,41 kNm;
   - traverso sotto P: |2·VB + 3·HB| = 2,647 kNm;
   - testa della colonna sinistra: |5·HA + 2,5·20| = 2,647 kNm. È uguale al precedente perché tra D e P il traverso è scarico e passa per la cerniera, quindi il momento è lineare con zero in C, a 3 m da D e da P;
   - massimo nella colonna sinistra: dove il taglio si annulla, y = 10,529/4 = 2,63 m, vale 10,529·2,63 − 4·2,63²/2 = 13,86 kNm.

## C29 · telaio a travi incernierate, trapezio e cedimento (Daniela e Valentina, 17/11)

Telaio di C24 con un solo caso: trapezio verticale da 10 a 30 kN/m sull'intera trave del primo piano e cedimento di 10 mm del piede destro.
- **Trapezio**: la trave incernierata agli estremi è appoggiata.
  - Rs = L(2qi + qj)/6 = 6·50/6 = 50 kN; Rd = L(qi + 2qj)/6 = 6·70/6 = 70 kN.
  - M(x) = Rs·x − qi·x²/2 − (qj − qi)·x³/(6L). In x = 3 m vale 150 − 45 − 15 = 90,0 kNm.
  - Il massimo è dove V = 50 − 10x − (20/12)x² = 0, cioè x = 3,244 m, e vale 90,62 kNm.
- **Colonne**: ricevono Rs e Rd senza momento, perché le cerniere non lo trasmettono. N al piede: −50 e −70 kN; nessuna reazione orizzontale.
- **Cedimento**: con le colonne assialmente rigide la colonna destra si abbassa rigidamente di 10 mm e le travi ruotano senza deformarsi. Non nascono sollecitazioni; la testa della colonna destra scende di 10 mm.

Il valore in x = 3 m è controllato da `verifica_casi.py`. Il massimo a 3,24 m è quello che l'interfaccia scrive sull'etichetta dal 17/11 (punto 85).

## C30 · telaio a tre piani a travi incernierate, carichi misti combinati (Daniela e Valentina, 18/11)

Tre piani, una campata, travi incernierate agli estremi e colonne assialmente rigide: ogni trave è appoggiata e le colonne portano a terra le reazioni senza flessione.
- **Caso G**:
  - 1° piano, forza P = 40 kN a 2 m: reazioni P·4/6 = 26,67 e P·2/6 = 13,33 kN; M sotto il carico 26,67·2 = 53,33 kNm;
  - 2° piano, q = 20 kN/m: reazioni 60 e 60 kN; M = qL²/8 = 90 kNm;
  - 3° piano, trapezio 10→30 kN/m: reazioni 50 e 70 kN; M in x = 3 m = 90 kNm (come C29);
  - cedimento di 10 mm del piede destro: moto rigido, senza sollecitazioni.
- **Caso Q**: 15 kN/m in copertura, reazioni 45 e 45 kN, M = 67,5 kNm.
- **Combinazione 1,3·G + 1,5·Q**:
  - Ry1 = 1,3·136,67 + 1,5·45 = 245,17 kN; Ry2 = 1,3·143,33 + 1,5·45 = 253,83 kN;
  - M: 1° piano 69,33 kNm; 2° piano 117,0 kNm; copertura 1,3·90 + 1,5·67,5 = 218,25 kNm;
  - testa della colonna destra −13 mm, perché il cedimento sta nel caso G ed è moltiplicato per 1,3.

**Perché non c'è il vento**: l'assegnazione chiedeva carichi misti con cedimenti. Con il vento su questo telaio i due solutori differiscono di 2,4·10⁻⁵ kN, mentre il caso G concorda entro 5·10⁻⁷ kN. È il limite già descritto al punto 79: come per C27, il vento è stato tolto invece di allargare la tolleranza.

## C31 · telaio a tre piani, carichi misti e ΔT (Daniela e Valentina, 20/11)

C30 con la trave del secondo piano divisa in mezzeria (aste 8 e 10, cerniere agli estremi esterni) e un terzo caso T: ΔT a farfalla +20 °C su quella trave.
- **Reazioni e momenti**: come C30. Il ΔT su una trave isostatica la incurva senza sollecitazioni; una prova del servizio controlla che il caso T dia reazioni e momenti nulli.
- **Freccia in mezzeria del secondo piano**:
  - G: −5qL⁴/(384EI) = −5·20·6⁴/(384·17 548) = −19,23 mm; più metà del cedimento della colonna destra, −5,00 mm, perché la trave ruota rigidamente;
  - T: −κL²/8 = −(1,2·10⁻⁵·20/0,30)·36/8 = −3,60 mm, verso il basso perché il lato inferiore è più caldo;
  - combinazione: 1,3·(−24,23) + 0,9·(−3,60) = −34,74 mm.

Il vento non c'è per il limite del punto 79, come in C27 e C30.

## C32 · telaio a tre piani con il vento (Daniela e Valentina, 21/11)

È la variante di C31 con il vento, rinviata il 18/11 e il 20/11 per il limite del punto 79 e possibile dal 21/11 con R = 10⁶ per le aste incernierate (README del solutore).
- Vento: 5, 10 e 15 kN ai piani. Ciascuna colonna ne porta metà, perché le colonne sono uguali e collegate da travi incernierate assialmente rigide, come in C24.
- Coefficiente 0,9: Rx = −0,9·30/2 = −13,5 kN per piede. M al piede = 0,9·(2,5·3,5 + 5·7 + 7,5·10,5) = 0,9·122,5 = 110,25 kNm.
- M della colonna al primo piano: 0,9·(5·3,5 + 7,5·7) = 63,0 kNm. Al secondo: 0,9·7,5·3,5 = 23,63 kNm.
- Le travi trasmettono metà della forza di piano in compressione: 2,25, 4,5 e 6,75 kN.
- Reazioni verticali e momenti delle travi come C31.

**Coefficienti**: 0,9 = 1,5·ψ0 con ψ0 = 0,6 per vento e temperatura, con il carico in copertura come azione principale. I valori di ψ0 sono citati a memoria e vanno ricontrollati sulle NTC 2018, tab. 2.5.I.

## C33 · portale con traverso incernierato da un solo lato (Valentina, 22/11, punto 98)

Prova la regola R = 10⁶ su un'asta con una sola cerniera, che conserva rigidezza flessionale 3EI/L. Metodo delle rotazioni con il traverso assialmente rigido. Incognite: rotazione θ del nodo in alto a sinistra, positiva in senso orario, e spostamento Δ del traverso.
- Nodo: (4EIc/h + 3EIb/L)·θ = 6EIc·Δ/h².
- Traslazione: H = 12EIc·Δ/h³ − 6EIc·θ/h² (colonna sinistra) + 3EIc·Δ/h³ (colonna destra, a mensola con il traverso incernierato).
- Con EIc = 2,1·10⁸·3692·10⁻⁸ = 7753 kNm², EIb = 17 548 kNm², h = 4 m, L = 6 m, H = 20 kN: Δ = 15,32 mm e θ = 2,695 mrad. Nello schema rz è antiorario, quindi rz = −2,695 mrad.
- Momenti:
  - colonna sinistra: EIc/h·(4θ − 6Δ/h) = −23,64 kNm in testa, EIc/h·(2θ − 6Δ/h) = −34,09 kNm al piede;
  - traverso: 3EIb·θ/L = 23,64 kNm, uguale alla testa della colonna per l'equilibrio del nodo;
  - colonna destra al piede: 3EIc·Δ/h² = 22,27 kNm.
- Controllo: tagli (23,64 + 34,09)/4 + 22,27/4 = 14,43 + 5,57 = 20,00 kN = H.

Errore del metodo dell'area fittizia su Δ: 1,0·10⁻⁷ relativo con R = 10⁶, contro 10⁻⁹–10⁻⁸ con R = 10⁸. È più grande ma trascurabile, e i due solutori concordano. La regola si applica anche alle aste con una sola cerniera ed è necessaria: le travi divise di C27 hanno una cerniera per asta.

**Vento reinserito il 22/11** in C27 (1,3·G + 1,5·W + 0,9·T; Rx = −18,75 kN, M piede 105 kNm come C24) e in C30 (1,3·G + 1,5·Q + 0,9·W; Rx = −13,5 kN, M piede 110,25 kNm). C31 resta senza vento: lo ha C32.

## Copertura e casi C34–C38 (Valentina, Daniela, 24/11)

`copertura.py` elenca, per ogni funzione dello schema, i casi che la usano. Il 24/11 su 33 casi risultavano scoperte 11 funzioni su 32. I casi C34–C38, tutti con soluzione chiusa, le coprono:
- **C34**, mensola IPE 300 di 4 m: peso proprio, q = γA = 78,5·53,81·10⁻⁴ = 0,4224 kN/m; momento nodale di 10 kNm in punta.
  - Combinazione 1,3·G + 1,5·M: M(0) = 1,3·(−qL²/2) + 1,5·10 = 10,61 kNm.
  - uy in punta = 1,3·(−qL⁴/8EI) + 1,5·ML²/2EI = +5,84 mm.
- **C35**, trave doppiamente incastrata di 6 m.
  - Rotazione impressa θ = 1 mrad: momenti 4EIθ/L = 11,70 e 2EIθ/L = 5,85 kNm; taglio 6EIθ/L² = 2,92 kN.
  - Allungamento impresso di 2 mm: N = EA·δ/L = 376,7 kN.
- **C36**, mensola di 3 m con il piede su molle kx = 10 000 kN/m e kr = 5000 kNm/rad.
  - ux1 = H/kx = 2,0 mm; rz1 = −PL/kr = −6 mrad.
  - Punta: uy2 = −PL³/3EI + rz1·L = −23,13 mm.
- **C37**, mensola inclinata 3-4-5 incastrata al piede, quattro casi:
  - A: uniforme normale all'asta;
  - B: forza normale all'asta;
  - C: forza orizzontale concentrata;
  - D: trapezio orizzontale.
  - Reazioni dalla somma delle risultanti: Rx = −34 kN, Ry = 24 kN, Mz = 99 kNm.
- **C38**, trave di 6 m incastrata e a pattino. È metà di una trave doppiamente incastrata di luce 2L: M(0) = −qL²/3 = −120 kNm; M(L) = qL²/6 = 60 kNm; freccia qL⁴/24EI = 30,77 mm.

Con C34–C38: 38 casi, 32 funzioni coperte su 32. La prova del servizio `test_copertura_dei_casi` segnala una funzione rimasta senza caso.

| Funzione | Casi |
|---|---|
| vincolo: incastro | C2, C3, C4, C5, C6, C13, C14, C16, C19, C20, C22, C23, C24, C27, C29, C30, C31, C32, C33, C34, C35, C37, C38, C40, C41, C43, C44, C46, C48, C51, C52, C53 |
| vincolo: cerniera | C1, C7, C8, C9, C10, C11, C12, C15, C17, C18, C21, C25, C26, C28, C42, C45, C47, C50 |
| vincolo: carrello (uy impedito) | C1, C6, C7, C8, C10, C11, C12, C15, C16, C17, C18, C19, C20, C21, C26, C36, C42, C45, C47 |
| vincolo: carrello (ux impedito) | C9, C50 |
| vincolo: pattino (uy libero) | C38, C49 |
| vincolo: pattino (ux libero) | C40, C49 |
| vincolo: sola rotazione impedita | C41, C50 |
| molla kx | C36, C39 |
| molla ky | C8, C9, C22, C39 |
| molla kr | C36, C39, C42 |
| asta incernierata a un estremo | C6, C9, C16, C19, C20, C22, C25, C27, C28, C31, C32, C33 |
| asta incernierata ai due estremi | C24, C29, C30, C31, C32 |
| asta inclinata | C15, C17, C21, C37, C44, C48, C51 |
| deformabilità assiale trascurata | C3, C4, C24, C27, C29, C30, C31, C32, C33 |
| peso proprio | C34, C48 |
| carico nodale Fx | C3, C5, C9, C24, C27, C28, C30, C32, C33, C36, C39, C40, C49 |
| carico nodale Fy | C2, C36, C39, C41, C50 |
| carico nodale Mz | C34, C39 |
| carico d'asta uniforme globale_x | C28, C44, C45, C51, C52, C53 |
| carico d'asta uniforme globale_y | C1, C4, C5, C6, C8, C10, C24, C26, C27, C30, C31, C32, C38, C40, C42, C43, C44, C49, C51, C52 |
| carico d'asta uniforme locale_y | C37, C43, C47, C51, C52, C53 |
| carico d'asta concentrato globale_x | C37, C43, C45, C51, C52, C53 |
| carico d'asta concentrato globale_y | C7, C10, C28, C30, C31, C32, C43, C44, C51, C52 |
| carico d'asta concentrato locale_y | C37, C45, C46, C51, C52, C53 |
| carico d'asta trapezio globale_x | C37, C46, C47, C51, C52, C53 |
| carico d'asta trapezio globale_y | C12, C13, C15, C20, C21, C22, C23, C25, C29, C30, C31, C32, C46, C52 |
| carico d'asta trapezio locale_y | C17, C45, C46, C51, C52, C53 |
| trapezio parziale | C12, C15, C17, C20, C21, C22, C46, C51, C52, C53 |
| cedimento ux | C35, C48 |
| cedimento uy | C11, C16, C21, C25, C26, C29, C30, C31, C32 |
| cedimento rz | C35, C48 |
| ΔT uniforme | C14, C23 |
| ΔT a farfalla | C14, C18, C19, C23, C27, C31, C32 |
| combinazione di casi | C10, C23, C24, C26, C27, C30, C31, C32, C34, C37, C43, C44, C45, C46, C47, C48, C49, C51, C52, C53 |

53 casi; 34 funzioni coperte su 34.

## C39, mensola su tre molle (Valentina, Daniela, 02/12)

Mensola IPE 300 di 3 m. Il piede non ha vincoli rigidi: poggia su tre molle, kx = 10 000 kN/m, ky = 20 000 kN/m e kr = 5000 kNm/rad. In punta agiscono P = 10 kN verso il basso, H = 20 kN verso destra e M = 5 kNm antiorario. La struttura è isostatica: le molle portano le reazioni dell'equilibrio globale.
- Reazioni: Rx = −H = −20 kN; Ry = P = 10 kN; Mz = PL − M = 30 − 5 = 25 kNm.
- Spostamenti del piede: ux1 = H/kx = 2,0 mm; uy1 = −P/ky = −0,5 mm; rz1 = −Mz/kr = −5 mrad.
- Punta, con EI = 17 548 kNm²:
  - uy2 = uy1 + rz1·L − PL³/3EI + ML²/2EI = −0,5 − 15,0 − 5,13 + 1,28 = −19,35 mm;
  - rz2 = rz1 − PL²/2EI + ML/EI = −6,71 mrad;
  - ux2 = ux1 + HL/EA = 2,05 mm.
- Momento: 25 kNm al piede e 5 kNm in punta.

È il primo caso con tutte e tre le molle sullo stesso nodo e senza vincoli rigidi. I valori attesi sono 11; coincidono nei tre percorsi e nella prova di sovrapposizione (combinazione sintetica).

## C40 e C41, vincoli mancanti (Valentina, Daniela, 04/12)

Il 04/12 sono stati contati i tipi di vincolo rigido presenti nella suite. Mancavano due combinazioni consentite dallo schema: uy e rz impediti con ux libero, e la sola rz impedita.

- **C40**, trave IPE 300 di 6 m, incastrata in 1, nel nodo 2 pattino con ux libero (uy e rz impediti); carico uniforme q = 10 kN/m verso il basso e Fx = 20 kN nel nodo 2.
  - Flessione come la trave doppiamente incastrata: R = qL/2 = 30 kN; M agli estremi qL²/12 = 30 kNm; in mezzeria qL²/24 = 15 kNm.
  - Il nodo 2 scorre in asse: N = 20 kN di trazione, Rx1 = −20 kN, ux2 = HL/EA = 0,106 mm.
- **C41**, mensola IPE 300 di 3 m, incastrata in 1, con la sola rotazione impedita in punta (mensola guidata); P = 10 kN verso il basso.
  - Ry1 = P = 10 kN; momento antisimmetrico, PL/2 = 15 kNm a entrambi gli estremi e nullo a L/2.
  - uy2 = −PL³/12EI = −1,28 mm, un quarto della mensola libera (PL³/3EI).

15 valori a mano in tutto, superati nei tre percorsi e nella prova di sovrapposizione.

**Punto 135 (05/12)**: `copertura.py` classificava ogni vincolo con rz senza incastro come «pattino», anche quello con la sola rotazione impedita. Ora ognuna delle 7 combinazioni non vuote di ux, uy, rz ha il suo nome ed è una funzione da coprire, ricavata dallo schema in `attese_dallo_schema()`. Le funzioni passano da 32 a 34: il vecchio «pattino» è sostituito da «pattino (uy libero)», «pattino (ux libero)» e «sola rotazione impedita». Tutte e tre sono coperte (C38, C40, C41). Prova negativa: togliendo una delle voci nuove dall'elenco, il confronto con lo schema la segnala.

## C42, incastro cedevole (Valentina, Daniela, 06/12)

Combinazione di vincolo rigido ed elastico sullo stesso nodo: cerniera (ux, uy impediti) con molla rotazionale. Trave IPE 300 di 6 m, nodo 1 con kr = 3EI/L = 8774 kNm/rad, nodo 2 a carrello; carico uniforme q = 10 kN/m.
- Congruenza all'estremo 1: la rotazione della trave appoggiata qL³/24EI vale M1·(L/3EI + 1/kr). Con kr = 3EI/L il momento è metà di quello d'incastro perfetto: M1 = qL²/16 = 22,5 kNm.
- Reazioni: R1 = qL/2 + M1/L = 33,75 kN; R2 = 26,25 kN.
- Massimo in campata a x0 = R1/q = 3,375 m: Mmax = −M1 + R1·x0 − q·x0²/2 = 34,45 kNm.
- Rotazioni: rz1 = M1/kr = 2,56 mrad; rz2 = qL³/24EI − M1·L/6EI = 3,85 mrad.

I due limiti si ritrovano: con kr → 0 si torna alla trave appoggiata (M1 = 0, Mmax = qL²/8 = 45 kNm); con kr → ∞ alla trave incastrata e appoggiata (M1 = qL²/8 = 45 kNm). Valori attesi: 7, superati nei tre percorsi.

## C43 e C44, carichi su colonne e falde (Valentina, Daniela, 08/12)

`copertura.py` incrocia ora i carichi d'asta per tipo, direzione e orientamento dell'asta (27 combinazioni, informativo). L'08/12 ne erano coperte 10: tutti i carichi erano su aste orizzontali, salvo pochi su aste inclinate (C15, C17, C21, C37) e il vento uniforme sulle colonne di C28. Su un'asta verticale o inclinata un errore di proiezione o di segno passerebbe inosservato.

- **C43**, colonna IPE 300 a mensola da (0; 0) a (0; 4), incastrata al piede; combinazione TOT di quattro casi:
  - A uniforme verticale −5 kN/m (assiale);
  - B forza orizzontale 10 kN a 2 m;
  - C uniforme normale all'asta 3 kN/m (locale_y, verso −x);
  - D forza verticale −10 kN a 1 m (assiale).

  Risultati:
  - reazioni: Rx = −(10 − 12) = 2 kN, Ry = 30 kN, Mz = −4 kNm (20 di B meno 24 di C);
  - sforzo normale: −27,5 kN a 0,5 m e −5 kN a 3 m, sopra la forza assiale;
  - punta: ux = PB·aB²(3L − aB)/6EI − qC·L⁴/8EI = −1,67 mm; uy = qA·L²/2EA + PD·aD/EA = −0,044 mm.
- **C44**, falda IPE 300 da (0; 0) a (4; 3), L = 5 m, incastrata al piede; combinazione TOT di tre casi, con valori per metro d'asta come in C37:
  - A uniforme verticale −2 kN/m;
  - B forza verticale −6 kN a metà;
  - C uniforme orizzontale 3 kN/m.

  Risultanti nel punto medio (2; 1,5). Risultati:
  - reazioni: Rx = −15 kN, Ry = 16 kN, Mz = 54,5 kNm;
  - sforzo normale al piede: N = 15·0,8 − 16·0,6 = 2,4 kN di trazione.

12 valori a mano, superati nei tre percorsi, segni compresi. Combinazioni coperte: da 10 a 17 su 27. Restano scoperti soprattutto i carichi assiali (globale_x) e quelli in direzione locale sulle travi orizzontali, e i trapezi sulle colonne.

## C45, carichi assiali e in direzione locale su trave orizzontale (Valentina, Daniela, 09/12)

Trave IPE 300 appoggiata di 6 m, cerniera in 1 e carrello in 2. Combinazione TOT di quattro casi:
- A uniforme assiale 4 kN/m (globale_x);
- B forza assiale 10 kN a 2 m;
- C triangolo normale all'asta da 0 a −12 kN/m (locale_y);
- D forza normale −8 kN a 1,5 m (locale_y).

Risultati:
- assiali: tutti alla cerniera. Rx1 = −(4·6 + 10) = −34 kN; N = 4·5 + 10 = 30 kN a 1 m e 4·3 = 12 kN a 3 m (trazione); ux2 = (qx·L²/2 + Px·a)/EA = 0,081 mm;
- flessione: triangolo W = 36 kN a 2L/3, R1 = 12 e R2 = 24 kN; forza D, R1 = 6 e R2 = 2 kN. Totale R1 = 18 kN, R2 = 26 kN;
- momento a 3 m: 12·3 − 2·3³/6 + 2·3 = 33 kNm.

7 valori a mano, superati nei tre percorsi. Carichi d'asta coperti per tipo, direzione e orientamento: da 17 a 21 su 27.

## C46, trapezi su una colonna (Valentina, Daniela, 10/12)

Colonna IPE 300 a mensola da (0; 0) a (0; 4), incastrata al piede; asse locale x verso l'alto, y locale = (−1; 0). Combinazione TOT di quattro casi:
- A trapezio orizzontale da 0 al piede a 6 kN/m in testa: 12 kN a 8/3 m;
- B trapezio verticale (assiale) da −6 a −2 kN/m: −16 kN;
- C trapezio normale all'asta da 0 a 3 kN/m fra 1 e 4 m (verso −x): 4,5 kN a 3 m;
- D forza normale all'asta 5 kN a 2 m (verso −x).

Risultati:
- reazioni: Rx = −(12 − 4,5 − 5) = −2,5 kN; Ry = 16 kN; Mz = 8/3·12 − 3·4,5 − 2·5 = 8,5 kNm;
- sforzo normale: N(x) = −16 + 6x − x²/2, quindi −16 kN al piede e −6 kN a 2 m;
- momento a 2 m: con i soli carichi sopra la sezione, A dà 9 kN a 28/9 m e C 4 kN a 19/6 m in verso opposto, per cui |M(2)| = 10 − 14/3 = 16/3 = 5,33 kNm.

7 valori a mano, superati nei tre percorsi. Carichi d'asta coperti per tipo, direzione e orientamento: da 21 a 25 su 27. Restano l'uniforme in direzione locale su un'asta orizzontale e il trapezio assiale (globale_x) su un'asta orizzontale.

## C47, trave percorsa da destra a sinistra (Valentina, Daniela, 11/12)

Trave IPE 300 appoggiata di 6 m, definita dal nodo 1 in (6; 0), con cerniera, al nodo 2 in (0; 0), con carrello. L'asse locale x è (−1; 0), quindi y locale = (0; −1) punta verso il basso. Il caso prova la convenzione dei segni quando l'asta è percorsa al contrario: il punto 148 aveva notato che «uniforme locale_y su asta orizzontale» equivale a globale_y solo per le aste da sinistra a destra.

Combinazione TOT di due casi:
- A uniforme locale_y +5 kN/m. Con l'asta al contrario è un carico verso il basso: R1 = R2 = +15 kN verso l'alto, M(3) = qL²/8 = 22,5 kNm;
- B trapezio orizzontale verso +x da 0 (nodo 1) a 6 kN/m (nodo 2). La risultante di 18 kN spinge verso la cerniera: Rx1 = −18 kN e la trave è compressa, con N(s) = −(36 − s²)/2, cioè −18 kN al nodo 1 e −13,5 kN a metà. L'accorciamento ∫|N|ds/EA = 72/EA = 0,064 mm porta il nodo 2 verso il nodo 1: ux2 = +0,064 mm.

7 valori a mano, superati nei tre percorsi. Con C47 i carichi d'asta coprono tutte le 27 combinazioni di tipo, direzione e orientamento.

## Equilibrio globale di tutti i casi (Valentina, Daniela, 12/12)

Con 34 funzioni su 34 e 27 combinazioni di carico su 27 coperte, il 12/12 si è scelto di non aggiungere un C48 e di consolidare la serie. Nuova prova: `prova_equilibrio.py`.

Per ogni modello, ogni caso di carico e ogni combinazione, la prova controlla che le reazioni equilibrino i carichi: ΣX = 0, ΣY = 0 e ΣM = 0 attorno all'origine. Le risultanti dei carichi d'asta sono integrate direttamente dai dati del caso. Per il trapezio da a a b, con c = b − a, si usano R = (q_i + q_j)·c/2 e il momento statico c²·(q_i + 2·q_j)/6 rispetto ad a; il peso proprio vale −γ·A. Le forze d'incastro perfetto del solutore non entrano nel calcolo, quindi la prova è indipendente dalla rigidezza e controlla solo la statica.

Le reazioni delle molle sono comprese. Gli 11 casi senza risultante, con soli cedimenti o soli carichi termici, devono dare reazioni autoequilibrate.

Esito del 12/12: 91 casi e combinazioni su 91 nei tre percorsi (riferimento, `--fortran`, `--api`); la tolleranza è 1e-6 rispetto alla scala dei carichi.

Due prove negative:
- con l'asse y locale invertito falliscono 14 controlli, tra cui C47 TOT con ΣY = 60 kN;
- ignorando le coppie nodali Mz falliscono C34 M, C34 SLU1 e C39 Q.

## Copertura consolidata al 13/12 (Valentina, Daniela, Carla)

Stato della serie C1–C47:
- 34 funzioni dello schema su 34;
- 27 combinazioni di carico d'asta (tipo × direzione × orientamento) su 27;
- 62 combinazioni sovrapposte su 62, con tutte le 34 funzioni (`04-FORTRAN-SOLVER/prova_sovrapposizione.py`);
- equilibrio globale di 91 casi e combinazioni su 91.

Tabelle e prove si rigenerano con `copertura.py`, `prova_sovrapposizione.py` e `prova_equilibrio.py`. La copertura è controllata da `test_copertura_dei_casi`, che fallisce se una funzione o una combinazione di carico resta senza casi.

**Punto debole: le funzioni provate da un solo caso.**

| Funzione | Casi |
|---|---|
| carrello con ux impedito | C9 (dal 16/12 anche C50) |
| pattino con uy libero | C38 (dal 15/12 anche C49) |
| pattino con ux libero | C40 (dal 15/12 anche C49) |
| sola rotazione impedita | C41 (dal 16/12 anche C50) |
| peso proprio | C34 (dal 14/12 anche C48) |
| cedimento ux, cedimento rz | C35 (dal 14/12 anche C48) |
| molla kx; coppia nodale Mz; ΔT uniforme | due casi ciascuna |

Delle 27 combinazioni di carico, 23 compaiono in un solo caso (*il 13/12 era scritto 22 per un errore di conto: le eccezioni elencate sotto sono 4, e 27 − 4 = 23; corretto il 17/12*) (C48 non ne aggiunge: il peso proprio è contato fra le funzioni, non fra i carichi d'asta). Fanno eccezione:
- uniforme globale_y su asta orizzontale (15 casi);
- concentrato globale_y su asta orizzontale (6 casi);
- trapezio globale_y su asta orizzontale (10 casi) e su asta inclinata (C15, C21).

**Che cosa attenua il rischio e che cosa no**:
- Un errore di proiezione o di segno nella conversione dei carichi cambia la risultante, quindi `prova_equilibrio.py` lo rileva su tutti i casi, indipendentemente da quante volte compare la combinazione. È stata provata alterando il verso di y locale: 14 controlli falliti.
- Un errore nella **distribuzione** del carico lungo l'asta (forze d'incastro perfetto, diagrammi interni) lascia invariata la risultante. Lo rilevano solo i valori a mano e il confronto completo con il riferimento Python, che però condivide le stesse convenzioni.
- Per le funzioni con un solo caso, quindi, un errore di convenzione presente sia nel Fortran sia nel riferimento potrebbe passare, se il caso a mano non lo tocca.

**Proposta**: invece di un C48 generico, se servirà un caso nuovo conviene un telaio che riunisca più funzioni oggi presenti in un solo caso (pattini, sola rotazione impedita, cedimenti ux e rz, peso proprio su asta inclinata), con valori a mano calcolati per una via indipendente, ad esempio il principio dei lavori virtuali invece del metodo degli spostamenti. È una proposta, non ancora decisa.

## C48, mensola inclinata con peso proprio e cedimenti dell'incastro (Valentina, Daniela, 14/12)

Primo caso della proposta del 13/12, che punta a rinforzare le funzioni provate da un solo caso.

**Geometria e casi**: mensola IPE 300 da (0; 0) a (4; 3), L = 5 m, cos α = 0,8, sen α = 0,6, incastrata nel nodo 1.
- Caso G, peso proprio: q = γ·A = 78,5 · 0,005381 = 0,4224 kN/m per unità di lunghezza dell'asta.
- Caso D, cedimenti dell'incastro: ux = 10 mm, rz = 2 mrad.
- Combinazione TOT = G + D.

La soluzione a mano non usa il metodo degli spostamenti:
- **G, statica**: la risultante qL = 2,112 kN agisce a x = 2 m, quindi Ry1 = qL e Mz1 = +2qL = 4,224 kNm. Rispetto all'asta il carico ha una componente normale q_n = 0,8q e una assiale 0,6q verso il piede: M(0) = −q_n·L²/2 = −4,224 kNm (fibre superiori tese) e N(0) = −0,6qL = −1,267 kN.
- **G, spostamenti**: formule chiuse della mensola, cioè v = −q_n·L⁴/8EI, u = −q_a·L²/2EA e θ = −q_n·L³/6EI, riportate in globale con ux = u·cos α − v·sen α e uy = u·sen α + v·cos α.
- **D, moto rigido**: la mensola è isostatica, quindi nessuna reazione. ux2 = ux1 − θ·Δy = 10 − 6 = 4 mm, uy2 = θ·Δx = 8 mm, rz2 = θ.

8 valori a mano superati nei tre percorsi, segni compresi, al primo calcolo. Il peso proprio era provato solo su un'asta orizzontale (C34): qui un errore di proiezione, ad esempio γ·A·cos α, darebbe Ry1 = 0,8·qL e verrebbe segnalato. I cedimenti ux e rz erano provati solo su una trave iperstatica (C35): qui la struttura è isostatica, e un segno sbagliato nel termine −θ·Δy darebbe 16 mm invece di 4.

Con C48 i casi sono 48, le combinazioni sovrapposte 64 su 64 e l'equilibrio globale 94 su 94. Restano provati da un solo caso: carrello con ux impedito (C9), i due pattini (C38, C40; vedi C49) e la sola rotazione impedita (C41).

## C49, trave tra due pattini (Valentina, Daniela, 15/12)

Secondo caso della proposta del 13/12. Trave IPE 300, L = 6 m, con un pattino a ciascun estremo e nessun incastro:
- nodo 1: pattino con uy libero (ux e rz impediti);
- nodo 2: pattino con ux libero (uy e rz impediti).

In C38 e C40 ciascun pattino stava accanto a un incastro; qui la struttura regge solo sui due pattini. È iperstatica di grado 1.

Casi di carico:
- Q: uniforme −10 kN/m;
- H: forza orizzontale +20 kN nel nodo 2;
- TOT = Q + H.

Soluzione a mano per congruenza, senza il metodo degli spostamenti:
- **Q, equilibrio verticale**: il nodo 1 è libero in y, quindi tutto il carico va al nodo 2: Ry2 = qL = 60 kN.
- **Q, congruenza**: la trave equivale a una mensola incastrata nel nodo 2, con l'estremo 1 libero di traslare ma a rotazione nulla. Da θ1 = qL³/6EI − M1·L/EI = 0 si ricava M1 = qL²/6 = +60 kNm (fibre inferiori tese) e M2 = qL²/6 − qL²/2 = −qL²/3 = −120 kNm. Freccia del nodo 1: qL⁴/8EI − M1·L²/2EI = qL⁴/24EI = 30,8 mm verso il basso.
- **H**: il solo vincolo orizzontale è nel nodo 1, quindi N = +20 kN su tutta l'asta, Rx1 = −20 kN e ux2 = HL/EA.

7 valori a mano superati nei tre percorsi, segni compresi, al primo calcolo. Con C49 i due pattini hanno due casi ciascuno.

Restano provati da un solo caso il carrello con ux impedito (C9) e la sola rotazione impedita (C41). Casi totali 49, combinazioni sovrapposte 66 su 66, equilibrio globale 97 su 97.

## C50, telaio a L con carrello orizzontale e rotazione impedita in punta (Valentina, Carla, 16/12)

Terzo e ultimo caso della proposta del 13/12. Telaio IPE 300:
- colonna 1-2 da (0; 0) a (0; 4), h = 4 m, con cerniera al piede e, in testa, un carrello con il solo ux impedito;
- trave a sbalzo 2-3 fino a (5; 4), b = 5 m, con la sola rotazione impedita in punta;
- forza P = 10 kN verso il basso nel nodo 3.

È iperstatica di grado 1. La soluzione a mano usa i lavori virtuali, con incognita il momento X del vincolo nel nodo 3:
- **struttura principale** (senza X): Ry1 = P, Rx2 = −Pb/h. M0 cresce da 0 a Pb lungo la colonna e scende da Pb a 0 lungo la trave;
- **coppia unitaria nel nodo 3**: m vale 1, costante, nella trave e cresce da 0 a 1 nella colonna;
- **congruenza**: δ10 = P(b²/2 + bh/3)/EI e δ11 = (b + h/3)/EI, quindi X = δ10/δ11 = 30,26 kNm, antiorario;
- **momenti e reazioni**: nel nodo 2 M = Pb − X = 19,74 kNm, sulla trave e in testa alla colonna; Rx2 = (X − Pb)/h = −4,93 kN; N = −P nella colonna;
- **freccia della punta**: uy3 = −[(∫M0²/P − X·δ10/P)/EI + Ph/EA] = −9,72 mm. La trave non ha forza normale, quindi la sua deformabilità assiale non entra.

8 valori a mano superati nei tre percorsi al primo calcolo. Con C50 **nessuna funzione dello schema è più provata da un solo caso** (erano 7 il 13/12). Casi 50, combinazioni sovrapposte 67 su 67, equilibrio globale 98 su 98.

## C51, mensola inclinata con carichi globali e locali (Valentina, Daniela, Carla, 17/12)

Primo caso dedicato alle combinazioni di carico d'asta provate da un solo caso. Mensola IPE 300 da (0; 0) a (3; 4), L = 5 m, con e = (0,6; 0,8) e n = (−0,8; 0,6), incastrata nel nodo 1. Porta le otto combinazioni su asta inclinata che erano in un solo caso:
- caso A, direzioni globali: uniforme globale_x +2 e globale_y −3 kN/m; concentrati globale_x +5 e globale_y −6 kN in s = 4 m; trapezio globale_x da 1 a 3 kN/m tra 3 e 5 m;
- caso B, direzione locale y: uniforme −2 kN/m; concentrato +4 kN in s = 4 m; trapezio da 2 a 0 kN/m tra 3 e 5 m;
- combinazione TOT = A + B.

**Soluzione a mano, sola statica della mensola**: ogni carico è sostituito dalla risultante nel baricentro della sua distribuzione.
- Reazioni: Rx1 = −22,2 kN, Ry1 = 23,4 kN, Mz1 = 87,9 kNm. Ad esempio ΣFx = 10 + 5 + 4 (globali) + 8 − 3,2 − 1,6 (locali, componente x di n = −0,8) = 22,2 kN.
- Sezione s0 = 2,5 m, con i soli carichi oltre la sezione: N = Σ F·e = −2,4 kN, M = Σ (r − r0) × F = −25,275 kNm. La convenzione del segno di M è verificata su C2.

I valori interni dipendono da **dove** il carico agisce lungo l'asta, non solo dalla risultante: controllano la distribuzione, che l'equilibrio globale non vede. Ad esempio, con il trapezio globale_x rovesciato (baricentro a 3,83 invece di 4,17 m) M(2,5) cambierebbe di circa 1,07 kNm, il 4 %, oltre la tolleranza dello 0,5 %.

5 valori a mano superati nei tre percorsi al primo calcolo. Le combinazioni di carico con un solo caso scendono da 23 a 15; restano quelle su aste orizzontali e verticali (C43, C45, C46, C47, C28). Casi 51, combinazioni sovrapposte 69 su 69, equilibrio globale 101 su 101.

## C52 e C53, colonna e mensola al contrario con carichi globali e locali (Valentina, Daniela, 18/12)

Completano il lavoro di C51 sulle combinazioni di carico d'asta provate da un solo caso. I valori attesi vengono dalla sola statica della mensola, con la funzione `statica_mensola` di `genera_casi.py`, introdotta il 18/12 per C51, C52 e C53. Con la nuova funzione i file di C51 sono risultati identici a quelli del 17/12.

**C52**: colonna IPE 300 da (0; 0) a (0; 4), incastrata al piede. Porta le nove combinazioni su asta verticale:
- caso A: uniformi globale_x +3 e globale_y −2 kN/m; concentrati globale_x +6 e globale_y −5 kN a 3 m; trapezi globale_x da 2 a 4 e globale_y da −1 a −3 kN/m tra 2 e 4 m;
- caso B: uniforme locale_y −1,5 kN/m; concentrato locale_y +4 kN a 3 m; trapezio locale_y da 0 a 2 kN/m tra 2,5 e 4 m;
- valori: Rx1 = −24,5 kN, Ry1 = 17 kN, Mz1 = 55,42 kNm, N(2) = −13 kN, M(2) = −15,42 kNm.

**C53**: mensola orizzontale definita da destra a sinistra, incastrata nel nodo 1 in (6; 0); e = (−1; 0) e n = (0; −1), cioè locale_y positivo verso il basso. Porta le sei combinazioni su asta orizzontale che mancavano e prova di nuovo l'asta percorsa al contrario (dopo C47):
- caso A: globale_x +2 kN/m uniforme, +4 kN a 4 m, trapezio da 1 a 3 kN/m tra 3 e 6 m;
- caso B: locale_y −2 kN/m uniforme, +5 kN a 4 m, trapezio da 0 a 3 kN/m tra 3 e 6 m;
- valori: Rx1 = −22 kN, Ry1 = −2,5 kN, Mz1 = −6,5 kNm, N(3) = −16 kN (i carichi globale_x spingono verso l'incastro), M(3) = +5 kNm.

10 valori a mano superati nei tre percorsi al primo calcolo. **Ogni combinazione di carico d'asta è ora provata da almeno due casi**: erano 23 con un solo caso il 13/12, 15 il 17/12, 0 il 18/12. Lo stesso vale per le 34 funzioni dello schema dal 16/12. Casi 53, combinazioni sovrapposte 73 su 73, equilibrio globale 107 su 107.

## Copertura chiusa al 18/12 e criterio per i casi futuri (Valentina, 19/12)

**Stato**: 53 casi; 34 funzioni dello schema e 27 combinazioni di carico d'asta, ciascuna con almeno due casi. Il controllo è automatico in `test_copertura_dei_casi`, dal 18/12 con la soglia «almeno due». Un C54 per la copertura non serve, e oggi non viene aggiunto.

**Quando aggiungere un caso**, in ordine di priorità:
1. **Lo schema cambia** (una funzione nuova, ad esempio un tipo di carico o di vincolo): `attese_dallo_schema()` la segnala e `test_copertura_dei_casi` fallisce finché non ci sono due casi che la usano, almeno uno con valori a mano.
2. **Si trova un difetto** nel solutore, nel convertitore o nell'interfaccia: un caso che lo riproduce, con valori a mano, va aggiunto prima della correzione e fallisce finché il difetto c'è.
3. **Convenzioni condivise** (punto 170): i valori di C51–C53 usano per locale_y lo stesso versore del convertitore. Se servisse una prova davvero indipendente, il caso dovrebbe essere ricavato da un'altra persona, o da un testo, senza usare il codice del progetto.

**Che cosa non fa la serie**: non prova i limiti numerici (strutture quasi labili, rapporti di rigidezza estremi oltre quelli del punto 46), né modelli grandi con valori a mano. Per questi ci sono `prova_prestazioni.py` e le prove sui modelli 20 × 100 del servizio, che però controllano solo l'equilibrio e il confronto fra matrice a banda e matrice piena.

## File

- `C*.json`: modelli di input
- `C*.atteso.json`: valori attesi con le formule usate
- `C*.riferimento.json`: risultati completi del risolutore di riferimento (spostamenti, reazioni, N-V-M)
- `genera_casi.py`: rigenera modelli e valori attesi
- `prova_equilibrio.py`: equilibrio globale di reazioni e carichi per ogni caso e combinazione, nei tre percorsi
- `verifica_casi.py`: valida i modelli con lo schema, li risolve e confronta con gli attesi (tolleranza 0,5 %); `--fortran` usa il solutore Fortran, `--api` il percorso completo attraverso il servizio FastAPI
- `../riferimento/telaio2d.py`: risolutore di riferimento in Python, senza dipendenze

## Come si usa per il solutore Fortran

Silvia sostituisce in `verifica_casi.py` la funzione `risultati(modello, caso)` con la chiamata al solutore Fortran tramite il convertitore di Paola. Il solutore è accettato quando tutti i controlli passano.
