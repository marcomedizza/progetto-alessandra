# Rapporto di Benedetta — 13/12/2026

**Fatto, con Gabriella** (commit aac17da e d1162e2): giorno di progetto EnergyPlus e UNI EN 12831, dalla guida ai dati d'ingresso. T = T_max − escursione·moltiplicatore; con escursione 0 il giorno è a temperatura costante, come nell'esempio invernale della guida; nebulosità 0,0 «tradizionale» per i giorni invernali. Restano quattro differenze non quantificate: superficie esterna (vento, cielo), terreno, ventilazione, ripresa. Il secondo commit corregge i coefficienti dell'infiltrazione costante (B = C = D = 0). Prossimo passo proposto: un locale di prova calcolato a mano e con EnergyPlus, che però non è installato; serve il consenso di Marco.

*Rapporto scritto dall'esecuzione giornaliera; il lavoro indicato è nei commit citati.*
