/* ===== Lista das missões do dia e da semana. O app (tela Missões) e o Gatchan usam este mesmo arquivo ===== */
(function () {
  const pad = n => String(n).padStart(2, '0');
  const dk = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const wkKey = () => { const d = new Date(); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return dk(d); };
  const hash = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const pickN = (arr, n, seed) => { const a = arr.slice(); let h = hash(seed); for (let i = a.length - 1; i > 0; i--) { h = Math.imul(h ^ (h >>> 13), 1103515245) >>> 0; const j = h % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, n); };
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
    { id: 'beat', k: 'beat', n: 1, r: 1, t: 'Mande um batimento', ic: 'rx' }
  ];
  const WEEK = [
    { id: 'w-days', k: 'days', n: 5, r: 8, t: 'Abra o app em 5 dias da semana', ic: 'days' },
    { id: 'w-dtq', k: 'dtq', n: 15, r: 8, t: 'Responda 15 perguntas do Deep Talk', ic: 'dtq' },
    { id: 'w-rx', k: 'rx', n: 25, r: 6, t: 'Mande 25 reações', ic: 'rx' },
    { id: 'w-draw', k: 'draw', n: 4, r: 6, t: 'Mande 4 desenhos', ic: 'draw' },
    { id: 'w-chat', k: 'chat', n: 80, r: 6, t: 'Mande 80 mensagens no chat', ic: 'chat' },
    { id: 'w-hist', k: 'hist', n: 3, r: 6, t: 'Guarde 3 momentos na Nossa História', ic: 'hist' },
    { id: 'w-meta', k: 'sonoMeta', n: 4, r: 8, t: 'Bata a meta de sono em 4 noites', ic: 'moon' },
    { id: 'w-cama', k: 'camaDuo', n: 3, r: 8, t: 'Os dois com até 15 min de celular na cama em 3 noites', ic: 'phone' }
  ];
  window.MSL = { DAY, WEEK, today: () => dk(new Date()), wk: wkKey, day: () => pickN(DAY, 3, 'd' + dk(new Date())), week: () => pickN(WEEK, 2, 'w' + wkKey()) };
})();
