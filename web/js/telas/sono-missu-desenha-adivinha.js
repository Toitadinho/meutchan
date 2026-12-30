/* Meu Tchan – parte 2: sono, calendários, Miss U, Gartic, música no mapa, avisos */
(function () {
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const BACKB = '<button class="back" onclick="back()" aria-label="Voltar"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M15 5l-7 7 7 7"/></svg></button>';
const pad = n => String(n).padStart(2, '0');
const keyOf = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const todayKey = () => keyOf(new Date());
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967295; };
const hm = h => Math.floor(h) + 'h ' + pad(Math.round((h % 1) * 60)) + 'm';
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const DIAS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
const scr = (id, inner, st) => `<section class="screen" id="${id}" style="gap:14px;${st || ''}">${inner}</section>`;
const top = t => `<div class="top" style="margin:0">${BACKB}<h1>${t}</h1></div>`;

/* ================= SONO ================= */
const qual = (h, w) => Math.max(30, Math.min(99, Math.round(100 - Math.abs(8 - h) * 14 - (w || 0) * 6)));
const healthCol = q => q >= 80 ? '#5BD6A0' : q >= 60 ? '#F5C26B' : '#FF6B8A';
const hasAuto = () => !!(window.Android && Android.getScreenEvents);
const autoOn = () => { try { return hasAuto() && Android.hasUsageAccess(); } catch (e) { return false; } };
const minOf = t => { const [a, b] = (t || '0:0').split(':').map(Number); return a * 60 + b; };
const pastWake = () => { const n = new Date(); return n.getHours() * 60 + n.getMinutes() >= minOf(S.wake); };
const lastNight = () => { if (pastWake()) return todayKey(); const d = new Date(); d.setDate(d.getDate() - 1); return keyOf(d); };
function together(k) { if (S.together && S.together[k]) return true; if (window.CLOUD) return false; if (S.startedAt && k >= S.startedAt) return false; if (k > todayKey()) return false; return hash(k + 'tg') < .4; }
const visible = (k, who) => who === 'me' || together(k);
/* calcula a noite pela tela acesa/apagada (app Android com acesso de uso) */
function autoSleep(k) {
  const [Y, M, D] = k.split('-').map(Number), bm = minOf(S.bed), wm = minOf(S.wake);
  const bed = new Date(Y, M - 1, D, Math.floor(bm / 60), bm % 60); if (bm > wm) bed.setDate(bed.getDate() - 1);
  const wake = new Date(Y, M - 1, D, Math.floor(wm / 60), wm % 60);
  let ev; try { ev = JSON.parse(Android.getScreenEvents(bed.getTime() - 3 * 36e5, wake.getTime() + 3 * 36e5)); } catch (e) { return null; }
  if (!ev.length) return null;
  const B = bed.getTime(), W = wake.getTime();
  let on = false; ev.forEach(e => { if (e.t < B) on = e.on; });
  let start = on ? null : B; if (on) { const f = ev.find(e => e.t >= B && !e.on); if (!f) return null; start = f.t; }
  let end = W; for (let i = 0; i < ev.length; i++) { const e = ev[i]; if (e.on && e.t >= W - 36e5) { const nx = ev.slice(i + 1).find(x => !x.on); if (!nx || nx.t - e.t > 5 * 6e4) { end = e.t; break; } } }
  if (end <= start) return null;
  let asleep = 0, wakes = 0, st = false, t0 = start;
  const inside = ev.filter(e => e.t > start && e.t < end);
  inside.forEach(e => { if (e.on && !st) { asleep += Math.max(0, e.t - t0 - (t0 === start ? 0 : 6e4)); wakes++; st = true; } else if (!e.on && st) { st = false; t0 = e.t; } });
  if (!st) asleep += Math.max(0, end - t0 - (t0 === start ? 0 : 6e4));
  const h = asleep / 36e5; if (h < 1) return null;
  return { h, w: wakes, q: qual(h, wakes), auto: true, from: start, to: end };
}
function sleepOf(k, who) { return window.sleepOfHook ? window.sleepOfHook(k, who, sleepOf0) : sleepOf0(k, who); }
function sleepOf0(k, who) {
  const L = S.sleepLog || {};
  if (L[k] && L[k][who]) return L[k][who];
  if (k > todayKey() || (k === todayKey() && !pastWake())) return null;
  if (window.CLOUD && who === 'them') return null;
  if (who === 'me' && autoOn()) { const a = autoSleep(k); if (a) { S.sleepLog = L; L[k] = L[k] || {}; L[k].me = a; save(); return a; } return null; }
  if (window.CLOUD) return null;
  const r = hash(k + who), h = 5.4 + r * 3.4, w = Math.floor(hash(who + k) * 3);
  return { h, w, q: qual(h, w), demo: true };
}
let slWho = 'me', slMonth = null, slSel = null;
const sono = scr('sono', `<div class="row" style="justify-content:space-between"><div class="row">${BACKB}<h1 id="slDate" style="color:#fff"></h1></div></div>
  <div class="row" style="gap:8px" id="slWho"></div>
  <div class="slc" style="background:#4B3BA0;position:relative;overflow:hidden;padding:20px">
    <svg aria-hidden="true" width="90" height="90" viewBox="0 0 90 90" style="position:absolute;left:-6px;bottom:-14px;opacity:.35"><path d="M20 90C10 60 18 30 40 10 34 40 36 64 20 90zM44 90C42 66 52 44 74 30 64 52 60 72 44 90z" fill="#8F7BE8"/></svg>
    <div style="font-size:24px;font-weight:900" id="slDay"></div><div style="font-size:13px;opacity:.85;margin-top:4px" id="slRange"></div><div id="slAuto" style="margin-top:8px"></div>
    <div style="display:flex;justify-content:flex-end;margin-top:14px"><button onclick="slTogether()" style="height:42px;border-radius:21px;border:0;background:#fff;color:#2B2266;font-weight:900;padding:0 18px;display:flex;align-items:center;gap:8px">${ic('hearts', '#E6336E', 20)} Dormir juntos</button></div></div>
  <div class="row" style="justify-content:space-between"><b style="font-size:13px;letter-spacing:.3px" id="slStatT">ESTATÍSTICAS DA ÚLTIMA NOITE</b></div>
  <div id="slLock" class="slc col" style="background:#332A78;display:none;align-items:center;text-align:center;gap:8px"></div>
  <div class="grid2" id="slStats"><div class="slc" style="background:linear-gradient(160deg,#B259E0,#8A3FD1)"><div style="font-size:14px;font-weight:800;opacity:.9">Qualidade</div><div style="font-size:26px;font-weight:900;margin:10px 0" id="slQ"></div><div class="slbar"><i id="slQb"></i></div></div>
    <div class="slc" style="background:#5546B5"><div style="font-size:14px;font-weight:800;opacity:.9">Duração</div><div style="font-size:26px;font-weight:900;margin:10px 0" id="slH"></div><div class="slbar"><i id="slHb" style="background:#9F8BFF"></i></div><div style="font-size:11px;opacity:.75;margin-top:6px" id="slW"></div></div></div>
  <b style="font-size:13px">SONO DA SEMANA</b><div style="position:relative"><svg id="slWeek" width="100%" height="150" viewBox="0 0 340 150" preserveAspectRatio="none"></svg><div class="row" id="slWeekL" style="justify-content:space-between;font-size:11px;opacity:.7;padding:0 4px"></div></div>
  <div class="row" style="justify-content:space-between"><b style="font-size:13px">CALENDÁRIO DO SONO</b><div class="row" style="gap:4px"><button class="slnav" onclick="slMon(-1)" aria-label="Mês anterior">‹</button><span id="slMonL" style="font-size:13px;font-weight:800;min-width:110px;text-align:center"></span><button class="slnav" onclick="slMon(1)" aria-label="Próximo mês">›</button></div></div>
  <div class="slc" style="background:#332A78;padding:12px"><div class="calg" id="slCal"></div>
    <div class="row" style="gap:12px;font-size:11px;margin-top:10px;flex-wrap:wrap;opacity:.9"><span><i class="dt" style="background:#5BD6A0"></i> Ótimo</span><span><i class="dt" style="background:#F5C26B"></i> Bom</span><span><i class="dt" style="background:#FF6B8A"></i> Ruim</span><span style="display:flex;align-items:center;gap:3px">${ic('heartf', '#FF8FB3', 11)} dormiram juntos</span><span style="display:flex;align-items:center;gap:3px">${ic('lock', '#CFC6F5', 11)} privado</span></div></div>
  <div class="slc col" style="background:#332A78"><b>Meu horário</b><div class="row"><label class="lb" style="flex:1;color:#CFC6F5">Dormir<input type="time" class="field" id="bed2" style="background:#4B3BA0;color:#fff;border-color:#6A5BC5" onchange="S.bed=this.value;save();render()"></label><label class="lb" style="flex:1;color:#CFC6F5">Acordar<input type="time" class="field" id="wake2" style="background:#4B3BA0;color:#fff;border-color:#6A5BC5" onchange="S.wake=this.value;save();render()"></label></div>
  <div style="font-size:12px;opacity:.85;line-height:1.5">O app monitora sozinho nesse horário: tela acesa conta como acordada, e depois de 1 minuto de tela apagada ele entende que você voltou a dormir.</div>
  <div style="font-size:12px;opacity:.85;line-height:1.5">Teu relatório é só teu. Nas noites em que vocês usam "Dormir juntos", os dois veem o sono um do outro daquela noite.</div><div style="font-size:11px;opacity:.6" id="slDemoNote"></div></div>`, 'background:#2B2266;color:#fff');
const dormir = scr('dormir', `<div style="flex:1;display:flex;flex-direction:column;align-items:center;text-align:center;gap:6px;padding-top:20px;position:relative">
  <div class="stars"></div><h1 style="font-size:30px">Boa noite, vocês dois</h1><div style="opacity:.75;font-size:14px" id="drAlarm"></div>
  <div style="position:relative;width:260px;height:250px;margin:18px 0 6px">
    <div style="position:absolute;left:50%;top:50%;width:200px;height:200px;margin:-100px 0 0 -100px;border-radius:50%;border:1.5px solid rgba(255,255,255,.18)"></div>
    <svg aria-hidden="true" width="190" height="190" viewBox="0 0 100 100" style="position:absolute;left:20px;top:26px;animation:moonb 6s ease-in-out infinite"><path d="M62 8A44 44 0 1 0 92 72 36 36 0 1 1 62 8z" fill="#F4F1FF"/></svg>
    <div style="position:absolute;left:130px;top:108px;font-size:22px;font-weight:700;opacity:.9" id="drClock"></div>
    <svg aria-hidden="true" class="cloud" width="70" height="40" viewBox="0 0 70 40" style="left:150px;top:76px;animation-duration:7s"><path d="M15 36h42a12 12 0 0 0 0-24 16 16 0 0 0-30-2A12 12 0 0 0 15 36z" fill="#fff" opacity=".95"/></svg>
    <svg aria-hidden="true" class="cloud" width="84" height="48" viewBox="0 0 70 40" style="left:-10px;top:166px;animation-duration:9s"><path d="M15 36h42a12 12 0 0 0 0-24 16 16 0 0 0-30-2A12 12 0 0 0 15 36z" fill="#fff"/></svg>
    <svg aria-hidden="true" class="cloud" width="54" height="32" viewBox="0 0 70 40" style="left:210px;top:186px;animation-duration:8s;animation-delay:-3s"><path d="M15 36h42a12 12 0 0 0 0-24 16 16 0 0 0-30-2A12 12 0 0 0 15 36z" fill="#fff" opacity=".9"/></svg>
  </div>
  <div class="col" style="width:100%;gap:8px;margin-bottom:8px" id="drSt"></div>
  <div style="opacity:.8;font-size:14px" id="drTL">Dormindo juntinhos há</div><div id="drTimer" style="background:rgba(255,255,255,.15);border-radius:12px;padding:6px 16px;font-size:16px;font-weight:800"></div>
  <div style="flex:1"></div><button id="drBtn" onclick="slWake()" style="width:100%;height:52px;border-radius:16px;border:0;background:#fff;color:#2B2266;font-size:16px;font-weight:900;margin-bottom:8px">Acordei</button><button id="drSim" onclick="slThemWake()" style="border:0;background:none;color:#CFC6F5;font-size:12px;font-weight:800;margin-bottom:14px;height:32px"></button></div>`, 'background:#2B2266;color:#fff;padding-bottom:30px');

/* ================= MISS U ================= */
const heart = 'M50 88C20 66 4 50 4 30 4 16 15 6 28 6c9 0 17 5 22 13C55 11 63 6 72 6c13 0 24 10 24 24 0 20-16 36-46 58z';
const blob = (flip, col) => `<svg aria-hidden="true" width="110" height="150" viewBox="0 0 110 150" style="position:absolute;${flip ? 'right:-18px' : 'left:-18px'};top:96px;transform:${flip ? 'scaleX(-1)' : 'none'}"><path d="M10 150V70C10 34 30 14 56 14s40 22 40 50v86z" fill="${col}"/><path d="M84 92c14-6 24-2 26 6s-8 12-24 10z" fill="${col}"/><circle cx="44" cy="54" r="4" fill="#5B2A6E"/><circle cx="66" cy="50" r="4" fill="#5B2A6E"/><ellipse cx="34" cy="66" rx="7" ry="4" fill="#FF8FB3" opacity=".7"/><path d="M48 66q8 8 16 0" stroke="#5B2A6E" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`;
const missu = scr('missu', `${top('Miss U')}
  <div style="position:relative;height:300px;margin:0 -20px;overflow:hidden">${blob(false, '#E7A6F0')}${blob(true, '#D58BE6')}
    <div style="position:absolute;inset:0;display:flex;justify-content:center;gap:12px;padding-top:20px">
      <div class="mh"><svg viewBox="0 0 100 92" width="150" height="138"><defs><clipPath id="cpL"><path d="${heart}"/></clipPath><linearGradient id="gL" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#F6DDE8"/></linearGradient></defs><path d="${heart}" fill="url(#gL)" opacity=".85"/><g clip-path="url(#cpL)"><rect id="fillL" x="0" width="100" y="92" height="92" fill="#C6B7F5"/></g><path d="M22 20q6-8 16-6" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/></svg><div class="mhn" id="muL">0</div><div class="mhl" id="muLl"></div></div>
      <div class="mh"><svg viewBox="0 0 100 92" width="150" height="138"><defs><clipPath id="cpR"><path d="${heart}"/></clipPath></defs><path d="${heart}" fill="#FFD3E1" opacity=".9"/><g clip-path="url(#cpR)"><rect id="fillR" x="0" width="100" y="92" height="92" fill="#FF5C8D"/><path id="waveR" d="M0 0q12-5 25 0t25 0 25 0 25 0v8H0z" fill="#FF7FA6"/></g><path d="M22 20q6-8 16-6" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/></svg><div class="mhn" id="muR">0</div><div class="mhl">de Mim</div></div>
    </div><div id="muFx" style="position:absolute;inset:0;pointer-events:none"></div>
    <svg aria-hidden="true" width="100%" height="70" viewBox="0 0 390 70" preserveAspectRatio="none" style="position:absolute;bottom:0;left:0"><path d="M0 40q40-30 80 0t80 0 80 0 80 0 70 0V70H0z" fill="#fff" opacity=".8"/></svg></div>
  <button id="muBtn" onpointerdown="muDown(event)" onpointerup="muUp()" onpointerleave="muUp()" onpointercancel="muUp()" oncontextmenu="return false" style="touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;height:64px;border-radius:32px;border:0;background:linear-gradient(180deg,#FF7FA6,#F0457A);color:#fff;font-size:22px;font-weight:900;box-shadow:0 10px 24px rgba(240,69,122,.4);margin:0 24px">${ic('heartf','#fff',22,'vertical-align:-3px;margin-right:6px')}Miss U</button>
  <div style="text-align:center;font-size:12px;font-weight:700;color:var(--mut)">Cada toque enche um pouquinho o teu coração. Zera todo dia.</div>
  <div class="card col" style="gap:0;padding:6px 16px"><div class="row" style="justify-content:space-between;padding:10px 0;font-size:12px;font-weight:900;color:var(--mut)"><span>Dia</span><span id="muHead"></span></div><div id="muHist"></div></div>`, 'background:#FFE6EF');

/* ================= GARTIC ================= */
const GT = {
  'Animais': ['gato', 'cachorro', 'girafa', 'elefante', 'peixe', 'coruja', 'tartaruga', 'cobra', 'coelho', 'pinguim', 'leão', 'borboleta'],
  'Comidas': ['pizza', 'hambúrguer', 'sorvete', 'banana', 'bolo', 'pipoca', 'coxinha', 'brigadeiro', 'melancia', 'ovo frito', 'sushi', 'cenoura'],
  'Objetos': ['guarda-chuva', 'óculos', 'relógio', 'tesoura', 'chave', 'vela', 'celular', 'cadeira', 'lâmpada', 'mochila', 'violão', 'escova de dentes'],
  'Lugares': ['praia', 'montanha', 'cinema', 'escola', 'hospital', 'igreja', 'castelo', 'ilha', 'farol', 'parque', 'padaria', 'estádio'],
  'Profissões': ['bombeiro', 'médico', 'professor', 'cozinheiro', 'astronauta', 'pintor', 'pescador', 'policial', 'dentista', 'palhaço', 'piloto', 'jardineiro'],
  'Ações': ['dormir', 'nadar', 'dançar', 'correr', 'pescar', 'cozinhar', 'abraçar', 'chorar', 'voar', 'ler', 'pular', 'beijar'],
  'Natal': ['árvore de natal', 'papai noel', 'presente', 'rena', 'boneco de neve', 'estrela', 'sino', 'meia', 'biscoito', 'trenó', 'guirlanda', 'panetone'],
  'Casal': ['aliança', 'beijo', 'coração', 'carta', 'rosa', 'jantar', 'sofá', 'cama', 'viagem', 'buquê', 'chocolate', 'casamento'],
  'Ditados populares': ['quem não tem cão caça com gato', 'cavalo dado não se olha os dentes', 'mais vale um pássaro na mão do que dois voando', 'de grão em grão a galinha enche o papo', 'água mole em pedra dura tanto bate até que fura', 'em casa de ferreiro o espeto é de pau', 'quem planta colhe', 'macaco velho não mete a mão em cumbuca', 'cão que ladra não morde', 'deus ajuda quem cedo madruga', 'filho de peixe peixinho é', 'pau que nasce torto nunca se endireita', 'uma andorinha só não faz verão', 'quem vê cara não vê coração', 'gato escaldado tem medo de água fria', 'não adianta chorar pelo leite derramado', 'onde há fumaça há fogo', 'quem tem boca vai a roma', 'cada macaco no seu galho', 'a ocasião faz o ladrão'],
  'Folclore': ['saci', 'curupira', 'mula sem cabeça', 'boitatá', 'iara', 'boto cor-de-rosa', 'lobisomem', 'cuca', 'caipora', 'bumba meu boi', 'mapinguari', 'vitória-régia', 'cobra grande', 'homem do saco']
};
const GI = { 'Ditados populares': 'book', 'Folclore': 'flame', 'Animais': 'paw', 'Comidas': 'pizza', 'Objetos': 'key', 'Lugares': 'pin', 'Profissões': 'briefcase', 'Ações': 'bolt', 'Natal': 'tree', 'Casal': 'hearts' };
/* mais palavras e categorias em js/conteudo/palavras.js */
Object.entries(window.PALAVRAS || {}).forEach(([k, c]) => { const L = GT[k] = GT[k] || []; c.w.forEach(w => { if (!L.includes(w)) L.push(w); }); });
window.GT = GT;
const gIc = (k, cor, n, css) => { const p = window.PALAVRAS && PALAVRAS[k], m = p && p.i && window.MTI && MTI[p.i]; return m ? `<svg width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color:${cor};${css || ''}" aria-hidden="true">${m}</svg>` : ic(GI[k] || 'star', cor, n, css); };
const GEMO = new Proxy({}, { get: (o, k) => gIc(k, 'currentColor', 16, 'vertical-align:-3px') });
/* sorteia sem repetir até acabar a categoria (guarda só o número da palavra; vale pro desenho e pra forca) */
window.gtSorteia = k => { const L = GT[k]; if (!L) return ''; S.gtU = S.gtU || {}; let u = S.gtU[k] || []; if (u.length >= L.length) u = u.slice(-5); const F = L.map((_, i) => i).filter(i => !u.includes(i)), i = F[Math.floor(Math.random() * F.length)]; S.gtU[k] = u.concat(i); save(); return L[i]; };
let gTudo = false; window.gTemas = () => { gTudo = !gTudo; render(); };
window.gSurpresa = () => { const K = Object.keys(GT); gPick(K[Math.floor(Math.random() * K.length)]); };
const REW = { 5: 30, 10: 20, 30: 10 };
const gartic = scr('gartic', `${top('Desenha & Adivinha')}
  <div class="card row" style="justify-content:space-around;text-align:center"><div><div class="mut" style="font-size:12px" id="gkMeN"></div><div style="font-size:26px;font-weight:900;color:var(--pri2)" id="gkMe">0</div><div class="mut" style="font-size:11px">acertos</div></div>
    ${ic('trophy','#F5B529',30)}<div><div class="mut" style="font-size:12px" id="gkThN"></div><div style="font-size:26px;font-weight:900;color:var(--lil2)" id="gkTh">0</div><div class="mut" style="font-size:11px">acertos</div></div>
    <div><div class="mut" style="font-size:12px">Moedas do pet</div><div style="font-size:22px;font-weight:900;color:#B4610E" id="gkCoins">0</div><div class="mut" style="font-size:11px">moedas</div></div></div>
  <div class="row" style="justify-content:space-between"><h2>Escolhe um tema pra desenhar</h2></div>
  <div class="grid4" id="gThemes"></div>
  <h2>Pra você adivinhar</h2><div class="col" id="gInbox"></div>
  <h2>Teus desenhos</h2><div class="col" id="gSent"></div>
  <div class="mut" style="font-size:11px;text-align:center">Acertou dentro do tempo: 5 min vale 30 moedas, 10 min vale 20, 30 min vale 10. Não acertou, não ganha.</div>`);
const gdraw = scr('gdraw', `${top('Tua vez de desenhar')}
  <div class="card row" style="justify-content:space-between"><div><div class="mut" style="font-size:12px" id="gdTheme"></div><div style="font-size:22px;font-weight:900" id="gdWord"></div></div><button class="chip" style="border:0;background:var(--soft);color:var(--pri2);padding:9px 12px" onclick="gNewWord()">Trocar palavra</button></div>
  <canvas id="gcv" style="width:100%;height:46vh;background:#fff;border-radius:24px;box-shadow:var(--shadow);touch-action:none"></canvas>
  <div class="dots" id="gpens"></div>
  <div class="mut" style="font-size:12px;font-weight:800">Quanto tempo <span id="gdPar">teu amor</span> tem pra adivinhar?</div><div class="row" style="gap:8px" id="gTimes"></div>
  <div class="row"><button class="btn sec" style="width:auto;padding:0 16px" onclick="gUndo()" aria-label="Desfazer último traço"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/></svg></button><button class="btn sec" onclick="gClear()">Limpar</button><button class="btn" onclick="gSend()">Enviar desenho</button></div>`);
const gguess = scr('gguess', `${top('Adivinha!')}<div class="row" style="justify-content:space-between"><span class="chip" style="background:var(--lilsoft);color:var(--lil2)" id="ggTheme"></span><span style="font-size:20px;font-weight:900;color:var(--pri2)" id="ggTime"></span></div>
  <img id="ggImg" alt="Desenho pra adivinhar" style="width:100%;border-radius:24px;background:#fff;box-shadow:var(--shadow)">
  <div style="text-align:center;font-size:24px;font-weight:900;letter-spacing:6px" id="ggHint"></div>
  <div id="ggBody" class="col"></div>`);
const temas = scr('temasDatas', `${top('Datas dos temas')}<div class="mut" style="font-size:14px">Com "Tema do ano" em Automático, o app troca sozinho nessas datas e volta ao normal depois.</div><div class="col" id="tdList"></div>`);
document.getElementById('sono').outerHTML = sono;
document.getElementById('tabbar').insertAdjacentHTML('beforebegin', dormir + missu + gartic + gdraw + gguess + temas);

const st = document.createElement('style');
st.textContent = `#gpens .gsz{width:100%;gap:6px}#gpens .gsz button{width:auto;height:40px;border-radius:20px;border:0;padding:0 11px;font-size:14px}#gpens .gsz button span{flex:none}#gpens .gsz .erz{width:48px!important;padding:0;height:40px;border-radius:20px!important;justify-content:center;flex:none}#gpens .gsz .erz span{display:none}#gpens .gsz .erz svg{width:21px;height:21px}.slc{border-radius:24px;padding:16px;color:#fff}.slbar{height:7px;border-radius:4px;background:rgba(255,255,255,.25);overflow:hidden}.slbar i{display:block;height:7px;border-radius:4px;background:#fff}
.slnav{width:34px;height:34px;border-radius:10px;border:0;background:#4B3BA0;color:#fff;font-size:18px;font-weight:900}
.calg{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;text-align:center}.calg .h{font-size:10px;font-weight:900;opacity:.7}.calg .c{border-radius:10px;padding:4px 0;font-size:11px;font-weight:800;min-height:38px;display:flex;flex-direction:column;align-items:center;gap:2px}
.calg .c.t{outline:2px solid #fff}.dt{display:inline-block;width:9px;height:9px;border-radius:50%;vertical-align:middle}
.cloud{position:absolute;animation:drift ease-in-out infinite alternate}@keyframes drift{from{transform:translateX(-10px)}to{transform:translateX(14px)}}@keyframes moonb{50%{transform:translateY(-8px) rotate(-4deg)}}
.stars{position:absolute;inset:-30px -20px;background-image:radial-gradient(1.5px 1.5px at 20% 10%,#fff,transparent),radial-gradient(1px 1px at 70% 20%,#fff,transparent),radial-gradient(1.5px 1.5px at 85% 60%,#fff,transparent),radial-gradient(1px 1px at 10% 70%,#fff,transparent),radial-gradient(1px 1px at 50% 85%,#fff,transparent),radial-gradient(1.5px 1.5px at 35% 40%,#fff,transparent);opacity:.7;pointer-events:none}
.mh{position:relative;width:150px;text-align:center}.mhn{position:absolute;top:34px;left:0;right:0;font-size:44px;font-weight:900;color:#fff;text-shadow:0 2px 10px rgba(200,60,110,.45)}.mhl{position:absolute;top:92px;left:0;right:0;font-size:13px;font-weight:800;color:#fff;text-shadow:0 1px 6px rgba(200,60,110,.5)}
#fillL,#fillR{transition:y .5s ease}#waveR{animation:wv 2.4s linear infinite}@keyframes wv{from{transform:translateX(0)}to{transform:translateX(-25px)}}
.fh{position:absolute;bottom:40px;font-size:22px;animation:fh 1.4s ease-out forwards}@keyframes fh{to{transform:translateY(-200px) scale(1.4);opacity:0}}
#muBtn:active{transform:scale(.96)}
#locBanner{position:absolute;left:16px;right:16px;bottom:70px;background:#fff;color:#2B1B2E;border-radius:14px;padding:8px 12px;font-size:12px;font-weight:800;box-shadow:0 4px 14px rgba(0,0,0,.15);z-index:5}`;
document.head.appendChild(st);

/* --- sono: ações --- */
window.slSetWho = w => { slWho = w; render(); };
window.slPick = k => { slSel = k === lastNight() ? null : k; render(); const el = $('slStatT'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
window.slMon = d => { const m = slMonth || new Date(); slMonth = new Date(m.getFullYear(), m.getMonth() + d, 1); render(); };
window.slPerm = () => { try { Android.openUsageSettings(); } catch (e) {} };
const avHtml = (n, col, ph) => `<div style="width:46px;height:46px;border-radius:50%;border:3px solid #2B2266;background:${ph ? `center/cover url(${ph})` : col};color:#fff;font-weight:900;font-size:18px;display:flex;align-items:center;justify-content:center;margin:0 -6px">${ph ? '' : esc((n || '?').charAt(0).toUpperCase())}</div>`;
window.slTogether = () => {
  if (S.sleeping) { go('dormir'); return; }
  if (window.CLOUD && window.cloudSleep) { cloudSleep(); return; }
  toast('Convite pra dormir juntos enviado pro(a) ' + S.them);
  setTimeout(() => { S.sleeping = { start: Date.now(), together: true, wakes: 0 }; save(); toast(S.them + ' topou! Boa noite'); $('drTimer').textContent = '00:00:00'; $('drClock').textContent = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); go('dormir'); }, 1500);
};
document.addEventListener('visibilitychange', () => { if (document.visibilityState !== 'visible') return; if (S.sleeping) { S.sleeping.wakes++; save(); } if (S.logged && S.paired) render(); });
const hhmm = t => new Date(t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
function slFinish() {
  const s = S.sleeping; if (!s || !s.meEnd || !s.themEnd) return;
  const k = todayKey(); S.together = S.together || {}; S.together[k] = true; S.sleepLog = S.sleepLog || {}; S.sleepLog[k] = S.sleepLog[k] || {};
  const hm1 = (s.meEnd - s.start) / 36e5, ht = (s.themEnd - s.start) / 36e5, tw = Math.floor(hash(k + 'w') * 3);
  if (!autoOn() && hm1 >= 1 / 3) S.sleepLog[k].me = { h: hm1, w: s.wakes, q: qual(hm1, s.wakes) };
  if (!window.CLOUD && !S.sleepLog[k].them) S.sleepLog[k].them = { h: Math.max(ht, .34), w: tw, q: qual(Math.max(ht, .34), tw), demo: true };
  S.sleeping = null; save(); toast('Noite juntos registrada: vocês dois veem o sono um do outro'); render();
}
window.slFinishX = () => slFinish();
window.slWake = () => {
  const s = S.sleeping; if (!s) { back(); return; }
  if (s.meEnd) { back(); return; }
  s.meEnd = Date.now(); save();
  if (s.themEnd) { slFinish(); back(); return; }
  toast('Bom dia! ' + S.them + ' ainda tá dormindo'); render();
  if (!window.CLOUD) setTimeout(() => { if (S.sleeping && !S.sleeping.themEnd) { S.sleeping.themEnd = Date.now(); save(); toast(S.them + ' acordou (demo)'); slFinish(); } }, 20000);
};
window.slThemWake = () => { const s = S.sleeping; if (!s || s.themEnd) return; s.themEnd = Date.now(); save(); toast(S.them + ' acordou primeiro'); if (s.meEnd) slFinish(); else render(); };
setInterval(() => { if (cur === 'dormir' && S.sleeping) { const e = ((S.sleeping.meEnd || Date.now()) - S.sleeping.start) / 1000; $('drTimer').textContent = pad(Math.floor(e / 3600)) + ':' + pad(Math.floor(e / 60) % 60) + ':' + pad(Math.floor(e) % 60); $('drClock').textContent = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); } }, 1000);
window.SLX = { qual: (h, w) => qual(h, w), lastNight: () => lastNight(), sel: () => slSel, who: () => slWho, sleepOf: (k, w) => sleepOf(k, w) };
function renderSono() {
  if (!S.startedAt) { S.startedAt = todayKey(); save(); }
  const n = new Date(), who = slWho;
  $('slDate').textContent = n.getDate() + ' de ' + MESES[n.getMonth()];
  $('slWho').innerHTML = [['me', 'Meu sono'], ['them', 'Sono de ' + S.them]].map(([w, l]) => `<button onclick="slSetWho('${w}')" style="height:38px;border-radius:12px;border:0;padding:0 16px;font-weight:900;font-size:13px;background:${slWho === w ? '#fff' : '#4B3BA0'};color:${slWho === w ? '#2B2266' : '#fff'}">${esc(l)}</button>`).join('');
  $('slDay').textContent = DIAS[n.getDay()]; $('slRange').textContent = 'Monitoramento automático: ' + S.bed + ' – ' + S.wake;
  const chip = (c, t) => `<span style="display:inline-flex;align-items:center;gap:6px;background:rgba(255,255,255,.14);border-radius:10px;padding:5px 10px;font-size:12px;font-weight:800"><i class="dt" style="background:${c}"></i>${t}</span>`;
  $('slAuto').innerHTML = !hasAuto() ? chip('#F5C26B', 'Monitoramento automático só no app Android')
    : autoOn() ? chip('#5BD6A0', 'Monitorando sozinho') : `<button onclick="slPerm()" style="height:36px;border-radius:12px;border:0;background:#F5C26B;color:#2B2266;font-weight:900;padding:0 12px">Permitir monitoramento automático</button>`;
  // última noite
  const lk = slSel || lastNight(); const vis = visible(lk, who); const last = sleepOf(lk, who);
  const dl = (() => { const [a, b, c] = lk.split('-'); return c + '/' + b; })();
  $('slStatT').innerHTML = (slSel ? (who === 'me' ? 'TUA NOITE DE ' : 'NOITE DE ' + esc(S.them.toUpperCase()) + ' EM ') + dl : (who === 'me' ? 'TUA ÚLTIMA NOITE' : 'ÚLTIMA NOITE DE ' + esc(S.them.toUpperCase()))) + (slSel ? ` <button onclick="slPick(lastNight())" style="margin-left:8px;border:0;background:#4B3BA0;color:#fff;border-radius:10px;padding:4px 10px;font-size:11px;font-weight:800">Última noite</button>` : '');
  $('slLock').style.display = vis && last ? 'none' : 'flex'; $('slStats').style.display = vis && last ? 'grid' : 'none';
  if (!vis) $('slLock').innerHTML = `${ic('lock', '#CFC6F5', 34)}<b style="font-size:16px">Relatório privado</b><div style="font-size:13px;opacity:.85;line-height:1.45">${esc(S.them)} não dormiu junto com você ${slSel ? 'em ' + dl : 'nessa noite'}, então o sono dele(a) é só dele(a). Usem "Dormir juntos" pra verem o sono um do outro.</div>`;
  else if (!last) $('slLock').innerHTML = `${ic('bed', '#CFC6F5', 34)}<b style="font-size:16px">${slSel ? 'Sem dados de ' + dl : 'Sem dados dessa noite ainda'}</b><div style="font-size:13px;opacity:.85">${autoOn() || !hasAuto() ? 'O relatório aparece depois do horário de acordar.' : 'Libera o monitoramento automático pra começar.'}</div>`;
  if (vis && last) { $('slQ').textContent = last.q + ' %'; $('slQb').style.width = last.q + '%'; $('slH').textContent = hm(last.h); $('slHb').style.width = Math.min(100, last.h / 9 * 100) + '%'; $('slW').textContent = 'acordou ' + last.w + 'x' + (together(lk) ? ' · dormiram juntos' : ''); }
  // semana (dias privados ficam de fora)
  const pts = [], lab = [];
  for (let i = 6; i >= 0; i--) { const d = new Date(n); d.setDate(d.getDate() - i); const k = keyOf(d); const s = visible(k, who) ? sleepOf(k, who) : null; pts.push(s ? s.h : null); lab.push((visible(k, who) ? '' : '🔒').replace('🔒', '') + DIAS[d.getDay()].slice(0, 3) + (visible(k, who) ? '' : ' ·')); }
  const X = i => 10 + i * 53.3, Y = h => 130 - (Math.max(4, Math.min(10, h)) - 4) / 6 * 110;
  let path = '', prev = -1;
  pts.forEach((h, i) => { if (h == null) { prev = -1; return; } if (prev < 0) path += `M${X(i)} ${Y(h)}`; else { const cx = (X(prev) + X(i)) / 2; path += ` C${cx} ${Y(pts[prev])} ${cx} ${Y(h)} ${X(i)} ${Y(h)}`; } prev = i; });
  $('slWeek').innerHTML = [6, 7, 8].map(h => `<line x1="0" x2="340" y1="${Y(h)}" y2="${Y(h)}" stroke="rgba(255,255,255,.15)" stroke-dasharray="3 4"/><text x="2" y="${Y(h) - 4}" fill="rgba(255,255,255,.5)" font-size="9">${h}h</text>`).join('') +
    `<path d="${path}" fill="none" stroke="#fff" stroke-width="2.5"/>` + pts.map((h, i) => h == null ? `<text x="${X(i)}" y="80" text-anchor="middle" fill="rgba(255,255,255,.35)" font-size="10">privado</text>` : `<circle cx="${X(i)}" cy="${Y(h)}" r="${i === 6 ? 5 : 3}" fill="#fff"/>`).join('');
  $('slWeekL').innerHTML = lab.map(l => `<span>${l.replace(' ·', '')}</span>`).join('');
  // calendário
  const m = slMonth || new Date(n.getFullYear(), n.getMonth(), 1);
  $('slMonL').textContent = MESES[m.getMonth()] + ' ' + m.getFullYear();
  let c = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map(x => `<div class="h">${x}</div>`).join('') + '<div></div>'.repeat(m.getDay());
  const dim = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
  for (let i = 1; i <= dim; i++) { const k = keyOf(new Date(m.getFullYear(), m.getMonth(), i)), tg = together(k), v = visible(k, who), s = v ? sleepOf(k, who) : null, past = k < todayKey() || (k === todayKey() && pastWake());
    c += `<button class="c ${k === todayKey() ? 't' : ''}" ${past ? `onclick="slPick('${k}')"` : 'disabled'} aria-label="Ver noite de ${i}" style="border:0;color:inherit;font:inherit;font-size:11px;font-weight:800;background:${s ? healthCol(s.q) + '40' : 'transparent'};${k === lk ? 'box-shadow:0 0 0 2px #F5C26B;' : ''}${past ? 'cursor:pointer' : 'opacity:.5'}">${i}<span style="display:flex;align-items:center;gap:2px;height:12px">${s ? `<i class="dt" style="background:${healthCol(s.q)}"></i>` : ''}${tg ? ic('heartf', '#FF8FB3', 10) : (!v && past ? ic('lock', 'rgba(255,255,255,.45)', 10) : '')}</span></button>`; }
  $('slCal').innerHTML = c;
  $('bed2').value = S.bed; $('wake2').value = S.wake; $('drAlarm').textContent = 'Despertador ' + S.wake;
  const sp = S.sleeping; const row = (n, col, ph, end) => `<div style="display:flex;align-items:center;gap:12px;background:rgba(255,255,255,.1);border-radius:16px;padding:8px 12px;text-align:left">${avHtml(n, col, ph).replace('margin:0 -6px', 'margin:0')}<div style="flex:1"><div style="font-size:14px;font-weight:900">${esc(n)}</div><div style="font-size:12px;opacity:.8">${end ? 'Acordou às ' + hhmm(end) : 'Dormindo...'}</div></div>${end ? ic('bolt', '#F5C26B', 20) : ic('bed', '#CFC6F5', 20)}</div>`;
  if (sp) { $('drSt').innerHTML = row(S.me, '#E6336E', S.photoMe, sp.meEnd) + row(S.them, '#8E63E8', '', sp.themEnd);
    $('drBtn').textContent = sp.meEnd ? 'Fechar' : 'Acordei'; $('drTL').textContent = sp.meEnd ? 'Você dormiu' : 'Dormindo juntinhos há';
    $('drSim').textContent = sp.themEnd ? '' : 'Simular: ' + S.them + ' acordou' + (sp.meEnd ? '' : ' primeiro'); }
  $('slDemoNote').textContent = autoOn() ? '' : 'Enquanto o monitoramento automático não tá ativo, as noites mostradas são exemplo.';
  // início: só mostra o sono do parceiro se dormiram juntos
  const sl = $('sleepLine'); if (sl) { const lt = sleepOf(lk, 'them'), lm = sleepOf(lk, 'me');
    sl.textContent = together(lk) && lt ? 'Dormiram juntos · ' + S.them + ' ' + hm(lt.h) + ' · você ' + (lm ? hm(lm.h) : '—') : lm ? 'Teu sono: ' + hm(lm.h) + ' · qualidade ' + lm.q + '%' : 'Teu sono aparece aqui de manhã'; }
}

/* ================= HUMOR: calendário ================= */
const hc = `<div class="card col"><div class="row hm-ct" style="justify-content:space-between"><h2>Calendário do humor</h2><div class="row" style="gap:4px"><button class="back" style="width:34px;height:34px;box-shadow:none;background:var(--soft);color:var(--pri2)" onclick="hmMon(-1)" aria-label="Mês anterior">‹</button><span id="hmMonL" style="font-size:12px;font-weight:900;min-width:96px;text-align:center"></span><button class="back" style="width:34px;height:34px;box-shadow:none;background:var(--soft);color:var(--pri2)" onclick="hmMon(1)" aria-label="Próximo mês">›</button></div></div>
  <div class="calg" id="hmCal" style="color:var(--fg)"></div><div id="hmDay" class="col" style="gap:8px"></div><div class="mut" style="font-size:11px" id="hmCalL"></div></div>`;
document.getElementById('humor').insertAdjacentHTML('beforeend', hc);
(function () { const g = document.getElementById('moodGrid'); if (g && !document.getElementById('hmNote')) g.insertAdjacentHTML('afterend', `<div class="col" style="gap:8px;margin-top:12px"><label class="lb">Quer contar o porquê? (opcional)<textarea class="field" id="hmNote" maxlength="200" placeholder="Ex.: dia corrido, mas pensando em você" style="height:70px;padding:10px 12px"></textarea></label><button class="btn sec" style="height:auto;min-height:44px" onclick="hmSaveNote()">Mandar recado pro(a) parceiro(a)</button></div>`); })();
let hmMonth = null, hmSel = null;
window.hmPick = k => { hmSel = k; render(); };
const DEMO_NOTES = ['Contando as horas pra te ver', 'Dia puxado no trampo', 'Lembrei da gente no almoço', '', 'Quero um cafuné hoje', '', 'Tô feliz demais com a gente', ''];
const noteOf = (k, who) => { const L = S.moodLog || {}; if (L[k] && L[k][who + 'Note'] != null) return L[k][who + 'Note']; if (who === 'them' && !window.CLOUD && (k < todayKey() || k === todayKey())) return DEMO_NOTES[Math.floor(hash(k + 'n') * DEMO_NOTES.length)]; return ''; };
window.hmSaveNote = () => { const k = todayKey(), v = $('hmNote').value.trim(); S.moodLog = S.moodLog || {}; S.moodLog[k] = S.moodLog[k] || {}; if (S.moodLog[k].me == null) S.moodLog[k].me = S.mood; S.moodLog[k].meNote = v; save(); render(); toast(v ? S.them + ' vai ver teu recado' : 'Recado apagado'); };
window.hmMon = d => { const m = hmMonth || new Date(); hmMonth = new Date(m.getFullYear(), m.getMonth() + d, 1); render(); };
function moodOf(k, who) {
  const L = S.moodLog || {}; if (L[k] && L[k][who] != null) return L[k][who];
  if (k === todayKey() && !window.CLOUD) return who === 'me' ? S.mood : (S.themMood == null ? 3 : S.themMood);
  if (k > todayKey() || window.CLOUD) return null;
  return [0, 1, 1, 2, 3, 4, 5, 6, 7, 0, 1, 15, 12, 5][Math.floor(hash(k + who) * 14)];
}
const origSetMood = window.setMood;
window.setMood = i => { const k = todayKey(); S.moodLog = S.moodLog || {}; S.moodLog[k] = S.moodLog[k] || {}; S.moodLog[k].me = i; origSetMood(i); };
function renderHmCal() {
  const M = window.MOODS, n = new Date(), m = hmMonth || new Date(n.getFullYear(), n.getMonth(), 1), sel = hmSel || todayKey();
  $('hmMonL').textContent = MESES[m.getMonth()].slice(0, 3) + ' ' + m.getFullYear();
  let c = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map(x => `<div class="h">${x}</div>`).join('') + '<div></div>'.repeat(m.getDay());
  const dim = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
  for (let i = 1; i <= dim; i++) { const k = keyOf(new Date(m.getFullYear(), m.getMonth(), i)), a = moodOf(k, 'me'), b = moodOf(k, 'them');
    const ok = a != null; c += `<button class="c ${k === todayKey() ? 't' : ''}" ${ok ? `onclick="hmPick('${k}')"` : 'disabled'} aria-label="Ver humor de ${i}" style="border:0;font:inherit;color:inherit;background:var(--field);${k === todayKey() ? 'outline-color:var(--pri);' : ''}${k === sel ? 'box-shadow:0 0 0 2px var(--pri);' : ''}${ok ? 'cursor:pointer' : ''}"><span style="font-size:10px;opacity:.7">${i}</span>${M[a] ? `<span style="font-size:15px;line-height:1;display:grid">${mtEmo(M[a][0], 18)}</span><span style="font-size:11px;line-height:1;display:grid">${M[b] ? mtEmo(M[b][0], 15) : '·'}</span>` : ''}</button>`; }
  $('hmCal').innerHTML = c;
  const a = moodOf(sel, 'me'), b = moodOf(sel, 'them'), [yy, mm, dd] = sel.split('-');
  const blk = (nm, mi, note, col) => !M[mi] ? `<div style="background:var(--field);border-radius:14px;padding:10px 12px;font-size:13px;opacity:.7"><b>${esc(nm)}</b> não marcou o humor nesse dia</div>` : `<div style="display:flex;gap:10px;align-items:flex-start;background:var(--field);border-radius:14px;padding:10px 12px"><span style="font-size:26px;line-height:1">${mtEmo(M[mi][0], 32)}</span><div style="flex:1"><div style="font-size:13px;font-weight:900;color:${col}">${esc(nm)} · ${M[mi][1]}</div><div style="font-size:13px;${note ? '' : 'opacity:.6'}">${note ? '"' + esc(note) + '"' : 'Sem recado'}</div></div></div>`;
  $('hmDay').innerHTML = a == null ? '' : `<div style="font-size:12px;font-weight:900;color:var(--pri2);margin-top:6px">${sel === todayKey() ? 'HOJE' : dd + '/' + mm + '/' + yy}</div>` + blk(S.me, a, noteOf(sel, 'me'), 'var(--pri2)') + blk(S.them, b, noteOf(sel, 'them'), 'var(--lil2)');
  const tn = noteOf(todayKey(), 'them'), tl = document.querySelector('#humor [style*="font-size:20px;font-weight:900"]'); if (tl) { let x = $('hmThemNote'); if (!x) { tl.insertAdjacentHTML('afterend', '<div id="hmThemNote" style="font-size:13px;opacity:.9;margin-top:2px"></div>'); x = $('hmThemNote'); } x.textContent = tn ? '"' + tn + '"' : ''; }
  const ne = $('hmNote'); if (ne && document.activeElement !== ne && !(window.mtDraft && mtDraft(ne))) ne.value = noteOf(todayKey(), 'me'); $('hmCalL').textContent = 'Em cima: ' + S.me + ' · embaixo: ' + S.them + '.' + (window.CLOUD ? '' : ' Dias antes de começar a usar são exemplo.');
}

/* ================= MISS U: ações ================= */
const GOAL = 50;
function muDay(k) { S.missu = S.missu || {}; if (!S.missu[k]) { const past = k < todayKey(); S.missu[k] = past && !window.CLOUD ? { me: Math.floor(hash(k + 'm') * 60), them: Math.floor(hash(k + 't') * 60) } : { me: 0, them: 0 }; } return S.missu[k]; }
function fx(el, t) { const f = document.createElement('div'); f.className = 'fh'; f.innerHTML = t; f.style.left = el; $('muFx').appendChild(f); setTimeout(() => f.remove(), 1500); }
window.missU = () => { const d = muDay(todayKey()); d.me++; save(); fx((55 + Math.random() * 25) + '%', ic('heartf','#FF5C8D',26)); renderMissU(); if (navigator.vibrate) try { navigator.vibrate(15); } catch (e) {} };
setInterval(() => { if (cur === 'missu' && Math.random() < .35) { muDay(todayKey()).them++; save(); fx((15 + Math.random() * 25) + '%', ic('heartf','#9B7BEA',26)); renderMissU(); } }, 3000);
function renderMissU() {
  const d = muDay(todayKey()); $('muL').textContent = d.them; $('muR').textContent = d.me; $('muLl').textContent = 'de ' + S.them;
  const lv = c => 92 - Math.min(1, c / GOAL) * 86; $('fillL').setAttribute('y', lv(d.them)); $('fillR').setAttribute('y', lv(d.me)); $('waveR').setAttribute('transform', 'translate(0 ' + (lv(d.me) - 6) + ')');
  $('muHead').textContent = S.them + '  ·  Você';
  const rows = []; for (let i = 0; i < 7; i++) { const x = new Date(); x.setDate(x.getDate() - i); const k = keyOf(x), v = muDay(k);
    rows.push(`<div class="li" style="font-size:13px"><span style="flex:1">${i === 0 ? 'Hoje' : pad(x.getDate()) + '/' + pad(x.getMonth() + 1)}</span><span style="color:var(--lil2);width:60px;text-align:right">${ic('heartf','#9B7BEA',12,'vertical-align:-1px')} ${v.them}</span><span style="color:var(--pri2);width:60px;text-align:right">${ic('heartf','#FF5C8D',12,'vertical-align:-1px')} ${v.me}</span></div>`); }
  $('muHist').innerHTML = rows.join('');
}

/* ================= GARTIC: ações ================= */
const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z ]/g, ' ').replace(/\s+/g, ' ').trim();
/* grossura da caneta (5 é a de sempre). A escolhida fica guardada no celular */
const GSZ = [[5, 'Fina'], [10, 'Média'], [18, 'Grossa']]; let gW = GSZ[0][0]; try { const v = +localStorage.getItem('mt_gw'); if (GSZ.some(z => z[0] === v)) gW = v; } catch (e) {}
let gCtx, gPen = '#2B1B2E', gDraw = false, gCur = null, gLimit = 10, gOpenId = null;
function demoDrawing(w) {
  const c = document.createElement('canvas'); c.width = 360; c.height = 270; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 360, 270);
  x.lineWidth = 5; x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = '#2B1B2E'; const L = (p) => { x.beginPath(); x.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]); x.stroke(); };
  const C = (cx, cy, r) => { x.beginPath(); x.arc(cx, cy, r, 0, 7); x.stroke(); };
  if (w === 'gato') { C(180, 150, 70); L([125, 105, 130, 50, 160, 85]); L([235, 105, 230, 50, 200, 85]); C(155, 140, 8); C(205, 140, 8); L([180, 165, 172, 175, 188, 175, 180, 165]); L([150, 175, 95, 165]); L([150, 185, 95, 195]); L([210, 175, 265, 165]); L([210, 185, 265, 195]); }
  else if (w === 'pizza') { x.strokeStyle = '#B4610E'; L([180, 40, 60, 230, 300, 230, 180, 40]); x.strokeStyle = '#E0533D'; C(170, 120, 14); C(150, 190, 14); C(215, 180, 14); x.strokeStyle = '#F5B529'; L([70, 220, 290, 220]); }
  else { x.strokeStyle = '#1F8F6A'; L([180, 30, 110, 120, 250, 120, 180, 30]); L([180, 80, 90, 190, 270, 190, 180, 80]); x.strokeStyle = '#8A5A2B'; L([170, 190, 170, 240, 190, 240, 190, 190]); x.strokeStyle = '#F5B529'; C(180, 26, 10); }
  return c.toDataURL('image/png');
}
function gSeed() {
  S.gartic = S.gartic || { sent: [], inbox: [], score: { me: 0, them: 0 } };
  if (window.CLOUD) S.gartic.seeded = true;
  if (!S.gartic.seeded) { const now = Date.now(); S.gartic.inbox.push({ id: now, word: 'gato', theme: 'Animais', img: demoDrawing('gato'), limit: 10, ts: now, st: 'aberta' }, { id: now + 1, word: 'pizza', theme: 'Comidas', img: demoDrawing('pizza'), limit: 30, ts: now, st: 'aberta' }); S.gartic.seeded = true; save(); }
  S.coins = S.coins || 0;
}
const left = g => g.ts + g.limit * 6e4 - Date.now();
const mmss = ms => { ms = Math.max(0, ms); return pad(Math.floor(ms / 6e4)) + ':' + pad(Math.floor(ms / 1000) % 60); };
window.gPick = t => { gCur = { theme: t, word: gtSorteia(t) }; go('gdraw'); gSetup(); gClear(); render(); };
window.gNewWord = () => { gCur.word = gtSorteia(gCur.theme); render(); };
window.gSetT = t => { gLimit = t; render(); };
/* traços guardados como dados: redimensionar ou esconder a tela nunca apaga o desenho */
let gStk = [];
const gRedraw = () => { const c = $('gcv'); if (!gCtx || !c || !c._cw) return; gCtx.fillStyle = '#fff'; gCtx.fillRect(0, 0, c._cw, c._ch);
  gStk.forEach(s => { if (!s.p.length) return; gCtx.strokeStyle = s.c; gCtx.lineWidth = s.w * c._cw; gCtx.beginPath(); gCtx.moveTo(s.p[0][0] * c._cw, s.p[0][1] * c._cw); if (s.p.length === 1) gCtx.lineTo(s.p[0][0] * c._cw + .1, s.p[0][1] * c._cw); s.p.forEach(q => gCtx.lineTo(q[0] * c._cw, q[1] * c._cw)); gCtx.stroke(); }); };
window.gClear = () => { gStk = []; gRedraw(); };
function gSetup() {
  const c = $('gcv'); if (!c) return; const r = c.getBoundingClientRect(), dpr = window.devicePixelRatio || 1; if (r.width < 20 || r.height < 20) return;
  const w = Math.round(r.width * dpr), h = Math.round(r.height * dpr); if (c._ok && c.width === w && c.height === h) return;
  c.width = w; c.height = h; c._cw = r.width; c._ch = r.height; gCtx = c.getContext('2d'); gCtx.setTransform(dpr, 0, 0, dpr, 0, 0); gCtx.lineCap = 'round'; gCtx.lineJoin = 'round';
  const first = !c._ok; c._ok = true; gRedraw(); if (!first) return;
  const pos = e => { const b = c.getBoundingClientRect(), t = e.touches ? e.touches[0] : e; return [(t.clientX - b.left) / b.width, (t.clientY - b.top) / b.width]; };
  let st = null;
  const s1 = e => { gDraw = true; const p = pos(e); st = { c: gPen, w: (gPen === '#ffffff' ? gW < 10 ? 22 : gW * 2 : gW) / c._cw, p: [p] }; gStk.push(st); gRedrawLast(); e.preventDefault(); },
    mv = e => { if (!gDraw || !st) return; const p = pos(e), q = st.p[st.p.length - 1]; st.p.push(p); gCtx.strokeStyle = st.c; gCtx.lineWidth = st.w * c._cw; gCtx.beginPath(); gCtx.moveTo(q[0] * c._cw, q[1] * c._cw); gCtx.lineTo(p[0] * c._cw, p[1] * c._cw); gCtx.stroke(); e.preventDefault(); },
    en = () => { gDraw = false; st = null; };
  const gRedrawLast = () => { const q = st.p[0]; gCtx.fillStyle = st.c; gCtx.beginPath(); gCtx.arc(q[0] * c._cw, q[1] * c._cw, st.w * c._cw / 2, 0, 7); gCtx.fill(); };
  c.addEventListener('touchstart', s1, { passive: false }); c.addEventListener('touchmove', mv, { passive: false }); c.addEventListener('touchend', en); c.addEventListener('touchcancel', en); c.addEventListener('mousedown', s1); c.addEventListener('mousemove', mv); window.addEventListener('mouseup', en);
}
window.gUndo = () => { gStk.pop(); gRedraw(); };
window.gSetPen = p => { gPen = p; gPens(); };
window.gSetW = w => { gW = w; try { localStorage.setItem('mt_gw', w); } catch (e) {} gPens(); };
function gPens() { const el = $('gpens'); if (!el) return;
  el.innerHTML = (window.mtCores ? mtCores(gPen, 'gSetPen') : '') + `<div class="sizes gsz">${GSZ.map(([w, n]) => `<button class="${w === gW ? 'on' : ''}" aria-pressed="${w === gW}" onclick="gSetW(${w})"><span style="width:${w + 2}px;height:${w + 2}px;border-radius:50%;background:currentColor;display:inline-block"></span>${n}</button>`).join('')}${window.eraserBtn ? eraserBtn(gPen === '#ffffff', "gSetPen('#ffffff')") : ''}</div>`; if (window.mtCoresPos) mtCoresPos(el); }
window.gSend = () => {
  const c = $('gcv'), t = document.createElement('canvas'), k = 480 / c.width; t.width = 480; t.height = Math.round(c.height * k); t.getContext('2d').drawImage(c, 0, 0, t.width, t.height);
  const id = Date.now(); S.gartic.sent.unshift({ id, word: gCur.word, theme: gCur.theme, img: t.toDataURL('image/jpeg', .8), limit: gLimit, ts: id, st: 'aguardando' }); S.gartic.sent = S.gartic.sent.slice(0, 20); save();
  toast('Desenho enviado! ' + S.them + ' tem ' + gLimit + ' min'); back();
  if (!window.CLOUD) setTimeout(() => { const g = S.gartic.sent.find(x => x.id === id); if (!g || g.st !== 'aguardando') return; const ok = Math.random() < .65; g.st = ok ? 'acertou' : 'errou';
    if (ok) { S.gartic.score.them++; S.coins += Math.round(REW[g.limit] / 2); } save(); render(); toast(ok ? S.them + ' acertou "' + g.word + '"! (demo)' : S.them + ' não acertou "' + g.word + '" (demo)'); }, 15000);
};
window.gOpen = id => { gOpenId = id; go('gguess'); render(); };
window.gTry = () => { const g = S.gartic.inbox.find(x => x.id === gOpenId), v = $('ggIn').value; if (!g || !v.trim()) return;
  { const tw = norm(g.word).split(' '), vw = norm(v).split(' '); if (tw.length >= 4) { const hit = tw.filter(w => vw.includes(w)).length; if (hit / tw.length >= .75) $('ggIn').value = g.word; } }
  const v2 = $('ggIn').value; if (norm(v2) === norm(g.word)) { g.st = 'acertei'; S.gartic.score.me++; S.coins += REW[g.limit] + (window.CLOUD ? Math.round(REW[g.limit] / 2) : 0); save(); render(); toast('Acertou! +' + REW[g.limit] + ' moedas'); }
  else { g.tries = (g.tries || 0) + 1; save(); $('ggIn').value = ''; toast('Não é isso, tenta de novo'); render(); } };
setInterval(() => { if (!S.gartic) return; let ch = false; S.gartic.inbox.forEach(g => { if (g.st === 'aberta' && left(g) <= 0) { g.st = 'expirou'; ch = true; } }); if (ch) { save(); render(); }
  if (cur === 'gguess' || cur === 'gartic') { document.querySelectorAll('[data-left]').forEach(e => { const g = S.gartic.inbox.find(x => x.id == e.dataset.left); if (g) e.textContent = g.st === 'aberta' ? 'faltam ' + mmss(left(g)) : ''; }); } }, 1000);
window.gMore = window.gMore || {};
window.gMoreT = k => { gMore[k] = !gMore[k]; render(); };
const gMoreBtn = (k, n, tot) => tot <= 3 ? '' : `<button class="gmore" onclick="gMoreT('${k}')">${gMore[k] ? 'Mostrar só os 3 últimos' : 'Ver mais antigos (' + n + ')'}<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" style="transform:rotate(${gMore[k] ? 180 : 0}deg)"><path d="M6 9l6 6 6-6"/></svg></button>`;
{ const c = document.createElement('style'); c.textContent = '.gmore{display:flex;align-items:center;justify-content:center;gap:6px;width:100%;height:42px;border:2px dashed var(--line);border-radius:14px;background:transparent;color:var(--pri2);font-weight:900;font-size:14px;font-family:inherit}'; document.head.appendChild(c); }
function renderGartic() {
  gSeed(); const G = S.gartic;
  $('gkMeN').textContent = S.me; $('gkThN').textContent = S.them; $('gkMe').textContent = G.score.me; $('gkTh').textContent = G.score.them; $('gkCoins').textContent = S.coins;
  { const K = Object.keys(GT), V = gTudo ? K : K.slice(0, 11), bt = (f, i, n) => `<button class="tile" style="background:var(--lilsoft);color:var(--lil2)" onclick="${f}">${i}${n}</button>`, m = (k, c) => `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${window.MTI && MTI[k] || ''}</svg>`;
  $('gThemes').innerHTML = bt('gSurpresa()', m('dice'), 'Surpresa') + V.map(t => `<button class="tile" style="background:var(--card);color:var(--fg);box-shadow:var(--shadow)" onclick="gPick('${t}')">${gIc(t, 'var(--pri2)', 26)}${t}</button>`).join('');
  if (!$('gMais')) $('gThemes').insertAdjacentHTML('afterend', '<button class="btn sec" id="gMais" onclick="gTemas()"></button>'); $('gMais').textContent = gTudo ? 'Mostrar menos' : 'Ver todas as ' + K.length + ' categorias'; }
  const st = { aberta: ['Adivinhar', 'var(--pri)'], acertei: ['Acertou', '#25A35A'], expirou: ['Tempo esgotou', '#9C8197'] };
  const byNew = l => l.slice().sort((x, y) => (+y.ts || +y.id || 0) - (+x.ts || +x.id || 0)), cut = (l, k, keep) => { const all = byNew(l); if (window.gMore[k] || all.length <= 3) return { v: all, n: 0 }; const v = all.filter((g, i) => i < 3 || (keep && keep(g))); return { v, n: all.length - v.length }; };
  const IB = cut(G.inbox, 'in', g => g.st === 'aberta'), SN = cut(G.sent, 'sent');
  $('gInbox').innerHTML = IB.v.map(g => `<button class="card row" style="border:0;text-align:left;padding:10px;color:var(--fg)" onclick="gOpen(${g.id})"><img src="${g.img}" alt="" style="width:64px;height:48px;object-fit:cover;border-radius:10px;border:1px solid var(--line)"><div style="flex:1"><div style="font-size:14px;font-weight:900">${GEMO[g.theme]} ${g.theme} · ${g.word.length} letras</div><div class="mut" style="font-size:12px" data-left="${g.id}">${g.st === 'aberta' ? 'faltam ' + mmss(left(g)) : g.st === 'expirou' ? 'Era: ' + esc(g.word) : 'Era: ' + esc(g.word)}</div></div><span class="chip" style="background:${st[g.st][1]};color:#fff">${st[g.st][0]}</span></button>`).join('') || '<div class="mut">Nada pra adivinhar agora</div>';
  $('gInbox').insertAdjacentHTML('beforeend', gMoreBtn('in', IB.n, G.inbox.length));
  $('gSent').innerHTML = SN.v.map(g => `<div class="card row" style="padding:10px"><img src="${g.img}" alt="" style="width:64px;height:48px;object-fit:cover;border-radius:10px;border:1px solid var(--line)"><div style="flex:1"><div style="font-size:14px;font-weight:900">${esc(g.word)}</div><div class="mut" style="font-size:12px">${g.theme} · ${g.limit} min</div></div><span class="chip" style="background:${g.st === 'acertou' ? '#E3F5EA' : g.st === 'errou' ? '#FDE2E2' : 'var(--lilsoft)'};color:${g.st === 'acertou' ? '#1C7A44' : g.st === 'errou' ? '#B42318' : 'var(--lil2)'}">${g.st === 'acertou' ? esc(S.them) + ' acertou' : g.st === 'errou' ? esc(S.them) + ' errou' : 'Adivinhando...'}</span></div>`).join('') || '<div class="mut">Escolhe um tema e desenha algo pro(a) ' + esc(S.them) + '</div>';
  $('gSent').insertAdjacentHTML('beforeend', gMoreBtn('sent', SN.n, G.sent.length));
  if (gCur) { $('gdTheme').innerHTML = GEMO[gCur.theme] + ' ' + gCur.theme + ' · só você vê a palavra'; $('gdWord').textContent = gCur.word; if (S.them) $('gdPar').textContent = S.them; }
  $('gTimes').innerHTML = [5, 10, 30].map(t => `<button onclick="gSetT(${t})" style="flex:1;height:44px;border-radius:12px;border:0;font-weight:900;background:${gLimit === t ? 'var(--pri)' : 'var(--card)'};color:${gLimit === t ? '#fff' : 'var(--fg)'}">${t} min · ${REW[t]} ${ic('coin','currentColor',14,'vertical-align:-2px')}</button>`).join('');
  gPens();
  const g = G.inbox.find(x => x.id === gOpenId);
  if (g) { $('ggTheme').innerHTML = GEMO[g.theme] + ' ' + g.theme; $('ggImg').src = g.img; $('ggTime').setAttribute('data-left', g.id); $('ggTime').textContent = g.st === 'aberta' ? 'faltam ' + mmss(left(g)) : '';
    $('ggHint').textContent = g.st === 'aberta' ? g.word.replace(/[^ -]/g, '_ ').trim() : g.word.toUpperCase();
    $('ggBody').innerHTML = g.st === 'aberta' ? `<div class="row"><input class="field" id="ggIn" placeholder="Teu palpite" onkeydown="if(event.key==='Enter')gTry()"><button class="btn" style="width:120px" onclick="gTry()">Chutar</button></div><div class="mut" style="font-size:12px;text-align:center">${g.tries ? g.tries + ' palpite(s) errado(s) · ' : ''}Acertando agora: +${REW[g.limit]} moedas</div>`
      : g.st === 'acertei' ? `<div class="card" style="text-align:center;font-weight:900;color:#1C7A44">Acertou! +${REW[g.limit]} moedas pro pet</div>` : `<div class="card" style="text-align:center;font-weight:900;color:var(--mut)">O tempo acabou. Dessa vez não rolou moeda.</div>`; }
}

/* ================= MAPA: pausa ================= */
document.getElementById('map').insertAdjacentHTML('beforeend', `<div id="locBanner" style="display:none"></div>`);
function renderMap() {
  const b = $('locBanner');
  if (S.themLoc === false) { b.style.display = ''; b.textContent = S.them + ' pausou o compartilhamento de localização'; }
  else if (!S.loc) { b.style.display = ''; b.textContent = 'Tua localização tá pausada. ' + S.them + ' foi avisado(a).'; }
  else b.style.display = 'none';
}
function nlog(t) { S.nlog = S.nlog || []; S.nlog.push({ t, h: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) }); S.nlog = S.nlog.slice(-30); }
const origToggleLoc = window.toggleLoc;
window.toggleLoc = () => { origToggleLoc(); nlog(S.loc ? 'Você voltou a compartilhar a localização' : 'Você pausou a localização. ' + S.them + ' recebeu um aviso'); save();
  toast(S.loc ? S.them + ' foi avisado(a) que você voltou' : S.them + ' foi avisado(a) que você pausou'); render(); };
window.simThemPause = () => { S.themLoc = S.themLoc === false; const t = S.themLoc ? S.them + ' voltou a compartilhar a localização' : S.them + ' pausou o compartilhamento de localização'; nlog(t); save(); render();
  if (window.Android && Android.notifySimple) Android.notifySimple('Meu Tchan', t); else toast(t); };
function renderNotifs() {
  const L = (S.nlog || []).slice().reverse();
  $('nList').innerHTML = L.map(x => `<div class="li" style="flex-direction:column;align-items:flex-start;gap:2px;padding:8px 0"><span>${esc(x.t)}</span><span class="mut" style="font-size:11px">${x.h}</span></div>`).join('') +
    `<div class="li" style="flex-direction:column;align-items:flex-start;gap:2px;padding:8px 0"><span>${esc(S.them)} tá com saudade</span><span class="mut" style="font-size:11px">Humor</span></div>`;
  if (!$('simPause')) $('nList').insertAdjacentHTML('afterend', '<button class="btn sec" id="simPause" onclick="simThemPause()" style="margin-top:0"></button>');
  $('simPause').textContent = S.themLoc === false ? 'Simular: ' + S.them + ' volta a compartilhar' : 'Simular: ' + S.them + ' pausa a localização';
}

/* ================= TEMAS: datas ================= */
function easter(y) { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), mo = Math.floor((h + l - 7 * m + 114) / 31), da = ((h + l - 7 * m + 114) % 31) + 1; return new Date(y, mo - 1, da); }
function renderTemas() {
  const n = new Date(), y = n.getFullYear(), f = d => pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear();
  const nextYear = (a, b) => (b < new Date(y, n.getMonth(), n.getDate()) ? [new Date(a.getFullYear() + 1, a.getMonth(), a.getDate()), new Date(b.getFullYear() + 1, b.getMonth(), b.getDate())] : [a, b]);
  let e = easter(y); if (new Date(e.getTime() + 6 * 864e5) < n) e = easter(y + 1);
  const s = new Date(S.start + 'T12:00'); let an = new Date(y, s.getMonth(), s.getDate()); if (an < new Date(y, n.getMonth(), n.getDate())) an = new Date(y + 1, s.getMonth(), s.getDate());
  const rows = [['tree', 'Natal', 'Neve caindo e tons de vermelho', ...nextYear(new Date(y, 11, 1), new Date(y, 11, 26)), 'natal'],
    ['pumpkin', 'Halloween', 'Abóboras e morceguinhos', ...nextYear(new Date(y, 9, 25), new Date(y, 9, 31)), 'halloween'],
    ['egg', 'Páscoa', 'Ovinhos pastel (muda todo ano)', new Date(e.getTime() - 6 * 864e5), new Date(e.getTime() + 6 * 864e5), 'pascoa'],
    ['hearts', 'Aniversário de namoro', 'Corações subindo o dia todo', an, an, 'aniver'],
    ['star', 'Réveillon', 'Brilhos dourados caindo', ...nextYear(new Date(y, 11, 27), new Date(y + 1, 0, 3)), 'reveillon'],
    ['party', 'Carnaval', 'Confete colorido (muda todo ano)', ...(() => { let ee = easter(y), c = new Date(ee.getFullYear(), ee.getMonth(), ee.getDate() - 47); if (new Date(c.getFullYear(), c.getMonth(), c.getDate() + 1) < new Date(y, n.getMonth(), n.getDate())) { ee = easter(y + 1); c = new Date(ee.getFullYear(), ee.getMonth(), ee.getDate() - 47); } return [new Date(c.getFullYear(), c.getMonth(), c.getDate() - 3), new Date(c.getFullYear(), c.getMonth(), c.getDate() + 1)]; })(), 'carnaval'],
    ['heart', 'Dia do Beijo', 'Beijinhos subindo', ...nextYear(new Date(y, 3, 13), new Date(y, 3, 13)), 'beijo'],
    ['heartf', 'Dia dos Namorados', 'Corações vermelhos', ...nextYear(new Date(y, 5, 8), new Date(y, 5, 12)), 'namorados'],
    ['flame', 'Festa Junina', 'Bandeirinhas coloridas', ...nextYear(new Date(y, 5, 13), new Date(y, 6, 10)), 'junina'],
    ['flower', 'Primavera', 'Pétalas caindo', ...nextYear(new Date(y, 8, 22), new Date(y, 8, 28)), 'primavera'],
    ...(typeof bdays === 'function' ? bdays() : []).map(([nm, b]) => { const x = new Date(b + 'T12:00'); let d0 = new Date(y, x.getMonth(), x.getDate()); if (d0 < new Date(y, n.getMonth(), n.getDate())) d0 = new Date(y + 1, x.getMonth(), x.getDate()); return ['party', 'Aniversário de ' + nm, 'Balões subindo o dia todo', d0, d0, 'niver']; })
  ].sort((a, b) => a[3] - b[3]);
  const act = (typeof autoTheme === 'function') ? autoTheme() : '';
  $('tdList').innerHTML = rows.map(r => `<div class="card row">${icTile(r[0], 'var(--pri2)', 'var(--soft)')}<div style="flex:1"><div style="font-size:16px;font-weight:900">${r[1]} ${act === r[5] ? '<span class="chip" style="background:#E3F5EA;color:#1C7A44;margin-left:4px">Ativo agora</span>' : ''}</div><div class="tdt" style="font-size:14px;font-weight:900;color:var(--pri2)">${r[3].getTime() === r[4].getTime() ? f(r[3]) : f(r[3]).slice(0, 5) + ' até ' + f(r[4])}</div><div class="mut" style="font-size:12px">${r[2]}</div></div></div>`).join('') +
    `<div class="mut" style="font-size:12px">Fora dessas datas o app fica no visual normal. Dá pra forçar um tema no Menu.</div>`;
}
(function addMenuRow() { const sel = $('themeSel'); if (sel && !$('tdRow')) sel.closest('.li').insertAdjacentHTML('afterend', '<button class="li" id="tdRow" style="width:100%;border:0;background:none;color:var(--fg);padding:0;text-align:left" onclick="go(\'temasDatas\')"><span style="flex:1">Ver datas dos temas</span><span class="mut">›</span></button>'); })();

/* --- Jogos: novas peças --- */
(function addTiles() {
  const g = document.querySelector('#jogos .grid2'); if (!g || $('tileMissu')) return;
  g.insertAdjacentHTML('afterbegin', `<button class="tile" id="tileMissu" style="background:#FFD6E4;min-height:140px;align-items:flex-start;padding:16px;justify-content:space-between" onclick="go('missu')">${icTile('heart','#C2185B')}<span style="text-align:left"><b style="font-size:16px">Miss U</b><br><span style="color:#C2185B">Enche o coração</span></span></button>
    <button class="tile" style="background:#E3F5EA;min-height:140px;align-items:flex-start;padding:16px;justify-content:space-between" onclick="go('gartic')">${icTile('pencil','#1C7A44')}<span style="text-align:left"><b style="font-size:16px">Desenha & Adivinha</b><br><span style="color:#1C7A44">Ranking e moedas</span></span></button>`);
})();
(function petCoins() { const p = document.querySelector('#pet .card'); if (p && !$('petCoins')) p.insertAdjacentHTML('afterend', '<div class="card row" id="petCoins" style="justify-content:space-between"><b>Moedas do pet</b><span style="font-size:20px;font-weight:900;color:#B4610E" id="petCoinsN"></span></div>'); })();

window.renderExtra2 = function () {
  [function renderSono2() { renderSono(); if (window.renderSonoHook) window.renderSonoHook(); }, renderHmCal, renderMissU, renderGartic, renderMap, renderNotifs, renderTemas].forEach(f => { try { f(); } catch (e) { window.logErr && logErr(f.name, e); } });
  if ($('petCoinsN')) $('petCoinsN').textContent = (S.coins || 0) + ' moedas';
  if (cur === 'gdraw') gSetup();
};
if (S.logged && S.paired) render();
})();
