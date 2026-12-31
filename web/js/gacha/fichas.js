/* ===== Aba Fichas do gacha: presença diária, missões do dia, desafios da semana e conquistas =====
   As contagens vêm do app (d.ms no gData). O que já foi resgatado fica em S.fm, que vai pra nuvem junto com o gacha. */
(function () {
  const pad = n => String(n).padStart(2, '0');
  const dk = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const today = () => dk(new Date());
  const yest = () => { const d = new Date(); d.setDate(d.getDate() - 1); return dk(d); };
  const wkKey = () => { const d = new Date(); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return dk(d); };

  /* ícones desenhados (sem emoji) */
  const I = {
    rx: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" fill="#FF6B8B"/><path d="M8.5 8.2a2 2 0 0 1 2-1.4" stroke="#fff" stroke-width="1.6" stroke-linecap="round" fill="none" opacity=".8"/>',
    chat: '<path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H10l-4 3.5V16h0.5A2.5 2.5 0 0 1 4 13.5z" fill="#5BB0FF"/><circle cx="9" cy="10" r="1.3" fill="#fff"/><circle cx="12" cy="10" r="1.3" fill="#fff"/><circle cx="15" cy="10" r="1.3" fill="#fff"/>',
    humor: '<circle cx="12" cy="12" r="8.5" fill="#FFD54A"/><circle cx="9.2" cy="10.2" r="1.2" fill="#6B4500"/><circle cx="14.8" cy="10.2" r="1.2" fill="#6B4500"/><path d="M8.5 13.5c1.8 2.4 5.2 2.4 7 0" stroke="#6B4500" stroke-width="1.6" fill="none" stroke-linecap="round"/>',
    dtq: '<path d="M5 5h14v10H9l-4 4z" fill="#B48CFF"/><path d="M10 8.3a2 2 0 1 1 2.6 1.9c-.6.2-.6.7-.6 1.1" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round"/><circle cx="12" cy="13.3" r=".9" fill="#fff"/>',
    draw: '<path d="M5 19l1.2-4.2L15.5 5.5a2 2 0 0 1 2.9 2.9L9.1 17.7z" fill="#FF9A3D"/><path d="M15.5 5.5l2.9 2.9" stroke="#fff" stroke-width="1.4"/><path d="M5 19l1.2-4.2 3 3z" fill="#5A3A1E"/>',
    guess: '<circle cx="11" cy="11" r="6" fill="none" stroke="#2BB57E" stroke-width="2.6"/><path d="M15.5 15.5L20 20" stroke="#2BB57E" stroke-width="3" stroke-linecap="round"/><circle cx="9.3" cy="9.3" r="1.6" fill="#BFF2DC"/>',
    forca: '<path d="M5 20h9M7 20V4h8v3" stroke="#8C7A6B" stroke-width="2.2" fill="none" stroke-linecap="round"/><circle cx="15" cy="10" r="2.2" fill="#FF7AB8"/><path d="M15 12.5v4M13 14h4" stroke="#FF7AB8" stroke-width="1.8" stroke-linecap="round"/>',
    roleta: '<circle cx="12" cy="12" r="8.5" fill="#FF5A5A"/><path d="M12 3.5V12L18 6M12 12l8.5 0M12 12l-6 6M12 12L3.5 12" stroke="#fff" stroke-width="1.4"/><path d="M12 12L18 6A8.5 8.5 0 0 1 20.5 12z" fill="#FFD54A"/><path d="M12 12l-6 6A8.5 8.5 0 0 1 3.5 12z" fill="#5BB0FF"/><circle cx="12" cy="12" r="1.8" fill="#fff"/>',
    hist: '<rect x="4" y="5" width="16" height="14" rx="2.5" fill="#4DD2C6"/><path d="M4 15l4.5-4 3.5 3 3-2.5L20 16" stroke="#fff" stroke-width="1.6" fill="none" stroke-linejoin="round"/><circle cx="15.5" cy="9" r="1.6" fill="#FFF3B0"/>',
    list: '<rect x="5" y="4" width="14" height="16" rx="2.5" fill="#7FC4FF"/><path d="M8.5 9h7M8.5 12.5h7M8.5 16h4" stroke="#fff" stroke-width="1.7" stroke-linecap="round"/>',
    req: '<path d="M12 3l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8L3.5 9.2l5.9-.8z" fill="#FFC83D"/><path d="M10 9l.8-1.6" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".8"/>',
    days: '<rect x="4" y="5.5" width="16" height="14" rx="3" fill="#FF8A65"/><rect x="4" y="5.5" width="16" height="4.5" rx="2" fill="#E8603C"/><path d="M8 4v3.5M16 4v3.5" stroke="#8A3A20" stroke-width="1.8" stroke-linecap="round"/><path d="M8.5 14.5l2.3 2.2 4.7-4.7" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
    fire: '<path d="M12 3c1 3.5 5.5 5.5 5.5 10.5a5.5 5.5 0 0 1-11 0C6.5 10 9 8.5 9.5 6c1.3 1.3 1.8 2.6 1.6 4C12.6 8.5 12.7 5.7 12 3z" fill="#FF7A2E"/><path d="M12 11c.6 1.8 2.8 2.8 2.8 5a2.8 2.8 0 0 1-5.6 0c0-1.5 1.2-2.3 1.5-3.6.6.6.9 1.3.8 2 .8-.8 1-2 .5-3.4z" fill="#FFD54A"/>',
    gem: '<path d="M7 4h10l4 5-9 11L3 9z" fill="#5BB0FF"/><path d="M3 9h18M7 4l5 16M17 4l-5 16M9.5 9L12 4l2.5 5" stroke="#fff" stroke-width="1" fill="none" opacity=".6"/>',
    cake: '<rect x="5" y="11" width="14" height="8" rx="2" fill="#FF8FC7"/><path d="M5 14c1.5 1 3 1 4.5 0s3-1 4.5 0 3.5 1 5 0" stroke="#fff" stroke-width="1.4" fill="none"/><path d="M12 6.5V11" stroke="#7FC4FF" stroke-width="2"/><path d="M12 3.2c.9 1 1 1.9 0 2.8-1-.9-.9-1.8 0-2.8z" fill="#FFB13B"/>',
    trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0z" fill="#FFC83D"/><path d="M8 5.5H5.5a2.5 2.5 0 0 0 2.6 3.4M16 5.5h2.5a2.5 2.5 0 0 1-2.6 3.4" stroke="#FFC83D" stroke-width="1.6" fill="none"/><path d="M12 13v3" stroke="#E0A21B" stroke-width="2"/><rect x="8.5" y="16" width="7" height="3.5" rx="1" fill="#B9790F"/><path d="M10 6v2.5" stroke="#fff" stroke-width="1.3" stroke-linecap="round" opacity=".8"/>',
    pet: '<ellipse cx="12" cy="14" rx="7" ry="6" fill="#FFE08A"/><circle cx="9.6" cy="13" r="1.1" fill="#4A3300"/><circle cx="14.4" cy="13" r="1.1" fill="#4A3300"/><path d="M11 15.4h2l-1 1.1z" fill="#FF8F00"/><path d="M8 8.5l1.5 2.2M16 8.5l-1.5 2.2" stroke="#FFE08A" stroke-width="2.4" stroke-linecap="round"/>',
    moon: '<path d="M15.5 3.5a8.5 8.5 0 1 0 5 13.6A7 7 0 0 1 15.5 3.5z" fill="#B9A6FF"/><circle cx="18" cy="6" r="1" fill="#FFF3B0"/>',
    sun: '<circle cx="12" cy="12" r="4.6" fill="#FFC83D"/><g stroke="#FFC83D" stroke-width="2" stroke-linecap="round"><path d="M12 2.5v2.3M12 19.2v2.3M2.5 12h2.3M19.2 12h2.3M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></g>',
    phone: '<rect x="6.5" y="2.5" width="11" height="19" rx="2.8" fill="#8E7BEF"/><rect x="8.3" y="5" width="7.4" height="12.5" rx="1" fill="#2B2266"/><circle cx="12" cy="19.3" r=".9" fill="#fff"/><path d="M10 9.5l4 3M14 9.5l-4 3" stroke="#FF8FB3" stroke-width="1.4" stroke-linecap="round"/>',
    tchan: '<path d="M12 20.500C6.500 16.500 3.500 13.300 3.500 9.500A4.500 4.500 0 0 1 12 7.300a4.500 4.500 0 0 1 8.500 2.200c0 3.800-3 7-8.500 11z" fill="#3A1F5C"/><circle cx="12" cy="12" r="5" fill="none" stroke="#fff" stroke-width=".8" opacity=".45"/><circle cx="12" cy="12" r="2.800" fill="#FF5C8A"/><circle cx="12" cy="12" r=".8" fill="#fff"/>',
    lontra: '<circle cx="6.500" cy="7.500" r="2.200" fill="#8A5A3C"/><circle cx="17.500" cy="7.500" r="2.200" fill="#8A5A3C"/><ellipse cx="12" cy="12" rx="8" ry="7.500" fill="#A9714B"/><ellipse cx="12" cy="14.500" rx="4.800" ry="3.800" fill="#F3DCC2"/><circle cx="8.800" cy="10.800" r="1.200" fill="#2B1B12"/><circle cx="15.200" cy="10.800" r="1.200" fill="#2B1B12"/><ellipse cx="12" cy="13" rx="1.500" ry="1" fill="#2B1B12"/><path d="M12 14v1.300M10.300 16c1 .8 2.400.8 3.400 0" stroke="#2B1B12" stroke-width="1" fill="none" stroke-linecap="round"/>',
    gym: '<rect x="7" y="10.500" width="10" height="3" rx="1" fill="#8FA3B8"/><rect x="4.500" y="6.500" width="3.500" height="11" rx="1.500" fill="#4DA3FF"/><rect x="16" y="6.500" width="3.500" height="11" rx="1.500" fill="#4DA3FF"/><rect x="2.500" y="9" width="2.500" height="6" rx="1" fill="#2F78C9"/><rect x="19" y="9" width="2.500" height="6" rx="1" fill="#2F78C9"/>',
    leaf: '<path d="M12 21v-9" stroke="#3E8E41" stroke-width="2.200" stroke-linecap="round"/><path d="M12 13C5 13 4 8 4 5c5 0 8 2.500 8 8z" fill="#5CC466"/><path d="M12 11c0-5 3-7 8-7 0 4-2 7-8 7z" fill="#8BDB7A"/>',
    pote: '<path d="M7 8h10c1.700 1.500 2.500 3.300 2.500 5.500V17a4 4 0 0 1-4 4h-7a4 4 0 0 1-4-4v-3.500C4.500 11.300 5.300 9.500 7 8z" fill="#BFE6FF"/><rect x="6.500" y="3" width="11" height="5" rx="1.800" fill="#FF8FA6"/><path d="M12 18c-2.300-1.600-3.600-2.900-3.600-4.500a1.900 1.900 0 0 1 3.600-.9 1.900 1.900 0 0 1 3.600.9c0 1.600-1.300 2.900-3.600 4.500z" fill="#FF4F87"/>',
    mic: '<rect x="8.500" y="3" width="7" height="11.500" rx="3.500" fill="#FF7A5C"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3M9 21h6" stroke="#8A4B3A" stroke-width="1.900" fill="none" stroke-linecap="round"/>',
    golf: '<ellipse cx="11" cy="19" rx="7.500" ry="2.500" fill="#6FC95C"/><path d="M10 19V3" stroke="#7A5A74" stroke-width="1.800" stroke-linecap="round"/><path d="M10 3.500l8 3.300-8 3.400z" fill="#FF4F87"/><circle cx="17" cy="17.500" r="2" fill="#fff" stroke="#C9BBD0" stroke-width=".8"/>',
    pin: '<path d="M12 21.500c-5-5-7-8.300-7-11.500a7 7 0 0 1 14 0c0 3.200-2 6.500-7 11.500z" fill="#FF6B8B"/><circle cx="12" cy="10" r="2.800" fill="#fff"/>',
    bag: '<rect x="4" y="8" width="16" height="12" rx="3" fill="#C98A4B"/><path d="M9 8V6a3 3 0 0 1 6 0v2" stroke="#7A4E22" stroke-width="2" fill="none"/><path d="M4 13h16" stroke="#FFE08A" stroke-width="2"/>',
    gift: '<rect x="4" y="9" width="16" height="11" rx="2" fill="#FF6B8B"/><rect x="3" y="7" width="18" height="4" rx="1.5" fill="#FF8FA6"/><path d="M12 7v13" stroke="#FFD54A" stroke-width="2.4"/><path d="M12 7c-1.5-3-5-3.5-5-1.5S10 7 12 7zm0 0c1.5-3 5-3.5 5-1.5S14 7 12 7z" fill="#FFD54A"/>'
  };
  const ic = (k, bg) => `<span class="fz-ic" style="background:${bg || 'color-mix(in srgb,var(--pri) 14%,var(--card))'}"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">${I[k] || I.gift}</svg></span>`;

  /* missões */
  const DAY = MSL.DAY, WEEK = MSL.WEEK;
  const lend = () => { try { return Object.keys(S.own || {}).filter(i => BYID[i] && BYID[i].r === 'l').length; } catch (e) { return 0; } };
  let verTd = false; window.fzTodas = () => { verTd = !verTd; draw(); };
  const ACH = [
    { id: 'seq7', t: 'Uma semana seguida', s: 'Pegar a presença 7 dias seguidos', n: 7, r: 5, v: () => FM().ck.best || 0, ic: 'fire' },
    { id: 'seq30', t: 'Um mês seguido', s: 'Pegar a presença 30 dias seguidos', n: 30, r: 20, v: () => FM().ck.best || 0, ic: 'fire' },
    { id: 'rx100', t: 'Coração mole', s: 'Mandar 100 reações', n: 100, r: 10, v: () => tot('rx'), ic: 'rx' },
    { id: 'rx500', t: 'Grudento oficial', s: 'Mandar 500 reações', n: 500, r: 25, v: () => tot('rx'), ic: 'rx' },
    { id: 'dt50', t: 'Papo profundo', s: 'Responder 50 perguntas do Deep Talk', n: 50, r: 10, v: () => tot('dtq'), ic: 'dtq' },
    { id: 'dt300', t: 'Livro aberto', s: 'Responder 300 perguntas do Deep Talk', n: 300, r: 30, v: () => tot('dtq'), ic: 'dtq' },
    { id: 'dr10', t: 'Artista da casa', s: 'Mandar 10 desenhos', n: 10, r: 8, v: () => tot('draw'), ic: 'draw' },
    { id: 'msg500', t: 'Tagarelas', s: 'Mandar 500 mensagens no chat', n: 500, r: 15, v: () => tot('chat'), ic: 'chat' },
    { id: 'col50', t: 'Colecionador', s: 'Ter 50 itens na coleção', n: 50, r: 10, v: () => Object.keys(S.own || {}).length, ic: 'gem' },
    { id: 'col120', t: 'Museu do casal', s: 'Ter 120 itens na coleção', n: 120, r: 25, v: () => Object.keys(S.own || {}).length, ic: 'gem' },
    { id: 'd500', t: 'Quinhentos dias', s: '500 dias juntos', n: 500, r: 10, v: () => tot('xDias'), ic: 'days' },
    { id: 'd1000', t: 'Mil dias de Tchan', s: '1000 dias juntos', n: 1000, r: 30, v: () => tot('xDias'), ic: 'days' },
    { id: 'jun10', t: 'Conchinha', s: 'Dormir juntos 10 noites', n: 10, r: 8, v: () => tot('xJuntos'), ic: 'moon' },
    { id: 'jun50', t: 'Cama de casal', s: 'Dormir juntos 50 noites', n: 50, r: 20, v: () => tot('xJuntos'), ic: 'moon' },
    { id: 'hi10', t: 'Primeiro capítulo', s: 'Ter 10 momentos na Nossa História', n: 10, r: 8, v: () => tot('xHist'), ic: 'hist' },
    { id: 'hi50', t: 'Livro de memórias', s: 'Ter 50 momentos na Nossa História', n: 50, r: 20, v: () => tot('xHist'), ic: 'hist' },
    { id: 'lug5', t: 'Mapa do tesouro', s: 'Ter 5 lugares marcados no mapa', n: 5, r: 5, v: () => tot('xLug'), ic: 'pin' },
    { id: 'po10', t: 'Coração no vidro', s: 'Deixar 10 bilhetes no potinho', n: 10, r: 8, v: () => tot('pote'), ic: 'pote' },
    { id: 'po50', t: 'Potinho transbordando', s: 'Deixar 50 bilhetes no potinho', n: 50, r: 20, v: () => tot('pote'), ic: 'pote' },
    { id: 'mu100', t: 'Saudade de bolso', s: 'Mandar 100 Miss U', n: 100, r: 8, v: () => tot('missu'), ic: 'rx' },
    { id: 'mu1000', t: 'Saudade sem fim', s: 'Mandar 1000 Miss U', n: 1000, r: 25, v: () => tot('missu'), ic: 'rx' },
    { id: 'bt50', t: 'Coração acelerado', s: 'Mandar 50 batimentos', n: 50, r: 10, v: () => tot('beat'), ic: 'rx' },
    { id: 'vz20', t: 'Podcast do casal', s: 'Mandar 20 áudios', n: 20, r: 10, v: () => tot('voz'), ic: 'mic' },
    { id: 'rf20', t: 'Gênio da lâmpada', s: 'Cumprir 20 pedidos', n: 20, r: 12, v: () => tot('reqFeito'), ic: 'req' },
    { id: 'hu30', t: 'Sem segredos', s: 'Registrar o humor em 30 dias', n: 30, r: 10, v: () => tot('humor'), ic: 'humor' },
    { id: 'fo30', t: 'Diário em fotos', s: 'Mandar 30 fotos do dia', n: 30, r: 15, v: () => tot('foto'), ic: 'hist' },
    { id: 'bn30', t: 'Beijo de boa noite', s: 'Dar 30 boas noites', n: 30, r: 10, v: () => tot('bn'), ic: 'moon' },
    { id: 'bd30', t: 'Bom dia, flor do dia', s: 'Mandar 30 bons dias', n: 30, r: 10, v: () => tot('bd'), ic: 'sun' },
    { id: 'so20', t: 'Bela adormecida', s: 'Dormir 7h ou mais em 20 noites', n: 20, r: 12, v: () => tot('sono7'), ic: 'moon' },
    { id: 'sn10', t: 'Relógio sincronizado', s: 'Pegar no sono quase juntos 10 vezes', n: 10, r: 12, v: () => tot('sinc'), ic: 'moon' },
    { id: 'gy10', t: 'Projeto verão', s: 'Postar 10 treinos', n: 10, r: 10, v: () => tot('gym'), ic: 'gym' },
    { id: 'gy50', t: 'Rato de academia', s: 'Postar 50 treinos', n: 50, r: 25, v: () => tot('gym'), ic: 'gym' },
    { id: 'tc1', t: 'De primeira!', s: 'Acertar uma música com 1 segundo', n: 1, r: 5, v: () => tot('tcPrim'), ic: 'tchan' },
    { id: 'tc10', t: 'Ouvido absoluto', s: 'Acertar 10 músicas com 1 segundo', n: 10, r: 20, v: () => tot('tcPrim'), ic: 'tchan' },
    { id: 'tcf', t: 'Por um fio', s: 'Acertar uma música na última chance', n: 1, r: 3, v: () => tot('tcFio'), ic: 'tchan' },
    { id: 'tc30', t: 'Rádio ambulante', s: 'Acertar 30 músicas', n: 30, r: 12, v: () => tot('tcOk'), ic: 'tchan' },
    { id: 'tc150', t: 'Jukebox humana', s: 'Acertar 150 músicas', n: 150, r: 30, v: () => tot('tcOk'), ic: 'tchan' },
    { id: 'tcm20', t: 'DJ do casal', s: 'Mandar 20 músicas de desafio', n: 20, r: 10, v: () => tot('tcMand'), ic: 'tchan' },
    { id: 'lo100', t: 'Cuidado nota dez', s: 'Cuidar da Lontrinha 100 vezes', n: 100, r: 10, v: () => tot('lo'), ic: 'lontra' },
    { id: 'lon10', t: 'Lontrinha crescida', s: 'Chegar no nível 10 com a Lontrinha', n: 10, r: 10, v: () => tot('xLoNv'), ic: 'lontra' },
    { id: 'lon25', t: 'Lontrinha lendária', s: 'Chegar no nível 25 com a Lontrinha', n: 25, r: 25, v: () => tot('xLoNv'), ic: 'lontra' },
    { id: 'lov5', t: 'Pé na estrada', s: 'Buscar a Lontrinha de 5 viagens', n: 5, r: 8, v: () => tot('loViagem'), ic: 'bag' },
    { id: 'loj50', t: 'Parque de diversões', s: 'Jogar 50 minijogos com a Lontrinha', n: 50, r: 12, v: () => tot('lojog'), ic: 'lontra' },
    { id: 'gf1', t: 'Buraco em um', s: 'Acertar o buraco com uma tacada', n: 1, r: 5, v: () => tot('xUm'), ic: 'golf' },
    { id: 'gf20', t: 'Taco de ouro', s: 'Fazer 20 buracos em um', n: 20, r: 15, v: () => tot('xUm'), ic: 'golf' },
    { id: 'gf10', t: 'Volta completa', s: 'Terminar os 10 campos de mini-golfe', n: 10, r: 15, v: () => tot('xCampos'), ic: 'golf' },
    { id: 'gfp', t: 'Campo perfeito', s: 'Fazer 9 estrelas em um campo', n: 1, r: 8, v: () => tot('xPerfeito'), ic: 'golf' },
    { id: 'gf90', t: 'Lenda do golfe', s: 'Juntar as 90 estrelas do mini-golfe', n: 90, r: 40, v: () => tot('xEstrelas'), ic: 'golf' },
    { id: 'fa100', t: 'Mão boa', s: 'Colher 100 plantas na Cozy Farm', n: 100, r: 8, v: () => tot('colher'), ic: 'leaf' },
    { id: 'fa1000', t: 'Realeza da fazenda', s: 'Colher 1000 plantas na Cozy Farm', n: 1000, r: 25, v: () => tot('colher'), ic: 'leaf' },
    { id: 'co10', t: 'MasterTchan', s: 'Cozinhar 10 pratos a dois', n: 10, r: 12, v: () => tot('cozinha'), ic: 'cake' },
    { id: 'ta100', t: 'Amor de bichinho', s: 'Cuidar do Tchamagotchi 100 vezes', n: 100, r: 10, v: () => tot('tama'), ic: 'pet' },
    { id: 'fc20', t: 'Detetive de letras', s: 'Jogar a forca 20 vezes', n: 20, r: 8, v: () => tot('forca'), ic: 'forca' },
    { id: 'gu50', t: 'Olho clínico', s: 'Tentar adivinhar 50 desenhos', n: 50, r: 10, v: () => tot('guess'), ic: 'guess' },
    { id: 'ro10', t: 'Deixa a sorte decidir', s: 'Girar a roleta 10 vezes', n: 10, r: 5, v: () => tot('roleta'), ic: 'roleta' },
    { id: 'li50', t: 'Casal organizado', s: 'Adicionar 50 itens nas listas', n: 50, r: 8, v: () => tot('list'), ic: 'list' },
    { id: 'dt1000', t: 'Alma gêmea', s: 'Responder 1000 perguntas do Deep Talk', n: 1000, r: 50, v: () => tot('dtq'), ic: 'dtq' },
    { id: 'dr50', t: 'Galeria de arte', s: 'Mandar 50 desenhos', n: 50, r: 20, v: () => tot('draw'), ic: 'draw' },
    { id: 'col200', t: 'Vitrine cheia', s: 'Ter 200 itens na coleção', n: 200, r: 30, v: () => Object.keys(S.own || {}).length, ic: 'gem' },
    { id: 'col350', t: 'Acervo de respeito', s: 'Ter 350 itens na coleção', n: 350, r: 60, v: () => Object.keys(S.own || {}).length, ic: 'gem' },
    { id: 'len1', t: 'Brilho dourado', s: 'Ter um item lendário', n: 1, r: 5, v: () => lend(), ic: 'gem' },
    { id: 'len15', t: 'Sorte grande', s: 'Ter 15 itens lendários', n: 15, r: 25, v: () => lend(), ic: 'gem' },
    { id: 'col450', t: 'Colecionador lendário', s: 'Ter 450 itens na coleção', n: 450, r: 90, v: () => Object.keys(S.own || {}).length, ic: 'gem' },
    { id: 'len40', t: 'Chuva de ouro', s: 'Ter 40 itens lendários', n: 40, r: 60, v: () => lend(), ic: 'gem' }
  ];
  const AUTO = [['Giro grátis', '1 por dia na máquina'], ['Missão secreta', '2 quando o outro confirma'], ['Dormir juntos', '1 por noite'], ['Nossa História', '1 por momento novo'], ['Desafio da forca', '1 ao acertar'], ['Repetidos', 'viram brilhos ✦']];

  let MS = null;
  const FM = () => { S.fm = S.fm || {}; const f = S.fm; f.ck = f.ck || { last: '', n: 0, best: 0 }; f.cl = f.cl || {}; f.wk = f.wk || {}; f.ach = f.ach || {}; f.mo = f.mo || {}; f.tot = f.tot || {}; return f; };
  const cnt = k => MS && MS.d === today() ? (MS.c[k] || 0) : 0;
  const wcnt = k => { if (k === 'days') { const f = FM(), w = wkKey(); return Math.max(MS && MS.wk === w ? MS.wd || 0 : 0, (f.wdays && f.wdays.w === w) ? f.wdays.n : 0); } return MS && MS.wk === wkKey() ? (MS.w[k] || 0) : 0; };
  const tot = k => Math.max(FM().tot[k] || 0, MS && MS.tot ? MS.tot[k] || 0 : 0);
  const dayMissions = () => MSL.day();
  const weekMissions = () => MSL.week();

  /* limpa resgates velhos pra não crescer pra sempre */
  function prune() { const f = FM(), t = today(), w = wkKey(); Object.keys(f.cl).forEach(k => { if (k !== t) delete f.cl[k]; }); Object.keys(f.wk).forEach(k => { if (k !== w) delete f.wk[k]; }); }

  function grant(n, why) { S.tok += n; save(); upd(); try { confetti && confetti(); } catch (e) {} toast('+' + n + (n === 1 ? ' ficha' : ' fichas') + (why ? ' · ' + why : '')); render(); }

  window.fzCheck = () => { const f = FM(), t = today(); if (f.ck.last === t) return; f.ck.n = f.ck.last === yest() ? f.ck.n + 1 : 1; f.ck.last = t; f.ck.best = Math.max(f.ck.best || 0, f.ck.n); const r = f.ck.n % 7 === 0 ? 5 : 1; grant(r, f.ck.n % 7 === 0 ? 'semana completa!' : 'presença do dia'); };
  window.fzDay = id => { const m = DAY.find(x => x.id === id), f = FM(), t = today(); if (!m || cnt(m.k) < m.n) return; f.cl[t] = f.cl[t] || {}; if (f.cl[t][id]) return; f.cl[t][id] = 1; prune(); grant(m.r, 'missão do dia'); };
  window.fzWeek = id => { const m = WEEK.find(x => x.id === id), f = FM(), w = wkKey(); if (!m || wcnt(m.k) < m.n) return; f.wk[w] = f.wk[w] || {}; if (f.wk[w][id]) return; f.wk[w][id] = 1; prune(); grant(m.r, 'desafio da semana'); };
  window.fzAch = id => { const a = ACH.find(x => x.id === id), f = FM(); if (!a || f.ach[id] || a.v() < a.n) return; f.ach[id] = 1; grant(a.r, 'conquista'); };
  window.fzMonth = () => { const m = monthBonus(), f = FM(); if (!m || f.mo[m.key]) return; f.mo[m.key] = 1; grant(m.r, m.t.toLowerCase()); };

  function monthBonus() { const st = S.start; if (!st) return null; const [y, mo, d] = st.split('-').map(Number), n = new Date(); if (!y || n.getDate() !== d) return null;
    const months = (n.getFullYear() - y) * 12 + (n.getMonth() + 1 - mo); if (months <= 0) return null;
    const yr = months % 12 === 0; return { key: n.getFullYear() + '-' + pad(n.getMonth() + 1), r: yr ? 15 : 5, t: yr ? 'Aniversário de namoro' : 'Mêsversário', s: yr ? (months / 12) + (months === 12 ? ' ano' : ' anos') + ' juntos hoje' : months + (months === 1 ? ' mês' : ' meses') + ' juntos hoje' }; }

  const chip = r => `<span class="fz-r"><span class="tok"></span>+${r}</span>`;
  const bar = (v, n) => `<div class="fz-bar"><i style="width:${Math.min(100, v / n * 100).toFixed(1)}%"></i></div>`;
  function row(m, v, done, fn) { const ok = v >= m.n;
    return `<div class="fz-row${done ? ' done' : ''}">${ic(m.ic)}<div class="fz-tx"><b>${m.t}</b>${m.s ? `<small class="mut">${m.s}</small>` : ''}<div class="fz-pr">${bar(v, m.n)}<small class="mut">${Math.min(v, m.n)}/${m.n}</small></div></div>
      ${done ? '<span class="fz-ok"><svg viewBox="0 0 24 24" width="18" height="18"><path d="M5 12.5l4.5 4.5L19 7.5" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></span>' : ok ? `<button class="fz-go" onclick="${fn}('${m.id}')">Pegar ${chip(m.r)}</button>` : chip(m.r)}</div>`; }
  const left = () => { const n = new Date(), e = new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1); const h = Math.floor((e - n) / 36e5), mi = Math.floor((e - n) % 36e5 / 6e4); return h ? h + 'h ' + mi + 'min' : mi + ' min'; };

  function draw() { const box = document.getElementById('s-fichas'); if (!box) return; const f = FM(), t = today();
    if (MS && MS.tot) Object.keys(MS.tot).forEach(k => { f.tot[k] = Math.max(f.tot[k] || 0, MS.tot[k] || 0); });
    const got = f.ck.last === t, nx = got ? f.ck.n : (f.ck.last === yest() ? f.ck.n + 1 : 1), pos = ((nx - 1) % 7) + 1;
    const dots = [1, 2, 3, 4, 5, 6, 7].map(i => { const st = i < pos || (i === pos && got) ? 'on' : i === pos ? 'now' : ''; return `<div class="fz-d ${st}"><span>${i === 7 ? '<svg viewBox="0 0 24 24" width="22" height="22">' + I.gift + '</svg>' : '<span class="tok"></span>'}</span><small>${i === 7 ? '+5' : '+1'}</small></div>`; }).join('');
    const mb = monthBonus();
    const dm = dayMissions(), cl = f.cl[t] || {}, wm = weekMissions(), wc = f.wk[wkKey()] || {};
    const okd = dm.filter(m => !cl[m.id] && cnt(m.k) >= m.n).length, okw = wm.filter(m => !wc[m.id] && wcnt(m.k) >= m.n).length, ok = okd + okw, dn = dm.filter(m => cl[m.id]).length + wm.filter(m => wc[m.id]).length;
    const achs = ACH.slice().sort((a, b) => (f.ach[a.id] ? 1 : 0) - (f.ach[b.id] ? 1 : 0) || (b.v() >= b.n) - (a.v() >= a.n) || Math.min(1, b.v() / b.n) - Math.min(1, a.v() / a.n));
    const pron = achs.filter(a => !f.ach[a.id] && a.v() >= a.n).length, mos = verTd ? achs : achs.slice(0, Math.max(8, pron));
    box.innerHTML = `
      <div class="card fz-hero"><div class="fz-hd">${ic('fire', 'linear-gradient(135deg,#FFB13B,#FF5A5A)')}<div><b>Presença diária</b><small class="mut">${f.ck.n && (got || f.ck.last === yest()) ? (got ? f.ck.n : f.ck.n) + (f.ck.n === 1 ? ' dia seguido' : ' dias seguidos') : 'Comece uma sequência hoje'}</small></div></div>
        <div class="fz-dots">${dots}</div>
        ${got ? '<div class="fz-wait">Pegou hoje. Volta amanhã pra não perder a sequência</div>' : `<button class="btn fz-big" onclick="fzCheck()">Pegar presença · <span class="tok"></span>+${pos === 7 ? 5 : 1}</button>`}</div>
      ${mb ? `<div class="card fz-month${f.mo[mb.key] ? ' done' : ''}">${ic('cake', 'linear-gradient(135deg,#FF8FC7,#FF5A8A)')}<div class="fz-tx"><b>${mb.t}!</b><small class="mut">${mb.s}</small></div>${f.mo[mb.key] ? '<span class="fz-ok">✓</span>' : `<button class="fz-go" onclick="fzMonth()">Pegar ${chip(mb.r)}</button>`}</div>` : ''}
      <button class="card fz-mis" onclick="parent.postMessage({t:'gGo',id:'missoesdia'},'*')">${ic('trophy', 'linear-gradient(135deg,#FFE08A,#FFB13B)')}<span class="fz-tx"><b>Missões do dia e da semana</b><small class="mut">${ok ? ok + (ok === 1 ? ' recompensa pronta' : ' recompensas prontas') + ' pra pegar' : dn + ' de ' + (dm.length + wm.length) + ' feitas'}</small></span><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M9 6l6 6-6 6"/></svg></button>
      <div class="fz-sec"><b>Conquistas</b><small class="mut">${Object.keys(f.ach).length}/${ACH.length}</small></div>
      <div class="card fz-list">${mos.map(a => row(a, a.v(), !!f.ach[a.id], 'fzAch')).join('')}${achs.length > mos.length || verTd ? `<button class="fz-tds" onclick="fzTodas()">${verTd ? 'Mostrar menos' : 'Ver todas as ' + achs.length}</button>` : ''}</div>
      <div class="fz-sec"><b>Também rendem fichas sozinhos</b></div>
      <div class="card fz-auto">${AUTO.map(([a, b]) => `<div><b>${a}</b><small class="mut">${b}</small></div>`).join('')}</div>
      ${MS ? '' : '<p class="mut" style="font-size:12px;text-align:center;margin:10px 0 0">Abra pelo app pra contar o progresso das missões.</p>'}`;
    badge(); }

  /* bolinha na aba quando tem coisa pra pegar */
  function ready() { const f = FM(), t = today(); if (f.ck.last !== t) return true; const cl = f.cl[t] || {}, wc = f.wk[wkKey()] || {}, mb = monthBonus();
    return dayMissions().some(m => !cl[m.id] && cnt(m.k) >= m.n) || weekMissions().some(m => !wc[m.id] && wcnt(m.k) >= m.n) || ACH.some(a => !f.ach[a.id] && a.v() >= a.n) || (mb && !f.mo[mb.key]); }
  function badge() { const b = document.querySelector('.tabs [data-t="fichas"]'); if (b) b.classList.toggle('fz-dot', !!ready()); }

  const css = document.createElement('style');
  css.textContent = `.fz-mis{width:100%;border:0;display:flex;gap:12px;align-items:center;text-align:left;font:inherit;color:inherit;margin-top:14px}.fz-mis .fz-tx{flex:1;min-width:0}
  #s-fichas{display:none}#s-fichas.on{display:block}
  .fz-ic{width:42px;height:42px;border-radius:14px;display:grid;place-items:center;flex:0 0 42px;box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 3px 8px rgba(0,0,0,.08)}
  .fz-ic svg{filter:drop-shadow(0 1px 1px rgba(0,0,0,.18))}
  .fz-tds{width:100%;border:0;background:none;color:var(--pri);font:inherit;font-weight:900;font-size:14px;padding:14px 0 12px}
  .fz-hero{padding:16px}.fz-hd{display:flex;gap:12px;align-items:center}.fz-hd b,.fz-tx b{display:block;font-size:15px}.fz-hd small,.fz-tx small{display:block;font-size:12.5px;margin-top:2px}
  .fz-dots{display:grid;grid-template-columns:repeat(7,1fr);gap:6px;margin:14px 0 12px}
  .fz-d{display:flex;flex-direction:column;align-items:center;gap:4px}.fz-d>span{width:100%;aspect-ratio:1;max-width:44px;border-radius:13px;display:grid;place-items:center;background:color-mix(in srgb,var(--pri) 8%,var(--card));border:2px solid color-mix(in srgb,var(--pri) 18%,transparent);opacity:.55}
  .fz-d.on>span{opacity:1;background:linear-gradient(160deg,#FFE27A,#FFB13B);border-color:#F59E0B;box-shadow:0 3px 8px rgba(245,158,11,.35)}
  .fz-d.now>span{opacity:1;border-color:var(--pri);animation:fzp 1.4s ease-in-out infinite}.fz-d small{font-size:11px;font-weight:900;opacity:.7}
  @keyframes fzp{50%{transform:scale(1.08);box-shadow:0 0 0 5px color-mix(in srgb,var(--pri) 20%,transparent)}}
  .fz-big{width:100%;justify-content:center}.fz-wait{text-align:center;font-size:13px;font-weight:800;opacity:.7;padding:10px 0 2px}
  .fz-sec{display:flex;justify-content:space-between;align-items:baseline;margin:18px 4px 8px}.fz-sec b{font-size:16px}.fz-sec small{font-size:12px}
  .fz-list{padding:6px 12px}.fz-row{display:flex;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid color-mix(in srgb,var(--pri) 10%,transparent)}.fz-row:last-child{border-bottom:0}
  .fz-row.done{opacity:.55}.fz-tx{flex:1;min-width:0}.fz-pr{display:flex;align-items:center;gap:8px;margin-top:6px}.fz-pr small{font-size:11px;font-weight:800;margin:0}
  .fz-bar{flex:1;height:7px;border-radius:9px;background:color-mix(in srgb,var(--pri) 12%,transparent);overflow:hidden}.fz-bar i{display:block;height:100%;border-radius:9px;background:linear-gradient(90deg,var(--pri),color-mix(in srgb,var(--pri) 60%,#FFD54A))}
  .fz-r{display:inline-flex;align-items:center;gap:3px;font-weight:900;font-size:13px;white-space:nowrap}.fz-r .tok{transform:scale(.85)}
  .fz-go{border:0;border-radius:12px;background:var(--pri);color:#fff;font-weight:900;font-size:13px;height:36px;padding:0 10px;display:inline-flex;align-items:center;gap:6px;font-family:inherit;animation:fzp 1.6s ease-in-out infinite;white-space:nowrap}
  .fz-go .fz-r{color:#fff}.fz-ok{width:32px;height:32px;border-radius:50%;display:grid;place-items:center;background:#2BB57E;color:#fff;font-weight:900}
  .fz-month{display:flex;align-items:center;gap:12px;margin-top:12px;background:linear-gradient(135deg,color-mix(in srgb,#FF8FC7 22%,var(--card)),var(--card))}.fz-month.done{opacity:.6}
  .fz-auto{display:grid;grid-template-columns:1fr 1fr;gap:10px}.fz-auto b{display:block;font-size:13px}.fz-auto small{font-size:12px}
  .tabs button.fz-dot{position:relative}.tabs button.fz-dot:after{content:'';position:absolute;top:6px;right:2px;width:8px;height:8px;border-radius:50%;background:#FF4D6D;box-shadow:0 0 0 2px var(--bg,#fff)}`;
  document.head.appendChild(css);

  /* liga no render do gacha */
  const oR = window.render; window.render = function () { const r = oR.apply(this, arguments); try { if (curT === 'fichas') draw(); else badge(); } catch (e) { console.error(e); } return r; };
  window.addEventListener('message', e => { const d = e.data || {}; if (d.t === 'gData') { if (d.ms) MS = d.ms; setTimeout(() => { try { if (curT === 'fichas') draw(); else badge(); } catch (x) {} }, 30); } });
  const tb = document.querySelector('.tabs [data-t="fichas"]'); if (tb) tb.textContent = 'Ganhar fichas';
  setTimeout(() => { try { badge(); } catch (e) {} }, 300);
})();
