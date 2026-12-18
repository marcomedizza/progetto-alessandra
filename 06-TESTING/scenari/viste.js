const { chromium } = require('playwright');
(async () => {
  const OUT = process.argv[2];
  const b = await chromium.launch({ args: ['--use-gl=swiftshader','--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1300, height: 820 } });
  const w = (ms) => p.waitForTimeout(ms);
  await p.goto('http://127.0.0.1:8765/'); await w(1200);
  for (const nome of ['C5_telaio_due_piani', 'C12_trapezio_parziale', 'C7_carico_concentrato', 'C4_portale_carico_uniforme', 'C21_inclinata_trapezio_cedimento', 'C22_gerber_trapezio_molla', 'C23_combinazione_termica', 'C13_triangolare_incastrata', 'C14_termica_incastrata', 'C24_due_piani_combinazione', 'C25_tre_cerniere_trapezio_cedimento', 'C28_portale_asimmetrico', 'C33_portale_una_cerniera', 'C34_mensola_peso_momento', 'C35_incastrata_cedimenti_rz_ux', 'C36_mensola_molle', 'C37_inclinata_carichi_locali', 'C38_incastro_pattino', 'C39_mensola_tre_molle', 'C40_incastro_pattino_assiale', 'C41_mensola_guidata', 'C42_incastro_cedevole', 'C43_colonna_carichi_assiali', 'C44_falda_carichi_globali', 'C45_trave_carichi_assiali_locali', 'C46_colonna_trapezi', 'C47_trave_al_contrario', 'C48_mensola_inclinata_peso_cedimenti', 'C49_trave_tra_due_pattini', 'C50_telaio_carrello_rotazione', 'C51_mensola_inclinata_carichi', 'C52_colonna_carichi', 'C53_mensola_al_contrario_carichi', 'C29_due_piani_trapezio_cedimento', 'C30_tre_piani_misti']) {
    await p.selectOption('#sel-caso', nome); await w(700); await p.click('#btn-calcola'); await w(900);
    await p.locator('#vista').screenshot({ path: `${OUT}/v_${nome.slice(0, 3)}.png` });
  }
  await b.close();
})();
