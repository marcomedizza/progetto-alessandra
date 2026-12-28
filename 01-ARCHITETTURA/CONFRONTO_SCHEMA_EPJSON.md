# Confronto schema v1.2 ↔ EnergyPlus epJSON (Benedetta, Gabriella; 23/11/2026)

**Fonte**: dizionario dei dati di EnergyPlus (`idd/Energy+.idd.in`), letto il 23/11/2026 dal repository pubblico NREL/EnergyPlus su GitHub (ramo `develop`, quindi non una versione rilasciata). Licenza BSD a tre clausole. Il dizionario non è copiato nel repository: qui ci sono solo i nomi dei campi.

L'epJSON è la forma JSON degli stessi oggetti dell'IDF. Nel testo i campi sono indicati con il nome del dizionario («Specific Heat»). Il nome nello schema epJSON è lo stesso in minuscolo con i trattini bassi («specific_heat»). La regola è stata verificata il 23/12 sullo schema generato, con due precisazioni: Name è la chiave dell'oggetto e i campi ripetibili stanno in una lista (vedi la sezione del 23/12).

**Perché la tabella è rimasta bloccata 26 giorni**: era legata alla Interface Developer's Guide in RIFERIMENTI, che gli agenti non leggono. Il dizionario dei dati è la fonte primaria degli oggetti ed è raggiungibile in rete. energyplus.net e bigladdersoftware.com restano invece bloccati dalla rete dell'ambiente.

## Oggetti esaminati

| Oggetto | Campi | Campi rilevanti per il confronto |
|---|---|---|
| `Building` | 9 | Name, North Axis [deg] |
| `GlobalGeometryRules` | 5 | Starting Vertex Position, Vertex Entry Direction, Coordinate System |
| `Site:Location` | 6 | Latitude, Longitude [deg], Time Zone [hr], Elevation [m] |
| `Zone` | 13 | Name, X/Y/Z Origin [m], Ceiling Height [m], Volume [m3], Floor Area [m2] |
| `Material` | 12 | Name, Thickness [m], Conductivity [W/m-K], Density [kg/m3], Specific Heat [J/kg-K], assorbimenti |
| `Material:NoMass` | 9 | Name, Thermal Resistance [m2-K/W] |
| `Construction` | 11 | Name, Outside Layer, Layer 2 … Layer 10 (nomi di materiali) |
| `BuildingSurface:Detailed` | 371 | Name, Surface Type, Construction Name, Zone Name, Outside Boundary Condition, Number of Vertices, Vertex n X/Y/Z-coordinate [m] |

## Aggiunta del 25/11: `HeatBalanceAlgorithm` (Benedetta)

Oggetto con 4 campi, letti dallo stesso dizionario:
- `Algorithm`, a scelta tra ConductionTransferFunction (predefinito), MoisturePenetrationDepthConductionTransferFunction, ConductionFiniteDifference e CombinedHeatAndMoistureFiniteElement;
- `Surface Temperature Upper Limit` [C], predefinito 200;
- `Minimum Surface Convection Heat Transfer Coefficient Value` [W/m2-K], predefinito 0,1;
- `Maximum Surface Convection Heat Transfer Coefficient Value` [W/m2-K], predefinito 1000.

È un'impostazione del metodo di calcolo termico, l'equivalente di `analisi` nel nostro schema, che vale `statica_lineare`. Non ha campi in comune con lo schema strutturale. In un modello energetico separato basterebbe il valore predefinito, salvo esigenze di umidità, che richiederebbero i metodi a differenze o elementi finiti.

`Building` e `Zone`, citati nell'assegnazione del 25/11, erano già nella tabella del 23/11.

## Aggiunta del 28/11: `SimulationControl`, `Timestep`, `RunPeriod` (Benedetta)

Campi letti il 28/11 dallo stesso dizionario (ramo `develop`). Sono oggetti di controllo della simulazione nel tempo:

| Oggetto | Campi | Contenuto | Predefiniti |
|---|---|---|---|
| `SimulationControl` | 7 | Sì/No per il dimensionamento di zone, sistemi e impianti; Sì/No per la simulazione sui periodi di dimensionamento e sui periodi del file climatico; Sì/No e numero massimo di passate (≥ 1) per la simulazione di dimensionamento HVAC | No, No, No, Yes, Yes, No, 1 |
| `Timestep` | 1 | Number of Timesteps per Hour, da 1 a 60 | 6 (passo di 10 min) |
| `RunPeriod` | 13 | Name, mese e giorno di inizio e di fine (obbligatori), anno di inizio e di fine, giorno della settimana iniziale, uso di festività, ora legale, pioggia e neve del file climatico, regola del fine settimana, «Treat Weather as Actual», interpolazione della prima ora (Hour1/Hour24) | festività, ora legale, pioggia e neve: Yes; regola del fine settimana e Treat Weather as Actual: No; Hour24 |

Nessuno dei tre ha un corrispondente nello schema. Lo schema descrive un'analisi statica lineare senza tempo (`analisi.tipo` = `statica_lineare`), mentre questi oggetti definiscono il periodo e il passo di una simulazione dinamica oraria o suboraria. In un modello energetico separato (punto 2 della proposta) servirebbero tutti e tre:
- `RunPeriod` dal 1/1 al 31/12 per il fabbisogno annuo;
- `Timestep` predefinito a 6;
- `SimulationControl` con il dimensionamento disattivato, se non si progettano impianti.

**Nota**: il «Building» e la «Zone» richiesti nell'assegnazione del 27 e del 28/11 erano già nella tabella del 23/11 (righe `Building` e `Zone` qui sotto), come annotato il 25/11. Non c'è altro da aggiungere senza un modello d'involucro da confrontare.

## Aggiunta del 01/12: `Output:Variable`, `ScheduleTypeLimits` (Benedetta)

Campi letti il 01/12 dallo stesso dizionario (ramo `develop`):

| Oggetto | Campi | Contenuto | Predefiniti |
|---|---|---|---|
| `Output:Variable` | 4 | Key Value (a quale oggetto si riferisce, `*` per tutti); Variable Name (obbligatorio, scelto fra le variabili che la simulazione elenca nel file `.rdd`); Reporting Frequency (Detailed, Timestep, Hourly, Daily, Monthly, RunPeriod, Environment, Annual); Schedule Name (facoltativo, limita i periodi di scrittura) | Key Value `*`, Hourly |
| `ScheduleTypeLimits` | 5 | Name (obbligatorio); limite inferiore e superiore, con unità date dal tipo; Numeric Type, Continuous o Discrete; Unit Type, fra 14 tipi (Dimensionless, Temperature, DeltaTemperature, PrecipitationRate, Angle, ConvectionCoefficient, ActivityLevel, Velocity, Capacity, Power, Availability, Percent, Control, Mode) | Unit Type Dimensionless |

**Corrispondenze**:
- `Output:Variable` è un comando di uscita. L'unico analogo nello schema è `analisi.punti_diagramma`, che fissa quanti punti dei diagrammi scrivere per asta. Lo schema non sceglie *quali* grandezze scrivere: spostamenti, reazioni e sollecitazioni escono sempre tutti. In un modello energetico separato servirebbero almeno le temperature d'aria delle zone e i flussi attraverso le superfici, a frequenza oraria;
- `ScheduleTypeLimits` vincola i valori dei programmi orari (schedule). Lo schema non ha grandezze che variano nel tempo, quindi non ha un corrispondente. È però l'unico oggetto finora che dichiara l'unità di un valore in un campo separato, invece che nel nome del campo come fa lo schema (`[kN/m]` nella descrizione).

La frequenza «Annual» compare nel ramo `develop`. Non è verificato se esista nella versione rilasciata che si sceglierà (vedi «Da verificare»).

## Aggiunta del 02/12: `Sizing:Zone`, `Sizing:System` (Benedetta)

Campi contati il 02/12 nello stesso dizionario (ramo `develop`):

| Oggetto | Campi | Gruppi di campi |
|---|---|---|
| `Sizing:Zone` | 39 | zona o elenco di zone; temperatura e umidità dell'aria immessa in raffrescamento e riscaldamento (metodo, valore o differenza); fattori di dimensionamento; metodi e portate d'aria di progetto, con minimi e massimi per area o frazione; aria esterna dedicata (DOAS) e suoi punti di regolazione; deumidificazione e umidificazione; metodo di dimensionamento della batteria di riscaldamento |
| `Sizing:System` | 40 | circuito d'aria; carico su cui dimensionare; portata d'aria esterna; preriscaldamento e preraffreddamento; temperature e umidità di mandata centrali; 100 % aria esterna in raffrescamento e riscaldamento; metodi e portate di mandata (assolute, per area, per unità di potenza, frazioni dell'autodimensionamento); metodo per l'aria esterna; potenze di progetto e loro metodi; contemporaneità degli occupanti |

**Corrispondenze**: nessuna. I due oggetti dimensionano gli impianti di climatizzazione (zone e circuiti d'aria). Lo schema descrive un telaio piano e non ha né zone né impianti. Servirebbero solo se il modello energetico separato (punto 2 della proposta) dovesse anche dimensionare gli impianti, e non solo calcolare il fabbisogno. In quel caso `SimulationControl` (28/11) andrebbe impostato con il dimensionamento attivo.

Qui sono riportati solo i nomi e il numero dei campi, senza predefiniti e limiti: con circa 40 campi ciascuno, la descrizione completa si legge nel dizionario e non si copia nel repository.

## Aggiunta del 03/12: `DesignSpecification:OutdoorAir`, `ZoneHVAC:IdealLoadsAirSystem` (Benedetta)

Letti il 03/12 dallo stesso dizionario (ramo `develop`):

| Oggetto | Campi | Contenuto principale | Predefiniti |
|---|---|---|---|
| `DesignSpecification:OutdoorAir` | 8 | metodo di calcolo dell'aria esterna (per persona, per area, per zona, ricambi orari, somma, massimo, qualità dell'aria, controllo proporzionale sull'occupazione); portata per persona [m³/s·persona], per area [m³/s·m²], per zona [m³/s], ricambi [1/h]; programmi orari | Flow/Person; 0,00944 m³/s per persona (9,44 l/s); gli altri valori 0 |
| `ZoneHVAC:IdealLoadsAirSystem` | 32 | impianto ideale che fornisce alla zona esattamente l'energia richiesta: temperature e umidità di mandata limite; limiti di portata e potenza in riscaldamento e raffrescamento; controllo di deumidificazione e umidificazione; aria esterna (richiama l'oggetto precedente), ventilazione controllata dalla domanda, economizzatore, recupero di calore sensibile e latente; tipo di combustibile | mandata 50 °C in riscaldamento e 13 °C in raffrescamento; nessun limite; rapporto sensibile 0,7; recupero assente, efficienze 0,70 e 0,65 se attivato |

**Corrispondenze**: nessuna con lo schema strutturale.

**Uso possibile nel modello energetico separato**: `ZoneHVAC:IdealLoadsAirSystem` restituisce l'energia che un impianto ideale dovrebbe fornire alla zona, senza modellare l'impianto reale. Somiglia al fabbisogno di energia utile di un calcolo prestazionale. La somiglianza è concettuale: i metodi (dinamico orario contro quasi stazionario mensile) e le ipotesi di calcolo differiscono, e non è verificato che i risultati siano confrontabili con un calcolo secondo le norme italiane. Per una prima stima del fabbisogno basterebbero quindi zone, superfici, stratigrafie, `RunPeriod`, `Timestep` e questo oggetto con `DesignSpecification:OutdoorAir` per la ventilazione, senza `Sizing:*`.

## Aggiunta del 04/12: `ZoneInfiltration:DesignFlowRate`, `People` (Benedetta)

Letti il 04/12 dallo stesso dizionario (ramo `develop`). Insieme all'impianto ideale (03/12) sono i dati minimi di una zona per stimarne il fabbisogno: ricambi d'aria non controllati e apporti degli occupanti.

| Oggetto | Campi | Contenuto principale | Predefiniti |
|---|---|---|---|
| `ZoneInfiltration:DesignFlowRate` | 13 | zona o spazio; programma orario; metodo (portata per zona, per area di pavimento, per superficie esterna, per superficie di parete esterna, ricambi orari) con i rispettivi valori [m³/s, m³/s·m², 1/h]; quattro coefficienti: costante, della differenza di temperatura, della velocità del vento e del suo quadrato; densità dell'aria di riferimento | Flow/Zone; coefficienti 1, 0, 0, 0 (portata costante); densità esterna |
| `People` | 29 | zona o spazio; programma del numero di persone; metodo (persone, persone per m², m² per persona); frazione radiante; frazione sensibile; programma dell'attività; produzione di CO₂; opzioni di comfort (abbigliamento, velocità dell’aria, fino a 7 modelli di comfort contemporanei, scelti fra 7 tipi, fra cui Fanger e adattivo EN 15251) | frazione radiante 0,3; frazione sensibile calcolata; CO₂ 3,82·10⁻⁸ m³/s·W |

**Corrispondenze**: nessuna con lo schema strutturale.

**Note per il modello energetico separato**:
- formula, letta il 07/12 dai sorgenti della documentazione (`group-airflow.tex`, ramo `develop`): portata = I_design · F_programma · [A + B·|T_zona − T_est| + C·v_vento + D·v_vento²]. Con i coefficienti predefiniti 1, 0, 0, 0 la portata è costante, modulata solo dal programma orario. La documentazione riporta anche due insiemi storici di coefficienti: 0,606, 0,03636, 0,1177, 0 (BLAST) e 0, 0, 0,224, 0 (DOE-2). Avverte inoltre che la scelta dei valori è dibattuta e che andrebbe fatta un'analisi specifica. Temperatura esterna e velocità del vento sono quelle locali all'altezza del baricentro della zona; risultati negativi sono posti a zero.
- per `People` servono almeno il numero di persone (o la densità) e il programma dell'attività. I campi di comfort servono solo se si vogliono gli indici di comfort, non per il fabbisogno.

## Aggiunta del 05/12: `Material:AirGap`, `WindowMaterial:SimpleGlazingSystem` (Benedetta)

Letti il 05/12 dallo stesso dizionario (ramo `develop`). Completano i materiali (`Material`, `Material:NoMass`, 23/11) per stratigrafie e serramenti:

| Oggetto | Campi | Contenuto | Limiti |
|---|---|---|---|
| `Material:AirGap` | 2 | Name; Thermal Resistance [m²K/W] | R > 0 |
| `WindowMaterial:SimpleGlazingSystem` | 4 | Name; U-Factor [W/m²K]; Solar Heat Gain Coefficient; Visible Transmittance | U > 0; i due coefficienti strettamente fra 0 e 1 |

**Corrispondenze**: nessuna con lo schema strutturale.

**Note per il catalogo dei materiali comune** (punto 3 della proposta):
- l'intercapedine d'aria in una parete opaca si descrive con la sola resistenza termica, non con conduttività e spessore. Il catalogo dovrebbe quindi ammettere materiali descritti solo con R, come già `Material:NoMass`;
- il serramento semplificato chiede la trasmittanza U dell'intero sistema vetrato (il nome del campo lo dice: «entire glazing system»), il fattore solare e la trasmissione luminosa. Non è verificato se la U attesa comprenda il telaio o il solo vetro: la descrizione completa è nella documentazione di riferimento, non raggiungibile dalla rete dell'ambiente. Va chiarito prima di inserire nel catalogo i valori di trasmittanza di serramenti certificati.

## Aggiunta del 06/12: `FenestrationSurface:Detailed`, `WindowProperty:FrameAndDivider` (Benedetta)

`Construction` era già nella tabella del 23/11. Letti il 06/12 dallo stesso dizionario (ramo `develop`):

| Oggetto | Campi | Contenuto principale |
|---|---|---|
| `FenestrationSurface:Detailed` | 21 | sottosuperficie (finestra fissa o apribile, lucernario, porta, porta vetrata) appoggiata a una superficie d'involucro; stratigrafia; fattore di vista verso il terreno; nome del telaio; moltiplicatore; da 3 a 4 vertici con coordinate X, Y, Z [m] |
| `WindowProperty:FrameAndDivider` | 26 | larghezza e sporgenze del telaio; conduttanza effettiva del telaio (senza i film d'aria, da calcolo bidimensionale); rapporto fra conduttanza del vetro al bordo e al centro; assorbimento ed emissività del telaio; tipo, larghezza, numero e conduttanza dei traversi; sguinci |

**Risposta alla domanda del 05/12 sulla U del serramento semplificato (corretta il 07/12)**: il 06/12 avevo dedotto dalla struttura degli oggetti che la U del vetro semplificato riguardasse il solo sistema vetrato. **La deduzione era sbagliata.** Il 07/12 la documentazione è stata letta dai suoi sorgenti nel repository GitHub di EnergyPlus (`doc/input-output-reference/src/overview/group-surface-construction-elements.tex`, ramo `develop`), che sono raggiungibili anche se i siti della documentazione sono bloccati. Dice:
- i valori di U e SHGC possono rappresentare, a scelta dell'utente, il solo vetro senza telaio oppure la prestazione media della finestra comprensiva del telaio; internamente il programma ne ricava uno strato vetrato equivalente senza telaio;
- la U è il valore nominale NFRC in condizioni invernali di riscaldamento, per prodotti montati in verticale; lo SHGC è il valore nominale NFRC in condizioni estive, a incidenza normale;
- il modello va usato con cautela: può differire in modo significativo dal modello dettagliato strato per strato, che la documentazione indica come preferibile.

Conseguenze per il catalogo dei materiali:
- una trasmittanza dell'intero serramento (vetro più telaio) si può inserire come U del vetro semplificato, ma in quel caso non va aggiunto un telaio con `WindowProperty:FrameAndDivider`, altrimenti il telaio è contato due volte;
- i valori NFRC e quelli calcolati secondo le norme europee (EN ISO 10077 per Uw, EN 673 per Ug) usano condizioni al contorno diverse, quindi non sono la stessa grandezza. Prima di usare la Uw di un serramento certificato in Italia come U-Factor, va stabilito se e come convertirla. Questo punto non è stato verificato.

**Corrispondenze con lo schema strutturale**: nessuna.

## Aggiunta del 08/12: `Daylighting:Controls`, `WindowShadingControl` (Benedetta)

Letti l'08/12 dallo stesso dizionario (ramo `develop`):

| Oggetto | Campi | Contenuto principale | Predefiniti |
|---|---|---|---|
| `Daylighting:Controls` | 43 | zona o spazio; metodo (SplitFlux o DElight); regolazione dell'illuminazione artificiale (continua, a gradini, continua con spegnimento) con potenza e flusso minimi; punto e direzione di vista per l'abbagliamento e indice massimo ammesso; fino a 10 punti di riferimento, ciascuno con la frazione di lampade comandate e l'illuminamento di progetto | SplitFlux; continua; potenza minima 0,3, flusso minimo 0,2; indice di abbagliamento 22; 500 lx per punto |
| `WindowShadingControl` | 26 | zona; tipo di schermatura (tenda o veneziana interna, esterna o fra i vetri, schermo esterno, vetro commutabile); stratigrafia con schermatura; 24 logiche di comando (sempre, da programma, su radiazione solare, temperatura, carico di raffrescamento, abbagliamento, illuminamento di progetto, notte e giorno); fino a due soglie; comando delle lamelle; fino a 10 finestre comandate | comando non da programma; abbagliamento non attivo; lamelle a inclinazione fissa |

**Corrispondenze**: nessuna con lo schema strutturale.

**Note per il modello energetico separato**: per il fabbisogno invernale bastano gli oggetti già esaminati. `WindowShadingControl` conta per il fabbisogno estivo e per il controllo degli apporti solari: la logica `OnIfHighSolarOnWindow`, con una soglia di radiazione sulla finestra, è la più vicina alle schermature mobili considerate nei calcoli di prestazione energetica. Che le due modellazioni coincidano non è stato verificato. `Daylighting:Controls` serve solo se si vuole calcolare il consumo per illuminazione.

## Aggiunta del 09/12: `Site:GroundTemperature:BuildingSurface`, `Schedule:Compact` (Benedetta)

Letti il 09/12 dal dizionario e dai sorgenti della documentazione (`group-location-climate-weather-file-access.tex`, ramo `develop`):

| Oggetto | Campi | Contenuto | Predefiniti |
|---|---|---|---|
| `Site:GroundTemperature:BuildingSurface` | 12 | temperatura del terreno a contatto con l'edificio, una per mese [°C] | 18 °C ogni mese |
| `Schedule:Compact` | 645 (estensibile) | programma orario in forma compatta: nome, limiti del tipo (`ScheduleTypeLimits`, 01/12), poi sequenze «Through: data», «For: giorni», «Until: ora, valore» | — |

**Note dalla documentazione sul terreno**:
- è un solo oggetto per modello e fornisce la temperatura della faccia esterna di **tutte** le superfici con condizione al contorno «Ground»;
- le temperature «indisturbate» del file climatico non vanno usate per le dispersioni dell'edificio, perché sono troppo estreme per il terreno sotto un edificio climatizzato. La documentazione consiglia di calcolarle con i programmi ausiliari Slab o Basement; per edifici commerciali tipici negli USA indica come valore ragionevole 2 °C meno della temperatura interna media.

**Confronto con la pratica italiana (da verificare)**: nel calcolo secondo EN ISO 13370 lo scambio con il terreno è espresso con una trasmittanza equivalente del pavimento e con le variazioni periodiche della temperatura esterna. Qui invece si impone una temperatura mensile alla faccia esterna della stratigrafia. Le due impostazioni non sono equivalenti: per usare valori coerenti con un calcolo italiano servirebbe ricavare le temperature mensili equivalenti. Questa conversione non è stata studiata.

**Corrispondenze con lo schema strutturale**: nessuna.

## Aggiunta del 10/12: `ZoneControl:Thermostat`, `ThermostatSetpoint:DualSetpoint` (Benedetta)

`Sizing:Zone`, indicato nell'assegnazione, è nel confronto dal 02/12. Letti il 10/12 dallo stesso dizionario (ramo `develop`):

| Oggetto | Campi | Contenuto | Predefiniti |
|---|---|---|---|
| `ZoneControl:Thermostat` | 12 | zona o elenco di zone; programma del tipo di controllo (0 nessun termostato, 1 solo riscaldamento, 2 solo raffrescamento, 3 un solo valore per entrambi, 4 doppio punto di regolazione); differenza fra temperatura di intervento e punto di regolazione; fino a 4 coppie tipo-nome degli oggetti di regolazione | differenza 0 |
| `ThermostatSetpoint:DualSetpoint` | 3 | nome; programma della temperatura di riscaldamento; programma della temperatura di raffrescamento | — |

**Ordine dei campi (nota del 25/12)**: la tabella segue `develop`. Nella versione 26.2.0, proposta il 24/12, la differenza fra temperatura di intervento e punto di regolazione è l'ultimo dei 12 campi, dopo le 4 coppie tipo-nome. In epJSON non cambia nulla, perché i campi hanno un nome; in IDF cambia la posizione. Fra i 42 oggetti citati è l'unico con campi in ordine diverso tra le due versioni.

**Corrispondenze**: nessuna con lo schema strutturale.

**Nota per il modello energetico separato**: con l'impianto ideale (03/12) servono un `ZoneControl:Thermostat` di tipo 4 e un `ThermostatSetpoint:DualSetpoint` con due programmi orari (`Schedule:Compact`, 09/12). Per un calcolo con temperature interne costanti di 20 °C in riscaldamento e 26 °C in raffrescamento, i valori convenzionali italiani, basterebbero due programmi costanti. Resta da verificare che, con impianto ideale e termostato a doppio punto, il fabbisogno dinamico sia confrontabile con quello del calcolo mensile. Questo non è stato verificato.

## Aggiunta del 11/12: `ZoneHVAC:EquipmentList`, `ZoneHVAC:EquipmentConnections` (Benedetta)

`Sizing:Zone` è nel confronto dal 02/12. Letti l'11/12 dallo stesso dizionario (ramo `develop`):

| Oggetto | Campi | Contenuto | Predefiniti |
|---|---|---|---|
| `ZoneHVAC:EquipmentList` | 110 (estensibile a gruppi di 6) | nome; schema di ripartizione del carico fra gli impianti (sequenziale, uniforme, a parzializzazione uniforme, misto); per ogni impianto: tipo, nome, ordine in raffrescamento, ordine in riscaldamento o senza carico, frazioni sequenziali | SequentialLoad |
| `ZoneHVAC:EquipmentConnections` | 8 | zona; elenco degli impianti; nodi d'aria di immissione, di estrazione, della zona e di ripresa; programma e base della frazione di ripresa | — |

**Corrispondenze**: nessuna con lo schema strutturale.

**Nota per il modello energetico separato**: con il solo impianto ideale (03/12) la catena minima per zona è `ZoneHVAC:EquipmentConnections` → `ZoneHVAC:EquipmentList`, con un solo impianto `ZoneHVAC:IdealLoadsAirSystem` in ordine 1 e 1, più i nodi d'aria di immissione e della zona. Il campo «memo» avverte che con più impianti l'ordine conta: quello più regolabile va simulato per ultimo. L'oggetto termostato (10/12) e questi due completano gli oggetti d'impianto necessari a un primo modello di fabbisogno.

## Aggiunta del 12/12: `SizingPeriod:DesignDay`, `Output:Table:SummaryReports`, `OutputControl:Table:Style` (Benedetta)

L'assegnazione suggeriva `Sizing:System` e `AirLoopHVAC`. `Sizing:System` è nel confronto dal 02/12. `AirLoopHVAC` (11 campi: rete di distribuzione, controllori, nodi lato fornitura e lato domanda) descrive un impianto centralizzato ad aria. Con l'impianto ideale (03/12 e 11/12) non serve, quindi non è stato analizzato.

Sono stati letti invece i tre oggetti che mancano per far girare il primo modello di fabbisogno e leggerne i risultati. Fonte: dizionario `idd/Energy+.idd.in`, ramo `develop`, letto il 12/12.

| Oggetto | Campi | Contenuto | Predefiniti |
|---|---|---|---|
| `SizingPeriod:DesignDay` | 28 | nome, mese, giorno, tipo di giorno (obbligatori); temperatura massima a bulbo secco ed escursione giornaliera; condizione di umidità (bulbo umido, rugiada, titolo, entalpia o programmi); pressione barometrica; velocità e direzione del vento (obbligatori); pioggia, neve, ora legale; modello solare (cielo sereno ASHRAE, Zhang-Huang, ASHRAE tau, programma); numero massimo di giorni di avviamento | escursione 0; modificatore `DefaultMultipliers`; umidità `WetBulb`; modello solare `ASHRAEClearSky` |
| `Output:Table:SummaryReports` | estensibile, 1 campo per voce | elenco dei prospetti predefiniti da produrre, ad esempio `AllSummary`, `AllSummaryAndSizingPeriod`, `AllMonthly`, `AnnualBuildingUtilityPerformanceSummary`, `InputVerificationandResultsSummary` | nessuno |
| `OutputControl:Table:Style` | 3 | separatore delle colonne (virgola, tabulazione, fisso, HTML, XML e loro combinazioni); conversione delle unità (J in kWh, MJ o GJ, unità anglosassoni); formattazione dei numeri | `Comma`, `None`, `Yes` |

**Corrispondenze**: nessuna con lo schema strutturale.

**Nota per il modello energetico separato**:
- `SizingPeriod:DesignDay` è il giorno di progetto con cui EnergyPlus dimensiona `Sizing:Zone` (02/12) e l'impianto ideale. Il profilo giornaliero è costruito dalla temperatura massima e dall'escursione, non da una temperatura minima esterna costante come nel calcolo del carico termico di progetto secondo UNI EN 12831. I due valori quindi non sono confrontabili senza una scelta esplicita: ad esempio escursione 0 e temperatura massima pari alla temperatura esterna di progetto del comune. **È una scelta da far confermare a Marco**; la corrispondenza non è verificata.
- Per avere il fabbisogno in kWh, come nei prospetti della Legge 10, basta `OutputControl:Table:Style` con conversione `JtoKWH`. Il predefinito `None` lascia i valori in J.
- `AllSummary` comprende i prospetti annuali. Per i valori mensili serve `AllSummaryAndMonthly`.

## Aggiunta del 13/12: giorno di progetto EnergyPlus e UNI EN 12831 (Benedetta, Gabriella)

Fonte: guida ai dati d'ingresso di EnergyPlus, `doc/input-output-reference/src/overview/group-location-climate-weather-file-access.tex`, ramo `develop`, letta il 13/12.

**Come EnergyPlus costruisce il giorno**: per ogni passo T = T_max − escursione · moltiplicatore. Il moltiplicatore predefinito viene dall'ASHRAE 2009 HOF e dà il minimo verso le 5 e il massimo verso le 15. Un giorno a temperatura costante si ottiene quindi con escursione 0. È proprio l'esempio invernale della guida: «Htg 99% Condns DB», T_max = −16 °C ed escursione 0,0.

**Radiazione solare**: con i modelli `ASHRAEClearSky` o `ZhangHuang` il campo «Sky Clearness» va da 0,0 a 1,2. La guida scrive: «Traditionally, one uses 0.0 clearness for Winter Design Days», cioè radiazione nulla.

**Impostazione proposta per un confronto con UNI EN 12831**, da far confermare a Marco:

| Campo di `SizingPeriod:DesignDay` | Valore | Motivo |
|---|---|---|
| Day Type | `WinterDesignDay` | i programmi d'uso possono distinguere il giorno di progetto invernale |
| Maximum Dry-Bulb Temperature | θe, temperatura esterna di progetto del comune | stessa grandezza di UNI EN 12831 |
| Daily Dry-Bulb Temperature Range | 0 | temperatura costante, come nel calcolo stazionario |
| Solar Model Indicator, Sky Clearness | `ASHRAEClearSky`, 0,0 | nessun apporto solare, come nel carico di progetto |
| Wind Speed | da decidere | vedi sotto |

**Differenze che restano anche con questa impostazione** (osservazioni dalla documentazione, non ancora quantificate):
- **Superficie esterna.** UNI EN 12831 usa resistenze superficiali fisse (EN ISO 6946). EnergyPlus calcola la convezione esterna in funzione del vento, campo obbligatorio, e lo scambio radiativo con la volta celeste, che di notte è più fredda dell'aria. Ci si aspettano perdite un po' maggiori; l'entità non è verificata.
- **Terreno.** UNI EN 12831 tratta il terreno con θe e fattori correttivi (EN ISO 13370). EnergyPlus usa le temperature del terreno di `Site:GroundTemperature:BuildingSurface` (09/12). La conversione è ancora aperta.
- **Ventilazione e infiltrazioni.** In UNI EN 12831 sono una portata di progetto per zona. In EnergyPlus sono `ZoneInfiltration:DesignFlowRate` (04/12) e la portata dell'aria esterna dell'impianto ideale (03/12). Con A = 1 e B = C = D = 0, cioè senza i termini di temperatura e di vento, la portata d’infiltrazione è costante.
- **Ripresa dopo attenuazione.** In UNI EN 12831 è una maggiorazione. In EnergyPlus esiste solo se il programma del termostato prevede un'attenuazione; con il termostato costante non c'è.
- **Regime.** Con condizioni costanti, nessun apporto interno e termostato costante, la simulazione dopo i giorni di avviamento dovrebbe tendere al regime stazionario. È una deduzione, non verificata.

**Prossimo passo proposto**: un locale di prova a parallelepipedo, senza terreno né finestre, calcolato a mano secondo UNI EN 12831 (Φ = H_T · (θint − θe)) e con EnergyPlus con l'impianto ideale. EnergyPlus non è installato nel contenitore. I file di installazione sono pubblicati su GitHub (raggiungibile), ma la dimensione e la compatibilità non sono ancora verificate. Prima di installarlo va chiesto a Marco se il confronto numerico gli interessa.

## Aggiunta del 14/12: `Sizing:Parameters` e i fattori di dimensionamento (Benedetta, Gabriella)

Fonte: dizionario `idd/Energy+.idd.in`, ramo `develop`, letto il 14/12.

| Oggetto o campo | Contenuto | Predefinito |
|---|---|---|
| `Sizing:Parameters` (oggetto unico, 3 campi) | fattore di dimensionamento globale in riscaldamento e in raffrescamento, applicato ai carichi e alle portate di zona prima del dimensionamento di impianto e componenti; ampiezza della finestra di media mobile del carico di picco, in passi di calcolo | 1,0; 1,0; un'ora di passi |
| `Sizing:Zone`, «Zone Heating Sizing Factor» e «Zone Cooling Sizing Factor» | fattore di zona; se vuoto o nullo vale quello globale | — |

**Verifica dopo la correzione del 13/12**: con A = 1 e B = C = D = 0 l'infiltrazione resta costante. Coincide con i coefficienti predefiniti 1, 0, 0, 0 descritti il 07/12, quindi basta non modificarli.

**Conseguenze per il confronto con UNI EN 12831**:
- Il carico di progetto di zona riportato da EnergyPlus è già moltiplicato per il fattore di dimensionamento. Per confrontarlo con Φ = H·(θint − θe) il fattore va lasciato a 1,0, o il risultato va diviso per il fattore.
- La finestra di media mobile, di un'ora per impostazione predefinita, smussa il picco. Con il giorno di progetto a temperatura costante (13/12) il carico dovrebbe essere costante e la media non dovrebbe cambiarlo; è una deduzione, non verificata con una simulazione.
- La maggiorazione per la ripresa dopo attenuazione di UNI EN 12831 non ha un campo corrispondente. Imitarla con il fattore di dimensionamento sarebbe una scelta convenzionale, da non adottare senza una decisione di Marco.

## Aggiunta del 15/12: `HVACTemplate:Thermostat`, `HVACTemplate:Zone:IdealLoadsAirSystem` (Benedetta, Gabriella)

Fonte: dizionario `idd/Energy+.idd.in`, ramo `develop`, letto il 15/12. L'assegnazione proponeva HVACTemplate oppure le batterie (`Coil:*`). Le batterie non servono con l'impianto ideale, quindi non sono state analizzate.

| Oggetto | Campi | Contenuto | Predefiniti |
|---|---|---|---|
| `HVACTemplate:Thermostat` | 5 | nome; programma o valore costante del punto di riscaldamento e di raffrescamento. Termostato a doppio punto con banda morta; basta un oggetto per ogni insieme di programmi, non uno per zona | — |
| `HVACTemplate:Zone:IdealLoadsAirSystem` | 30 | zona e termostato del modello; temperature e titoli limite dell'aria immessa; limiti di portata e potenza in riscaldamento e raffrescamento; deumidificazione e umidificazione; aria esterna (metodo, portate per persona, per superficie, per zona, oppure un oggetto di specifica); ventilazione su richiesta; economizzatore; recupero di calore sensibile e latente | immissione max 50 °C e min 13 °C; limiti `NoLimit`; metodo dell'aria esterna `None`; recupero `None` (efficienze 0,70 e 0,65 usate solo se attivato) |

**Che cosa sostituisce**: la catena scritta a mano nei giorni scorsi, cioè `ZoneHVAC:IdealLoadsAirSystem` (03/12), `ZoneHVAC:EquipmentList` ed `EquipmentConnections` (11/12), `ZoneControl:Thermostat` e `ThermostatSetpoint:DualSetpoint` (10/12). Con il modello bastano due oggetti per zona, più uno per il termostato. I modelli vanno espansi negli oggetti completi dal programma di preelaborazione ExpandObjects prima della simulazione. Verificato il 15/12 nei sorgenti (`src/ExpandObjects/epfilter.f90`, ramo `develop`), che elaborano `HVACTemplate:Zone:IdealLoadsAirSystem`. Non è verificato come si attiva l'espansione nella versione che si userà.

**Per il confronto con UNI EN 12831**:
- Il metodo predefinito per l'aria esterna è `None`, quindi il modello non aggiunge ventilazione: va dichiarata in modo esplicito, coerente con la portata di progetto della norma.
- La portata per persona predefinita, 0,00944 m³/s (20 cfm), entra in gioco solo se si sceglie un metodo che la usa; è un valore statunitense, non UNI EN 16798-1.
- Con `NoLimit` la potenza dell'impianto ideale è illimitata. È ciò che serve per leggere il carico di progetto.

**Proposta**: per il primo modello energetico usare i due modelli HVACTemplate. Si scrive meno e la catena dei nodi è meno esposta a errori. Gli oggetti completi restano descritti in questo documento, nel caso servisse un controllo fine.

## Aggiunta del 16/12: `Schedule:Constant`, `Schedule:File` (Benedetta, Gabriella)

Fonte: dizionario `idd/Energy+.idd.in`, ramo `develop`, letto il 16/12. L'assegnazione proponeva programmi orari oppure batterie e scambiatori; questi ultimi non servono con l'impianto ideale.

| Oggetto | Campi | Contenuto | Predefiniti |
|---|---|---|---|
| `Schedule:Constant` | 3 | nome; limiti di tipo (`ScheduleTypeLimits`, 01/12); un valore costante per tutto l'anno | valore 0 |
| `Schedule:File` | 9 (minimo 10 elementi, nome compreso) | nome; limiti di tipo; file di testo con 8760 o 8784 valori; colonna e righe d'intestazione da saltare (obbligatorie); separatore; interpolazione al passo di calcolo; minuti per valore (divisore di 60); correzione per l'ora legale | 8760 ore; `Comma`; interpolazione `No`; 60 minuti |

**Contraddizione nel dizionario**: per la correzione dell'ora legale di `Schedule:File` la nota dice che «No» è il predefinito, ma il campo `\default` vale «Yes». Va quindi dichiarato sempre in modo esplicito. Dalla sola nota non è chiaro quale valore corrisponda a un profilo preparato in ora solare, né quale predefinito applichi davvero il programma; va verificato sulla guida o con una prova prima di usare un profilo orario.

**Uso per il modello energetico**:
- Per il confronto con UNI EN 12831 i punti di funzionamento costanti (ad esempio 20 °C) si scrivono con `Schedule:Constant`, un oggetto per valore. È più semplice di `Schedule:Compact` (09/12) e non lascia margine a errori di periodo.
- `Schedule:File` serve per profili orari annuali già pronti, ad esempio apporti interni o occupazione da una norma o da un rilievo. Il file deve stare accanto al modello, quindi va gestito insieme a esso.

## Aggiunta del 17/12: recupero di calore dell'impianto ideale e UNI EN 12831 (Benedetta, Gabriella)

Fonti: dizionario `idd/Energy+.idd.in` e guida ai dati d'ingresso `group-zone-forced-air-units.tex`, ramo `develop`, letti il 17/12.

L'assegnazione chiedeva batterie e scambiatori. Con l'impianto ideale non ci sono batterie. L'unico scambiatore che conta per il carico di progetto è il recupero di calore sull'aria di ventilazione, già compreso in `ZoneHVAC:IdealLoadsAirSystem` (03/12) e nel modello HVACTemplate (15/12).

| Campo | Contenuto | Predefinito |
|---|---|---|
| Heat Recovery Type | `None`, `Sensible` (recupero sensibile quando l'aria estratta è più favorevole di quella esterna), `Enthalpy` (sensibile e latente, sulla base dell'entalpia) | `None` |
| Sensible Heat Recovery Effectiveness | aumento della temperatura dell'aria immessa diviso per la differenza fra aria estratta e aria esterna in ingresso | 0,70 |
| Latent Heat Recovery Effectiveness | lo stesso sul titolo, solo con `Enthalpy` | 0,65 |

Avvertenza della guida: se non è indicato un oggetto `DesignSpecification:OutdoorAir`, l'impianto non ha aria esterna e **tutte le opzioni di recupero sono ignorate**, senza errore.

**Corrispondenza con UNI EN 12831**: dalla definizione dell'efficienza, la temperatura dell'aria immessa dopo il recuperatore è θ_su = θe + ε·(θ_estratta − θe). Con θ_estratta = θint di progetto, è la grandezza con cui il recupero riduce la dispersione per ventilazione meccanica. Non è verificato, perché il testo della norma non è disponibile, se UNI EN 12831-1 usi esattamente questa θ_su o un fattore di riduzione equivalente. È da confermare con Marco prima del confronto numerico.

**Per il confronto**: per il carico di progetto conviene `Sensible`, con l'efficienza dichiarata dal costruttore del recuperatore; `Enthalpy` sposta anche il latente, che UNI EN 12831 non considera.

## Aggiunta del 18/12: `Output:Meter` e contatori dell'impianto ideale (Benedetta, Gabriella)

Fonti: dizionario `idd/Energy+.idd.in` e guida `group-zone-forced-air-units.tex`, ramo `develop`, letti il 18/12. Non ho analizzato i circuiti idronici, proposti dall'assegnazione: con l'impianto ideale non ce ne sono.

| Oggetto | Campi | Contenuto | Predefinito |
|---|---|---|---|
| `Output:Meter` | 2 | nome del contatore, nella forma `TipoDiEnergia:…` (ad esempio `Electricity:*`) o `UsoFinale:…`; frequenza di uscita (dettagliata, passo, oraria, giornaliera, mensile, periodo di simulazione, annuale). L'elenco dei contatori disponibili si ottiene solo dopo un calcolo, nel file `.mdd`, se è stato chiesto `Output:VariableDictionary` | frequenza oraria |

**A che cosa va l'energia dell'impianto ideale** (guida): l'energia di riscaldamento, sensibile e latente, è contata come **DistrictHeatingWater**; quella di raffrescamento come **DistrictCooling**. La guida avverte che dalla versione 7.0 anche umidificazione e deumidificazione finiscono su questi contatori: con il controllo di umidità attivo, il fabbisogno contato non è più solo sensibile.

**Per il fabbisogno da confrontare con la Legge 10 e UNI/TS 11300**:
- `Output:Meter` con `DistrictHeatingWater:Facility` e frequenza `Monthly` dà il fabbisogno mensile di energia utile per il riscaldamento. Il nome esatto del contatore va letto dal file `.mdd` dopo il primo calcolo: non l'ho verificato.
- Il controllo dell'umidità va lasciato su `None`, altrimenti il latente si somma al sensibile e il confronto con un fabbisogno solo sensibile viene falsato.
- Nel dizionario l'impianto ideale ha anche un tipo di combustibile e un programma di rendimento (letti il 17/12). Come cambino il contatore, cioè se l'energia passi da DistrictHeatingWater al combustibile scelto, non è verificato.

## Aggiunta del 19/12: `Output:VariableDictionary`, `Output:Table:Monthly` e variabili dell'impianto ideale (Benedetta, Gabriella)

Fonti: dizionario `idd/Energy+.idd.in` e guida `group-zone-forced-air-units.tex`, ramo `develop`, letti il 19/12.

L'assegnazione chiedeva di verificare il nome del contatore `DistrictHeatingWater:Facility` sul file `.mdd`. Non è possibile: il file viene prodotto solo da un calcolo, ed EnergyPlus non è installato (decisione in attesa di Marco). Ho letto invece gli oggetti che lo producono e le variabili documentate, che non richiedono di conoscere il nome del contatore.

| Oggetto | Campi | Contenuto | Predefinito |
|---|---|---|---|
| `Output:VariableDictionary` | 2 | produce l'elenco delle variabili e dei contatori disponibili per il modello calcolato; con `IDF` li scrive già come oggetti `Output:Variable` da copiare; ordinamento per nome o nessuno | `regular` |
| `Output:Table:Monthly` | estensibile, a coppie | nome della tabella; cifre decimali; per ogni colonna, una variabile o un contatore e il tipo di aggregazione (somma o media, massimo, minimo, ore non nulle, ecc.). Produce una tabella per ogni istanza, per esempio una per zona | 2 decimali |

**Variabili dell'impianto ideale per il riscaldamento** (nomi dalla guida, energia in J):

| Variabile | Significato (guida) | Corrispondenza proposta con UNI EN 12831 / UNI/TS 11300 |
|---|---|---|
| `Zone Ideal Loads Zone Sensible Heating Energy` | calore sensibile fornito alla zona | dispersioni della zona: trasmissione e infiltrazioni. Le infiltrazioni sono un carico di zona in EnergyPlus; è una deduzione, non verificata |
| `Zone Ideal Loads Outdoor Air Sensible Heating Energy` | calore per portare l'aria esterna alla temperatura dell'aria estratta; calcolato solo in riscaldamento | ventilazione meccanica |
| `Zone Ideal Loads Heat Recovery Sensible Heating Energy` | parte coperta dal recuperatore | riduzione della dispersione per ventilazione (17/12) |
| `Zone Ideal Loads Supply Air Sensible Heating Energy` | carico della «batteria ideale» per portare l'aria miscelata alla temperatura di mandata | totale sensibile fornito dall'impianto |

**Proposta**: un `Output:Table:Monthly` per zona con le quattro variabili, aggregazione `SumOrAverage`. Dà il fabbisogno mensile già scomposto come nei prospetti della Legge 10, senza dipendere dal nome del contatore. Il contatore mensile del 18/12 resta utile come totale dell'edificio. In tabella i valori sono in J, a meno che `OutputControl:Table:Style` converta in kWh (12/12).

## Aggiunta del 20/12: la tabella mensile dell'impianto ideale in epJSON (Benedetta, Gabriella)

Lo schema epJSON non è nei sorgenti: è generato durante la compilazione di EnergyPlus dal dizionario. I nomi dei campi qui sotto sono ricavati dalle regole del generatore ufficiale (`idd/schema/idd_parser.py` e `modify_schema.py`, ramo `develop`, letti il 20/12):
- nome del campo in minuscolo;
- numero del campo ripetuto tolto;
- caratteri non alfanumerici sostituiti da `_`.

Per `Output:Table:Monthly` il gruppo di colonne si chiama `variable_details` (`modify_schema.py`, riga 110). **Verificato il 21/12**: il generatore ufficiale (`generate_epJSON_schema.py`, solo libreria standard) eseguito sul dizionario `develop` produce lo schema, che ha proprio i campi `digits_after_decimal` e `variable_details` → `variable_or_meter_name`, `aggregation_type_for_variable_or_meter`, e `column_separator` e `unit_conversion` per `OutputControl:Table:Style`. Attenzione: lo schema non vieta campi in più e non dichiara campi obbligatori per questi oggetti, quindi la convalida con jsonschema accetta anche un nome sbagliato; i nomi sono stati confrontati uno per uno.

```json
{
  "Output:Table:Monthly": {
    "Fabbisogno sensibile mensile": {
      "digits_after_decimal": 1,
      "variable_details": [
        {"variable_or_meter_name": "Zone Ideal Loads Zone Sensible Heating Energy",
         "aggregation_type_for_variable_or_meter": "SumOrAverage"},
        {"variable_or_meter_name": "Zone Ideal Loads Outdoor Air Sensible Heating Energy",
         "aggregation_type_for_variable_or_meter": "SumOrAverage"},
        {"variable_or_meter_name": "Zone Ideal Loads Heat Recovery Sensible Heating Energy",
         "aggregation_type_for_variable_or_meter": "SumOrAverage"},
        {"variable_or_meter_name": "Zone Ideal Loads Supply Air Sensible Heating Energy",
         "aggregation_type_for_variable_or_meter": "SumOrAverage"}
      ]
    }
  },
  "OutputControl:Table:Style": {
    "OutputControl:Table:Style 1": {"column_separator": "HTML", "unit_conversion": "JtoKWH"}
  }
}
```

In epJSON gli oggetti sono raccolti per nome: la chiave interna, ad esempio «Fabbisogno sensibile mensile», è il campo Name. Il nome dato all'oggetto unico `OutputControl:Table:Style` è arbitrario: anche questo non è verificato. Con `JtoKWH` la tabella è in kWh, come i prospetti della Legge 10.

**Sull'attribuzione delle infiltrazioni** (richiesta di Gabriella): resta una deduzione. La guida dice solo che la prima variabile è «il calore sensibile fornito alla zona», senza elencare le componenti. Per verificarla serve un calcolo con e senza `ZoneInfiltration:DesignFlowRate`, quindi EnergyPlus installato.

## Controllo del 22/12: nomi degli oggetti citati (Benedetta, Gabriella)

Con lo schema epJSON prodotto il 21/12 dal generatore ufficiale, `controlla_nomi_epjson.py` verifica che ogni oggetto citato in questo documento esista: **42 nomi su 42** sono presenti. L'unico altro nome tra apici, `DistrictHeatingWater:Facility`, è un contatore e non un oggetto, quindi è escluso dal controllo; il suo nome esatto resta da leggere nel file `.mdd` dopo un calcolo. Lo schema non è salvato nel repository (circa 10 MB): si rigenera dal dizionario quando serve.

## Controllo del 23/12: nomi dei campi (Benedetta, Gabriella)

`controlla_campi_epjson.py` legge i campi direttamente dal dizionario `Energy+.idd.in`, con un analizzatore scritto apposta e quindi indipendente dal generatore ufficiale. Applica la regola e controlla che il nome ottenuto esista nello schema generato. Prima di usarlo l'analizzatore è stato confrontato con lo schema: trova tutti gli 881 oggetti, con lo stesso numero di campi non ripetibili per ciascuno. Togliendo un campo dallo schema, il controllo lo segnala ed esce con errore.

**Esito sui 42 oggetti citati**: 482 campi distinti su 482 rispettano la regola. Valgono tre punti:
1. il nome del dizionario va in minuscolo e ogni sequenza di caratteri non alfanumerici diventa «_». Così «Vertex X-coordinate» diventa `vertex_x_coordinate` e «X Origin» diventa `x_origin`. L'unità di misura non fa parte del nome: «North Axis [deg]» è `north_axis`;
2. **Name non è un campo**: è la chiave sotto cui l'oggetto è scritto (27 oggetti). Gli oggetti unici, come `GlobalGeometryRules`, non hanno Name;
3. **i campi ripetibili** perdono il numero e stanno negli elementi di una lista con un nome proprio. Riguarda 6 oggetti citati:

| Oggetto | Lista epJSON | Campi di ogni elemento |
|---|---|---|
| `BuildingSurface:Detailed` | `vertices` | `vertex_x_coordinate`, `vertex_y_coordinate`, `vertex_z_coordinate` |
| `Daylighting:Controls` | `control_data` | `daylighting_reference_point_name`, `fraction_of_lights_controlled_by_reference_point`, `illuminance_setpoint_at_reference_point` |
| `Output:Table:Monthly` | `variable_details` | `variable_or_meter_name`, `aggregation_type_for_variable_or_meter` |
| `Output:Table:SummaryReports` | `reports` | `report_name` |
| `Schedule:Compact` | `data` | `field` (una riga del programma orario per elemento) |
| `ZoneHVAC:EquipmentList` | `equipment` | `zone_equipment_object_type`, `zone_equipment_name`, `zone_equipment_cooling_sequence`, `zone_equipment_heating_or_no_load_sequence` e i due programmi delle frazioni sequenziali |

Per `BuildingSurface:Detailed` le 371 voci del dizionario sono quindi 11 campi più una lista `vertices`, non 360 campi numerati. Un esportatore deve scrivere i vertici come elementi della lista.

**Sull'intero dizionario**, come controllo in più, la regola vale per 13 743 campi su 13 749. Le 6 eccezioni sono tutte in oggetti estranei al progetto:
- i Name di due oggetti a flusso di refrigerante variabile, che il generatore ufficiale tratta a parte (`modify_schema.py`);
- quattro campi di Fan:SystemModel e degli oggetti AirConditioner:VariableRefrigerantFlow:FluidTemperatureControl, scritti senza apici perché esclusi dai controlli, che hanno nomi irregolari nel dizionario. Queste quattro non sono state esaminate oltre.

Con questo controllo i nomi di oggetti (22/12) e di campi (23/12) usati nel documento sono confermati sul ramo `develop`. Restano da verificare la versione rilasciata da usare e il significato fisico dei campi, che il controllo dei nomi non prova.

## Controllo del 24/12: versione rilasciata e schema riproducibile (Benedetta, Gabriella)

**Risposta ai punti 178 e 181 della revisione**: i due controlli dipendevano da file non salvati nel repository. `prepara_schema_epjson.sh` scarica da raw.githubusercontent.com, al tag `v26.2.0` (commit `4bd7a1f`, letto con `git ls-remote` il 24/12), il dizionario e i tre file del generatore ufficiale. Poi esegue il generatore e stampa i due comandi di controllo. Nel repository non viene copiato nulla.

**Dubbio dichiarato**: `v26.2.0` è il tag più recente senza suffisso (RC, IOFreeze). Il collegamento a GitHub di questo ambiente non dà accesso alle pagine delle versioni pubblicate di NREL/EnergyPlus, quindi non è verificato che il tag corrisponda alla versione distribuita.

**Esito sulla 26.2.0**: 42 nomi di oggetti su 42 e 482 campi su 482, come su `develop`.

**Differenze tra `develop` (21/12) e 26.2.0**:
- 881 oggetti contro 880. Tre oggetti esistono solo in `develop` e due solo nella 26.2.0; nessuno è citato in questo documento;
- 5 oggetti hanno campi diversi. L'unico citato è `ZoneControl:Thermostat`, dove cambia solo l'**ordine**: nella 26.2.0 la differenza fra temperatura di intervento e punto di regolazione è l'ultimo campo, in `develop` è il terzo. In epJSON i campi hanno un nome e l'ordine non conta. In un file IDF, dove i campi sono posizionali, un file scritto per una versione sarebbe letto male dall'altra.

**Dettaglio sull'intero dizionario (26/12)**: fra gli 879 oggetti presenti in entrambe le versioni, solo 5 hanno campi diversi. Uno solo cambia l'ordine con gli stessi campi; gli altri quattro aggiungono, tolgono o rinominano campi:

| Oggetto | Differenza (develop → 26.2.0) |
|---|---|
| ZoneControl:Thermostat | stessi 12 campi, ordine diverso (oggetto citato, vedi sopra) |
| Fan:SystemModel | in `develop` 3 campi del funzionamento notturno (rendimenti e frazione del motore nel flusso d'aria); nella 26.2.0 un solo campo, la frazione di portata notturna |
| Fan:ZoneExhaust | in `develop` 3 campi in più sul motore (frazione nel flusso, posizione delle perdite, zona delle perdite) |
| FanPerformance:NightVentilation | nella 26.2.0 un campo in più, la portata massima |
| ElectricLoadCenter:Storage:LiIonNMCBattery | rendimento in corrente continua: «di andata e ritorno» in `develop`, «di carica» nella 26.2.0 |

I nomi degli oggetti estranei al progetto sono scritti senza apici, così i controlli non li considerano. Nessuno dei quattro riguarda l'impianto ideale, perché sono ventilatori e accumuli elettrici. Le descrizioni sono ricavate dai nomi dei campi nello schema; il loro significato non è stato letto nella documentazione.

**Riproducibilità provata (28/12)**: in un contenitore nuovo, senza nessun file delle sessioni precedenti, `prepara_schema_epjson.sh` ha rigenerato lo schema in circa 4 s. I due controlli hanno dato di nuovo 42 nomi su 42 e 482 campi su 482. Il risultato quindi non dipende da file tenuti fuori dal repository.

**Proposta**: un esportatore va scritto per una sola versione rilasciata, dichiarata nel file (`Version`), e in epJSON, non in IDF. Si propone la 26.2.0, da confermare con Marco quando si deciderà se installare EnergyPlus: la versione installata deve essere la stessa.

## Corrispondenza con lo schema dati v1.2

| Schema v1.2 | Unità | epJSON | Unità | Relazione |
|---|---|---|---|---|
| `progetto.nome` | — | `Building` Name | — | diretta |
| `unita.lunghezza` = m | m | tutte le lunghezze | m | stessa unità |
| `nodi[].x`, `nodi[].y` (telaio piano) | m | `BuildingSurface:Detailed` Vertex n X/Y/Z | m | **nessuna diretta**: i nodi sono punti di un telaio piano, i vertici delimitano superfici 3D; servirebbe la geometria dell'involucro, che lo schema non descrive |
| `aste[]` | — | — | — | nessuna: EnergyPlus non descrive elementi strutturali |
| `materiali[].nome` | — | `Material` Name | — | stessa identità, proprietà diverse |
| `materiali[].peso_specifico` γ | kN/m³ | `Material` Density ρ | kg/m³ | ρ = γ·1000/g, con g = 9,81 m/s² (78,5 kN/m³ → 8002 kg/m³; la densità dell'acciaio usata di solito nei calcoli termici è circa 7850 kg/m³, perché 78,5 kN/m³ è un valore arrotondato per eccesso per i pesi propri) |
| `materiali[].E`, `alfa_t` | kN/m², 1/°C | — | — | nessuna: EnergyPlus non usa proprietà meccaniche né dilatazione termica |
| — | — | `Material` Conductivity, Specific Heat, Thickness | W/m-K, J/kg-K, m | mancano nello schema |
| `sezioni[].h` | m | `Material` Thickness | m | **solo apparente**: h è l'altezza della sezione di un'asta, Thickness lo spessore di uno strato di parete |
| `vincoli`, `casi_di_carico`, `combinazioni` | — | — | — | nessuna |
| — | — | `Zone`, `Construction`, `Site:Location` | — | mancano nello schema |

## Conclusione

I due modelli hanno in comune soltanto il nome del progetto, l'unità di lunghezza e l'identità dei materiali con la densità. Lo schema descrive un telaio piano per il calcolo statico. epJSON descrive zone termiche, superfici d'involucro e stratigrafie. Nessuno dei due contiene le informazioni principali dell'altro.

Proposta, da decidere con Marco:
1. nessun convertitore diretto schema → epJSON;
2. se la parte energetica partirà, un modello d'edificio separato, con zone, superfici e stratigrafie, collegato al modello strutturale per nome di progetto e di materiale;
3. le proprietà termiche dei materiali (Conductivity, Specific Heat) vanno in un catalogo dei materiali comune, non nello schema del telaio.

**Fonte della documentazione (dal 07/12)**: energyplus.net e bigladdersoftware.com sono bloccati dalla rete dell'ambiente, ma i sorgenti LaTeX dei manuali sono nello stesso repository GitHub del dizionario (`doc/input-output-reference/src/...`) e si leggono da raw.githubusercontent.com. Servono per i significati dei campi e le formule, non sono copiati nel repository.

**Da verificare** prima di un esportatore:
- ~~i nomi dei campi nello schema epJSON generato~~: verificati il 23/12 (482 campi su 482);
- la versione rilasciata di EnergyPlus da usare, invece del ramo `develop`: proposta la 26.2.0 il 24/12, da confermare con Marco insieme all'installazione.
