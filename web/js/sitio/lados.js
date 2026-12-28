/* Lados dos móveis: cria as posições que o botão Girar percorre. Cada lado é um móvel com b = móvel de origem (não aparece na loja nem na lista) e g = próximo lado.
   Chaves salvas na casa: não mudar os finais _l1, _l2, _l3 e _v */
'use strict';
{ const M = Object.fromEntries(MOV.map(m => [m.k, m])), poe = (m, L) => { const V = L.map((o, i) => Object.assign({}, m, { p: undefined, b: m.k, k: m.k + '_l' + (i + 1) }, o)); [m, ...V].forEach((a, i, T) => a.g = T[(i + 1) % T.length].k); MOV.push(...V); };
  /* cadeiras: de lado, de frente, de costas e do outro lado */
  const cad = [[1, 8, 12, 23], [18, 8, 12, 23], [51, 8, 12, 23], [34, 11, 12, 20]].map(r => ({ r }));
  poe(M.cadeira_madeira, cad.slice(1)); poe(M.cadeira_alta, [cad[2], cad[3], cad[0]]);
  MOV.filter(m => /^(sofa|poltrona)_/.test(m.k)).forEach(m => { const y = m.r[1], so = m.k[0] === 's'; if (so) m.r = [81, y, 32, 19]; poe(m, so ? [{ r: [146, y - 11, 12, 30], fw: 1, fd: 2 }, { r: [113, y + 4, 32, 15] }, { r: [66, y - 11, 12, 30], fw: 1, fd: 2 }] : [{ r: [50, y, 12, 19] }, { r: [33, y + 4, 14, 15] }, { r: [2, y, 12, 19] }]); });
  /* mesa comprida em pé */
  MOV.filter(m => /^mesa_/.test(m.k)).forEach(m => poe(m, [{ r: [120, m.r[1] - 16, 34, 49], fw: 2, fd: 2, alt: 33 }]));
  MOV.filter(m => /^cama_/.test(m.k)).forEach((m, i) => { const r = [0, i * 28, 26, 28]; poe(m, [{ s: 'cama_lado', r }, { s: 'cama_lado', r, fl: 1 }]); });
  /* o resto que não é igual dos dois lados: vira no espelho */
  'monstera planta0 planta1 planta2 planta4 planta5 planta7 plantar0 plantar1 plantar2 plantar4 plantar5 plantar7 geladeira fogao pia piano violao estante estante2 rt_vitrola rt_patinho rt_caneca rt_ovo rt_vasinho rt_vasinho2 rt_bule rt_telefone rt_tabua rt_planta_m rt_flores rt_livros rt_livros2 rt_aquario rt_banheira rt_cabide rt_geladeira rt_fogao rt_armario rt_armario2 rt_salada rt_torta rt_geleia rt_lapis rt_maca_e rt_agua_p rt_estante_b rt_estante_b2'.split(' ').forEach(k => M[k] && !M[k].g && poe(M[k], [{ fl: 1 }])); }
