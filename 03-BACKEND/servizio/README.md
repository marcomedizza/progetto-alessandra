# Servizio di calcolo (Natalia)

FastAPI. Valida il modello con `01-ARCHITETTURA/DATA_SCHEMA.json`, controlla la coerenza dei riferimenti (nodi, aste, materiali, sezioni), chiama il solutore Fortran tramite il convertitore e restituisce i risultati. Pubblica anche l'interfaccia 3D.

    04-FORTRAN-SOLVER/build.sh
    python3 -m pip install fastapi uvicorn jsonschema httpx
    python3 -m uvicorn --app-dir 03-BACKEND/servizio app:app --port 8000

| Metodo | Percorso | Funzione |
|---|---|---|
| GET | `/api/salute` | stato del servizio, del solutore e dello schema |
| GET | `/api/casi`, `/api/casi/{nome}` | elenco e contenuto dei casi di prova |
| POST | `/api/valida` | errori di schema e di coerenza |
| POST | `/api/calcola?caso=ID` | risultati (422 con l'elenco degli errori se il modello non è valido o la struttura è labile) |

Prove: `python3 03-BACKEND/servizio/test_app.py`. Sono **49** (aggiornato il 13/12, il 14/12, il 20/12 e il 28/12, Natalia; fino a questa data il README ne indicava ancora 8, il numero del 29/10). Tutte passano per `/api/calcola` e quindi per il Fortran, tranne `test_massimi_m_interfaccia`, che confronta l'interfaccia con il riferimento Python e richiede Node. Il binario si sceglie con `TELAIO2D_BIN`; il 13/12 sono state superate anche con il binario di rilascio.

| Gruppo | Prove | Cosa controllano |
|---|---|---|
| Servizio | `test_salute`, `test_elenco`, `test_frontend`, `test_limite_nodi_accettato`, `test_limite_dimensione` | punti d'accesso, pagina dell'interfaccia, limiti di dimensione del modello |
| Dati errati | `test_modello_non_valido`, `test_riferimento_errato`, `test_struttura_labile`, `test_v11_controlli`, `test_cedimento_su_molla_rifiutato`, `test_dati_errati`, `test_validatore_rapido_concorde`, `test_validatori_discordi`, `test_convertitore_rifiuta_dtu_con_assiale_rigida` | risposta 422 con l'elenco degli errori, mai un errore interno (500); il convertitore rifiuta da solo ΔT uniforme con assiale rigida (punto 154) |
| Avvisi | `test_avvisi_di_plausibilita` | punto 76: oltre le soglie il calcolo procede con un avviso |
| Soluzioni chiuse | `test_calcola_c1`, `test_calcola_c3`, `test_c9_cerniera_e_molla`, `test_rotazioni_alle_cerniere`, `test_v11_trapezi_e_cedimenti`, `test_trapezio_normale_asta_inclinata`, `test_v12_distorsioni_termiche`, `test_cerniera_e_termica`, `test_trapezio_con_cerniera`, `test_tre_cerniere_cedimento_isostatico`, `test_c27_termica_su_travi_isostatiche`, `test_c31_carichi_misti_e_termica`, `test_una_cerniera_e_vento_reinserito`, `test_combinazione_due_piani`, `test_punto_della_forza_concentrata` | valori a mano o statica dei casi C1–C33 |
| Valori a mano C34–C53 | `test_casi_c34_c53_dal_servizio` | 127 valori degli `atteso.json`, con le letture e le tolleranze di `verifica_casi.py` |
| Equilibrio | `test_equilibrio_globale_dal_servizio` | ΣX, ΣY e ΣM di reazioni e carichi per i 107 casi e combinazioni di C1–C53, con le risultanti di `prova_equilibrio.py` |
| Combinazioni | `test_combinazione_lineare`, `test_combinazione_carico_e_termica`, `test_sovrapposizione_con_cedimenti` | combinazione = somma pesata dei casi; 62 combinazioni su 62 contro il caso unico |
| Modelli dall'interfaccia | `test_modello_modificato`, `test_sezione_e_materiale_inseriti`, `test_termica_dal_pannello`, `test_identificativi_non_consecutivi_v12`, `test_nodi_in_ordine_qualsiasi` | identificativi non consecutivi, ordine qualsiasi, dati inseriti dal pannello |
| Modelli grandi e numerica | `test_modello_grande`, `test_modello_grande_con_cedimenti`, `test_assiale_rigida_indipendente_dalla_scala`, `test_rapporto_assiale_uguale`, `test_esponente_a_tre_cifre` | telaio 20 × 100 (6363 gdl), area fittizia, formato dei numeri |
| Copertura e coerenza | `test_copertura_dei_casi`, `test_nomi_dei_vincoli_uguali_nel_pannello`, `test_readme_del_solutore_allineato`, `test_massimi_m_interfaccia` | 34 funzioni e 27 combinazioni di carico, ciascuna con almeno due casi (dal 18/12, punto 171); nomi dei vincoli uguali nel pannello; righe d'ingresso e d'uscita del README del solutore riprodotte da convertitore e solutore (punto 173); massimi di \|M\| dell'interfaccia entro lo 0,5 % del riferimento su 2001 punti (dal 29/12 301 aste di casi e combinazioni; 242 il 28/12, solo casi) |

I valori a mano sono 127 dal 18/12. I casi C48 (8 valori), C49 (7), C50 (8), C51, C52 e C53 (5 ciascuno) sono stati aggiunti per rinforzare funzioni provate da un solo caso, non per raggiungere un numero; l'equilibrio globale controlla tutti i casi.
