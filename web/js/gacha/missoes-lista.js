/* ===== Lista das missões do dia e da semana. O app (tela Missões) e o Gatchan usam este mesmo arquivo ===== */
(function () {
  const pad = n => String(n).padStart(2, '0');
  const dk = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const wkKey = () => { const d = new Date(); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return dk(d); };
  const hash = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const pickN = (arr, n, seed) => { const a = arr.slice(); let h = hash(seed); for (let i = a.length - 1; i > 0; i--) { h = Math.imul(h ^ (h >>> 13), 1103515245) >>> 0; const j = h % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a.filter((m, i) => !a.slice(0, i).some(x => FAM(x) === FAM(m) && (m.de || x.de))).slice(0, n); };
  /* no mesmo sorteio não caem duas do mesmo assunto (só vale quando já tem missão nova no meio) */
  const AS = { tcDia: 'tc', tcMand: 'tc', tcOk: 'tc', tcBom: 'tc', lo: 'lo', lojog: 'lo', golfe: 'lo', lobanho: 'lo' }, FAM = m => AS[m.k] || m.k;
  const DAY = [
    { id: 'rx', k: 'rx', n: 3, r: 2, t: 'Mande 3 reações', ic: 'rx' },
    { id: 'chat', k: 'chat', n: 10, r: 2, t: 'Mande 10 mensagens no chat', ic: 'chat' },
    { id: 'humor', k: 'humor', n: 1, r: 1, t: 'Registre teu humor do dia', ic: 'humor' },
    { id: 'dtq', k: 'dtq', n: 3, r: 3, t: 'Responda 3 perguntas do Deep Talk', ic: 'dtq' },
    { id: 'draw', k: 'draw', n: 1, r: 2, t: 'Mande um desenho no Desenha e Adivinha', ic: 'draw' },
    { id: 'guess', k: 'guess', n: 1, r: 1, t: 'Tente adivinhar um desenho', ic: 'guess' },
    { id: 'forca', k: 'forca', n: 1, r: 2, t: 'Jogue a forca', ic: 'forca' },
    { id: 'roleta', k: 'roleta', n: 1, r: 1, t: 'Gire a roleta do casal', ic: 'roleta' },
    { id: 'hist', k: 'hist', n: 1, r: 2, t: 'Guarde um momento na Nossa História', ic: 'hist' },
    { id: 'list', k: 'list', n: 2, r: 1, t: 'Adicione 2 itens nas listas', ic: 'list' },
    { id: 'req', k: 'req', n: 1, r: 1, t: 'Faça um pedido pro teu amor', ic: 'req' },
    { id: 'sono7', k: 'sono7', n: 1, r: 2, t: 'Durma 7h ou mais', ic: 'moon' },
    { id: 'bn', k: 'bn', n: 1, r: 1, t: 'Dê boa noite pro teu amor', ic: 'moon' },
    { id: 'bd', k: 'bd', n: 1, r: 1, t: 'Mande um bom dia', ic: 'sun' },
    { id: 'cama', k: 'cama', n: 1, r: 2, t: 'Até 15 min de celular depois de deitar', ic: 'phone' },
    { id: 'sinc', k: 'sinc', n: 1, r: 2, t: 'Peguem no sono com até 30 min de diferença', ic: 'moon' },
    { id: 'foto', k: 'foto', n: 1, r: 2, t: 'Mande a foto do dia', ic: 'hist' },
    { id: 'beat', k: 'beat', n: 1, r: 1, t: 'Mande um batimento', ic: 'rx' },
    /* de: só entra no sorteio a partir desse dia (não troca missão que já tá rolando) */
    { id: 'tcdia', k: 'tcDia', n: 1, r: 2, t: 'Jogue a música do dia no Tchantarola', ic: 'tchan', de: '2026-12-24' },
    { id: 'tcmand', k: 'tcMand', n: 1, r: 1, t: 'Mande uma música de desafio', ic: 'tchan', de: '2026-12-24' },
    { id: 'lo', k: 'lo', n: 3, r: 2, t: 'Cuide da Lontrinha 3 vezes', ic: 'lontra', de: '2026-12-24' },
    { id: 'missu', k: 'missu', n: 5, r: 1, t: 'Mande 5 Miss U', ic: 'rx', de: '2026-12-24' },
    { id: 'gym', k: 'gym', n: 1, r: 3, t: 'Poste um treino no Gym Tchan', ic: 'gym', de: '2026-12-24' },
    { id: 'colher', k: 'colher', n: 8, r: 2, t: 'Colha 8 plantas na Cozy Farm', ic: 'leaf', de: '2026-12-24' },
    { id: 'tama', k: 'tama', n: 3, r: 2, t: 'Cuide do Tchamagotchi 3 vezes', ic: 'tama', de: '2026-12-24' },
    { id: 'lojog', k: 'lojog', n: 2, r: 2, t: 'Jogue 2 minijogos com a Lontrinha', ic: 'lontra', de: '2026-12-24' },
    { id: 'golfe', k: 'golfe', n: 1, r: 2, t: 'Termine um campo de mini-golfe', ic: 'golf', de: '2026-12-24' },
    { id: 'lobanho', k: 'lobanho', n: 1, r: 1, t: 'Dê um banho na Lontrinha', ic: 'lontra', de: '2026-12-24' },
    { id: 'pote', k: 'pote', n: 1, r: 2, t: 'Deixe um bilhete no potinho', ic: 'pote', de: '2026-12-24' },
    { id: 'voz', k: 'voz', n: 1, r: 2, t: 'Mande um áudio no chat', ic: 'mic', de: '2026-12-24' },
    { id: 'tcok', k: 'tcOk', n: 1, r: 2, t: 'Acerte uma música no Tchantarola', ic: 'tchan', de: '2026-12-24' },
    { id: 'tcbom', k: 'tcBom', n: 1, r: 3, t: 'Acerte uma música em até 3 chances', ic: 'tchan', de: '2026-12-24' },
    { id: 'rx6', k: 'rx', n: 6, r: 3, t: 'Mande 6 reações', ic: 'rx', de: '2026-12-24' },
    { id: 'guess3', k: 'guess', n: 3, r: 2, t: 'Tente adivinhar 3 desenhos', ic: 'guess', de: '2026-12-24' },
    { id: 'dtq6', k: 'dtq', n: 6, r: 4, t: 'Responda 6 perguntas do Deep Talk', ic: 'dtq', de: '2026-12-24' },
    { id: 'beat3', k: 'beat', n: 3, r: 2, t: 'Mande 3 batimentos', ic: 'rx', de: '2026-12-24' },
    { id: 'reqf', k: 'reqFeito', n: 1, r: 2, t: 'Cumpra um pedido do teu amor', ic: 'req', de: '2026-12-24' }
  ];
  const WEEK = [
    { id: 'w-days', k: 'days', n: 5, r: 8, t: 'Abra o app em 5 dias da semana', ic: 'days' },
    { id: 'w-dtq', k: 'dtq', n: 15, r: 8, t: 'Responda 15 perguntas do Deep Talk', ic: 'dtq' },
    { id: 'w-rx', k: 'rx', n: 25, r: 6, t: 'Mande 25 reações', ic: 'rx' },
    { id: 'w-draw', k: 'draw', n: 4, r: 6, t: 'Mande 4 desenhos', ic: 'draw' },
    { id: 'w-chat', k: 'chat', n: 80, r: 6, t: 'Mande 80 mensagens no chat', ic: 'chat' },
    { id: 'w-hist', k: 'hist', n: 3, r: 6, t: 'Guarde 3 momentos na Nossa História', ic: 'hist' },
    { id: 'w-meta', k: 'sonoMeta', n: 4, r: 8, t: 'Bata a meta de sono em 4 noites', ic: 'moon' },
    { id: 'w-cama', k: 'camaDuo', n: 3, r: 8, t: 'Os dois com até 15 min de celular na cama em 3 noites', ic: 'phone' },
    { id: 'w-tcdia', k: 'tcDia', n: 5, r: 8, t: 'Jogue 5 músicas do dia no Tchantarola', ic: 'tchan', de: '2026-12-28' },
    { id: 'w-tcok', k: 'tcOk', n: 3, r: 6, t: 'Acerte 3 músicas no Tchantarola', ic: 'tchan', de: '2026-12-28' },
    { id: 'w-lo', k: 'lo', n: 15, r: 6, t: 'Cuide da Lontrinha 15 vezes', ic: 'lontra', de: '2026-12-28' },
    { id: 'w-gym', k: 'gym', n: 3, r: 8, t: 'Poste 3 treinos no Gym Tchan', ic: 'gym', de: '2026-12-28' },
    { id: 'w-colher', k: 'colher', n: 40, r: 8, t: 'Colha 40 plantas na Cozy Farm', ic: 'leaf', de: '2026-12-28' },
    { id: 'w-tama', k: 'tama', n: 12, r: 6, t: 'Cuide do Tchamagotchi 12 vezes', ic: 'tama', de: '2026-12-28' },
    { id: 'w-lojog', k: 'lojog', n: 8, r: 6, t: 'Jogue 8 minijogos com a Lontrinha', ic: 'lontra', de: '2026-12-28' },
    { id: 'w-golfe', k: 'golfe', n: 4, r: 8, t: 'Termine 4 campos de mini-golfe', ic: 'golf', de: '2026-12-28' },
    { id: 'w-pote', k: 'pote', n: 3, r: 6, t: 'Deixe 3 bilhetes no potinho', ic: 'pote', de: '2026-12-28' },
    { id: 'w-voz', k: 'voz', n: 4, r: 6, t: 'Mande 4 áudios no chat', ic: 'mic', de: '2026-12-28' },
    { id: 'w-missu', k: 'missu', n: 30, r: 6, t: 'Mande 30 Miss U', ic: 'rx', de: '2026-12-28' },
    { id: 'w-foto', k: 'foto', n: 4, r: 8, t: 'Mande a foto do dia em 4 dias', ic: 'hist', de: '2026-12-28' },
    { id: 'w-humor', k: 'humor', n: 5, r: 6, t: 'Registre teu humor em 5 dias', ic: 'humor', de: '2026-12-28' },
    { id: 'w-beat', k: 'beat', n: 10, r: 6, t: 'Mande 10 batimentos', ic: 'rx', de: '2026-12-28' },
    { id: 'w-bn', k: 'bn', n: 5, r: 6, t: 'Dê boa noite em 5 dias', ic: 'moon', de: '2026-12-28' },
    { id: 'w-list', k: 'list', n: 8, r: 6, t: 'Adicione 8 itens nas listas', ic: 'list', de: '2026-12-28' },
    { id: 'w-forca', k: 'forca', n: 5, r: 6, t: 'Jogue a forca 5 vezes', ic: 'forca', de: '2026-12-28' },
    { id: 'w-tcmand', k: 'tcMand', n: 5, r: 6, t: 'Mande 5 músicas de desafio', ic: 'tchan', de: '2026-12-28' },
    { id: 'w-tcbom', k: 'tcBom', n: 2, r: 8, t: 'Acerte 2 músicas em até 3 chances', ic: 'tchan', de: '2026-12-28' },
    { id: 'w-guess', k: 'guess', n: 6, r: 6, t: 'Tente adivinhar 6 desenhos', ic: 'guess', de: '2026-12-28' },
    { id: 'w-reqf', k: 'reqFeito', n: 3, r: 6, t: 'Cumpra 3 pedidos do teu amor', ic: 'req', de: '2026-12-28' }
  ];
  window.MSL = { DAY, WEEK, today: () => dk(new Date()), wk: wkKey, day: () => pickN(DAY.filter(m => !m.de || dk(new Date()) >= m.de), 3, 'd' + dk(new Date())), week: () => pickN(WEEK.filter(m => !m.de || wkKey() >= m.de), 2, 'w' + wkKey()) };
})();
