// Collegamento tra vista (Irene), pannello proprietà (Lucia), risultati (Mariana) e servizio (Natalia).
import { Vista } from './vista.js';
import { pannelloProprieta } from './proprieta.js';
import { disegnaRisultati, tabellaRisultati } from './risultati.js';
import { pannelloModifica, modelloNuovo, aggiungiNodo, aggiungiAsta } from './modifica.js';

const $ = (s) => document.querySelector(s);
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Caso effettivo: un caso di carico, oppure una combinazione resa come caso con carichi moltiplicati (sola lettura).
function casoEffettivo(m, valore) {
  if (!valore?.startsWith('comb:')) return m.casi_di_carico.find((c) => c.id === valore) || m.casi_di_carico[0];
  const comb = (m.combinazioni || []).find((c) => c.id === valore.slice(5));
  const out = { id: comb.id, nome: comb.nome, _combinazione: true, carichi_nodali: [], carichi_aste: [], cedimenti: [], carichi_termici: [], peso_proprio: false };
  for (const [cid, f] of Object.entries(comb.coefficienti)) {
    const c = m.casi_di_carico.find((x) => x.id === cid);
    if (!c) continue;
    for (const q of c.carichi_nodali || []) out.carichi_nodali.push({ nodo: q.nodo, Fx: f * (q.Fx || 0), Fy: f * (q.Fy || 0), Mz: f * (q.Mz || 0) });
    for (const q of c.carichi_aste || []) {
      out.carichi_aste.push(q.tipo === 'concentrato' ? { ...q, P: f * q.P }
        : q.tipo === 'distribuito_trapezio' ? { ...q, q_i: f * q.q_i, q_j: f * q.q_j } : { ...q, q: f * q.q });
    }
    for (const t of c.carichi_termici || []) out.carichi_termici.push({ asta: t.asta, dT_u: f * (t.dT_u || 0), dT_g: f * (t.dT_g || 0) });
    for (const d of c.cedimenti || []) out.cedimenti.push({ nodo: d.nodo, ux: f * (d.ux || 0), uy: f * (d.uy || 0), rz: f * (d.rz || 0) });
    if (c.peso_proprio) {   // peso proprio come carico uniforme equivalente su ogni asta
      for (const a of m.aste) {
        const mat = m.materiali.find((x) => x.id === a.materiale), se = m.sezioni.find((x) => x.id === a.sezione);
        if (mat?.peso_specifico) out.carichi_aste.push({ asta: a.id, tipo: 'distribuito_uniforme', direzione: 'globale_y', q: -f * mat.peso_specifico * se.A });
      }
    }
  }
  return out;
}
const stato = { modello: null, caso: null, ris: null, selezione: null, servizio: false, disegno: null, storia: [] };

// Annulla (D13, Lucia): copie del modello dopo ogni modifica, al massimo 50 e al massimo 20 milioni di
// caratteri in tutto (circa 40 MB in memoria). Punto 34: un modello da 4681 nodi occupa 1,4 milioni di
// caratteri, quindi ne restano circa 14 annullamenti; si conservano comunque le ultime due copie.
const STORIA_MAX_COPIE = 50, STORIA_MAX_CARATTERI = 20e6;
function memorizza() {
  stato.storia.push(JSON.stringify(stato.modello));
  let tot = stato.storia.reduce((n, c) => n + c.length, 0);
  while (stato.storia.length > 2 && (stato.storia.length > STORIA_MAX_COPIE || tot > STORIA_MAX_CARATTERI)) {
    tot -= stato.storia.shift().length;
  }
}
function annulla() {
  if (stato.storia.length < 2) { messaggio('Niente da annullare'); return; }
  stato.storia.pop();
  stato.modello = JSON.parse(stato.storia.at(-1));
  stato.ris = null; stato.selezione = null;
  if (stato.disegno) stato.disegno.ultimo = null;
  aggiorna();
  if (stato.disegno) vista.mostraGrigliaDisegno(true);
  messaggio('Ultima modifica annullata: premi «Calcola» per aggiornare i risultati');
}

const vista = new Vista($('#vista'), (sel) => { stato.selezione = sel; aggiorna(); });

function messaggio(testo, tipo = '') { const e = $('#stato'); e.textContent = testo; e.className = tipo; }

function opzioni() {
  return { deformata: $('#chk-def').checked, diagramma: document.querySelector('input[name=diag]:checked').value };
}

function aggiorna(ridisegnaModello = true) {
  const m = stato.modello;
  if (!m) return;
  stato.caso = casoEffettivo(m, $('#sel-carico').value);
  if (ridisegnaModello) vista.disegna(m, stato.caso, stato.selezione);
  vista.impostaEtichette(disegnaRisultati(vista.gruppoRisultati, m, stato.ris, opzioni(), vista.S, stato.caso));
  const modificato = (testo = 'Modello modificato', deseleziona = false) => {
    memorizza();
    stato.ris = null;
    if (deseleziona) stato.selezione = null;
    messaggio(`${testo}: premi «Calcola» per aggiornare i risultati`);
    aggiorna();
  };
  pannelloProprieta($('#pannello-proprieta'), m, stato.caso, stato.selezione, stato.ris, () => modificato());
  pannelloModifica($('#pannello-modifica'), m, stato.caso, stato.selezione, (t, d) => { modificato(t, d); vista.vista(vista.vistaCorrente); },
    (err) => messaggio(err, 'errore'));
  $('#pannello-risultati').innerHTML = tabellaRisultati(m, stato.ris, stato.caso);
}

// Disegno col mouse (Irene, Lucia — D10): ogni clic dà un nodo (esistente o nuovo, agganciato alla griglia);
// dal secondo clic in poi si crea l'asta dal nodo precedente. Esc chiude la spezzata, il pulsante esce dal disegno.
function puntoDisegnato(p) {
  const m = stato.modello;
  let id = p.nodo;
  if (id === undefined) {
    const esistente = m.nodi.find((n) => Math.hypot(n.x - p.x, n.y - p.y) < 1e-6);
    id = esistente ? esistente.id : aggiungiNodo(m, p.x, p.y);
    if (typeof id === 'string') { messaggio(id, 'errore'); return; }
  }
  const prec = stato.disegno.ultimo;
  stato.disegno.ultimo = id;
  // D12: se il nodo esce dall'inquadratura la vista si adatta al modello
  const n = m.nodi.find((x) => x.id === id), fuori = !vista.inQuadro(n.x, n.y);
  stato.selezione = { tipo: 'nodo', id };
  stato.ris = null;
  if (prec === null || prec === id) {
    memorizza();
    aggiorna();
    if (fuori) vista.vista(vista.vistaCorrente);
    vista.mostraGrigliaDisegno(true);
    messaggio(`Disegno: nodo iniziale ${id}; clic sul nodo successivo (Esc per chiudere)`);
    return;
  }
  const r = aggiungiAsta(m, prec, id, stato.disegno.sezione || m.sezioni[0].id);
  memorizza();
  aggiorna();
  if (fuori) vista.vista(vista.vistaCorrente);
  vista.mostraGrigliaDisegno(true);
  if (typeof r === 'string') messaggio(r, 'errore');
  else messaggio(`Disegno: aggiunta l'asta ${r} (${prec} → ${id}); clic sul nodo successivo (Esc per chiudere)`);
}

function disegno(attivo) {
  if (attivo && !stato.modello) return;
  stato.disegno = attivo ? { ultimo: null, sezione: stato.modello.aste.at(-1)?.sezione } : null;
  vista.onPunto = attivo ? puntoDisegnato : null;
  vista.passo = Number($('#passo').value) > 0 ? Number($('#passo').value) : 0.5;
  vista.mostraGrigliaDisegno(attivo);
  $('#btn-disegna').classList.toggle('attivo', attivo);
  messaggio(attivo ? `Disegno: clic sulla vista per il nodo iniziale (passo ${vista.passo} m)` : 'Disegno terminato: premi «Calcola»');
}

function caricaModello(m) {
  if (stato.disegno) disegno(false);
  stato.modello = m; stato.ris = null; stato.selezione = null;
  stato.storia = [JSON.stringify(m)];
  $('#sel-carico').innerHTML = m.casi_di_carico.map((c) => `<option value="${esc(c.id)}">${esc(c.id)} · ${esc(c.nome)}</option>`).join('')
    + (m.combinazioni || []).map((c) => `<option value="comb:${esc(c.id)}">combinazione ${esc(c.id)} · ${esc(c.nome)}</option>`).join('');
  aggiorna();
  vista.vista(vista.vistaCorrente);
  const n = m.nodi.length, a = m.aste.length;
  messaggio(`${m.progetto.nome}: ${n} ${n === 1 ? 'nodo' : 'nodi'}, ${a} ${a === 1 ? 'asta' : 'aste'}`);  // textContent: nessun rischio
}

async function calcola() {
  if (!stato.modello) return;
  if (!stato.servizio) { messaggio('Servizio di calcolo non raggiungibile', 'errore'); return; }
  messaggio('Calcolo in corso...');
  try {
    const par = stato.caso._combinazione ? `combinazione=${encodeURIComponent(stato.caso.id)}` : `caso=${encodeURIComponent(stato.caso.id)}`;
    const r = await fetch(`/api/calcola?${par}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(stato.modello),
    });
    const j = await r.json();
    if (!r.ok) {
      const d = j.detail;
      const txt = typeof d === 'string' ? d : [...(d.schema || []).map((e) => `${e.percorso}: ${e.messaggio}`), ...(d.coerenza || [])].join(' · ');
      messaggio('Errore: ' + txt, 'errore');
      return;
    }
    stato.ris = j.risultati[0];
    // punto 76: avvisi di plausibilità del servizio (unità sbagliate?), il calcolo è comunque eseguito
    if (j.avvisi?.length) messaggio(`Calcolo completato con avvisi: ${j.avvisi.join(' · ')}`, 'avviso');
    else messaggio(`Calcolo completato (${stato.ris.solutore})`, 'ok');
    aggiorna(false);
  } catch (e) {
    messaggio('Servizio di calcolo non raggiungibile: avviarlo con uvicorn (vedi README)', 'errore');
  }
}

async function avvio() {
  try {
    const casi = await (await fetch('/api/casi')).json();
    stato.servizio = true;
    const esempio = { nome: '__esempio', titolo: 'Esempio di riferimento (con combinazione SLU)' };
    $('#sel-caso').innerHTML = [...casi, esempio].map((c) => `<option value="${esc(c.nome)}">${esc(c.titolo)}</option>`).join('');
    // D36 (04/12): prefisso esatto «C4_»; con «C4» il primo nome in ordine era C40 (lo 0 precede il «_»)
    const pref = casi.find((c) => c.nome.startsWith('C4_')) || casi[0];
    $('#sel-caso').value = pref.nome;
    caricaModello(await (await fetch(`/api/casi/${pref.nome}`)).json());
  } catch (e) {
    messaggio('Servizio non raggiungibile: si può aprire un modello da file, ma non calcolare', 'errore');
  }
}

// D26 (Irene, 15/11): un modello aperto da file o creato con «Nuovo» compare nel menu come voce propria,
// così il menu non mostra più il caso scelto prima
function voceLocale(titolo) {
  const sel = $('#sel-caso');
  sel.querySelector('option[value="__locale"]')?.remove();
  const o = document.createElement('option');
  o.value = '__locale';
  o.textContent = titolo;
  sel.prepend(o);
  sel.value = '__locale';
}

$('#sel-caso').addEventListener('change', async (e) => {
  if (e.target.value === '__locale') return;
  const url = e.target.value === '__esempio' ? '/api/esempio' : `/api/casi/${encodeURIComponent(e.target.value)}`;
  caricaModello(await (await fetch(url)).json());
});
$('#file-modello').addEventListener('change', async (e) => {
  const f = e.target.files[0];
  if (!f) return;
  try {
    const m = JSON.parse(await f.text());
    caricaModello(m);
    voceLocale(`File: ${m.progetto?.nome || f.name}`);
  } catch { messaggio('File non leggibile come modello JSON', 'errore'); }
});
$('#sel-carico').addEventListener('change', () => { stato.ris = null; aggiorna(); });
$('#btn-nuovo').addEventListener('click', () => { caricaModello(modelloNuovo()); voceLocale('Modello nuovo'); });
$('#btn-calcola').addEventListener('click', calcola);
$('#btn-disegna').addEventListener('click', () => disegno(!stato.disegno));
$('#passo').addEventListener('change', () => { if (stato.disegno) disegno(true); });
$('#btn-annulla').addEventListener('click', annulla);
document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement?.tagName)) { e.preventDefault(); annulla(); return; }
  if (e.key === 'Escape' && stato.disegno) { stato.disegno.ultimo = null; messaggio('Disegno: spezzata chiusa; clic per un nuovo nodo iniziale'); }
});
$('#chk-def').addEventListener('change', () => aggiorna(false));
document.querySelectorAll('input[name=diag]').forEach((r) => r.addEventListener('change', () => aggiorna(false)));
document.querySelectorAll('[data-vista]').forEach((b) => b.addEventListener('click', () => {
  document.querySelectorAll('[data-vista]').forEach((x) => x.classList.toggle('attivo', x === b));
  vista.vista(b.dataset.vista);
}));

avvio();
