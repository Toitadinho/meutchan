/* ===== Deep Talk: gera as perguntas de cada tema e a agenda de 2 Deep Talks por dia ===== */
(function () {
  const FEEL = ['De boa, tranquilo(a)', 'Feliz', 'Com saudade', 'Inseguro(a)', 'Chateado(a), mas fico quieto(a)', 'Chateado(a), e falo na hora'];
  const NEED = ['Um abraço sem falar nada', 'Que você me escute', 'Espaço pra respirar', 'Ajuda prática', 'Que você me faça rir'];
  const SCALE = ['Nada a ver comigo', 'Um pouco', 'Mais ou menos', 'Bastante', 'Totalmente'];
  const AGREE = ['Concordo total', 'Concordo em parte', 'Depende muito', 'Discordo', 'Discordo total'];
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  function hsh(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); }
  function rng(seed) { let x = parseInt(hsh(seed), 36) || 1; return () => { x = (Math.imul(x, 1103515245) + 12345) >>> 0; return x / 4294967296; }; }
  function shuffled(arr, seed) { const a = arr.slice(), r = rng(seed); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const sp = s => (s || '').split('|').map(x => x.trim()).filter(Boolean);

  const USED = {};
  const THEMES = (window.DT2 || []).map((t, ti) => {
    const deep = [], light = [], add = (arr, q) => { q.id = 'x' + hsh(q.t); if (USED[q.id]) return; USED[q.id] = 1; q.theme = ti; arr.push(q); };
    sp(t.sit).forEach(s => { add(deep, { k: 'opc', t: `Como você se sente quando ${s}?`, o: FEEL }); add(deep, { k: 'opc', g: 1, t: `Como você acha que eu me sinto quando ${s}?`, o: FEEL }); });
    sp(t.need).forEach(s => { add(deep, { k: 'opc', t: `“${cap(s)}.” Quando é assim, do que você mais precisa de mim?`, o: NEED }); add(deep, { k: 'opc', g: 1, t: `“${cap(s)}.” Quando eu tô assim, do que você acha que eu mais preciso?`, o: NEED }); });
    sp(t.st).forEach(s => { add(deep, { k: 'opc', t: `Quanto essa frase combina com você hoje? “${s}”`, o: SCALE }); add(deep, { k: 'opc', g: 1, t: `Quanto você acha que essa frase combina comigo? “${s}”`, o: SCALE }); });
    sp(t.op).forEach(s => { add(deep, { k: 'opc', t: `“${s}.” Você concorda?`, o: AGREE }); add(deep, { k: 'opc', g: 1, t: `“${s}.” O que você acha que eu responderia?`, o: AGREE }); });
    sp(t.quem).forEach(s => add(light, { k: 'quem', t: `Quem de nós ${s}?` }));
    const it = sp(t.ou); for (let i = 0; i < it.length; i++) for (let j = i + 1; j < it.length; j++) add(light, { k: 'ou', t: t.ouT.replace('{A}', it[i]).replace('{B}', it[j]), o: [it[i], it[j]] });
    return { n: t.n, e: t.e, deep, light };
  });
  const ALL = {}; THEMES.forEach(t => t.deep.concat(t.light).forEach(q => ALL[q.id] = q));

  /* agenda: sessão s usa o tema order[s % T]; cada sessão pega as próximas perguntas do tema, sem repetir até esgotar */
  const cache = {};
  function schedule(seed) {
    if (cache[seed]) return cache[seed];
    const T = THEMES.length, order = shuffled(THEMES.map((_, i) => i), seed + 'ord'), r = rng(seed + 'sz');
    const D = THEMES.map((t, i) => shuffled(t.deep, seed + 'd' + i)), L = THEMES.map((t, i) => shuffled(t.light, seed + 'l' + i)), dp = THEMES.map(() => 0), lp = THEMES.map(() => 0);
    const H = Math.ceil(2 * 740 / T) + 1, sessions = [];
    for (let s = 0; s < 2 * 800; s++) {
      const ti = order[s % T], x = r(), k0 = x < .52 ? 3 : x < .86 ? 4 : x < .97 ? 5 : 6, done = Math.floor(s / T), left = Math.max(0, H - done - 1);
      /* orçamento: garante que cada tema tenha perguntas novas pra H sessões (mais de 2 anos) */
      const nl = Math.max(1, Math.min(k0 >= 5 ? 2 : 1, L[ti].length - lp[ti] - left)), nd = Math.max(2, Math.min(k0 - nl, D[ti].length - dp[ti] - 2 * left)), qs = [];
      for (let i = 0; i < nd; i++) qs.push(D[ti][dp[ti]++ % D[ti].length]);
      const pos = Math.floor(r() * (nd + 1));
      for (let i = 0; i < nl; i++) qs.splice(Math.min(qs.length, pos + i * 2), 0, L[ti][lp[ti]++ % L[ti].length]);
      sessions.push({ id: 's' + s, theme: ti, qs });
    }
    return cache[seed] = { sessions, dp, lp };
  }
  const START = new Date(2026, 11, 14);
  const dayN = d => Math.max(0, Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - START) / 864e5));
  /* ---------- perguntas novas (21/12/2026 em diante): pra escrever, concorda?, quem de nós e desenhos ----------
     entram como extras nos papos, sem mexer na agenda antiga (os dias anteriores continuam iguais) */
  const NEW0 = dayN(new Date(2026, 11, 21)), X = window.DT2X || {};
  const XP = THEMES.map((t, ti) => { const x = X[t.n] || {}, es = [], ot = [], ad = (arr, q) => { q.id = 'x' + hsh(q.t); if (USED[q.id]) return; USED[q.id] = 1; q.theme = ti; ALL[q.id] = q; arr.push(q); };
    sp(x.esc).forEach(s => ad(es, { k: 'esc', t: s }));
    sp(x.op).forEach(s => { ad(ot, { k: 'opc', t: `“${s}.” Você concorda?`, o: AGREE }); ad(ot, { k: 'opc', g: 1, t: `“${s}.” O que você acha que eu responderia?`, o: AGREE }); });
    sp(x.quem).forEach(s => ad(ot, { k: 'quem', t: `Quem de nós ${s}?` }));
    const a = shuffled(es, 'xe' + ti), b = shuffled(ot, 'xo' + ti), out = []; /* alterna: escrever, outra, escrever... */
    for (let i = 0; i < Math.max(a.length, b.length); i++) { if (a[i]) out.push(a[i]); if (b[i]) out.push(b[i]); } return out; });
  const DES = sp(window.DT2DES).map(t => { const q = { k: 'des', t, id: 'w' + hsh(t) }; ALL[q.id] = q; return q; });
  const DUP = (window.DT2DUP || '').split(';').map(x => x.split('|').map(y => y.trim())).filter(x => x.length === 3).map(([w, a, b]) => { const q = { k: 'dup', t: `Desenho em dupla: ${w}!`, w, a, b, id: 'w' + hsh('dup' + w) }; ALL[q.id] = q; return q; });
  function talksOld(date, seed) { const sc = schedule(seed || 'meutchan'), n = dayN(date), L = sc.sessions.length, T = THEMES.length, si = [(2 * n) % L, (2 * n + 1) % L];
    return si.map((s, j) => { const x = sc.sessions[s], o = Object.assign({ e: THEMES[x.theme].e, n: THEMES[x.theme].n }, x);
      if (n >= NEW0) { const p = XP[x.theme], qs = x.qs.slice();
        if (p.length) qs.splice(Math.min(qs.length, 1 + (n + j) % 2), 0, p[Math.floor(s / T) % p.length]);
        /* um desenho por dia, alternando o papo: dia sim dia não é em dupla */
        if (j === n % 2) { const dd = (n - NEW0) % 2 ? DUP : DES, k = Math.floor((n - NEW0) / 2); if (dd.length) qs.push(shuffled(dd, 'dw' + (seed || 'meutchan') + Math.floor(k / dd.length))[k % dd.length]); }
        o.qs = qs; }
      return o; }); }

  /* ---------- agenda nova (24/12/2026 em diante): 2 papos por dia, de 3 a 6 perguntas cada ----------
     36 temas; cada papo mistura pra escrever, sim ou não, você ou eu, isto ou aquilo e concorda?.
     A cada 6 dias um dos papos é especial: só Você ou Eu ou só Sim ou Não. Desenho dia sim, dia não. Os dias antigos continuam iguais. */
  const NEW1 = dayN(new Date(2026, 11, 24)), Z = window.DT3 || {};
  const reg = q => { q.id = 'z' + hsh(q.k + q.t); if (USED[q.id]) return null; USED[q.id] = 1; ALL[q.id] = q; return q; };
  const VEQ = s => reg({ k: 've', t: `Quem é mais provável de ${s}?` }), SNQ = s => reg({ k: 'sn', t: s, o: ['Sim', 'Não'] });
  const names = THEMES.map(t => t.n).concat(Object.keys(Z).filter(n => Z[n].e)), old = {}; THEMES.forEach((t, i) => old[t.n] = i);
  const X3 = window.DT3X || {}, T3 = window.DT3T || {}, ok = a => a.filter(Boolean);
  const POOL = names.map(n => { const z = Z[n] || {}, t = T3[n] || {}, i = old[n], xp = i == null ? [] : XP[i], O = i == null ? null : THEMES[i], it = sp(t.ou), par = [];
    for (let a = 0; a < it.length; a++) for (let b = a + 1; b < it.length; b++) par.push(reg({ k: 'ou', t: t.ouT.replace('{A}', it[a]).replace('{B}', it[b]), o: [it[a], it[b]] }));
    const sit = sp(t.sit), st = sp(t.st);
    return { n, e: O ? O.e : z.e, nw: !O,
      esc: ok(sp(z.esc).concat(sp(X3[n])).map(t => reg({ k: 'esc', t }))).concat(xp.filter(q => q.k === 'esc')),
      fast: ok(sp(z.sn).map(SNQ)).concat(ok(sp(z.ve).map(VEQ))), quem: xp.filter(q => q.k === 'quem').concat(O ? O.light.filter(q => q.k === 'quem') : []), ou: ok(par).concat(O ? O.light.filter(q => q.k === 'ou') : []),
      deep: ok(sp(z.alt).map(x => { const [t, o] = x.split('>'); return reg({ k: 'opc', t, o: o.split('/') }); })).concat(ok(sp(z.op).map(s => reg({ k: 'opc', t: `“${s}.” Você concorda?`, o: AGREE }))), xp.filter(q => q.k === 'opc' && !q.g)),
      more: ok(sit.map(s => reg({ k: 'opc', t: `Como você se sente quando ${s}?`, o: FEEL }))).concat(ok(st.map(s => reg({ k: 'opc', t: `Quanto essa frase combina com você hoje? “${s}”`, o: SCALE }))), O ? O.deep.filter(q => !q.g) : []),
      gue: ok(sit.map(s => reg({ k: 'opc', g: 1, t: `Como você acha que eu me sinto quando ${s}?`, o: FEEL }))).concat(ok(st.map(s => reg({ k: 'opc', g: 1, t: `Quanto você acha que essa frase combina comigo? “${s}”`, o: SCALE }))), xp.filter(q => q.g), O ? O.deep.filter(q => q.g) : []) }; });
  /* banco das Perguntas do dia também entra aqui: cada uma vai pro tema que combina, no formato certo
     ("A ou B?" vira isto ou aquilo, "Quem...?" vira você ou eu, "Você...?" vira sim ou não, o resto é pra escrever) */
  const KW = [['Dinheiro', /dinheir|gast|invest|sal[aá]rio|comprar|(^|\s)rico/], ['Filhos e a família que queremos', /\bfilh|beb[eê]/], ['Família de cada um', /fam[ií]lia|\bm[aã]e\b|\bpai\b|\bpais\b|\bav[oóô]s?(?=[\s?,]|$)|irm[aã]/], ['Casamento e compromisso', /casament|casar|noiv|alian[cç]a/], ['Trabalho e carreira', /trabalh|profiss|carreir|emprego|neg[oó]cio|chefe/],
    ['Viagens e aventuras', /viaj|viag|pa[ií]s\b|praia|mala\b|avi[aã]o|acamp|turist|(^|\s)cidade/], ['Comida e pequenos prazeres', /com(ida|er|eu|eria)\b|receita|cozinh|pizza|doce|sorvete|lanche|prato|fruta|caf[eé]|jantar|sabor|restaurante|bebida|pastel|suco/], ['Diversão, filmes e música', /filme|s[eé]rie|m[uú]sica|show|livro|jogo|dan[cç]|cantor|banda|[aá]lbum|personagem|playlist|karaok|\brock|festa/],
    ['Brigas e reconciliação', /brig|discuss|desculpa|raiva|magoe|perd[oã]/], ['Ciúme e confiança', /ci[uú]me|confian|confia/], ['Medos e inseguranças', /medo|insegur|vulner|preocup/], ['Autoestima e corpo', /corpo|roupa|cabelo|elogi|bonit|estilo|se arrumar/], ['Hábitos e saúde', /dorm|sono|acord|academia|exerc|sa[uú]de|h[aá]bito|banho/],
    ['Infância e passado', /crian[cç]a|inf[aâ]ncia|adolesc|escola|brinquedo|brincadeira|mais antiga|primeir[oa] [ií]dolo|professor/], ['Tradições e datas', /natal|anivers|presente|surpresa|comemor|ano novo|p[aá]scoa|flores/], ['Amigos e vida social', /amig|amizade/], ['Celular e redes sociais', /celular|instagram|google|meme|internet|mensagem|youtub|foto|emoji/], ['Casa e rotina', /casa\b|rotina|tarefa|quarto|sof[aá]|limp|arrumar|lou[cç]a|manh[aã]/],
    ['Gratidão e admiração', /agradec|gratid|admir|orgulh|obrigad/], ['Carinho e linguagens do amor', /carinho|abra[cç]|beijo|cafun|rom[aâ]ntic|amad[oa]/], ['Segredinhos', /segredo|vergonha|escond|ningu[eé]m sabe|nunca me contou|admitiria/], ['Sonhos e metas', /sonho|meta|conquist|objetivo|aprender|curso|talento|habilidade/], ['Nossas memórias', /primeir[oa]|lembran|momento|encontro|hist[oó]ria/], ['Nosso jeitinho', /mania|apelido|casal|dupla|a gente inventou|jeito/], ['E se...?', /^se (voc|a gente|eu)|poder\b|pudesse|futuro ou|apocalipse/], ['Emoções e saúde mental', /triste|feliz|chora|ansi|calm|paz\b|sent(e|ir|iu)|energia/]];
  const FB = { Leve: ['Pequenas alegrias', 'Tempo juntos e espaço pessoal'], Profundo: ['Aprendendo a amar', 'Coragem e mudanças', 'Emoções e saúde mental'], Futuro: ['Futuro juntos', 'Sonhos e metas'], Divertido: ['Segredinhos', 'E se...?', 'Nosso jeitinho'], 'Nós dois': ['Nosso time', 'Comunicação', 'Diferenças que somam', 'Intimidade e desejo'], Prefere: ['Diferenças que somam', 'Pequenas alegrias', 'Tempo juntos e espaço pessoal', 'E se...?'], 'Memórias': ['Nossas memórias'], 'E se...': ['E se...?'], Rotina: ['Casa e rotina', 'Pequenas alegrias'], Valores: ['Valores e visão de mundo'] };
  const PI = {}; POOL.forEach(p => PI[p.n] = p);
  const nrm = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, '').replace(/\b(qual|que|o|a|e|foi|teu|tua|seu|sua|meu|minha|voce|eu|de|do|da|um|uma|pra|mais)\b/g, '').replace(/\s+/g, ' ').trim();
  const have = new Set(Object.values(ALL).map(q => nrm(q.t))), fbN = {};
  (window.PERGUNTAS || []).forEach((p, idx) => { const t = String(p.t || '').trim(), key = nrm(t); if (!t || have.has(key)) return; have.add(key);
    const ou = p.c === 'Prefere' && t.match(/^(.+?) ou (.+?)\?$/), low = t.toLowerCase(); let q, k;
    if (ou) { const cap1 = x => x.charAt(0).toUpperCase() + x.slice(1); q = reg({ k: 'ou', t, o: [ou[1], cap1(ou[2])] }); k = 'ou'; }
    else if (/^quem\b/i.test(t) && !/eu ou voc|al[eé]m|voc[eê] (admira|mais|chamaria|gostaria|levaria)|foi (teu|seu)|te | e quem /i.test(t)) { q = reg({ k: 've', t }); k = 'fast'; }
    else if (/^(voc[eê]|quer|a gente)(?=\s)/i.test(t) && !/ ou |, qual|, como|, o que|\?.*\?/.test(t)) { q = reg({ k: 'sn', t, o: ['Sim', 'Não'] }); k = 'fast'; }
    else { q = reg({ k: 'esc', t }); k = 'esc'; }
    if (!q) return; q.pd = idx; const hit = KW.find(([n, re]) => re.test(low) && PI[n]); let n = hit && hit[0]; if (!n) { const L = FB[p.c] || ['Pequenas alegrias'], i = fbN[p.c] = (fbN[p.c] || 0) + 1; n = L[i % L.length]; }
    PI[n][k].push(q); });
  const SVE = sp(window.DT3VE).map(VEQ).filter(Boolean), SSN = sp(window.DT3SN).map(SNQ).filter(Boolean);
  const DES2 = sp(window.DT3DES).map(t => reg({ k: 'des', t })).filter(Boolean), DUP2 = (window.DT3DUP || '').split(';').map(x => x.split('|').map(y => y.trim())).filter(x => x.length === 3).map(([w, a, b]) => reg({ k: 'dup', t: `Desenho em dupla: ${w}!`, w, a, b })).filter(Boolean);
  const cacheN = {};
  function agenda(seed) { if (cacheN[seed]) return cacheN[seed];
    const seen = {}; for (let d = 0; d < NEW1; d++) { const x = new Date(START); x.setDate(x.getDate() + d); talksOld(x, seed).forEach(t => t.qs.forEach(q => seen[q.id] = 1)); }
    /* cada pergunta só volta quando não sobrou nenhuma nova daquele tipo, e sempre a que saiu há mais tempo */
    const r = rng(seed + 'n1'), last = {}, days = [], mix = (L, k) => shuffled(L.filter(q => !seen[q.id]), seed + k).concat(shuffled(L.filter(q => seen[q.id]), seed + k + 's'));
    const P = POOL.map((p, i) => { const o = { p }; ['esc', 'fast', 'quem', 'ou', 'deep', 'more', 'gue'].forEach(k => o[k] = mix(p[k], k + i)); o.nx = 0; return o; });
    const sve = mix(SVE, 'sve'), ssn = mix(SSN, 'ssn'), des = mix(DES2.concat(DES), 'des'), dup = mix(DUP2.concat(DUP), 'dup'), allQ = mix([].concat(...POOL.map(p => p.quem)), 'allq');
    /* a tela Perguntas do dia saiu em 22/12/2026: as que já caíram lá só voltam aqui depois de 40 dias */
    const PD = {}; try { const o = window.mtDayOrder ? mtDayOrder() : [], d0 = Math.floor(Date.UTC(2026, 11, 24) / 864e5); if (o.length) for (let d = -45; d < 0; d++) [0, 1].forEach(x => { const i = o[(2 * (d0 + d) + x) % o.length]; (PD[i] = PD[i] || []).push(d); }); } catch (e) {}
    const far = q => q.pd == null || !(PD[q.pd] || []).some(d => Math.abs(d - m) < 40);
    let m = 0; const use = q => { last[q.id] = m; return q; }, fresh = L => L.find(q => last[q.id] == null && !seen[q.id] && far(q)), oldest = (L, gap) => { let b = null, bl = 1e9; L.forEach(q => { if (!far(q)) return; const l = last[q.id] == null ? -1 : last[q.id]; if (l < bl) { bl = l; b = q; } }); return b && m - bl >= gap ? b : null; };
    const take = (t, kinds) => { for (const k of kinds) { const q = fresh(t[k]); if (q) return use(q); } for (const k of ['more', 'ou', 'quem', 'gue', 'deep']) { const q = fresh(t[k]); if (q) return use(q); } return use(oldest(t.ou.concat(t.more, t.quem, t.deep, t.fast, t.gue), 0)); };
    /* rodízio: os temas antigos (bancos maiores) saem mais; os novos entram espalhados, um a cada 4 papos no começo e depois mais espaçados */
    const oldT = P.filter(t => !t.p.nw), newT = P.filter(t => t.p.nw); let qo = [], qn = [], ns = 0, cy = 0, cn = 0;
    const next = () => { const wide = ns < 80 ? 3 : 7; if (newT.length && ns++ % wide === wide - 1) { if (!qn.length) qn = shuffled(newT, seed + 'qn' + (++cn)); return qn.shift(); } if (!qo.length) { const tail = days.slice(-3).flat().map(x => x.n); qo = shuffled(oldT, seed + 'qo' + (++cy)); qo = qo.filter(t => !tail.includes(t.p.n)).concat(qo.filter(t => tail.includes(t.p.n))); } return qo.shift(); };
    for (; m < 1200; m++) { const day = [], cand = m % 6 === 2 ? (m / 6 | 0) % 2 ? 'sn' : 've' : '', pool = cand === 've' ? sve.concat(allQ) : ssn, sp1 = cand && pool.filter(q => last[q.id] == null && !seen[q.id]).length >= 6 ? cand : '', hasD = m % 2 === 0, dj = sp1 ? 0 : (m >> 1) % 2;
      for (let j = 0; j < 2; j++) { const x = r(), k = x < .22 ? 3 : x < .55 ? 4 : x < .82 ? 5 : 6;
        if (sp1 && j === 1) { const n = Math.max(5, k), L = []; for (let i = 0; i < n; i++) L.push(use(fresh(pool))); day.push({ id: 'n' + m + '_1', e: sp1 === 've' ? '🙋' : '⚡', n: sp1 === 've' ? 'Você ou Eu' : 'Sim ou Não', qs: L }); continue; }
        let t = next(); if (day[0] && day[0].n === t.p.n) t = next(); const dr = hasD && j === dj, L = []; t.nx++; let left = k - (dr ? 1 : 0);
        /* pra escrever: enquanto tem nova, uma por papo; depois só de vez em quando, e nunca antes de 5 meses */
        const e = fresh(t.esc) || (t.nx % 3 === 0 ? oldest(t.esc, 150) : null); if (e) { L.push(use(e)); left--; }
        /* sim ou não / você ou eu: intercalado pra durar os 2 anos */
        const fo = !fresh(t.fast) && t.nx % 3 === 1 ? oldest(t.fast, 240) : null; L.push(fo ? use(fo) : take(t, t.nx % 2 ? ['fast', 'quem', 'ou'] : ['quem', 'fast', 'ou'])); left--; if (left > 0) { L.push(take(t, ['deep', 'more'])); left--; } if (left > 0) { L.push(take(t, t.nx % 2 ? ['ou', 'quem'] : ['quem', 'ou'])); left--; } if (left > 0) { L.push(take(t, ['gue', 'more'])); left--; } while (left-- > 0) L.push(take(t, ['more', 'ou']));
        const h = shuffled(L, seed + 's' + m + '_' + j); if (dr) { const D = (m >> 1) % 2 ? dup : des; h.push(use(fresh(D) || oldest(D, 0))); }
        day.push({ id: 'n' + m + '_' + j, e: t.p.e, n: t.p.n, qs: h }); }
      days.push(day); }
    return cacheN[seed] = days; }
  /* ---------- respostas próprias (26/12/2026 em diante, banco-h.js) ----------
     a pergunta e a agenda são as mesmas; só as opções mudam. O id é outro ('h...') porque a resposta fica guardada pelo número da opção:
     os dias antigos continuam lendo a lista antiga. sc = escala em ordem, par = opções 1-2 e 3-4 são do mesmo lado */
  const NEW2 = dayN(new Date(2026, 11, 26)), H = window.DT4 || { sit: {}, need: {} }, NV = {};
  const SCALE2 = ['Passa longe de mim', 'Só um tiquinho', 'Metade sim, metade não', 'Combina bastante', 'Sou eu todinho(a)'], AGREE2 = ['Assino embaixo', 'Concordo, com um porém', 'Depende do caso', 'Acho que não', 'De jeito nenhum'];
  Object.values(ALL).forEach(q => { let o, x = {}, m;
    if (q.o === SCALE) { o = SCALE2; x.sc = 1; } else if (q.o === AGREE) { o = AGREE2; x.sc = 1; }
    else if (q.o === FEEL && (m = q.t.match(/sinto? quando (.+)\?$|sente quando (.+)\?$/))) { o = H.sit[m[1] || m[2]]; x.par = 1; }
    else if (q.o === NEED && (m = q.t.match(/^“(.+?)\.” Quando/))) o = H.need[m[1].charAt(0).toLowerCase() + m[1].slice(1)];
    if (!o) return; if (typeof o === 'string') o = o.split('/'); const n = Object.assign({}, q, x, { o, id: 'h' + q.id }); NV[q.id] = n; });
  Object.values(NV).forEach(q => ALL[q.id] = q);
  const nova = t => Object.assign({}, t, { qs: t.qs.map(q => NV[q.id] || q) });
  function talks(date, seed) { const n = dayN(date); if (n < NEW1) return talksOld(date, seed); const A = agenda(seed || 'meutchan'), d = A[(n - NEW1) % A.length]; return n >= NEW2 ? d.map(nova) : d; }
  window.DT2GEN = { THEMES, ALL, talks, schedule, dayN };
})();
