/* ===== Núcleo do app: estado, telas base, render e ações ===== */
/* abre gacha.html/pet.html num quadro já com a versão atualizada pela nuvem (o app monta a página) */
/* instalação pela metade? inteiro.txt é o primeiro arquivo da lista: se não for da mesma versão do index, faltou coisa no caminho */
window.mtPart = (() => { let v = null; return () => { if (v != null) return v; try { const A = window.Android; v = !!(A && A.page && A.page('index.html', '') && String(A.page('inteiro.txt', '')).trim() !== document.querySelector('meta[name=mt-web]').content); } catch (e) { v = false; } return v; }; })();
const MT_NET = 'https://raw.githubusercontent.com/Toitadinho/meutchan/main/web/';
window.mtFrame = (f, u) => { if (!f) return; let h = ''; const i = u.indexOf('?'), n = i < 0 ? u : u.slice(0, i), q = i < 0 ? '' : u.slice(i);
  const local = () => { try { h = window.Android && Android.page ? Android.page(n, q) : ''; } catch (e) { h = ''; } if (h) f.srcdoc = h; f.src = u; };
  if (!mtPart()) return local();
  /* faltou arquivo: abre a página (e as imagens dela) direto da internet até a próxima atualização completar */
  fetch(MT_NET + n).then(r => { if (!r.ok) throw new Error(r.status); return r.text(); }).then(t => { t = t.split('location.search').join(JSON.stringify(q)); f.srcdoc = t.replace(/<head[^>]*>/i, m => m + '<base href="' + MT_NET + '">'); }).catch(local); };
const I={
REQ:'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#C2185B" stroke-width="2" stroke-linecap="round"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8 12l3 3 5-6"/></svg>',
MOOD:'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#6A3FD0" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01"/></svg>',
LIST:'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#B4610E" stroke-width="2" stroke-linecap="round"><path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/></svg>',
MOON:'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#1F6FB5" stroke-width="2" stroke-linecap="round"><path d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10z"/></svg>',
PAW:'<svg width="40" height="40" viewBox="0 0 24 24" fill="#E6336E"><circle cx="6" cy="10" r="2.2"/><circle cx="10" cy="6" r="2.2"/><circle cx="14" cy="6" r="2.2"/><circle cx="18" cy="10" r="2.2"/><path d="M12 11c-3 0-6 4-6 6.5 0 2 2 2.5 3 2 1-.4 2-.8 3-.8s2 .4 3 .8c1 .5 3 0 3-2C18 15 15 11 12 11z"/></svg>',
BACK:'<button class="back" onclick="back()" aria-label="Voltar"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M15 5l-7 7 7 7"/></svg></button>'
};
document.body.innerHTML=document.body.innerHTML.replace(/ICO_REQ/g,I.REQ).replace(/ICO_MOOD/g,I.MOOD).replace(/ICO_LIST/g,I.LIST).replace(/ICO_MOON/g,I.MOON).replace(/PAW_BIG/g,I.PAW).replace(/BACK/g,I.BACK).replace(/ICO_WHEEL/g,icTile('wheel','#C2185B')).replace(/ICO_BOOK/g,icTile('book','#1F6FB5'));

function nfData(){const on=S.themLoc!==false;return{where:on?'no Trabalho há 2h 10min':'localização pausada',addr:on?'Av. Paulista, 1578 · Bela Vista, São Paulo':'Endereço oculto enquanto pausado',bat:'82%',net:'Wi-Fi Escritório',wt:'27° sol',photo:S.photoThem||''}}
const Native=window.Android?{notify:()=>{const d=nfData();if(Android.showPartnerNotification2)Android.showPartnerNotification2(S.them,d.where,d.addr,d.bat,d.net,d.wt,d.photo);else Android.showPartnerNotification(S.them,d.where,d.bat,d.net,d.wt);toast('Notificação fixa ativa')},clear:()=>Android.clearPartnerNotification()}:{notify:()=>toast('Notificação só funciona no app Android'),clear:()=>{}};

const DEF={logged:false,paired:false,me:'',them:'',code:'',start:'2024-09-20',dark:false,theme:'auto',loc:true,notif:{fixa:true,pet:true,humor:true,lugares:true},
pts:{me:680,them:560},mood:0,rx:[],msgs:[{me:false,t:'Bom dia, amor! Dormiu bem?'},{me:true,t:'Dormi sim! Sonhei com aquela viagem'}],wall:'#FFE9F0',wallImg:'',bub:'#E6336E',
reqs:[{id:1,txt:'Lavar a louça do jantar',pts:30,from:'me',st:'feito'},{id:2,txt:'Escolher o filme de sexta',pts:20,from:'them',st:'pendente'},{id:3,txt:'Mandar uma foto sua agora',pts:10,from:'them',st:'pendente'}],
lists:[{name:'Viagem',items:[{t:'Comprar passagens',d:true},{t:'Reservar pousada',d:true},{t:'Separar os documentos',d:false},{t:'Protetor solar',d:false}]},{name:'Mercado',items:[{t:'Chocolate',d:false},{t:'Pão de queijo',d:false}]},{name:'Filmes',items:[{t:'Um romance bem meloso',d:false}]}],curList:0,
dates:[{n:'Natal juntos',d:'2026-12-24',r:true},{n:'Nosso primeiro beijo',d:'2025-01-05',r:true}],bed:'23:30',wake:'07:00',photoMe:'',deck:0};
let S;try{S=Object.assign({},DEF,JSON.parse(localStorage.getItem('laco')||'{}'))}catch(e){S=Object.assign({},DEF)}
function save(){try{localStorage.setItem('laco',JSON.stringify(S))}catch(e){toast('Sem espaço pra salvar (foto muito grande?)')}}
const $=id=>document.getElementById(id);
function toast(t){const e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),2200)}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function ini(n){return (n||'?').trim().charAt(0).toUpperCase()}

/* navegação */
const TABS=[['home','Início','M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z'],['jogos','Jogos','M6 10h4M8 8v4M15 11h.01M18 9h.01M7 5h10a5 5 0 0 1 5 5v2a4 4 0 0 1-7 2.6L14 14h-4l-1 .6A4 4 0 0 1 2 12v-2a5 5 0 0 1 5-5z'],['chat','Chat','M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z'],['nos','Nós','M12 20s-7.5-4.6-9.5-9.3C1 7 3.3 4 7 4c2.2 0 3.8 1.2 5 3 1.2-1.8 2.8-3 5-3 3.7 0 6 3 4.5 6.7C19.5 15.4 12 20 12 20z'],['perfil','Menu','M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0']];
$('tabs').innerHTML=TABS.map(([id,l,d],i)=>`<button class="tab" data-i="${i}" onclick="tab(${i})"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg><span>${l}</span></button>`).join('');
let stack=[],cur='';
function show(id){document.querySelectorAll('.screen').forEach(s=>s.classList.toggle('on',s.id===id));cur=id;
  const ti=TABS.findIndex(t=>t[0]===id);$('tabbar').classList.toggle('on',S.paired&&S.logged);
  if(ti>=0)moveBubble(ti);if(id==='chat')setTimeout(()=>{const m=$('msgs');m.scrollTop=m.scrollHeight},30);if(id==='desenho')setupCv();render()}
function moveBubble(i){const w=document.body.clientWidth/TABS.length;$('bubble').style.left=(w*i+w/2-30)+'px';document.querySelectorAll('.tab').forEach((b,j)=>b.classList.toggle('on',j===i))}
function tab(i){stack=[];show(TABS[i][0])}
function go(id){stack.push(cur);show(id)}
function back(){if(document.querySelector('.modal.on')){closeModal();return true}if(stack.length){show(stack.pop());return true}if(cur!=='home'&&S.paired){show('home');return true}return false}
window.androidBack=()=>back();
window.addEventListener('resize',()=>{const ti=TABS.findIndex(t=>t[0]===cur);if(ti>=0)moveBubble(ti)});
function ask(t,input,cb){$('askT').textContent=t;const i=$('askIn');i.style.display=input?'':'none';i.value='';$('askOk').onclick=()=>{const v=i.value;closeModal();cb(v)};openModal('mAsk');if(input)setTimeout(()=>i.focus(),50)}
function openModal(id){$(id).classList.add('on')}function closeModal(){document.querySelectorAll('.modal').forEach(m=>m.classList.remove('on'))}

/* login e pareamento */
function doLogin(how){if(how==='email'){const e=$('lgEmail').value.trim();if(!/^\S+@\S+\.\S+$/.test(e)){toast('Coloca um e-mail válido');return}if($('lgPass').value.length<6){toast('Senha com pelo menos 6 caracteres');return}}
  S.logged=true;if(!S.code)S.code=Array.from({length:6},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random()*32)]).join('');save();show('pair')}
function copyCode(){try{navigator.clipboard.writeText(S.code).catch(()=>{})}catch(e){}toast('Código copiado: '+S.code)}
function doPair(){const me=$('pMe').value.trim(),th=$('pThem').value.trim(),c=$('pCode').value.trim().toUpperCase();
  if(!me||!th){toast('Coloca os dois nomes');return}if(c.length!==6){toast('O código tem 6 caracteres');return}
  S.me=me;S.them=th;S.paired=true;save();stack=[];show('home');toast('Conectados!')}
function logout(){ask('Desconectar e sair? Os dados salvos aqui serão apagados.',false,()=>{try{localStorage.removeItem('laco')}catch(e){}S=JSON.parse(JSON.stringify(DEF));Native.clear();stack=[];show('login')})}

/* temas */
function easter(y){const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),mo=Math.floor((h+l-7*m+114)/31),da=((h+l-7*m+114)%31)+1;return new Date(y,mo-1,da)}
function bdays(){const g=S.gx&&S.gx.me,t=S.themGx&&S.themGx.me;return [[S.me,g&&g.bday],[S.them,t&&t.bday]].filter(x=>x[1])}
function autoTheme(){const n=new Date(),y=n.getFullYear(),m=n.getMonth()+1,d=n.getDate(),t=new Date(y,m-1,d),s=new Date(S.start+'T12:00');
  if(s.getMonth()+1===m&&s.getDate()===d&&s.getFullYear()<new Date().getFullYear())return 'aniver'; // no dia em que começa (ou sem casal ainda) não é aniversário
  if(bdays().some(([,b])=>{const x=new Date(b+'T12:00');return x.getMonth()+1===m&&x.getDate()===d}))return 'niver';
  if(m===12&&d<=26)return 'natal';if((m===12&&d>=27)||(m===1&&d<=3))return 'reveillon';
  const e=easter(y),car=new Date(e.getFullYear(),e.getMonth(),e.getDate()-47);if(t>=new Date(car.getFullYear(),car.getMonth(),car.getDate()-3)&&t<=new Date(car.getFullYear(),car.getMonth(),car.getDate()+1))return 'carnaval';
  if(Math.abs(t-new Date(e.getFullYear(),e.getMonth(),e.getDate()))<=6*864e5)return 'pascoa';if(m===4&&d===13)return 'beijo';
  if(m===6&&d>=8&&d<=12)return 'namorados';if((m===6&&d>=13)||(m===7&&d<=10))return 'junina';
  if(m===9&&d>=22&&d<=28)return 'primavera';if(m===10&&d>=25)return 'halloween';return 'none'}
let fxOn='';
function applyTheme(){const t=S.theme==='auto'?autoTheme():S.theme;document.body.className=(S.dark?'dark ':'')+(t!=='none'?'t-'+t:'');
  if(t===fxOn)return;fxOn=t;const fx=$('fx');fx.innerHTML='';if(t==='none')return;
  const conf={natal:{n:26,up:false,html:()=>`<div style="width:${4+Math.random()*6}px;height:${4+Math.random()*6}px;border-radius:50%;background:#fff;box-shadow:0 0 4px rgba(0,0,0,.15)"></div>`},
    halloween:{n:10,up:false,html:()=>Math.random()<.5?'<svg width="22" height="20" viewBox="0 0 24 22"><ellipse cx="12" cy="13" rx="10" ry="8" fill="#F07A1A"/><path d="M12 5V2" stroke="#3E7B2E" stroke-width="2.5"/></svg>':'<svg width="26" height="12" viewBox="0 0 26 12"><path d="M13 6C10 0 4 0 0 4c3 0 5 2 5 5 2-2 5-2 8 1 3-3 6-3 8-1 0-3 2-5 5-5-4-4-10-4-13 2z" fill="#4A2A6B"/></svg>'},
    pascoa:{n:12,up:false,html:()=>{const c=['#F8C8DC','#C9E4FF','#FFE8A3','#CFF0D6'][Math.floor(Math.random()*4)];return `<svg width="16" height="20" viewBox="0 0 16 20"><ellipse cx="8" cy="11" rx="7" ry="9" fill="${c}"/><path d="M2 10q6 3 12 0" stroke="#fff" stroke-width="2" fill="none"/></svg>`}},
    reveillon:{n:22,up:false,html:()=>`<svg width="${8+Math.random()*10}" height="16" viewBox="0 0 16 16"><path d="M8 0l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="${Math.random()<.6?'#FFD54A':'#FFF3B0'}"/></svg>`},
    carnaval:{n:26,up:false,html:()=>`<div style="width:${6+Math.random()*5}px;height:${10+Math.random()*6}px;border-radius:2px;transform:rotate(${Math.random()*180}deg);background:${['#E91E63','#FFC107','#7B1FA2','#1976D2','#43A047','#FF5722'][Math.floor(Math.random()*6)]}"></div>`},
    beijo:{n:12,up:true,html:()=>`<span style="font-size:${16+Math.random()*10}px">💋</span>`},
    namorados:{n:16,up:true,html:()=>`<svg width="${14+Math.random()*14}" height="20" viewBox="0 0 24 22"><path d="M12 21S1 14 1 7C1 3 4 1 7 1c2 0 4 1 5 3 1-2 3-3 5-3 3 0 6 2 6 6 0 7-11 14-11 14z" fill="${Math.random()<.5?'#E0284F':'#FF8FA3'}"/></svg>`},
    junina:{n:18,up:false,html:()=>`<svg width="14" height="16" viewBox="0 0 14 16"><path d="M0 0h14v16L7 11 0 16z" fill="${['#E53935','#FFC107','#1E88E5','#43A047','#FF8F00','#8E24AA'][Math.floor(Math.random()*6)]}"/></svg>`},
    primavera:{n:18,up:false,html:()=>`<svg width="${10+Math.random()*8}" height="14" viewBox="0 0 12 16"><ellipse cx="6" cy="8" rx="5" ry="7.5" fill="${['#F48FB1','#F8BBD0','#FFD54F','#EC5F9A'][Math.floor(Math.random()*4)]}"/></svg>`},
    niver:{n:12,up:true,html:()=>{const c=['#FFB300','#2BB5E8','#FF7A9A','#7CD992','#B388FF'][Math.floor(Math.random()*5)];return `<svg width="20" height="34" viewBox="0 0 20 34"><ellipse cx="10" cy="11" rx="9" ry="11" fill="${c}"/><path d="M10 22l-2 3h4z" fill="${c}"/><path d="M10 25q-3 4 0 9" stroke="#999" stroke-width="1" fill="none"/></svg>`}},
    aniver:{n:16,up:true,html:()=>`<svg width="${14+Math.random()*14}" height="20" viewBox="0 0 24 22"><path d="M12 21S1 14 1 7C1 3 4 1 7 1c2 0 4 1 5 3 1-2 3-3 5-3 3 0 6 2 6 6 0 7-11 14-11 14z" fill="${Math.random()<.5?'#FF6B9A':'#FFB3CB'}"/></svg>`}}[t];if(!conf)return;
  for(let i=0;i<conf.n;i++){const p=document.createElement('div');p.className='p'+(conf.up?' up':'');p.innerHTML=conf.html();p.style.left=Math.random()*100+'%';const dur=7+Math.random()*7;p.style.animationDuration=dur+'s';p.style.animationDelay=(-Math.random()*dur)+'s';p.style.opacity=t==='natal'?.9:.75;fx.appendChild(p)}}

/* mapa */
function drawMap(){$('mapsvg').innerHTML=`<path d="M-10 120 C80 150 120 60 210 90 S330 200 400 170 L400 230 C330 260 260 140 200 150 S90 220 -10 190Z" fill="#D7E9F7"/><rect x="30" y="250" width="120" height="90" rx="14" fill="#DDF2E2"/><rect x="250" y="330" width="110" height="120" rx="14" fill="#DDF2E2"/><path d="M0 300 H390 M0 420 H390 M190 0 V600 M60 230 V600 M300 0 V600" stroke="#fff" stroke-width="12"/><path d="M0 360 L390 280" stroke="#fff" stroke-width="8"/><path d="M118 380 C150 340 220 300 258 230" stroke="${getComputedStyle(document.body).getPropertyValue('--pri')}" stroke-width="3" stroke-dasharray="6 7" fill="none"/>`}
function toggleLoc(){S.loc=!S.loc;save();render();toast(S.loc?'Localização ligada':'Localização pausada')}

/* render geral */
function days(){return Math.max(0,Math.floor((Date.now()-new Date(S.start+'T00:00').getTime())/864e5))}
function setPin(el,name,photo){el.style.backgroundImage=photo?`url(${photo})`:'';el.childNodes.forEach(n=>{if(n.nodeType===3)n.remove()});if(!photo)el.insertBefore(document.createTextNode(ini(name)),el.firstChild)}
const MOODS_OLD=[['Apaixonada(o)','#E6336E'],['Feliz','#F5B529'],['Carente','#F08AB0'],['Com saudade','#8E63E8'],['Animada(o)','#25A35A'],['Tranquila(o)','#64B5F6'],['Cansada(o)','#9C8197'],['Estressada(o)','#E0533D']];
const RX_OLD=['Beijo','Abraço','Cafuné','Te amo','Saudade','Toque'];
const DECKS={'Leve':['Qual tua comida favorita que eu faço?','Que música te lembra a gente?','Qual foi nosso date mais engraçado?','Se a gente fosse viajar amanhã, pra onde?'],'Profundo':['Qual teu maior sonho que ainda não me contou?','O que te faz sentir amado(a) de verdade?','Do que você tem medo no nosso futuro?','Quando você soube que tava apaixonado(a)?'],'Futuro':['Onde você se vê morando daqui 5 anos?','Quer ter pet? Qual?','Como seria nossa casa ideal?','Qual meta de grana a gente devia ter juntos?']};
let qi=0;
function render(){try{render0()}catch(e){window.logErr&&logErr('tela',e)}if(!S.logged||!S.paired)return;
  try{if(window.renderExtra)renderExtra();}catch(e){window.logErr&&logErr('renderExtra',e)}try{if(window.renderExtra2)renderExtra2();}catch(e){window.logErr&&logErr('renderExtra2',e)}}
function render0(){applyTheme();if(!S.logged||!S.paired)return;const d=days();
  $('togDays').textContent=d+' dias';$('labMe').textContent=(S.me||'Você')+' · Em casa · há 1h 23min';$('labThem').textContent=S.themLoc!==false?(S.them+' · Trabalho · há 2h 10min'):(S.them+' · pausou');
  setPin($('pinMe'),S.me,S.photoMe);setPin($('pinThem'),S.them,S.photoThem||'');$('dist').style.display=S.themLoc!==false?'':'none';$('avThem').style.opacity=S.themLoc!==false?1:.45;$('avMe').style.opacity=S.loc?1:.5;
  $('pauseBtn').innerHTML=S.loc?'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#3A2140" stroke-width="2.4" stroke-linecap="round"><path d="M9 6v12M15 6v12"/></svg>':'<svg width="20" height="20" viewBox="0 0 24 24" fill="#C2185B"><path d="M7 5l12 7-12 7z"/></svg>';
  $('hmLbl').textContent='Humor de '+S.them;$('hmVal').textContent='Com saudade';const tp=S.coins||0;$('ptsHome').textContent=tp.toLocaleString('pt-BR')+' moedas';
  $('sleepLine').textContent=S.them+' dormiu 7h10 · acordou 6:42';drawMap();
  // jogos
  // chat
  $('chatName').textContent=S.them;setPin($('chatAv'),S.them,S.photoThem||'');const ms=$('msgs');ms.style.background=S.wallImg?`center/cover url(${S.wallImg})`:S.wall;
  ms.innerHTML=S.msgs.map(m=>`<div class="msg ${m.me?'me':'ot'}" style="${m.me?'background:'+S.bub:''}">${m.aud&&window.audHtml?audHtml(m):m.img?(m.surprise?`<div class="surp" onclick="this.classList.add('open')"><img src="${m.img}"><span>${ic('camera','#fff',28)}<br>Foto surpresa<br>toque pra ver</span></div>`:`<img src="${m.img}">`):esc(m.t)}</div>`).join('');
  const W=['#FFE9F0','#EEE6FF','#E3F5EA','#FFF0D9','#2A2140'],B=['#E6336E','#8E63E8','#1F8F6A','#F08A24','#2B1B2E'];
  $('wallDots').innerHTML=W.map(c=>`<button class="${!S.wallImg&&S.wall===c?'on':''}" style="background:${c}" onclick="S.wall='${c}';S.wallImg='';save();render()"></button>`).join('');
  $('bubDots').innerHTML=B.map(c=>`<button class="${S.bub===c?'on':''}" style="background:${c}" onclick="S.bub='${c}';save();render()"></button>`).join('');
  // nós
  const s=new Date(S.start+'T12:00'),n=new Date();let y=n.getFullYear()-s.getFullYear(),mo=n.getMonth()-s.getMonth(),dd=n.getDate()-s.getDate();if(dd<0){mo--;dd+=new Date(n.getFullYear(),n.getMonth(),0).getDate()}if(mo<0){y--;mo+=12}
  $('sinceTxt').textContent='Juntos desde '+s.toLocaleDateString('pt-BR',{day:'numeric',month:'long',year:'numeric'});$('bigDays').textContent=d.toLocaleString('pt-BR');
  $('ymd').innerHTML=[[y,'anos'],[mo,'meses'],[dd,'dias']].map(([v,l])=>`<div style="background:rgba(255,255,255,.2);border-radius:14px;padding:8px 0"><div style="font-size:18px;font-weight:900">${v}</div><div style="font-size:11px;font-weight:700">${l}</div></div>`).join('');
  const today=new Date();today.setHours(0,0,0,0);
  const ds=S.dates.map((x,i)=>{let dt=new Date(x.d+'T00:00');if(x.r){dt.setFullYear(today.getFullYear());if(dt<today)dt.setFullYear(today.getFullYear()+1)}return {...x,i,dt,left:Math.round((dt-today)/864e5)}}).sort((a,b)=>a.dt-b.dt);
  $('datesList').innerHTML=ds.map(x=>`<div class="card row" style="padding:12px 14px"><div style="width:48px;height:52px;border-radius:14px;background:var(--soft);color:var(--pri2);display:flex;flex-direction:column;align-items:center;justify-content:center;font-weight:900;line-height:1"><span style="font-size:18px">${String(x.dt.getDate()).padStart(2,'0')}</span><span style="font-size:10px">${x.dt.toLocaleDateString('pt-BR',{month:'short'}).replace('.','').toUpperCase()}</span></div><div style="flex:1"><div style="font-size:14px;font-weight:900">${esc(x.n)}</div><div class="mut" style="font-size:12px">${x.left<0?'já passou':x.left===0?'é hoje!':'em '+x.left+' dias'}${x.r?' · todo ano':''}</div></div><button class="back" style="width:36px;height:36px;box-shadow:none;background:none;color:var(--mut2)" onclick="delDate(${x.i})" aria-label="Apagar">✕</button></div>`).join('')||'<div class="mut">Nenhuma data ainda</div>';
  // perfil
  setPin($('pfMe'),S.me,S.photoMe);setPin($('pfThem'),S.them,S.photoThem||'');$('pfNames').textContent=S.me+' & '+S.them;$('pfDays').textContent=d+' dias';$('pfPts').textContent=tp.toLocaleString('pt-BR')+' moedas';$('pfCode').textContent=S.code;
  $('startIn').value=S.start;$('swDark').classList.toggle('on',S.dark);$('themeSel').value=S.theme;$('swLoc').classList.toggle('on',S.loc);
  $('swN1').classList.toggle('on',S.notif.fixa);$('swN2').classList.toggle('on',S.notif.pet);$('swN3').classList.toggle('on',S.notif.humor);
  // pedidos
  $('ptsBig').textContent=tp.toLocaleString('pt-BR');{const n=S.reqs.filter(r=>r.st==='ok').length;$('ptsSplit').innerHTML=n?'<b style="font-size:20px">'+n+'</b><br>'+(n===1?'pedido feito':'pedidos feitos'):''}$('reqLbl').textContent='Pedir pro(a) '+S.them;$('reqPts').textContent=reqPts;
  const sec=(t,arr)=>arr.length?`<h2 style="margin-top:6px">${t}</h2>`+arr.map(r=>`<div class="card row" style="padding:12px 14px"><div style="flex:1"><div style="font-size:14px;font-weight:800">${esc(r.txt)}</div><div class="mut" style="font-size:11px">${r.st==='feito'?(r.from==='me'?S.them+' concluiu':'esperando '+S.them+' confirmar'):r.st==='ok'?'confirmado':'pendente'}</div></div><span class="chip" style="background:var(--lilsoft);color:var(--lil2)">+${reqM(r)}</span>${r.from==='me'&&r.st==='feito'?`<button class="chip" style="border:0;background:#25A35A;color:#fff;padding:9px 10px" onclick="confirmReq(${r.id})">Confirmar</button>`:''}${r.from==='them'&&r.st==='pendente'?`<button class="chip" style="border:0;background:var(--pri);color:#fff;padding:9px 10px" onclick="doneReq(${r.id})">Concluí</button>`:''}</div>`).join(''):'';
  $('reqList').innerHTML=sec('Pra você confirmar',S.reqs.filter(r=>r.from==='me'&&r.st==='feito'))+sec('Pra você fazer',S.reqs.filter(r=>r.from==='them'&&r.st!=='ok'))+sec('Você pediu',S.reqs.filter(r=>r.from==='me'&&r.st==='pendente'))+sec('Concluídos',S.reqs.filter(r=>r.st==='ok').slice(-5));
  // humor
  setPin($('hmAv'),S.them,S.photoThem||'');$('hmThemLbl').textContent=S.them+' está se sentindo';$('rxTitle').textContent='Mandar reação pro(a) '+S.them;
  $('rxLog').innerHTML=S.rx.slice(-4).reverse().map(x=>`<div class="row" style="justify-content:space-between;font-size:13px;font-weight:800"><span>${esc(x.t)}</span><span class="mut">${x.h}</span></div>`).join('')||'<div class="mut" style="font-size:13px">Nada ainda hoje</div>';
  // listas
  if(S.curList>=S.lists.length)S.curList=0;
  $('listTabs').innerHTML=S.lists.map((l,i)=>`<button onclick="S.curList=${i};save();render()" style="height:38px;border-radius:12px;border:0;background:${i===S.curList?'var(--pri)':'var(--card)'};color:${i===S.curList?'#fff':'var(--fg)'};font-size:13px;font-weight:900;padding:0 14px">${esc(l.name)}</button>`).join('')+`<button onclick="newList()" style="height:38px;border-radius:12px;border:2px dashed var(--pri);background:none;color:var(--pri2);font-size:13px;font-weight:900;padding:0 12px">+ Nova lista</button>`;
  const L=S.lists[S.curList];
  if(L){const dn=L.items.filter(x=>x.d).length,pc=L.items.length?Math.round(dn/L.items.length*100):0;
  $('listBody').innerHTML=`<div class="row" style="justify-content:space-between;font-size:13px;font-weight:900"><span>${esc(L.name)}</span><span style="color:var(--pri2)">${dn} de ${L.items.length}</span></div><div style="height:10px;border-radius:5px;background:var(--soft);overflow:hidden"><div style="height:10px;background:var(--pri);width:${pc}%;transition:width .3s"></div></div>`+
  L.items.map((it,i)=>`<div class="li"><input type="checkbox" ${it.d?'checked':''} onchange="togItem(${i})" style="width:22px;height:22px;accent-color:var(--pri)"><span style="flex:1;${it.d?'text-decoration:line-through;color:var(--mut2)':''}">${esc(it.t)}</span><button onclick="delItem(${i})" style="border:0;background:none;color:var(--mut2);font-size:16px" aria-label="Apagar">✕</button></div>`).join('')+
  `<div class="row" style="margin-top:8px"><input class="field" id="newItem" placeholder="Adicionar item..." onkeydown="if(event.key==='Enter')addItem()"><button class="back" style="background:var(--pri);color:#fff;box-shadow:none;border-radius:12px;font-size:22px;font-weight:900" onclick="addItem()">+</button></div><button onclick="delList()" style="border:0;background:none;color:#D23A3A;font-size:12px;font-weight:800;margin-top:8px;align-self:flex-start">Apagar esta lista</button>`}else $('listBody').innerHTML='<div class="mut">Cria tua primeira lista</div>';
  // notifs
  $('nList').innerHTML=[[S.them+' tá com saudade','Humor · agora'],[S.them+' te mandou um abraço','Reações · 10 min'],['Pedidos do pet aparecem aqui','Pet · em breve']].map(([a,b])=>`<div class="li" style="flex-direction:column;align-items:flex-start;gap:2px;padding:8px 0"><span>${esc(a)}</span><span class="mut" style="font-size:11px">${b}</span></div>`).join('');

}
/* ações */
function setMood(i){S.mood=i;save();render();if(S.notif.humor)toast(S.them+' vai saber que você tá '+window.MOODS[i][1].toLowerCase())}
function sendRx(r){const h=new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});S.rx.push({t:r+' enviado pro(a) '+S.them,h});S.rx=S.rx.slice(-20);save();render();toast(r+' enviado')}
let reqPts=50;function stepPts(v){reqPts=Math.max(10,Math.min(100,reqPts+v));render()}
function addReq(){const t=$('reqTxt').value.trim();if(!t){toast('Escreve o pedido');return}const id=Date.now();S.reqs.push({id,txt:t,pts:reqPts,from:'me',st:'pendente'});$('reqTxt').value='';save();render();toast('Pedido enviado pro(a) '+S.them);
  /* só no modo demo: simula o parceiro concluindo */
  if(!window.CLOUD)setTimeout(()=>{const r=S.reqs.find(x=>x.id===id);if(r&&r.st==='pendente'){r.st='feito';save();render();toast(S.them+' concluiu: '+t+' (demo)')}},6000)}
function confirmReq(id){const r=S.reqs.find(x=>x.id===id);if(!r)return;r.st='ok';const m=reqM(r);S.coins=(S.coins||0)+m;save();render();toast('Pedido confirmado! +'+m+' moedas pra vocês')}
/* quanto o pedido vale em moedas (os antigos podiam passar de 100) */
function reqM(r){return Math.max(0,Math.min(100,+r.pts||0))}
function doneReq(id){const r=S.reqs.find(x=>x.id===id);if(!r)return;r.st='feito';save();render();toast('Avisamos '+S.them+' pra confirmar');
  if(!window.CLOUD)setTimeout(()=>{if(r.st==='feito'){r.st='ok';S.coins+=reqM(r);save();render();toast(S.them+' confirmou! +'+reqM(r)+' moedas (demo)')}},5000)}
function sendMsg(){const t=$('msgIn').value.trim();if(!t)return;S.msgs.push({me:true,t,at:Date.now()});$('msgIn').value='';S.msgs=S.msgs.slice(-80);save();render();$('msgs').scrollTop=1e6}
function shrink(file,max,cb){const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);cb(c.toDataURL('image/jpeg',.8))};im.src=r.result};r.readAsDataURL(file)}
function sendImg(inp){const f=inp.files[0];if(!f)return;shrink(f,600,u=>{S.msgs.push({me:true,img:u,at:Date.now()});save();render();$('msgs').scrollTop=1e6});inp.value=''}
function setWallImg(inp){const f=inp.files[0];if(!f)return;shrink(f,900,u=>{S.wallImg=u;save();render()})}
function setPhoto(inp){const f=inp.files[0];if(!f)return;shrink(f,300,u=>{S.photoMe=u;save();render();toast('Foto atualizada')})}
function addDate(){const n=$('dName').value.trim(),d=$('dDate').value;if(!n||!d){toast('Coloca nome e data');return}S.dates.push({n,d,r:$('dRep').classList.contains('on')});$('dName').value='';save();closeModal();render()}
function delDate(i){S.dates.splice(i,1);save();render()}
function newList(){ask('Nome da nova lista',true,n=>{if(!n.trim())return;S.lists.push({name:n.trim(),items:[]});S.curList=S.lists.length-1;save();render()})}
function delList(){ask('Apagar a lista "'+S.lists[S.curList].name+'"?',false,()=>{S.lists.splice(S.curList,1);S.curList=0;save();render()})}
function addItem(){const v=$('newItem').value.trim();if(!v)return;S.lists[S.curList].items.push({t:v,d:false});save();render();$('newItem').focus()}
function togItem(i){const it=S.lists[S.curList].items[i];it.d=!it.d;save();render()}
function delItem(i){S.lists[S.curList].items.splice(i,1);save();render()}
function toggleN(k){S.notif[k]=!S.notif[k];save();render();if(k==='fixa'){S.notif.fixa?Native.notify():Native.clear()}}

/* desenho */
let ctx,pen='#E6336E',drawing=false;
function setupCv(){const c=$('cv'),r=c.getBoundingClientRect(),dpr=window.devicePixelRatio||1;if(c._ok&&c.width===Math.round(r.width*dpr))return;c.width=r.width*dpr;c.height=r.height*dpr;ctx=c.getContext('2d');ctx.scale(dpr,dpr);ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=5;c._ok=true;
  const pos=e=>{const b=c.getBoundingClientRect(),t=e.touches?e.touches[0]:e;return [t.clientX-b.left,t.clientY-b.top]};
  const st=e=>{drawing=true;const [x,y]=pos(e);ctx.beginPath();ctx.moveTo(x,y);e.preventDefault()},mv=e=>{if(!drawing)return;const [x,y]=pos(e);ctx.strokeStyle=pen;ctx.lineTo(x,y);ctx.stroke();e.preventDefault()},en=()=>{if(drawing){drawing=false;window.onStrokeEnd&&onStrokeEnd()}};
  c.addEventListener('touchstart',st);c.addEventListener('touchmove',mv);c.addEventListener('touchend',en);c.addEventListener('mousedown',st);c.addEventListener('mousemove',mv);window.addEventListener('mouseup',en);
  $('pens').innerHTML=['#E6336E','#8E63E8','#25A35A','#F5B529','#1F6FB5','#2B1B2E'].map(cl=>`<button class="${cl===pen?'on':''}" style="background:${cl}" onclick="pen='${cl}';document.querySelectorAll('#pens button').forEach(b=>b.classList.toggle('on',b===this))"></button>`).join('')}
function clearCv(){const c=$('cv');ctx&&ctx.clearRect(0,0,c.width,c.height)}

/* início */
$('myCode').textContent=S.code||'------';
if(!S.logged)show('login');else if(!S.paired){$('myCode').textContent=S.code;show('pair')}else{show('home');if(S.notif.fixa)setTimeout(()=>window.Android&&Native.notify(),800)}
document.addEventListener('click',e=>{if(e.target.closest('#login .btn'))setTimeout(()=>$('myCode').textContent=S.code,50)});
