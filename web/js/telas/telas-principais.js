/* Laço – funções novas: +18, perguntas diárias, Nossa História, roleta, widgets */
(function () {
const P = window.PERGUNTAS || [];
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const BACKB = '<button class="back" onclick="back()" aria-label="Voltar"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M15 5l-7 7 7 7"/></svg></button>';
const todayKey = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const pick = a => a[Math.floor(Math.random() * a.length)];
const fill = (t, a, b) => t.replace(/\{A\}/g, a).replace(/\{B\}/g, b);

/* ---------- dados ---------- */
window.MOODS = [['😍','Apaixonada(o)'],['😊','Feliz'],['🥺','Carente'],['🥹','Com saudade'],['🤩','Animada(o)'],['😌','Tranquila(o)'],['😴','Cansada(o)'],['😤','Estressada(o)'],['😢','Triste'],['😠','Chateada(o)'],['💔','Magoada(o)'],['😳','Surpresa(o)'],['😏','Safadinha(o)'],['😰','Ansiosa(o)'],['🤒','Doentinha(o)'],['🥳','Comemorando'],['🤔','Pensativa(o)'],['🙄','Entediada(o)'],['😋','Com fome'],['🌸','Sensível'],['🩸','De TPM'],['💪','Motivada(o)'],['🤯','Sobrecarregada(o)'],['🫶','Grata(o)'],
  /* novos entram sempre no fim: o calendário guarda a posição */
  ['🥰','Derretida(o)'],['😎','Confiante'],['🥱','Com sono'],['🤭','Com vergonha'],['😇','Em paz'],['🤪','Bagunceira(o)'],['🤓','Focada(o)'],['👀','Com ciúme'],['😬','Nervosa(o)'],['😭','Chorando'],['🫠','Com preguiça'],['😐','Neutra(o)'],['🥵','Com calor'],['🥶','Com frio'],['🤧','Gripada(o)'],['🥴','De ressaca']];
const RX = [['😘','Beijo'],['🤗','Abraço'],['💆','Cafuné'],['❤️','Te amo'],['🥹','Saudade'],['👉','Toque'],['😏','Quero você'],['🔥','Sexo'],['🤤','Te desejando'],['😳','Surpreso'],['😒','Chateado'],['😢','Triste'],['💔','Magoado'],['💼','Trabalhando'],['🚽','No banheiro'],['🪫','Sem bateria'],['🎧','Curtindo música'],['📺','Assistindo'],['🍔','Faminto'],['🌸','Sensível'],['🩸','TPM'],['😴','Indo dormir'],['🚗','A caminho'],['📞','Me liga'],
  ['💋','Beijão'],['🥰','Derreti'],['🙏','Obrigada(o)'],['🙈','Desculpa'],['😂','Morri de rir'],['🤭','Que vergonha'],['👀','Tô de olho'],['☀️','Bom dia'],['🌹','Flor pra você'],['🎁','Tenho surpresa'],['🍀','Boa sorte'],['🎉','Parabéns'],['🏠','Cheguei'],['🛒','No mercado'],['🏋️','No treino'],['☕','Cafezinho?'],['🍫','Quero doce'],['🎬','Bora ver filme'],['🎮','Bora jogar'],['🛁','Banho juntos?'],['📸','Manda foto']];

const CORPO = [['👄','Boca'],['🦒','Pescoço'],['👂','Orelha'],['🫱','Mãos'],['🦶','Pés'],['🍑','Bumbum'],['🫃','Barriga'],['🦵','Coxas'],['🫀','Peito'],['🔙','Costas'],['💫','Nuca'],['🎲','Onde quiser']];
const ACAO = [['💋','Beijar'],['👅','Lamber'],['😬','Mordiscar'],['💆','Massagear'],['🌬️','Soprar'],['🪶','Acariciar'],['🤏','Apertar'],['🧊','Passar gelo'],['💦','Chupar'],['🫦','Sussurrar perto'],['⏳','Provocar por 1 min'],['🎁','Você escolhe']];

const VD = {
1: { nome: 'Morno', v: ['Qual foi a primeira coisa que te atraiu em {B}?','Onde foi nosso beijo mais gostoso?','Que parte do corpo de {B} você mais gosta?','Qual roupa de {B} te deixa doido(a)?','Você já sonhou com {B} de um jeito picante?','O que {B} faz que te arrepia?','Qual teu tipo de beijo favorito?','Já pensou em {B} num momento nada a ver, tipo no trabalho?','Qual música te deixa no clima?','Qual foi o momento mais romântico entre vocês?','Qual elogio de {B} te deixou mais vermelho(a)?','Qual o lugar mais inusitado onde vocês já se beijaram?'],
  d: ['Dê um beijo demorado em {B}','Faça uma massagem de 2 minutos nos ombros de {B}','Sussurre no ouvido de {B} o que você mais gosta nele(a)','Beije o pescoço de {B}','Dance uma música lenta colado(a) em {B}','Fique 30 segundos olhando nos olhos de {B} sem rir','Mande um áudio sedutor pro(a) {B}, mesmo estando do lado','Faça cafuné em {B} por 1 minuto','Morda de leve a orelha de {B}','Dê 10 beijinhos espalhados no rosto de {B}','Imite o jeito que {B} te seduz','Escreva com o dedo uma palavra nas costas de {B} pra ele(a) adivinhar'] },
2: { nome: 'Quente', v: ['Qual fantasia você ainda não contou pra {B}?','Qual o lugar mais ousado onde você gostaria de transar com {B}?','O que {B} faz na cama que você mais ama?','Qual foi a noite mais quente de vocês?','Você prefere comandar ou ser comandado(a)?','Que lingerie ou cueca você queria ver {B} usando?','Onde você mais gosta que {B} te beije?','Já se tocou pensando em {B}?','Que palavra de {B} te deixa no ponto?','Que horário do dia você mais sente vontade de {B}?','Qual foi o pensamento mais safado que você teve hoje?','O que você queria que {B} fizesse mais vezes?'],
  d: ['Tire uma peça de roupa','Tire uma peça de roupa de {B} usando só a boca','Faça um strip-tease de 30 segundos pra {B}','Beije {B} num lugar que ele(a) escolher','Deixe {B} te vendar por 2 minutos','Faça uma massagem com óleo nas costas de {B}','Mande uma foto provocante pra {B} pelo app','Sente no colo de {B} até a próxima rodada','Descreva no ouvido de {B} o que você quer fazer hoje','Passe gelo pelo pescoço de {B}','Beije a barriga de {B} bem devagar','Fique sem a camiseta até o fim do jogo'] },
3: { nome: 'Pegando fogo', v: ['Conte em detalhes uma fantasia com {B}','Qual posição você quer testar com {B} hoje?','Que brinquedo você toparia usar com {B}?','Qual a coisa mais safada que você já pensou em fazer com {B}?','Onde você mais gosta de ser tocado(a)?','Que limite seu você toparia rever junto com {B}?','Rapidinha ou devagar a noite toda?','Que role-play você toparia com {B}?','Que som de {B} te enlouquece?','O que você quer que {B} faça agora?','Qual foi a vez que {B} te deixou sem ar?','Em que lugar da casa vocês ainda não aproveitaram?'],
  d: ['Fique só de roupa íntima até o fim do jogo','Deixe {B} te prender de leve com algo macio por 3 minutos','Faça {B} se arrepiar sem usar as mãos','Sorteie uma posição no jogo de posições e testem','Beije o corpo de {B} do pescoço até a barriga','{B} escolhe onde você vai beijar por 1 minuto','Faça uma dança sensual no colo de {B}','Use só a boca pra provocar {B} por 1 minuto','Realize a fantasia que {B} contou nesse jogo','Deixe {B} comandar tudo pelos próximos 5 minutos','Vende {B} e provoque com o que tiver por perto','Tire a última peça de roupa'] }
};
/* textos novos em js/conteudo/area-hot.js */
[1, 2, 3].forEach(l => { const h = window.HOT && HOT.vd[l]; if (h) { VD[l].v = VD[l].v.concat(h.v); VD[l].d = VD[l].d.concat(h.d); } });
const POS = (window.HOT && HOT.pos) || [['Escolha livre', 'Fácil', 'Quem tirar decide a posição da noite.', '', '', 3, 1]];
const FOTOS = ['Um close do teu sorriso mordendo o lábio','Foto no espelho com a roupa que {B} mais gosta','Só de toalha saindo do banho','Tua roupa íntima favorita, sem mostrar o rosto','Um close no teu pescoço e clavícula','Foto deitado(a) na cama com luz baixa','Usando uma peça de roupa de {B}','Só um detalhe: tua mão na tua coxa','As costas nuas de leve, de lado','Uma foto com um batom ou perfume na mão e o recado "hoje"','Um ombro de fora e um olhar de canto','Pernas cruzadas na cama, foto de cima','Foto com a legenda "adivinha o que tô vestindo"','Selfie com cara de quem tá pensando em {B}','Teu reflexo embaçado no espelho do banheiro','Uma peça de roupa no chão e a legenda "falta pouco"','Foto do teu sorriso com a legenda "vem logo"','Close na boca com gloss','Cabelo molhado depois do banho','Lençol enrolado no corpo','Foto da tua tatuagem ou pinta favorita de {B}','Uma meia-luz com sombra do teu corpo na parede','Foto só dos olhos e a legenda "tô te esperando"','Tua mão segurando a gola da camisa aberta','Um vídeo de 3 segundos mandando um beijo'];
const DATE_IDEAS = ['Noite de pizza e filme','Piquenique no parque','Jantar à luz de velas em casa','Cinema','Karaokê','Fondue','Pôr do sol juntos','Cozinhar algo novo','Noite de jogos','Barzinho'];

/* ---------- telas novas ---------- */
const scr = (id, inner, extra) => `<section class="screen" id="${id}" style="gap:14px;${extra || ''}">${inner}</section>`;
const top = t => `<div class="top" style="margin:0">${BACKB}<h1>${t}</h1></div>`;
const html = [
scr('perguntas', `${top('Perguntas do dia')}<div class="mut" style="font-size:13px">Todo dia: a pergunta diária + 1 extra. Volta amanhã pra mais. Cada resposta vale +10 pts.</div><div class="col" id="qCards"></div><div class="mut" style="font-size:12px;text-align:center" id="qLeft"></div>`),
scr('adulto', `${top('Área Hot')}<div id="adGate"></div><div id="adHub" class="col" style="display:none"></div>`, 'background:#1C1420;color:#fff'),
scr('dados', `${top('Dados eróticos')}<div class="mut" style="color:#E7C9D6">Joga os dois dados: um mostra onde, o outro o que fazer.</div>
  <div class="row" style="justify-content:center;gap:18px;margin:20px 0"><div class="die" id="d1"></div><div class="die" id="d2"></div></div>
  <div id="dTxt" style="text-align:center;font-size:22px;font-weight:900;min-height:60px"></div>
  <div style="text-align:center;font-size:13px;color:#E7C9D6" id="dWho"></div>
  <button class="btn" onclick="rollDice()">Jogar os dados</button><button class="btn sec" style="background:#3A2840;color:#FFB3CB" onclick="go('dadosEdit')" style="display:flex;align-items:center;justify-content:center;gap:8px;background:#3A2840;color:#FFB3CB">${ic('pencil','#FFB3CB',20)} Editar os dados</button>`, 'background:#1C1420;color:#fff'),
scr('dadosEdit', `${top('Editar dados')}<div style="font-size:14px;color:#E7C9D6;font-weight:700">Escrevam o que quiserem em cada dado. Pode colocar emoji no começo.</div><div id="deBody" class="col"></div>`, 'background:#1C1420;color:#fff'),
scr('vd', `${top('Verdade ou desafio')}<div class="row" style="gap:8px" id="vdLv"></div>
  <div class="card col" style="background:#2B1B2E;color:#fff;min-height:220px;justify-content:center;text-align:center"><div style="font-size:13px;font-weight:900;color:#FF8FB3" id="vdWho"></div><div style="font-size:21px;font-weight:900;line-height:1.3" id="vdTxt">Escolhe: verdade ou desafio?</div></div>
  <div class="row"><button class="btn sec" style="background:#3A2840;color:#FFB3CB" onclick="vdPlay('v')">Verdade</button><button class="btn" onclick="vdPlay('d')">Desafio</button></div>
  <div style="font-size:12px;text-align:center;color:#E7C9D6">Tudo com consentimento: qualquer um pode pular a qualquer momento.</div>`, 'background:#1C1420;color:#fff'),
scr('missoes', `${top('Missões secretas')}<div style="font-size:14px;color:#E7C9D6;font-weight:700">Cada um recebe uma missão secreta pro dia e tem que cumprir sem o outro perceber. Quando cumprir, revela e o outro confirma. Vale pontos!</div>
  <div class="row" style="gap:8px" id="msLv"></div><div id="msBody" class="col"></div>`, 'background:#1C1420;color:#fff'),
scr('posicoes', `${top('Posição da noite')}<div class="card col" id="posCard" style="background:#2B1B2E;color:#fff;min-height:260px;justify-content:center;align-items:center;text-align:center"></div>
  <button class="btn" onclick="drawPos()">Sortear posição</button><div style="font-size:12px;text-align:center;color:#E7C9D6" id="posHist"></div>
  <h2 style="margin:6px 0 0;font-size:19px">Todas as posições</h2><div class="ps-f" id="posF"></div><div class="col" id="posL" style="gap:8px"></div>`, 'background:#1C1420;color:#fff'),
scr('fotosurp', `${top('Foto surpresa')}<div class="mut" style="color:#E7C9D6">Manda uma foto provocante. Ela chega embaçada no chat e só abre quando {B} tocar.</div>
  <div class="card col" style="background:#2B1B2E;color:#fff;text-align:center"><div style="font-size:12px;font-weight:900;color:#FF8FB3">SEM IDEIA? TENTA ESSA</div><div style="font-size:19px;font-weight:900;line-height:1.3" id="fsIdea"></div><button class="btn sec" style="background:#3A2840;color:#FFB3CB;height:44px" onclick="fsNew()">Outra sugestão</button></div>
  <label class="btn" style="display:flex;align-items:center;justify-content:center">Escolher foto e enviar<input type="file" accept="image/*" style="display:none" onchange="fsSend(this)"></label>`, 'background:#1C1420;color:#fff'),
scr('historia', `${top('Nossa História')}<button class="btn" onclick="hsNew()">+ Escrever um momento</button><div class="col" id="hsList"></div>`),
scr('historiaNova', `${top('Novo momento')}<label class="lb">Título<input class="field" id="hsT" placeholder="Ex.: Nosso primeiro show juntos"></label><label class="lb">Data<input class="field" type="date" id="hsD"></label>
  <label class="lb">O que aconteceu<textarea class="field" id="hsX" style="height:140px;padding:12px" placeholder="Conta tudo..."></textarea></label>
  <div class="row" style="gap:8px" id="hsPh"></div><label class="btn sec" style="display:flex;align-items:center;justify-content:center" id="hsAdd">Anexar fotos (até 3)<input type="file" accept="image/*" multiple style="display:none" onchange="hsPhotos(this)"></label>
  <button class="btn" onclick="hsSave()">Salvar na nossa história</button>`),
scr('roleta', `${top('Roleta do date')}<div style="position:relative;width:min(86vw,340px);aspect-ratio:1;margin:0 auto"><div style="position:absolute;left:50%;top:-6px;transform:translateX(-50%);width:0;height:0;border-left:14px solid transparent;border-right:14px solid transparent;border-top:26px solid var(--fg);z-index:2"></div><svg id="wheel" viewBox="-100 -100 200 200" style="width:100%;height:100%;transition:transform 4.2s cubic-bezier(.15,.85,.2,1)"></svg></div>
  <div id="rlRes" style="text-align:center;font-size:20px;font-weight:900;min-height:28px"></div><button class="btn" onclick="spin()">Girar a roleta</button>
  <div class="card col"><h2>Nossas sugestões</h2><div class="row"><input class="field" id="rlIn" placeholder="Ex.: Comer açaí na praça" onkeydown="if(event.key==='Enter')rlAdd()"><button class="back" style="background:var(--pri);color:#fff;box-shadow:none;border-radius:12px;font-size:22px;font-weight:900" onclick="rlAdd()">+</button></div><div id="rlList"></div></div>`),
scr('widgets', `${top('Widgets')}<div class="mut" style="font-size:13px">No Android: segura o dedo na tela inicial, toca em Widgets e procura "Meu Tchan". Tem dois:</div>
  <div class="grid2"><div><div class="wg" id="wgDraw"></div><div style="font-size:13px;font-weight:900;margin-top:8px">Desenho do casal</div><div class="mut" style="font-size:12px">Atualiza a cada traço</div></div>
  <div><div class="wg" id="wgDays"></div><div style="font-size:13px;font-weight:900;margin-top:8px">Juntos há</div><div class="mut" style="font-size:12px">Dias + foto do casal</div></div></div>
  <label class="btn sec" style="display:flex;align-items:center;justify-content:center">Trocar foto do casal<input type="file" accept="image/*" style="display:none" onchange="setCouple(this)"></label>`)
].join('');
document.getElementById('tabbar').insertAdjacentHTML('beforebegin', html);
const st = document.createElement('style');
st.textContent = `.die{width:110px;height:110px;border-radius:24px;background:#fff;color:#2B1B2E;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:44px;box-shadow:0 10px 30px rgba(230,51,110,.35);transition:transform .5s}
.die span{font-size:14px;font-weight:900;margin-top:4px;text-align:center}.die.roll{animation:rl .6s ease}
@keyframes rl{0%{transform:rotate(0) scale(1)}50%{transform:rotate(200deg) scale(.85)}100%{transform:rotate(360deg) scale(1)}}
.lvb{flex:1 1 auto;min-height:42px;padding:5px 8px;line-height:1.2;border-radius:12px;border:0;font-weight:900;font-size:13px;background:#3A2840;color:#FFB3CB}.lvb.on{background:var(--pri);color:#fff}
.wg{aspect-ratio:1;border-radius:24px;overflow:hidden;position:relative;background:#fff;box-shadow:var(--shadow)}
.surp{position:relative;overflow:hidden;border-radius:14px;cursor:pointer}.surp img{filter:blur(22px);transform:scale(1.1);transition:filter .4s}.surp.open img{filter:none;transform:none}
.surp span{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:900;color:#fff;text-shadow:0 1px 6px rgba(0,0,0,.6);text-align:center;padding:10px}.surp.open span{display:none}
.rxmore{grid-column:1/-1;height:40px;border-radius:12px;border:2px dashed var(--pri);background:none;color:var(--pri2);font-weight:900}`;
document.head.appendChild(st);

/* ---------- humor e reações ---------- */
let rxOpen = false, mdOpen = false;
window.toggleMd = () => { mdOpen = !mdOpen; render(); };
window.toggleRx = () => { rxOpen = !rxOpen; render(); };
function renderHumor() {
  const M = window.MOODS;
  $('moodGrid').innerHTML = (mdOpen ? M : M.slice(0, 8)).map(([e, l], i) => `<button onclick="setMood(${i})" style="border:2px solid ${S.mood === i ? '#fff' : 'transparent'};background:${S.mood === i ? 'var(--pri)' : 'var(--field)'};border-radius:16px;padding:8px 2px;display:flex;flex-direction:column;align-items:center;gap:4px;font-size:10px;font-weight:800;color:${S.mood === i ? '#fff' : 'var(--fg)'};${S.mood === i ? 'box-shadow:0 6px 16px rgba(230,51,110,.35)' : ''}"><span style="font-size:26px;line-height:1;display:grid">${mtEmo(e, 34)}</span>${l.replace('carregada(o)', 'carre&shy;gada(o)').replace('(o)', '<wbr>(o)')}</button>`).join('') + `<button class="rxmore" onclick="toggleMd()">${mdOpen ? 'Mostrar menos' : 'Mostrar mais humores (' + (M.length - 8) + ')'}</button>`;
  const list = rxOpen ? RX : RX.slice(0, 6);
  $('rxGrid').innerHTML = list.map(([e, r]) => `<button onclick="sendRx('${e} ${r}')" style="min-height:56px;border-radius:14px;border:0;background:var(--soft);color:var(--pri2);font-size:12px;font-weight:900;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px"><span style="font-size:22px;display:grid">${mtEmo(e, 28)}</span>${r}</button>`).join('') +
    `<button class="rxmore" onclick="toggleRx()">${rxOpen ? 'Mostrar menos' : 'Mostrar mais reações (' + (RX.length - 6) + ')'}</button>`;
  const pm = M[S.themMood == null ? 3 : S.themMood] || M[3];
  $('hmVal').textContent = pm[0] + ' ' + pm[1];
  const big = document.querySelector('#humor [style*="font-size:20px;font-weight:900"]');
  if (big) big.innerHTML = `<span style="display:flex;align-items:center;gap:8px">${mtEmo(pm[0], 30)}${pm[1]}</span>`;
}

/* ---------- perguntas diárias ---------- */
/* Perguntas do dia: as MESMAS 2 perguntas pros dois (escolhidas pela data, sem sortear em cada celular)
   e as respostas ficam em S.qd (sincronizado): { 'AAAA-MM-DD': { me: {0:'..',1:'..'}, them: {...} } }.
   A resposta do parceiro aparece depois que você responde a sua. */
function qOrder() {
  if (window.__qOrd && window.__qOrd.n === P.length) return window.__qOrd.o;
  const o = P.map((_, i) => i); let x = 20261217;
  const rnd = () => { x = (x * 1103515245 + 12345) % 2147483648; return x / 2147483648; };
  for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; }
  window.__qOrd = { n: P.length, o }; return o;
}
window.mtDayOrder = () => qOrder(); /* o Deep Talk usa pra não repetir uma pergunta do dia por perto */
function dayQs() {
  const k = todayKey(), o = qOrder(), d = Math.floor(Date.UTC(+k.slice(0, 4), +k.slice(5, 7) - 1, +k.slice(8, 10)) / 864e5);
  const ids = [o[(2 * d) % o.length], o[(2 * d + 1) % o.length]];
  S.qd = S.qd || {}; const day = S.qd[k] || {};
  return { k, ids, ans: day.me || {}, them: day.them || {} };
}
window.ansDay = i => {
  const q = dayQs(), v = ($('qa' + i).value || '').trim();
  if (!v) { toast('Escreve tua resposta'); return; }
  S.qd = S.qd || {}; const day = S.qd[q.k] = Object.assign({}, S.qd[q.k] || {}); day.me = Object.assign({}, day.me || {}, { [i]: v });
  /* guarda só as últimas 30 datas */
  Object.keys(S.qd).sort().slice(0, -30).forEach(x => delete S.qd[x]);
  S.pts.me += 10; save(); render(); toast('Resposta enviada! +10 pts');
};
function renderPerg() {
  const q = dayQs();
  if ($('qDay')) $('qDay').textContent = P[q.ids[0]] ? P[q.ids[0]].t : '';
  const nm = esc(S.them || 'teu amor');
  $('qCards').innerHTML = q.ids.slice(0, 2).map((id, i) => {
    const p = P[id] || { t: '', c: '' }; const a = q.ans[i], t = q.them[i];
    const theirs = !window.CLOUD ? '' : t ? (a ? `<div style="background:var(--lilsoft,#EEE6FF);color:var(--fg);border-radius:14px;padding:10px 12px;font-size:14px"><b style="color:var(--lil2,#6A3FD0)">${nm}:</b> ${esc(t)}</div>${window.mtMatchTxt ? (m => mtMatchPill(m.p, m.c.length ? 'em comum: ' + esc(m.c.join(', ')) : ''))(mtMatchTxt(a, t)) : ''}`
        : `<div class="mut" style="font-size:12px">${nm} já respondeu. Responde a tua pra ver a resposta!</div>`)
      : (a ? `<div class="mut" style="font-size:12px">Esperando ${nm} responder…</div>` : '');
    return `<div class="card col"><div class="row" style="justify-content:space-between"><span style="font-size:12px;font-weight:900;color:var(--pri2)">${i === 0 ? 'PERGUNTA DO DIA' : 'PERGUNTA EXTRA'} · ${esc(p.c)}</span>${a ? '<span class="chip" style="background:#E3F5EA;color:#1C7A44">Respondida</span>' : ''}</div>
      <div style="font-size:18px;font-weight:900;line-height:1.3">${esc(p.t)}</div>
      ${a ? `<div style="background:var(--soft,#FFE6EE);border-radius:14px;padding:10px 12px;font-size:14px"><b style="color:var(--pri2)">Você:</b> ${esc(a)}</div>` :
      `<textarea class="field" id="qa${i}" placeholder="Tua resposta..." style="height:80px;padding:12px"></textarea><button class="btn" style="height:44px" onclick="ansDay(${i})">Responder (+10 pts)</button>`}${theirs}</div>`;
  }).join('');
  const dn = Object.keys(q.ans).filter(k => k < 2).length; $('qLeft').textContent = dn >= 2 ? 'Acabaram as perguntas de hoje. Amanhã tem mais!' : (2 - dn) + ' pergunta(s) ainda hoje';
}

/* ---------- +18 ---------- */
window.adUnlock = () => {
  const v = $('adPin').value;
  if (!/^\d{4}$/.test(v)) { toast('O PIN tem 4 números'); return; }
  if (!S.adPin) { S.adPin = v; save(); toast('PIN criado'); }
  else if (v !== S.adPin) { toast('PIN errado'); return; }
  adOpen = true; render();
};
let adOpen = false;
window.adLock = () => { adOpen = false; render(); };
function renderAdulto() {
  $('adGate').style.display = adOpen ? 'none' : '';
  $('adHub').style.display = adOpen ? 'flex' : 'none';
  if (!adOpen) {
    $('adGate').innerHTML = `<div class="card col" style="background:#2B1B2E;color:#fff;align-items:center;text-align:center;padding:28px 20px">${ic('flame','#FF6B9A',48)}<h2>Área protegida</h2>
      <div style="font-size:13px;opacity:.85">Só pra maiores de 18. ${S.adPin ? 'Digita teu PIN.' : 'Cria um PIN de 4 números pra proteger.'}</div>
      <input class="field" id="adPin" type="password" inputmode="numeric" maxlength="4" placeholder="PIN" style="text-align:center;letter-spacing:10px;max-width:180px;background:#3A2840;color:#fff;border-color:#5a3a60" onkeydown="if(event.key==='Enter')adUnlock()">
      <button class="btn" onclick="adUnlock()">${S.adPin ? 'Entrar' : 'Criar PIN e entrar'}</button></div>`;
    return;
  }
  const g = [['dice','Dados eróticos','Onde + o que fazer','dados'],['mask','Verdade ou desafio',[1, 2, 3].reduce((n, l) => n + VD[l].v.length + VD[l].d.length, 0) + ' cartas em 3 níveis','vd'],['mail','Missões secretas','Uma por dia','missoes'],['bed','Posição da noite',POS.length + ' pra testar','posicoes'],['camera','Foto surpresa','Com sugestões','fotosurp']];
  $('adHub').innerHTML = `<div class="grid2">${g.map(([e, t, s, id]) => `<button onclick="go('${id}')" style="border:0;border-radius:22px;background:#2B1B2E;color:#fff;min-height:130px;padding:16px;display:flex;flex-direction:column;justify-content:space-between;align-items:flex-start;text-align:left">${icTile(e, '#FF6B9A', '#3A2840')}<span><b style="font-size:15px">${t}</b><br><span style="font-size:12px;color:#FF9DBB;font-weight:800">${s}</span></span></button>`).join('')}</div>
    <button class="btn sec" style="background:#3A2840;color:#FFB3CB" onclick="adLock()">Trancar área</button>`;
}
let turn = 0;
const who = () => turn % 2 === 0 ? [S.apA || S.me, S.apB || S.them] : [S.apB || S.them, S.apA || S.me];
window.rollDice = () => {
  const a = pick(S.diceA && S.diceA.length ? S.diceA : CORPO), b = pick(S.diceB && S.diceB.length ? S.diceB : ACAO); const [p1, p2] = who(); turn++;
  ['d1', 'd2'].forEach(id => { const d = $(id); d.classList.remove('roll'); void d.offsetWidth; d.classList.add('roll'); });
  setTimeout(() => { $('d1').innerHTML = a[0] + '<span>' + a[1] + '</span>'; $('d2').innerHTML = b[0] + '<span>' + b[1] + '</span>';
    $('dTxt').textContent = b[1] + ' · ' + a[1]; $('dWho').textContent = 'Vez de ' + p1 + ' fazer em ' + p2; }, 300);
};
window.vdSetLv = l => { S.vdLv = l; save(); render(); };
window.vdPlay = k => { const L = VD[S.vdLv || 1]; const [p1, p2] = who(); turn++;
  $('vdWho').textContent = (k === 'v' ? 'VERDADE' : 'DESAFIO') + ' · ' + L.nome.toUpperCase() + ' · vez de ' + p1;
  $('vdTxt').textContent = fill(vdNext(L[k], (S.vdLv || 1) + k), p1, p2); };
/* não repete carta até acabar o monte */
function vdNext(A, key) { S.vdU = S.vdU || {}; let u = S.vdU[key] || []; if (u.length >= A.length) u = u.slice(-3); const L = A.map((_, i) => i).filter(i => !u.includes(i)), i = pick(L); S.vdU[key] = u.concat(i); save(); return A[i]; }
window.msSetLv = l => { S.msLv = l; save(); render(); };
const MISS = {
1: ['Faça {B} rir 3 vezes antes de dormir','Elogie {B} na frente de alguém hoje','Deixe um bilhetinho escondido pra {B} achar','Dê um beijo em {B} num cômodo onde vocês nunca se beijam','Mande uma foto de algo que te lembrou {B}, sem explicar','Faça {B} dizer "te amo" primeiro hoje, sem pedir','Prepare um lanchinho surpresa pra {B}','Faça {B} cantar um pedaço de música com você','Segure a mão de {B} por 1 minuto sem motivo','Coloque a música preferida de {B} pra tocar como se fosse sem querer'],
2: ['Dê um beijo no pescoço de {B} quando ele(a) menos esperar','Mande uma mensagem ousada pra {B} no meio do dia','Sussurre no ouvido de {B} um elogio bem safadinho','Use uma peça de roupa que {B} adora sem comentar nada','Encoste em {B} de um jeito provocante em público, discretamente','Faça {B} te pedir um beijo','Mande um áudio sussurrando o nome de {B}','Dê uma mordidinha na orelha de {B} hoje','Fique encarando {B} até ele(a) perguntar o que foi','Escolha a roupa íntima de amanhã e deixe {B} adivinhar qual é'],
3: ['Convide {B} pra cama com uma frase só no ouvido','Mande uma foto surpresa pelo app antes da noite','Faça {B} perder a concentração no que estiver fazendo','Esconda um bilhete picante onde {B} vai achar à noite','Comece um beijo e pare na melhor parte, duas vezes','Tome a iniciativa hoje sem dizer uma palavra','Deixe {B} escolher a posição da noite sem saber que é missão','Peça pra {B} te despir devagar','Faça uma massagem que termina onde você quiser','Realize uma das fantasias que {B} já te contou']
};
const DEMO_THEM = ['Te fazer rir 3 vezes antes de dormir','Te dar um beijo num cômodo diferente','Te mandar uma mensagem ousada no meio do dia'];
window.msDraw = () => { S.mission = { k: todayKey(), lv: S.msLv || 1, t: fill(pick(MISS[S.msLv || 1]), S.me, S.them), st: 'ativa' }; save(); render(); };
window.msDone = () => { S.mission.st = 'aguardando'; S.mission.doneAt = Date.now(); save(); render(); toast(S.them + ' vai confirmar se você cumpriu'); if (!window.CLOUD) setTimeout(() => { if (S.mission && S.mission.st === 'aguardando') { S.mission.st = 'ok'; S.pts.me += 10 * S.mission.lv; save(); render(); toast(S.them + ' confirmou! +' + (10 * S.mission.lv) + ' pts (demo)'); } }, 5000); };
window.msConfirm = () => { const tm = S.themMission; if (!tm || tm.st !== 'aguardando') return; tm.st = 'ok'; S.pts.them += 10 * tm.lv; save(); render(); toast('Missão de ' + S.them + ' confirmada!'); };
window.msReveal = () => { S.themRevealed = todayKey(); save(); render(); };
function renderMissao() {
  const m = S.mission && S.mission.k === todayKey() ? S.mission : null;
  const card = 'background:#2B1B2E;color:#fff;border-radius:24px;padding:18px';
  let h = '';
  if (!m) h += `<div style="${card};text-align:center" class="col"><div style="display:flex;justify-content:center">${ic('mail','#FF6B9A',44)}</div><div style="font-size:18px;font-weight:900">Tua missão de hoje ainda tá lacrada</div><button class="btn" onclick="msDraw()">Abrir minha missão secreta</button></div>`;
  else h += `<div style="${card}" class="col"><div style="font-size:12px;font-weight:900;color:#FF8FB3">TUA MISSÃO · NÍVEL ${m.lv} · ATÉ MEIA-NOITE</div><div style="font-size:21px;font-weight:900;line-height:1.3">${esc(m.t)}</div>
    ${m.st === 'ativa' ? '<button class="btn" onclick="msDone()">Cumpri! Revelar pro(a) ' + esc(S.them) + '</button>' : m.st === 'aguardando' ? '<div style="color:#FFB3CB;font-weight:800">Esperando ' + esc(S.them) + ' confirmar...</div>' : '<div style="color:#8BE0A9;font-weight:900">Missão cumprida! +' + (10 * m.lv) + ' pts</div>'}</div>`;
  if (window.CLOUD) { const tm = S.themMission && S.themMission.k === todayKey() ? S.themMission : null;
    h += `<div style="${card}" class="col"><div style="font-size:12px;font-weight:900;color:#B79CFF">MISSÃO DE ${esc(S.them).toUpperCase()}${tm ? ' · NÍVEL ' + tm.lv : ''}</div>` +
      (!tm ? `<div style="font-size:16px;font-weight:800;opacity:.85">${esc(S.them)} ainda não abriu a missão de hoje</div>` :
       tm.st === 'ativa' ? `<div style="font-size:18px;font-weight:900">${ic('lock','#B79CFF',18,'vertical-align:-3px;margin-right:4px')}Secreta. Fica de olho em tudo que ${esc(S.them)} fizer hoje</div>` :
       `<div style="font-size:19px;font-weight:900;line-height:1.3">${esc(tm.t)}</div>` + (tm.st === 'aguardando' ? `<div style="color:#FFB3CB;font-weight:800">${esc(S.them)} disse que cumpriu. Cumpriu mesmo?</div><button class="btn" onclick="msConfirm()">Cumpriu! Confirmar</button>` : `<div style="color:#8BE0A9;font-weight:900">Confirmada! +${10 * tm.lv} pts pra ${esc(S.them)}</div>`)) + '</div>';
    $('msBody').innerHTML = h; return; }
  const rev = S.themRevealed === todayKey();
  h += `<div style="${card}" class="col"><div style="font-size:12px;font-weight:900;color:#B79CFF">MISSÃO DE ${esc(S.them).toUpperCase()}</div>
    <div style="font-size:18px;font-weight:900">${rev ? esc(DEMO_THEM[new Date().getDate() % 3]) : ic('lock','#B79CFF',18,'vertical-align:-3px;margin-right:4px') + 'Secreta. Fica de olho em tudo que ' + esc(S.them) + ' fizer hoje'}</div>
    ${rev ? '' : '<button class="btn sec" style="background:#3A2840;color:#FFB3CB;height:44px" onclick="msReveal()">' + esc(S.them) + ' revelou (demo)</button>'}</div>`;
  $('msBody').innerHTML = h;
}
const lvBtns = (cur, fn, names) => [1, 2, 3].map(l => `<button class="lvb ${cur === l ? 'on' : ''}" onclick="${fn}(${l})"><span style="display:inline-flex;vertical-align:-3px">${ic('flame','currentColor',14).repeat(l)}</span> ${(names || [0, VD[1].nome, VD[2].nome, VD[3].nome])[l]}</button>`).join('');
let posLast = [];
/* clima = coração, esforço = raio; favoritas e "já rolou" ficam guardadas */
const posM = (k, n, t) => `<span class="ps-m" aria-label="${t}: ${n} de 3">${t}<i>${[1, 2, 3].map(x => `<b style="opacity:${x <= n ? 1 : .25}">${window.mtIco ? mtIco(k, 15) : '•'}</b>`).join('')}</i></span>`;
const posBody = p => `<div class="ps-ms">${posM('heart2', p[5] || 1, 'Clima')}${posM('bolt', p[6] || 1, 'Esforço')}</div>${p[3] ? `<div class="ps-t"><b>Como fazer</b><ol>${p[3].replace(/,? e o outro /g, '. O outro ').split(/(?<=\.)\s+/).map(x => `<li>${x}</li>`).join('')}</ol></div>` : ''}${p[4] ? `<div class="ps-t"><b>Dica</b>${p[4]}</div>` : ''}`;
let posFil = 'todas', posOpen = '';
window.posF = f => { posFil = f; posOpen = ''; renderPos(); };
window.posO = i => { posOpen = posOpen === i ? '' : i; renderPos(); };
window.posMk = (i, k) => { S.posMk = S.posMk || {}; const n = POS[i][0], m = Object.assign({}, S.posMk[n]); m[k] = m[k] ? 0 : 1; S.posMk[n] = m; save(); renderPos(); };
function renderPos() { const F = $('posF'), B = $('posL'); if (!F || !B) return; const mk = p => (S.posMk || {})[p[0]] || {};
  const FL = [['todas', 'Todas', () => 1], ['f', 'Fácil', p => p[1] === 'Fácil'], ['m', 'Médio', p => p[1] === 'Médio'], ['d', 'Desafio', p => p[1] === 'Desafio'], ['k', 'Kama Sutra', p => p[7]], ['q', 'Quero testar', p => mk(p).q], ['r', 'Já rolou', p => mk(p).r]];
  F.innerHTML = FL.map(([k, t, fn]) => `<button class="${posFil === k ? 'on' : ''}" onclick="posF('${k}')">${t} <small>${POS.filter(fn).length}</small></button>`).join('');
  const fn = (FL.find(x => x[0] === posFil) || FL[0])[2], L = POS.map((p, i) => [p, i]).filter(([p]) => fn(p));
  B.innerHTML = L.length ? L.map(([p, i]) => { const m = mk(p), o = posOpen === i; return `<div class="ps-c"><button class="ps-h" aria-expanded="${o}" onclick="posO(${i})"><span><b>${p[0]}</b><small>${p[2]}</small></span><em>${p[1]}</em></button>${o ? posBody(p) + `<div class="ps-b"><button class="${m.q ? 'on' : ''}" onclick="posMk(${i},'q')">Quero testar</button><button class="${m.r ? 'on' : ''}" onclick="posMk(${i},'r')">Já rolou</button></div>` : ''}</div>`; }).join('') : '<div style="text-align:center;color:#E7C9D6;font-size:14px;padding:18px 8px">Nada marcado ainda. Abre uma posição e marca ela.</div>'; }
document.head.insertAdjacentHTML('beforeend', `<style>.ps-f{display:flex;gap:8px;overflow-x:auto;margin:0 -16px;padding:2px 16px;scrollbar-width:none;flex:none}.ps-f::-webkit-scrollbar{display:none}.ps-f button{flex:none;height:40px;padding:0 14px;border:0;border-radius:14px;background:#2B1B2E;color:#FFB3CB;font:900 13.5px inherit;font-family:inherit}.ps-f button.on{background:#E6336E;color:#fff}.ps-f small{opacity:.75;font-size:12px}
.ps-c{background:#2B1B2E;border-radius:18px;padding:4px 14px}.ps-h{width:100%;min-height:60px;border:0;background:none;color:#fff;font-family:inherit;text-align:left;display:flex;align-items:center;gap:12px;padding:8px 0}.ps-h span{flex:1;min-width:0}.ps-h b{display:block;font-size:15.5px}.ps-h small{display:block;font-size:13px;color:#E7C9D6;line-height:1.35;margin-top:2px}.ps-h em{font-style:normal;font-size:12px;font-weight:900;color:#FF9DBB;flex:none}
.ps-ms{display:flex;gap:18px;flex-wrap:wrap;margin:4px 0 10px;color:#FF8FB3}.ps-m{display:flex;align-items:center;gap:7px;font-size:13px;font-weight:800;color:#E7C9D6}.ps-m i{display:flex;gap:2px;color:#FF6B9A}.ps-m b{display:flex}.ps-t{font-size:14.5px;line-height:1.45;color:#F6E6EC;margin-bottom:10px;text-align:left}.ps-t ol{margin:4px 0 0;padding:0;list-style:none;counter-reset:p}.ps-t li{counter-increment:p;display:flex;gap:10px;padding:4px 0}.ps-t li::before{content:counter(p);flex:none;width:22px;height:22px;border-radius:50%;background:#E6336E;color:#fff;font-size:12.5px;font-weight:900;display:grid;place-items:center}.ps-t li:only-child::before{display:none}.ps-t b{display:block;font-size:13px;color:#FF9DBB;margin-bottom:2px}
.ps-b{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:2px 0 12px}.ps-b button{height:44px;border:0;border-radius:14px;background:#3A2840;color:#FFB3CB;font-family:inherit;font-weight:900;font-size:14px}.ps-b button.on{background:#E6336E;color:#fff}#posCard .ps-ms{justify-content:center;margin:6px 0 4px}#posCard .ps-t{width:100%;margin-bottom:4px}#moodGrid{grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:8px 5px!important}#moodGrid>button:not(.rxmore){min-width:0;overflow-wrap:anywhere;text-align:center;letter-spacing:-.35px;padding-left:0!important;padding-right:0!important}</style>`);
window.drawPos = () => { const p = pick(POS.filter(x => !posLast.includes(x[0]))); posLast.unshift(p[0]); posLast = posLast.slice(0, 4);
  $('posCard').innerHTML = `<div style="font-size:12px;font-weight:900;color:#FF8FB3">${p[1].toUpperCase()}</div><div style="font-size:28px;font-weight:900">${p[0]}</div><div style="font-size:15px;opacity:.9;max-width:280px">${p[2]}</div>${posBody(p)}`;
  $('posHist').textContent = posLast.length > 1 ? 'Antes: ' + posLast.slice(1).join(', ') : ''; };
window.fsNew = () => { $('fsIdea').textContent = fill(pick(FOTOS), S.me, S.them); };
window.fsSend = inp => { const f = inp.files[0]; if (!f) return; shrink(f, 700, u => { S.msgs.push({ me: true, img: u, surprise: true }); S.msgs = S.msgs.slice(-80); save(); render(); toast('Foto surpresa enviada'); }); inp.value = ''; };

window.deAdd = w => { const k = w === 'A' ? 'diceA' : 'diceB', inp = $('de' + w), v = inp.value.trim(); if (!v) return;
  if (!S[k]) S[k] = (w === 'A' ? CORPO : ACAO).slice(); const m = v.match(/^(\p{Extended_Pictographic}\uFE0F?)\s*(.*)$/u);
  S[k].push(m ? [m[1], m[2] || m[1]] : ['🎲', v]); save(); render(); };
window.deDel = (w, i) => { const k = w === 'A' ? 'diceA' : 'diceB'; if (!S[k]) S[k] = (w === 'A' ? CORPO : ACAO).slice(); if (S[k].length <= 2) { toast('O dado precisa de pelo menos 2 lados'); return; } S[k].splice(i, 1); save(); render(); };
window.deReset = w => ask('Voltar o dado ' + (w === 'A' ? '"Onde"' : '"O quê"') + ' pro padrão?', false, () => { delete S[w === 'A' ? 'diceA' : 'diceB']; save(); render(); });
function renderDiceEdit() {
  const blk = (w, t, L) => `<div style="background:#2B1B2E;border-radius:22px;padding:14px" class="col"><div class="row" style="justify-content:space-between"><b>${t} · ${L.length} lados</b><button onclick="deReset('${w}')" style="border:0;background:none;color:#FF8FB3;font-weight:800;font-size:12px">Padrão</button></div>
    <div class="row" style="flex-wrap:wrap;gap:6px">${L.map((x, i) => `<span style="background:#3A2840;border-radius:12px;padding:6px 6px 6px 10px;font-size:13px;font-weight:800;display:flex;align-items:center;gap:4px">${x[0]} ${esc(x[1])}<button onclick="deDel('${w}',${i})" aria-label="Remover" style="border:0;background:none;color:#FFB3CB;width:26px;height:26px">✕</button></span>`).join('')}</div>
    <div class="row"><input class="field" id="de${w}" placeholder="Ex.: 🍓 Barriga" style="background:#3A2840;color:#fff;border-color:#5a3a60" onkeydown="if(event.key==='Enter')deAdd('${w}')"><button class="back" style="background:var(--pri);color:#fff;box-shadow:none;border-radius:12px;font-size:22px;font-weight:900" onclick="deAdd('${w}')">+</button></div></div>`;
  $('deBody').innerHTML = blk('A', 'Dado 1 · Onde', S.diceA || CORPO) + blk('B', 'Dado 2 · O quê', S.diceB || ACAO);
}

/* ---------- Nossa História ---------- */
let hsTmp = [];
window.hsNew = () => { hsTmp = []; $('hsT').value = ''; $('hsX').value = ''; $('hsD').value = todayKey(); hsRenderPh(); go('historiaNova'); };
function hsRenderPh() {
  $('hsPh').innerHTML = hsTmp.map((u, i) => `<div style="position:relative;width:30%;aspect-ratio:1;border-radius:14px;background:center/cover url(${u})"><button onclick="hsRm(${i})" aria-label="Remover foto" style="position:absolute;top:4px;right:4px;width:28px;height:28px;border-radius:50%;border:0;background:rgba(0,0,0,.6);color:#fff">✕</button></div>`).join('');
  $('hsAdd').style.display = hsTmp.length >= 3 ? 'none' : 'flex';
}
window.__hsSet = a => { hsTmp = a; hsRenderPh(); }; window.__hsGet = () => hsTmp.slice();
window.hsRm = i => { hsTmp.splice(i, 1); hsRenderPh(); };
window.hsPhotos = inp => { const fs = Array.from(inp.files).slice(0, 3 - hsTmp.length); if (inp.files.length > fs.length) toast('Máximo de 3 fotos por história');
  fs.forEach(f => shrink(f, 520, u => { if (hsTmp.length < 3) { hsTmp.push(u); hsRenderPh(); } })); inp.value = ''; };
window.hsSave = () => { const t = $('hsT').value.trim(), x = $('hsX').value.trim(); if (!t || !x) { toast('Coloca título e o que aconteceu'); return; }
  S.stories = S.stories || []; S.stories.push({ id: Date.now(), t, d: $('hsD').value, x, ph: hsTmp.slice() }); save(); toast('Guardado na nossa história'); back(); render(); };
window.hsDel = id => ask('Apagar esse momento?', false, () => { S.stories = S.stories.filter(s => s.id !== id); save(); render(); });
function renderHist() {
  const L = (S.stories || []).slice().sort((a, b) => (b.d || '').localeCompare(a.d || ''));
  $('hsList').innerHTML = L.map(s => `<div class="card col"><div class="row" style="justify-content:space-between"><div><div style="font-size:12px;font-weight:900;color:var(--pri2)">${s.d ? new Date(s.d + 'T12:00').toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' }) : ''}</div><div style="font-size:18px;font-weight:900">${esc(s.t)}</div></div><button onclick="hsDel(${s.id})" aria-label="Apagar" style="border:0;background:none;color:var(--mut2);font-size:16px">✕</button></div>
    <div style="font-size:14px;line-height:1.5;white-space:pre-wrap">${esc(s.x)}</div>${s.ph && s.ph.length ? `<div class="row" style="gap:8px">${s.ph.map(u => `<img src="${u}" style="width:31%;aspect-ratio:1;object-fit:cover;border-radius:14px">`).join('')}</div>` : ''}</div>`).join('') ||
    '<div class="card mut" style="text-align:center">Ainda não tem nenhum momento. Escreve o primeiro!</div>';
}

/* ---------- roleta ---------- */
const COLS = ['#E6336E', '#8E63E8', '#F5B529', '#25A35A', '#1F6FB5', '#F08A24', '#C2185B', '#6A3FD0'];
let rot = 0, spinning = false;
function drawWheel() {
  const it = S.dateIdeas, n = it.length, w = $('wheel'); if (!n) { w.innerHTML = ''; return; }
  const a = 2 * Math.PI / n; let g = '';
  it.forEach((t, i) => { const a0 = i * a - Math.PI / 2, a1 = a0 + a, x0 = 98 * Math.cos(a0), y0 = 98 * Math.sin(a0), x1 = 98 * Math.cos(a1), y1 = 98 * Math.sin(a1);
    const mid = (a0 + a1) / 2, deg = mid * 180 / Math.PI, lab = t.length > 16 ? t.slice(0, 15) + '…' : t;
    g += `<path d="M0 0L${x0} ${y0}A98 98 0 ${a > Math.PI ? 1 : 0} 1 ${x1} ${y1}Z" fill="${COLS[i % COLS.length]}" stroke="#fff" stroke-width="1"/>`;
    g += `<text x="${58 * Math.cos(mid)}" y="${58 * Math.sin(mid)}" transform="rotate(${Math.cos(mid) < 0 ? deg + 180 : deg} ${58 * Math.cos(mid)} ${58 * Math.sin(mid)})" text-anchor="middle" dominant-baseline="middle" fill="#fff" font-size="${n > 10 ? 6.5 : 8}" font-weight="800" font-family="Nunito,sans-serif">${esc(lab)}</text>`; });
  w.innerHTML = g + '<circle r="14" fill="#fff"/><circle r="6" fill="#E6336E"/>';
}
window.spin = () => { const n = S.dateIdeas.length; if (n < 2) { toast('Coloca pelo menos 2 sugestões'); return; } if (spinning) return; spinning = true; $('rlRes').textContent = '';
  const win = Math.floor(Math.random() * n), seg = 360 / n; const target = 360 - (win * seg + seg / 2);
  rot = rot - (rot % 360) + 360 * 6 + target; $('wheel').style.transform = `rotate(${rot}deg)`;
  setTimeout(() => { spinning = false; $('rlRes').textContent = S.dateIdeas[win]; toast('A roleta decidiu: ' + S.dateIdeas[win]); }, 4300); };
window.rlAdd = () => { const v = $('rlIn').value.trim(); if (!v) return; S.dateIdeas.push(v); $('rlIn').value = ''; save(); render(); };
window.rlDel = i => { S.dateIdeas.splice(i, 1); save(); render(); };
function renderRoleta() {
  drawWheel();
  $('rlList').innerHTML = S.dateIdeas.map((t, i) => `<div class="li"><span style="width:12px;height:12px;border-radius:50%;background:${COLS[i % COLS.length]};flex-shrink:0"></span><span style="flex:1">${esc(t)}</span><button onclick="rlDel(${i})" aria-label="Apagar" style="border:0;background:none;color:var(--mut2);font-size:16px">✕</button></div>`).join('');
}

/* ---------- widgets ---------- */
let lastSync = '';
function syncWidget() {
  const sig = S.start + '|' + S.me + '|' + S.them + '|' + (S.couple ? S.couple.length : 0);
  if (sig === lastSync) return; lastSync = sig;
  if (window.Android && Android.setDaysWidget) Android.setDaysWidget(S.start, S.me + ' & ' + S.them, S.couple || '');
}
window.setCouple = inp => { const f = inp.files[0]; if (!f) return; shrink(f, 500, u => { S.couple = u; save(); render(); toast('Foto do casal atualizada'); }); inp.value = ''; };
let drawT;
window.onStrokeEnd = () => { clearTimeout(drawT); drawT = setTimeout(pushDrawing, 250); };
function pushDrawing() {
  const c = $('cv'); if (!c) return; const t = document.createElement('canvas'), k = 360 / Math.max(c.width, c.height);
  t.width = Math.round(c.width * k); t.height = Math.round(c.height * k); const x = t.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, t.width, t.height); x.drawImage(c, 0, 0, t.width, t.height);
  const u = t.toDataURL('image/png'); S.lastDrawing = u; save();
  if (window.Android && Android.setDrawingWidget) Android.setDrawingWidget(u, S.me);
}
window.sendDrawing = () => { pushDrawing(); toast('Desenho enviado pro widget de ' + S.them); };
function renderWidgets() {
  const d = Math.max(0, Math.floor((Date.now() - new Date(S.start + 'T00:00').getTime()) / 864e5));
  $('wgDraw').innerHTML = (S.lastDrawing ? `<img src="${S.lastDrawing}" style="width:100%;height:100%;object-fit:cover">` : '<div class="mut" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:12px;padding:10px;text-align:center">Desenha algo no jogo de desenho</div>') +
    `<div style="position:absolute;left:8px;bottom:8px;background:rgba(255,255,255,.9);color:#C2185B;border-radius:10px;padding:3px 8px;font-size:11px;font-weight:900;display:flex;align-items:center;gap:4px">${ic('pencil','#C2185B',12)} ${esc(S.me)}</div>`;
  $('wgDays').innerHTML = `<div style="position:absolute;inset:0;background:${S.couple ? `center/cover url(${S.couple})` : 'var(--pri)'}"></div><div style="position:absolute;inset:0;background:linear-gradient(transparent 35%,rgba(0,0,0,.6))"></div>
    <div style="position:absolute;left:12px;bottom:10px;color:#fff"><div style="font-size:30px;font-weight:900;line-height:1">${d}</div><div style="font-size:11px;font-weight:800">dias juntos</div><div style="font-size:11px;font-weight:700;opacity:.9">${esc(S.me)} & ${esc(S.them)}</div></div>`;
}

/* ---------- render ---------- */
window.renderExtra = function () {
  if (!S.dateIdeas) S.dateIdeas = DATE_IDEAS.slice();
  renderHumor(); renderPerg(); renderDiceEdit(); renderAdulto(); renderPos(); renderHist(); renderRoleta(); renderWidgets(); syncWidget();
  $('vdLv').innerHTML = lvBtns(S.vdLv || 1, 'vdSetLv'); $('msLv').innerHTML = lvBtns(S.msLv || 1, 'msSetLv', [0, 'Fofa', 'Ousada', 'Picante']);
  renderMissao();
  if (!$('fsIdea').textContent) fsNew();
  if (!$('posCard').innerHTML) $('posCard').innerHTML = '<div>' + ic('bed','#FF8FB3',56) + '</div><div style="font-size:18px;font-weight:900">Toca em sortear</div>';
  if (!$('d1').innerHTML) { $('d1').innerHTML = ic('dice','#E6336E',40) + '<span>Onde</span>'; $('d2').innerHTML = ic('dice','#8E63E8',40) + '<span>O quê</span>'; }
  document.querySelectorAll('#fotosurp .mut').forEach(e => e.textContent = 'Manda uma foto provocante. Ela chega embaçada no chat e só abre quando ' + S.them + ' tocar.');
};
if (S.logged && S.paired) render();
})();
