# Meu Tchan · mapa do código

App de casal (Android, WebView). Tudo que é tela fica aqui; a parte nativa (notificação fixa, widgets, localização, sensores, vibração) fica no projeto Android.

## Páginas
- `index.html` · o app (estrutura das telas + estilos). Os scripts carregam **na ordem** listada no fim do arquivo — a ordem importa, porque arquivos mais novos complementam os mais antigos.
- `gacha.html` · gacha, coleção, perfil/cartão (abre dentro do app em quadro próprio).
- `pet.html` · Tchamagotchi (imagens em `sp/`).
- `config.js` · chaves do Firebase. `fontes.css` + `fonts/` · fontes do gacha e do chat. `leaflet/` · biblioteca do mapa.
- `gx/` · imagens paradas das bordas, banners e a folha de ícones do Gatchan. As animações ficam em `an1/` na raiz do repositório (fora da atualização): cada celular baixa uma vez, quando a peça aparece, e guarda.
  - Lote 4 (31/12/2026, web 121): 64 peças + 6 fontes de chat. Listas no `RAW` do `gacha.html`, desenho em `js/gacha/pecas.js` (`ANI`, `TEM`, `IC`, `css4`), fontes `fonts/gx-docinho|feira|gordinha|tinta|bloco|monstrinho.woff2` (Google Fonts, licença OFL). A folha de ícones é `gx/icones-13.webp` (12 x 13 ícones de 144 px). Se o tamanho dela mudar, troque o NOME do arquivo: o WebView guarda a imagem antiga pelo endereço e corta os ícones (aconteceu na web 121).

## js/ (por assunto, na ordem em que carregam)
| Pasta | Arquivo | O que faz |
|---|---|---|
| base | `icones.js` | ícones de traço do app |
| base | `app.js` | núcleo: estado `S`, `save`, `render`, navegação `go`, telas base e ações (humor, reações, chat, listas, pedidos) |
| conteudo | `perguntas.js`, `perguntas-extra.js` | perguntas dos jogos (+18, isto ou aquilo, etc.) |
| telas | `telas-principais.js` | +18, roleta, Nossa História, widgets, humor e reações |
| telas | `sono-missu-desenha-adivinha.js` | tela de sono, calendários, Miss U, Desenha e Adivinha |
| mapa | `lugares.js` | lugares salvos (casa, trabalho…) |
| pet | `pet-e-moedas.js` | moedas do pet, tela do pet, card na tela inicial |
| gacha | `pecas.js` | bordas, banners e ícones em 3D, cores/fontes/balões novos; anima só o que tá na tela (loja, cartão, mapa e chat) |
| mapa | `mapa.js` | mapa real, pins, rótulos, "Ver os dois" |
| vendor | `firebase.js` | Firebase empacotado (gerado, não editar) |
| nuvem | `sincronizacao.js` | login, pareamento, sincronização com mesclagem, localização |
| telas | `historia-missu-desenho.js` | Nossa História (abrir/editar), desenho ao vivo, Miss U |
| base | `sons.js` | sons do app |
| telas | `abas-gacha-sons-bateria.js` | Jogos x Nós, tela de datas, aba do gacha, sons, aviso de bateria |
| jogos | `forca.js` | jogo da forca |
| jogos | `cards-dos-jogos.js` | visual igual dos cards da aba Jogos, status ao vivo, selo "Tua vez", recompensa; atalho "O que rolou" no Início |
| gacha | `integracao-app.js` | fichas, cartão de perfil, efeitos de nome, bateria/rede no perfil |
| deeptalk | `banco-a…d.js`, `gerador.js`, `deeptalk.js` | 26 temas, agenda de 2 Deep Talks/dia, tela passo a passo |
| avisos | `eventos.js` | cada ação vira aviso pro celular do outro |
| gacha | `missoes-contador.js` | conta as ações pras missões de fichas |
| sono | `sono-do-casal.js` | sono pelos sensores, status ao vivo, "Vocês dois", metas, celular na cama |
| nuvem | `fotos-e-backup.js` | fotos fora do estado, exportar/restaurar, aviso de sincronização |
| ajustes | `permissoes-privacidade.js` | grupos de notificação, não perturbe, permissões, privacidade |
| recursos | `batimento-caminho-capsula-foto-retro.js` | batimento, "tô indo aí", contagem, cápsula, foto do dia, retrospectiva |
| ajustes | `organizacao-das-telas.js` | aba Jogos (mais usados), atalhos padronizados, Menu em seções |
| telas | `aba-nos.js` | abas Nós (topo e Um toque de carinho) e Dia a dia (Hoje, Missões e rotina) |
| nuvem | `atualizacao.js` | atualização pela nuvem, versão de cada um, erros e diagnóstico |
| avisos | `o-que-rolou.js` | linha do tempo "O que rolou" |
| gacha | `fichas.js` | aba "Ganhar fichas" (carregado só no `gacha.html`) |

## Regras pra mexer
- Cada arquivo novo entra **depois** dos que ele complementa (ele "embrulha" funções como `render`, `go`, `save`).
- Nada de dado do casal no código: fica tudo na nuvem (Firebase).
- `version.json` é gerado no build (versão do miolo + conferência de cada arquivo).

## Visual novo (redesenho de 16/12)
| pasta | arquivo | o que faz |
|---|---|---|
| visual | `barra-de-abas.js` | abas Mapa · Nós · Dia a dia · Jogos · Chat · Menu (aba ativa com bolinha rosa) |
| visual | `estilo-global.js` | estilo novo em todas as telas (cartões, botões em degrau, voltar em quadradinho) |
| visual | `mapa-novo.js` | mapa em tela cheia, sino "O que rolou", opções, Momentos, batimento em pop-up, faixa "a caminho", aviso do pet |
| visual | `jogos-novo.js` | Desafio do dia, grade "Jogar juntos", Área +18 |
| visual | `chat-novo.js` | topo do chat, balões com horário, cartões de carinho, chips e caixa de mensagem |
| visual | `menu-novo.js` | Menu com perfil no topo e seções em cartões |
| gacha | `visual-novo.js` | gacha e perfil seguindo o tema do app |
- Células 200+ de `faz/food32.png` e a cozinha (`coz`, `coz_bg`, `tops` em `js/sitio/arte.js`; coberturas M484 Games, CC0). Fontes: Free Pixel foods (ghostpixxells, CC0), Cute Food Sprites (cwendeku, CC0), LPC cakes (WhitePaperChan, CC0), Teapot (FSV, CC0), Breakfast Pixel Art (peony, CC-BY 3.0, recolorido), Cute Fantasy (Kenmi).
- `js/telas/hoje-semana-mes.js`: card "Hoje", missão da semana (`S.sem`) e resumo do mês, na aba Dia a dia.
- Publicação: depois de copiar pra `web/`, rodar `webpack.py web` (embute js/css nas páginas) e só então `webver.py`.
- `js/base/digitando.js`: não deixa o redesenho das telas apagar o que a pessoa tá escrevendo (carrega primeiro em todas as páginas).
- `js/base/icones-tchan.js`: ícones próprios (coraçãozinho escondido) e carinhas do humor. Gerado por `/home/claude/icones/aplica.py` a partir de `tabela.py`; usar `MTI.nome`, `mtIco`, `mtEmo(emoji)` e `mtKind(tipo do aviso)`.
- `js/conteudo/area-hot.js`: textos da Área Hot (verdades, desafios e posições). O nome antigo era Área +18.
- `js/visual/chat-novo.js`: o chat tem duas abas, Conversa (mensagens e fotos) e Avisos (o que rolou, com filtro).
- `js/deeptalk/banco-f.js`: perguntas novas e 10 temas (a partir de 24/12/2026), com Você ou Eu e Sim ou Não. `js/deeptalk/match.js`: % de match. A agenda nova fica no fim de `gerador.js`; os dias antigos usam `talksOld`.
- `js/deeptalk/banco-g.js`: reforço do banco pra 2 anos. Conferir repetição com `node t7/ano.js`.
- `js/recursos/cores-desenho.js`: paleta única dos desenhos (casal, Desenha e adivinha, Deep Talk), 38 cores + "Criar cor".
- `js/deeptalk/banco-h.js`: 4 respostas próprias pra cada situação de "como você se sente" e "do que você precisa" (a partir de 26/12/2026). Situação nova nos bancos precisa de uma linha lá; sem ela, usa a lista genérica.
- O banco das Perguntas do dia (`js/conteudo/perguntas*.js`) também entra no Deep Talk, no tema que combina (fim de `gerador.js`). O card Perguntas do dia saiu da aba Jogos (a tela `perguntas` ficou no código, sem atalho).

## Web 59 + APK 1.2.0 (versionCode 37)
- `js/base/icones-novos.js`: ícones potinho, pista, busca, mic, álbum... (entram no MTI)
- `js/telas/missoes.js`: tela única `missoesdia` (dia, semana, casal, secreta); `mtAvisos()` (todos os sinos vão pra Chat > Avisos), `tabTo(id)`, `drMode()` (Adivinha | Quadro do casal)
- `js/gacha/missoes-lista.js`: lista DAY/WEEK usada pelo app e pelo Gatchan. Resgate fica em `S.gx.fm`
- `js/recursos/audio.js`: áudio no chat (`msg.aud`, `msg.dur`) e recado ao acordar (`S.wakeV[uid] = {at,d,u,dur,ok}`)
- `js/visual/chat-busca-album.js`: busca em todas as mensagens e álbum
- `js/recursos/match.js`: `S.mt = {d:{dia:{s,n,t}}, m:{mês}}`; só regrava o dia quando tem mais respostas (senão os dois celulares ficam trocando valor)
- `js/recursos/potinho.js`: `S.pote` (bilhete com texto, foto, áudio, papel, letra, adesivo, "abre quando", reação e resposta), bilhete do dia, livrinho do ano e o que vai pro widget. `js/recursos/potinho-encontro-metas.js`: `S.enc`, `S.metas` (listas com id, mescladas)
- `js/recursos/ha-um-ano.js`: respostas de cada mês em `couples/{cid}/media/mem-AAAA-MM`
- `js/ajustes/widgets.js`: manda `Android.setWidgetData(json)`; prévias em `media/widgets`
- Avisos calmos: `S.calmo` (padrão ligado), `S.resumoH`; no Android em `Extras.java`
- Android: `G.java` (desenho de vidro), `WBase`/`W*.java`, `Cloud.java` (Miss U, carinho e petisco sem abrir o app), `Pet.java` (contas da Lontrinha e da horta), `WData2.java`, `Rec.java`, `Extras.java`
- Trocou um desenho (png)? Dá nome novo ao arquivo: o celular reaproveita a imagem antiga se o nome for igual (foi o caso da capivara, web 61 → `capi_b.png`).
- Tela de entrada (web 64): `#intro` no topo do index.html (fotos, dias juntos) e `js/visual/entrada.js` (decide quando sai: mínimo 1,6 s, máximo 7 s).

## Tchantarola (web 71)
- `js/jogos/tchantarola.js`: jogo de adivinhar a música. Telas `tchan`, `tchanJogo`, `tchanMandar`, `tchanRegras`. O dia vira às 20h de Brasília; dá pra jogar o dia atual e o anterior.
- `js/jogos/tchan-lista.js`: músicas na ordem dos dias. **Nunca mudar a ordem nem apagar linha** (troca a música de todo mundo); música nova só no fim.
- Estado `S.tch` (mesclado): `d[dia][uid] = {x:[{k,txt}],fim}`, `c = [desafios]`, `a[uid] = pontos antigos` (depois de 8 dias cada celular soma os seus em `a` e apaga o detalhe).
- O som é o trecho oficial de 30 s, tocado direto do Deezer (JSONP). Os termos proíbem guardar o áudio: nunca salvar nem pôr no repositório.
- Missões do Tchantarola e da Lontrinha (web 74): `missoes-lista.js` com `de` (data em que entra no sorteio); contadores `tcDia`, `tcMand`, `tcOk`, `lo`; card Hoje usa `tcHoje()`.
- Mini-golfe: `lo/golfe.js` (10 campos × 3 buracos). Mudou um buraco? Rodar `cp lo/golfe.js /tmp/golfe.cjs; node t7/golfe.js` e atualizar `PAR`. Progresso em `S.lontra.games.golf` = `{cp:{c0..c9: estrelas}, um: buracos em um}`.
- Conquistas do Gatchan: lista `ACH` em `js/gacha/fichas.js`; números que já existiam (dias juntos, momentos, nível…) saem de `conq()` em `missoes-contador.js`.
- Bichos do Tchamagotchi: `sp2/*.png` (recorte pixel a pixel da arte original, scripts em `/home/claude/rec`). Dormindo não tem mais contorno: a luzinha atrás é a `luar()` em `pet.html`.
- Reações nas fotos: `js/recursos/reacoes-fotos.js`, estado `S.fotoRx[chave da foto][uid]`. Toda foto aberta por `mtZoom()` ou `phOpen()` ganha a barra se for do chat, Foto do dia, História, treino ou cápsula. Tchamagotchi: carinhas em `FACES`/`mkVars`, sempre pegar pela `cara()`.
- Tchamagotchi vivo: desenhos da tela (fundos, brinquedos, caminhas, cartas) em `js/pet/cenas.js`; passeio, falas, carinho, caminha, jeitinho, diário e os jogos memória/corrida/cabo de guerra dentro do `pet.html` (bloco CENÁRIO...); a ponte com o casal (sono, clima, diário `S.petD`, ao vivo em `couples/<id>/live/pet`) em `js/pet/vida-do-casal.js`. Testes: `t7/vida76.py` (telas) e `t7/vida_live.py` (dois celulares no emulador).
- Tchamagotchi tem 12 linhas (`LINES` em `pet.html`). Bicho novo: PNG em `sp2/`, nome em `LINES`, rosto em `FACES` (olhos, boca), e em `ESQ` se o desenho olha pra esquerda. Recorte das 8 linhas novas: `/home/claude/rec/novo.py` e `rosto.py`; conferir com `t7/rostos.py` e `t7/linhas76.py`.
- Widget do Tchamagotchi: só aceita imagem em dado (`data:`). `puxa()` em `pet.html` lê o PNG e troca o do arquivo. Teste: `t7/widget77.py`.

## Nosso Sítio novo (web 79)
- `fazenda.html` + `js/sitio/`: `dados.js` (plantas, peixes, receitas), `mundo.js` (mapa 46×46), `moveis.js`, `ponte.js` (o que é salvo e a conversa com o app), `epoca.js` (estações e festas), `som.js` (tudo feito na hora, sem arquivo), `casa.js`, `jogo.js`.
- `js/sitio/arte.js` são os desenhos embutidos (a troca de cor das estações lê os pixels, e com arquivo local o Android não deixa). Não editar à mão. Roupas da Lontrinha em `lo/roupa`.
- Estado `S.farm` (mesmo formato de antes): `plots[i]={c,g,t,wu,n,q,am,v,gig}`, `inv`, `home`, `looks`, `an[id]={p,h,pet:{nome:dia}}`, `ped`, `tr` (árvores), `fr` (frutas), `hive`, `moe`, `duo/duoH`, `bil/bilH`, `metas`, `q/qn` (missão). Tempo sempre em horário de verdade.
- Minutos das plantas repetem em `dados.js`, `js/telas/hoje-semana-mes.js` e `Pet.java`.
- `fzSave` leva `b` (base): o app junta em 3 partes com `mtJunta`; `n` volta no `fzState`. `somaFz` existe em `ponte.js` e `sincronizacao.js` e tem que ser igual. `fzVis` avisa que a tela saiu (para o som).
- `sincronizacao.js`: uma gravação por vez em cada campo mesclado e moedas não enviadas não somem quando chega coisa da nuvem.
- Teste no navegador: `fazenda.html?rapido=1&novo=1&hora=10&festa=natal&chuva=1` (o par é simulado). Dois celulares: `t7/sit2.py`.
- Flores e mel (web 80): `S.fl[i]={c,t,h}` (canteiro `FP` em `mundo.js`), `S.hive={p}`, `S.jars[id]={t,lab:{cor,emo,sh,txt},by,at,v?}`; feirinha só no domingo (`?domingo=1` pra testar). Em lote: `lote('plantar'|'regar'|'colher')`. Seta da missão: `setaAte`.
- Letra grande do Android (web 83): `js/base/letra.js` mede o aumento e cria `--lz` e a classe `letra-g`. Conferir layout com `t7/letra.py LARGURA ALTURA 1.3` (abre todas as telas e janelinhas e lista o que espremeu, cortou ou sobrepôs). Regra global em index.html: `:where(.screen,.modal .box,.col)>*{flex-shrink:0}`.
- Aviso da foto do dia vai no ping como `k:'caps', rk:'foto'`: o APK trata `caps` como carinho (toca na hora). `rk` é o tipo de verdade, lido em `sincronizacao.js`.

## Web 86 + APK 1.3.0 (versionCode 38): música que tá tocando
- Android: `MusicWatch.java` (+ `MusicCb.java`) é um NotificationListenerService que só olha o player (MediaSession) de apps da lista `APPS`; não lê notificação. Grava `people/<uid>.music` = `{on,t,a,app,d,p,at,c,fim}` (`c` = capa 144px em base64). Pausa só vira `on:false` depois de 20 s; mínimo de 8 s entre envios. `pMus=false` (Privacidade) grava `{}`.
- App: `js/recursos/musica.js` (pin `musPin`, dados `musDados`, ativação `musTela`). Perfil: `musRow` no `gacha.html`, atualizado pela mensagem `gMus`. `S.themMus`/`S.myMus` vêm de `sincronizacao.js`.
- Sem classe anônima no Java: o d8 daqui quebra.
- Testes: `t7/mus86.py` (dois celulares), `t7/mus86b.py` (telas).

## Web 87: desenhos não perdem o "acertou"
- `sincronizacao.js`: `T0` = hora em que o app abriu. Desenho enviado (`gartic`) só sobe se `id >= T0`; momento da Nossa História só sobe antes da primeira lista chegar (`stOk`) se for novo. Nunca reenviar o que veio do celular ao abrir: apaga o que o outro mudou na nuvem.
- Quem adivinhou devolve o "acertou" se a nuvem voltar pra `aberta`/`expirou` (usa a lista local e os últimos avisos `gRes`). Teste: `t7/des87.py`.
- `musDiag()` (música no "Copiar diagnóstico") e "Lendo agora" na tela da música.

## Web 88: mais palavras e cartas
- `js/conteudo/palavras.js` (`PALAVRAS`): palavras do Desenha & Adivinha e da forca, separadas por `|`. 34 categorias, umas 2500 palavras com as antigas. Só letra, espaço e hífen; sem repetir entre categorias. `gtSorteia(k)` não repete até acabar a categoria (`S.gtU` guarda o NÚMERO da palavra: só acrescentar no fim).
- `js/conteudo/area-hot-2.js`: segunda leva do Verdade ou desafio (77 verdades e 77 desafios por nível no total). Também só acrescentar no fim (`S.vdU`).
- Teste: `t7/pal88.py`.

## Web 89: casa da Lontrinha, status mais rápidos e corrida do Tchamagotchi
- Casa: tudo gerado por `t7/lo2/gera.py` (`moveis.py` = móveis, `papel.py` = paredes e chãos, `kit.py` = pincéis e paletas tiradas dos móveis originais) → `lo/decor2.png` (móveis de número 200 pra cima), `lo/papel.png` (pedaços que se repetem) e `lo/casa-itens.js` (nomes, preços, caixas). Depois de publicado, só acrescentar no FIM, senão o que já foi comprado troca de desenho; imagem mudada = nome de arquivo novo. Três lugares novos na sala: `room.quadro`, `room.canto`, `room.topo` ('' = vazio), sempre em escala 1. Porta com escala `PORTA`. Estilo: 5 a 6 tons por material, luz de cima à esquerda, sombra fria, linha interna escura; muita peça é o desenho original com outra rampa de cor.
- Regra da sala: nada em cima de nada. Quadro e tapeçaria acham lugar sozinhos (`pendurados` em lo/lontra.js); testes `t7/sobrepoe89.py` (pares) e `t7/salas89.py` (40 mil salas cheias). Rodar os dois ao criar item novo.
- Status: `RATE` (lo/lontra.js) = `R8` (js/pet/lontra.js) = Pet.java. Saúde só cai pelas horas em que algo ficou zerado.
- Corrida: `CV`, `CP`, `CG` em pet.html; teste `t7/corrida89.py`. Casa: `t7/casa89.py`, `t7/loja89.py`.

## Web 91 + APK 1.3.1 (versionCode 39): jogos da Lontrinha novos, placar dos dois, avisos em 3 níveis
- Nitidez: `nitido(canvas, w, h)` em lo/lontra.js dá ao canvas um múltiplo inteiro da medida do desenho (sala = 192×160) e a classe `nit` (redução suave). Sem filtro no desenho: é o pixel original.
- Roupas: camadas originais em `t7/lo3/orig`; `t7/lo3/veste2.py` monta `lo/roupa/<nome>-p` (parada), `-t` (triste), `-c` (comendo, 2 camadas), `-v` (carro), já vestidas. O rabo é sempre o do quadro e o sapato fica no chão. Mudou desenho depois de publicado = letra nova no nome.
- Jogos: `lo/jogos.js` (motor de 192 de largura) + `lo/jogos.png` (`t7/lo4/jogos_arte.py`, só acrescentar no fim). `dbg()` de cada jogo existe pros robôs de `t7/robos91.py` (dificuldade e medalhas). Telas: `t7/jogos91.py`, `t7/jogos91b.py`. Golfe continua com as contas em px da tela, só o desenho é em 192.
- Placar: `S.lontra.games[id].p[uid] = {b,m,k,w,n}` (recorde, medalha, semana, melhor da semana, partidas). `loState` leva `id` (uid). Passou o recorde do outro: `loEv` `rec`/`recS` → aviso `recorde`.
- Um contra o outro: `js/pet/duelo.js` (`S.duel`, mesclado) e as cenas `velha2`/`jokenpo2` no `pet.html`. Avisos `duVez` e `duFim`. Teste com dois celulares: `t7/duelo91.py`.
- Avisos: `S.nv[grupo]` = 0 na hora, 1 resumo, 2 só em Avisos (padrões em `GROUPS`, permissoes-privacidade.js) → `nv_<grupo>` no Android (`Extras.nivel`). Tipo novo de aviso: pôr em `groupOfEv` e, se abrir tela própria, em `goOf` (PartnerNotif.java).
- Widget da Lontrinha: ritmo novo (`Pet.java`) e agora com a roupa que ela tá usando.

## Web 92
- **Sincronia** (`js/nuvem/sincronizacao.js`): o que chega do par enquanto o meu envio tá no ar não é mais descartado (`recebeD`, `rele`, prazo de 15 s, junta de novo se falhar). A tela da Lontrinha manda a base `b` no `loSave` e o app junta com `mtM3`. Teste: `t7/falhas92.py 8765`.
- **Ciclo** (`js/recursos/ciclo.js`): duração = mediana dos últimos 6; intervalo de quase 2 ciclos = mês sem registro (`pulos`); `cfg.fixo` fixa a duração; `conta()` mostra a conta aberta. Teste: `t7/ciclo92.py`.
- **Lembrete do anticoncepcional** (`js/recursos/anticoncepcional.js`, cartão dentro do Ciclo, só no celular da dona): liga/desliga, horário, notificação/alarme/os dois, insistir, discreto, marcar que tomou. Quem guarda e toca é o APK 1.3.4+ (`Pilula.java`, `PilulaTela.java`, pontes `pilLer/pilGravar/pilTomei/pilTeste/pilAjuste`); nada vai pra nuvem. Em APK antigo o cartão pede a instalação. Testes: `t7/pilula123.py` e `t7/robo/roda.sh` (Android simulado).
- **Fazenda** (`js/sitio/`): mapa 94 × 46. Da esquerda pra direita: casa e roça, bichos, riacho e lago, vila, loja, oficina, pedreira e bosque.
  - `mundo.js`: `CERC` (um cercado por bicho), `CANT[3]` (horta de baixo, 7 × 4), `MINA` (pedras; a ordem é o que fica salvo em `S.pe`), `FOGO`. Árvore de madeira nova vai SEMPRE no fim (ordem salva em `S.tr`).
  - `jogo.js`: `RACA` (loja de bichos: preço, limite, cores), `S.reb` (comprados), `S.an[id].nm` (nome), `cuidaCerc`, `OFI`/`FEITO` (oficina), `S.ob` (construídos: irrK, coc_X, amp_X, machado, picareta, forno, fogo), `S.cant4`.
  - `dados.js`: 9 plantas novas. Os minutos também estão em `hoje-semana-mes.js` e `Pet.java` (o widget só conta as novas no próximo APK).
  - Desenhos novos: `t7/bichos92.py` acrescenta em `arte.js`. Testes: `t7/uif92.py`, `t7/sit2.py`, mapa inteiro em `t7/mapa_sitio.py`.
  - Filhotes (`FILHO`, `nasce`, `cresceB`, `S.reb[id].fil`, `S.nas`), andar a cavalo (`monta`/`desce`, `eu.cav`, vai pro par em `fzPos.cv`, folhas `mont_1..5`), concurso semanal (`conc()`, `S.conc`, tema e rivais saem do número da semana) e produtos (queijo, manteiga, novelo, manta, travesseiro em `FEITO`). Teste: `t7/vida92.py`.

## Web 93 + APK 1.3.2 (versionCode 40)
- **Encontro surpresa**: `enVigia` (`js/recursos/potinho-encontro-metas.js`) põe a pista em Avisos, mostra na tela e chama `Android.placesChanged()` pro serviço ler na hora. No Android, `Extras.pistas` usa a cópia guardada (`encJ`), anota cada pista avisada em `pistaOk` e avisa também a hora do encontro (vale do APK 1.3.2 em diante; `Android.pistasOk`). Testes: `t7/enc93.py` e `rb` (`mvn -o -q test -Dtest=EncTest`).

## Web 94
- Fazenda: quarto canteiro do começo (`CANT[4]`, obra `cant5`, irrigador `irr4`). `rocaL()` diz em qual roça a pessoa tá e os botões de plantar, regar e colher tudo valem só pra ela, na horta de baixo também. Teste: `t7/horta94.py`.

## Web 95
- **Encontro surpresa** saiu de `potinho-encontro-metas.js` e mora em `js/recursos/encontro.js` (formato do `S.enc` no topo do arquivo). Novo: ideias prontas, contagem, pista na hora (`ex`), pista vista (`vs`), palpites (`pa`), rolou ou não (`fim`), avaliação dos dois (`av`), placar, histórico com detalhe e levar pra Nossa História (`hs`). `enVigia` também pergunta se rolou 2 h depois. Teste: `t7/enc95.py`.

## Web 96
- **Abertura mais rápida**: o guia do Tchamagotchi (dentro do `pet.html`, que carrega junto com o app) só desenha quando aparece (`guiaCanvas`, `data-lz`) e cada imagem redesenha só os quadros dela. Medir: `t7/abre96.py [pasta] [lentidão]` (pacote, com a internet de fora bloqueada).
- Retrospectiva do ano fica até 15 de janeiro (`anoR`).
- **Bateria**: pet e Lontrinha trabalham 1 vez por segundo quando a tela deles tá fechada (`escondido`). Medir: `t7/fundo96.py`. Toques aleatórios e virada do ano: `t7/caos96.py`. Lentidão por tela: `t7/lag96.py`.
- **Regras do Firebase** (27/12/2026): cópia em `android/firestore.rules`. Código de pareamento só abre com `get` (sem listar), quem usa o código só marca `partner` e `coupleId`, e os membros do casal não mudam. Teste: `t7/regras96.py` no emulador.

## Web 97
- **Metas a dois** sem dinheiro: saíram "Economia" e "Viagem" (R$). Só ficam metas de contar (`k: 'outra'`). As antigas em R$ continuam no `S.metas`, escondidas (`LM()` filtra), e também não vão mais pro widget.

## Web 98: móveis retrô, peixes e árvores do sítio
- `js/sitio/moveis-retro.js` (gerado): 128 entradas a mais no `MOV`, todas da folha `rt_mov`. `b` = móvel de origem (as posições de lado e de costas contam como o mesmo móvel), `g` = próxima posição do botão Girar, `fl` = espelhado, `r2` = desenho ligado ou aberto (`i.on` fica salvo; `ABRE` é só um instante), `alt` = altura do tampo. Tipo novo `topo`: enfeite que fica no chão ou em cima de um tampo; anda junto com a mesa (`salvaSel`).
- `casa.js`: `usaRetro` diz o que cada um faz ao tocar. Pisos e paredes novos usam as folhas `rt_fl` e `rt_wl` (o último campo da linha é a folha).
- Lojinha da vila (`TELA.loja`): partes Bichos e Móveis; `movelV` mostra e `compraM` compra (vai pro guardado, coloca em Decorar).
- Peixes: 100, folha `peixes3` (cela de 58). O livro virou `S.livro`; `S.recorde` é apagado e a meta do livro volta pro zero (`completa`). As chaves antigas continuam, então o que tava na mochila vale igual.
- Árvores floridas: folha `arvn`, lista no `mundo.js`, não dão madeira. A ordem das de madeira não mudou.
- Créditos: `TELA.creditos` (A dois > Créditos da arte). O texto do Penzilla é obrigatório; se mudar mais algum desenho dele, tem que entrar na lista.

## Web 99: mapa novo e quintal
- `mundo.js`: mapa em pé, 62 × 78 blocos, casa no meio. Continuam na mesma ordem (é o que fica salvo): `LOTES`, árvores de madeira, frutas, pedras da mina e canteiro de flores. `pl` numa casinha = plaquinha `[nome, meio da porta, altura]`, desenhada por `plaquinha`.
- `quintal.js`: área `QA` que o casal arruma. `S.qt = { it, t, f, b }` (enfeites, chão, cercas, comprados). `quintal0()` é o que vem de graça; `QGRATIS` conta isso como já comprado. As colunas `QA.pa` e `QA.pb` são a passagem e nunca bloqueiam. `qBl` é o que bloqueia o caminho (usado em `livre`). Modo de arrumar: `QE`, classe `quin` no `#hud`.
- `fzPos.v` virou 3: celular com o mapa antigo não mostra o par no lugar errado, só não mostra.
- Mudou posição de alguma coisa? Rodar `t7/tudo99.py` (toca em tudo e confere se dá pra chegar) e `t7/sit99.py` (dois celulares).
- `historia.js` (carrega depois de `jogo.js`): capítulos (`CAP`, `S.hi`), museu (`S.mu`), estufa (`S.est`, 12 vasos), ilha (`S.il`, `navega`, `cruzaMar`), peixão da semana (`S.gg`), presentes e aniversário dos vizinhos (`VZD`, `S.vz`) e evento de fim de semana (`S.ev`). As contagens são guardadas por pessoa e somadas, pra não perder nada quando os dois mexem juntos. `forca()` é a barrinha de tocar rápido. `aberto('museu'|'estufa'|'ilha'|'fogos')` diz se o capítulo já liberou.
- Pra testar: `?evento=pesca|colher|estrela`, `?niver=Tião`, e `t7/hist99.py`, `t7/sit99h.py` (dois celulares).
- Arte nova: `t7/novos/arte99.py`. O mapa e as mudanças em `jogo.js`, `casa.js`, `ponte.js`, `epoca.js` e `som.js` saem de `t7/novos/patch99.py` em cima de `t7/novos/base98`.
- `ponte.js` guarda o que o app manda até `historia.js` chamar `carregou()` (senão os dados podiam chegar antes de o arquivo carregar).

### Telas no celular da Grid (384 de largura, letra 1,1)
- `js/base/letra.js` agora também roda no `gacha.html`. Rótulo com lugar certo (título, número em quadradinho, abas, botões lado a lado) usa `calc(Npx*var(--lz))`; as regras do app principal ficam no `lzCss`. Título comprido ganha a classe `h1l`.
- Gatchan: 3 botões de girar em grade, abas dividem a largura, máquina encolhe (`zoom` em `.stage`) em tela baixa.
- Conferir: `t7/letra2.py 384 1.1` (telas do app), `t7/grid2.py 1.1` (as que faltam e as abas do Gatchan), `t7/letra_jogos.py 1.3` (sítio, lontra, pet).

## Web 100
- Tela do cercado (`TELA.cerc`): `maisH` vende bicho ali mesmo (`verRaca(raça, cercado)`, o Voltar volta pro cercado) e `ninhoT` explica o que falta pro filhote. Teste: `t7/cavalo100.py`.

## Web 101
- `js/sitio/lados.js` (depois de `moveis-retro.js`): lados de todos os móveis da casa (`_l1`, `_l2`, `_l3`; `b` = móvel de origem, `g` = próximo). Usar `baseM(k)` quando comparar chave de móvel.
- Cama de lado: `cama_lado` no bloco `novos101` de `arte.js` (`t7/novos/arte101.py`).
- Quintal: `viraQ` espelha o enfeite, salvo em `S.qt.it[id].v`. Teste: `t7/gira101.py`.

## Cozy Farm (web 102 + APK 1.3.3, versionCode 41)
- A Cozy Farm entrou no lugar do Nosso Sítio: mesmas regras e mesmo `S.farm`, arte nova. `fazenda.html` e `js/sitio/*` são **gerados** por `/home/claude/cozy` (`base/` = web 101 + `remendos/*.py`, `APP=1 python3 monta.py` escreve em `dist/`). Não editar à mão: mudar o remendo e gerar de novo.
- `arte.js`: figuras em dobro. `n@p` = quadros aparados (tabela `PK` em `mundo.js`), `n@neve`, `n@outono`… = versão da estação, `agua@k` = água. `chao.js`: chão de cada estação em 8 pedaços. Tudo já pronto: **não desenhar na tela a partir de canvas** (no Android fica a 2 quadros por segundo); desenho feito por código passa por `fixa()`/`carimbo()`, que viram imagem.
- Estado novo: `looks[nome] = {cz: personagem, ct: cor, ac: acessório}`, `ac = {acessório comprado: 1}`, `pets = {gato|cao: {c, nm, by, at, h, pet, ach, fica}}` (o segundo só depois de 7 dias), `ptv` (convite já mostrado). A pose (sentar, dançar) vai em `fzPos.ps`.
- Arquivos novos: `pets.js` (gato e cachorro) e `vida.js` (vizinhos na rua, sentar, dançar, acessórios, foto).
- `fzFoto {img}`: a foto da fazenda entra como mensagem do chat e aparece no Álbum. Pra copiar a tela, nada pode vir de arquivo solto (o Android bloqueia): por isso o chão é embutido e a roupa da Lontrinha some na foto.
- Se o celular não der conta, `TETO` (nitidez) desce sozinho, até 1.25. **Não limitar os quadros** (tela de 120 Hz): foi isso que deixou a web 102/103 com cara de travada. Web 104 (`remendos/90_suave.py`): água só onde o chão tem buraco (`AGUAQ`), luz da noite por `carimbo('lume…')`, caminho do quintal recortado (`qCx`), peixes só na tela.
- Widget: `G.java` `sitio()` usa `wi/fz_{dia,noite}[_neve].png` (gerados por `cozy/cena_widget.py`). Prévia no app: `media/widgets/cozy*.webp`.
- Teste com dois celulares: `t7/cozy102.py`.

## Web 105
- **Lontrinha viva**: `lo/vida.js` (depois de `lo/lontra.js`). `loVida.passo(t, modo)` devolve a pose e o `drawRoom` desenha; ações em `escolhe()` (andar, pulo, tropeca, danca, gira, borboleta, boceja, espirra, suspiro). Carinhas pintadas por cima do olho (`OLHO` por quadro; `TAPA` = roupas que cobrem o olho). Carinho: +2 de felicidade a cada 5 passadas, até 5 vezes por meia hora (`S.lontra.car`), diário `afago`. `commit(..., {quieto:1})` salva sem refazer a tela.
- **Bicho do Tchamagotchi na fazenda**: `cozy/tcha.js` → `js/sitio/tcha.js`; desenhos `faz/tch/*.webp` feitos por `cozy/tcha_tira.py` (bicho novo no `pet.html` = rodar de novo). O app manda `tc` no `fzState` (vem de `S.petSnap.k/c`); carinho volta por `fzTc` → `petFz` no `pet.html`. Horários iguais aos de `loAqui`.
- **Raras douradas** (`rr_*`): folha `xtra` 12 a 19 pintada em `cozy/remendos/95_ouro.py` a partir de `cozy/ouro/xtra.png`. Mochila: classe `rr`.
- **Sombra dos bichos**: `sombraBic` mede o pé no desenho. **Horta**: terra de cada canteiro numa figura só (`terraC`). Medidor de fluidez em Clima e som.

## Web 106: memória de vídeo da fazenda
- No Android cabe pouca imagem por quadro na placa. Folha grande desenhada por causa de um quadrinho só fazia travar com o zoom afastado (31 a 36 MB por quadro; agora 7 a 10). `cozy/remendos/97_memoria.py`: chão em 64 pedaços (`assado/chao64`, medida múltipla de 16) e `recorta()`, que transforma cada quadro usado numa figurinha (só no canvas `cv`, `g._jogo`).
- Medir MB por quadro e zoom, não só milissegundos: o computador tem memória sobrando e não acusa.

## Visual da Cozy Farm (web 107)
- `cozy/pessoas.py` gera as 24 folhas (12 personagens, com e sem chapéu), os rótulos de cor e os acessórios; `cozy/remendos/98_visual.py` liga no jogo.
- `CZE`: 6 estilos em [masculino, feminino]. Chaves novas: `farmer_f`, `gardener_m`, `shopkeeper_m`, `traveler_f`, `baker_f`, `child_f`.
- `S.looks[nome]`: `cz` quem é, `ct` roupa, `ch` chapéu, `cc` cabelo, `ac` na cabeça ('' = chapéu, 'nada' = sem), `oc` óculos, `oa` cor da armação. Cor antiga em número vira nova por `CTV`.
- As 2 últimas linhas de `acess` são só a armação em branco, pintada por `armacao(cor)`.

## Casa com cômodos e reformas (web 108)
- `js/sitio/comodos.js` + `COM` no começo de `casa.js`: 1 sala, 2 cozinha, 3 quarto, 4 banheiro, 5 hóspedes. `eu.casa` e `ela.casa` guardam o número do cômodo (0 = lá fora); vai em `fzPos.cm`.
- Salvo em `S.home`: a sala é o próprio `S.home` (`items`, `floor`, `wall`); os outros ficam em `S.home.cm[coz|quarto|banho|hosp]`. `ob` = reformas feitas, `of` = reforma de parede desligada, `rt` = coisas de uma vez por dia. Usar `CA()` (cômodo atual) e `todosM()` (móveis da casa toda), nunca `S.home.items` direto.
- `COMP` = preço dos cômodos, `REF` = as 14 reformas (material, moedas, móvel que vem, o que substitui). Efeitos: procurar `obC('` e `foi('`.
- Móvel em cima de móvel: `espalha` empurra até 15 pontos, `conflitos` acha o que sobrou, `cabe` não deixa pôr e `arrumaCasa` conserta ao entrar.
- Arte: `cozy/comodos.py` (`cs_mov`) e `cozy/vizinhos.py` (rodar depois de `gente.py` e `pessoas.py`). Teste com dois celulares: `t7/casa108.py` no emulador.

## Sincronização das moedas com a fazenda (web 109)
- Em `js/nuvem/sincronizacao.js`, tudo de `MERGE` e as moedas sobem na mesma transação, com número em `rv.{uid}`. Snapshot com número menor que o da minha última gravação é ignorado (`confere`), e tentativa que entrou sem resposta é reconhecida (`tent`). Nunca voltar a gravar moeda separada da fazenda: era isso que dava dinheiro infinito.
- O que não subiu fica em `localStorage.mt_falta` e entra de novo ao abrir o app.
- Testes: `t7/dup.py` e `t7/dup2.py` (emulador + `t7/proxy_lento.py`, que atrasa a nuvem).

## Móveis na escala do boneco (web 110)
- `cozy/escala.py` redesenha os móveis retrô (`rt_mov`) e as duas lareiras antigas (`d_Fireplaces`) a partir de `velho/`, já no tamanho certo, e grava `rt_escala.json`; `remendos/99_escala.py` aplica `r`, `r2`, `fw`, `fd` e `alt` em cima de `moveis-retro.js`.
- `cozy/comodos.py`: `TAM` = escala de cada peça das reformas; `cozy/casinha.py`: `ESC`/`ESK` = escala dos móveis da Cozy. Referência (móveis originais): boneco 20 de altura, estante, relógio e piano por volta de 30, geladeira 36.
- Balão da Lontrinha: `assunto()` em `lo/vida.js` puxa uma fala de 24 a 42 s, fica uns 5 s e some; só a volta da viagem fica fixa. Carinho em dupla: Tchamagotchi em `js/pet/vida-do-casal.js` (`live/pet`), Lontrinha em `js/pet/lontra.js` (`live/lontra`) + `dupla()` em `lo/vida.js`; janela de 6 s, +20 a cada 20 min (`S.lontra.dup`), só o celular de uid menor soma (o outro cobre se falhar). Teste: `t7/dupla110.py` no emulador.
- Ordem: `suave.py` -> `escala.py`; `comodos.py` -> `monta.py`. A posição salva na casa não muda.

## Altura dos enfeites de parede (web 111)
- `cozy/remendos/99_parede.py`: em item `kind: 'wall'`, `y` = quantos blocos sobe (negativo) ou desce, em passos de 1/16. 0 = linha de sempre (casas antigas não mudam; versão antiga ignora). `paredeY`, `limP` (teto, viga e rodapé), `naMesmaParede` (dois na mesma coluna só se os desenhos não encostam), `imaP` (alinha com os vizinhos), `sobeP` (botões). Teste: `t7/parede111.py`.

## Web 112: pente fino geral
- **Histórico pra sempre**: `js/nuvem/historico.js`. `hist/<uid>_<ano-mês>` guarda Deep Talk, humor, Miss U, sono e foto do dia de cada um, só somando. Celular novo lê a nuvem antes de mandar a ficha dele (`mtHist.ok()`); o que falta do par é devolvido. Testes: `t7/troca` (em /tmp) e `t7/guardiao112.py`.
- **Guardião**: `js/nuvem/guardiao.js`. Cópia por dia em `copias/<dia>` (14 dias + dia 1º), "Voltar pra um dia anterior", situação no Menu (`mtSync()`), aviso de espaço (`S.gdKB`, teto 1024).
- **Virada**: `js/recursos/virada.js` (`S.vir`, `live/virada`). Relógio de teste: `window.__virAgora`. Teste `t7/virada112.py`.
- **Tratamento**: `js/base/tratamento.js` (`mtG`, observador da tela) e `js/ajustes/tratamento-escolha.js` (`S.gen`/`S.themGen`). Texto novo pode ser escrito com "(a)" que o app acerta. `data-cru` no elemento desliga.
- **Giro grátis do dia** (`gacha.html`, `giro1()`): o primeiro giro de 1 do dia não gasta ficha (`S.free` = data do último); o botão fica verde e volta pra "Girar 1" depois de usado. Teste `t7/gratis125.py`.
- **Mapa das memórias**: `js/recursos/mapa-memorias.js` (`stories[].lu = {la, lo, n}`), tela `memapa`. **Busca geral**: `js/recursos/busca-geral.js`, tela `busca`; tela nova entra na lista `TEL`.
- **Pontos acabaram**: pedido e missão secreta dão moeda (pedido até 100). Ponto que sobrar em `d.pts` vira moeda sozinho (sincronizacao.js).
- **Saíram**: telas `perguntas` e `contagem` (a contagem mora em `datas`; `go()` redireciona as antigas). Retrospectiva aberta até 31/01 (`rvAno()`).
- Nada de nome completo, data de nascimento ou outro dado real nos exemplos: o repositório é público.

## Web 114: sentar, deitar e girar os móveis do pack
- `cozy/senta.py` (rodar depois de `pessoas.py`): quadros novos nas colunas vazias das folhas `p_*`: coluna 6 sentado (linha 0 frente, 1 lado, 2 costas), linha 0 coluna 7 dormindo e coluna 8 sentado piscando. Atualiza `cabecas.json`.
- `cozy/gira.py` (rodar depois de `casinha.py` e `comodos.py`): móveis do Little Clover e das reformas de lado e de costas, folha `gr_mov`. Chaves salvas na casa: `_g1`, `_g2`, `_g3` (não mudar). Comparar móvel sempre com `baseM(k)`.
- `cozy/remendos/99_zgirar.py`: em `lados.js` cada assento tem `ld` (pra onde olha), `as`, `ax`, `br`, `du`; cama tem `cm`. Em `vida.js`, `p.ps = {k:'movel', i: id, q: lugar}`; o lugar na tela sai do móvel, então girar leva a pessoa junto. Vai no `fzPos.ps` (celular antigo só ignora).
- Testes: `t7/senta114.py` (todos os assentos numa folha), `senta114b.py` (toques e girar tudo), `senta114c.py` (dois celulares), `senta114d.py` (três salas de exemplo).

## Lontrinha: comida de graça e gosto da semana (web 115)
- `FOODS` em `lo/lontra.js`: tudo custa 0, menos o remédio (360).
- `gostoDa(semana)` devolve `{am, od}` (ama / enjoou). Sai só da data (semana começa na segunda), então é igual nos dois celulares e nada precisa sincronizar. Não repete em semanas seguidas. Mudou `GCOM`? O sorteio muda.
- `S.lontra.gs = {w, am, od}` = o que o casal já descobriu na semana `w`. Favorita: felicidade +12. Enjoou: barriga 40%, felicidade -4 (`caraEca`, `drawEat(..., gt)`). Diário: `log[].g`. Falas: `falasG`. Comida da Cozy Farm e petisco do widget não entram no gosto.
- Teste: `t7/gosto115.py`.

## Aventura do Tchamagotchi (web 116)
- Arte e textos: `js/pet/aventura-arte.js` (`LUG` lugares, tempos e prêmios; `REL` 20 relíquias; `REC` recados; `HATS` chapéus; `TELA` cada tela; os 5 fundos entram em `PA.BGS` com preço -1). Regra: bloco AVENTURA do `pet.html`. Lado do app: `js/pet/aventura.js` (nuvem, prêmio, avisos, `avHoje`).
- `S.petAv` (mesclado): `cur` = aventura de agora, `rel`, `n`, `sem`, `dia` (uma por dia), `vez` (quem escolheu por último), `ult`. Prêmio e sorte saem do `id`, então os dois celulares fazem a mesma conta (`avPremio`).
- Paradas: escolha em 25%, guardião em 55%. Voltar antes: depois de 30 min, -10%. Lugar abre pelo tamanho do bicho ou com 2 relíquias do anterior (Castelo: 3 da Geleira). Terceira volta sem relíquia garante uma.
- Tempo parado enquanto ele tá fora: `avFora()` no `step()` e `pausa()` pra quem tava com o app fechado (`S.lastT`).
- `sincronizacao.js`: `semAv` (aventura recebida não volta) e `avRepete` (os dois guardando na mesma hora pagam uma vez).
- Ao vivo: `live/pet.<uid>.a` = pontos de cócega. Chapéu: `HATP` no `pet.html`, medido por `t7/chapeu116.py` (bicho novo = rodar de novo; ajuste na mão em `t7/chapeu_aj.json`; conferir todos com `t7/chapeus_todos.py`).
- Testes: `t7/aventura116.py` (telas), `t7/avfluxo116.py` (regra), `t7/avduo116.py` (dois celulares no emulador).

## Tchamagotchi: sincronização entre os dois (web 119)
- Antes: abrir o app (ou voltar do segundo plano) mandava o bicho velho daquele celular com hora nova, e apagava o cuidado do outro. Agora só cuidado de verdade conta.
- `pet.html`, "sincronizar entre os dois": cada `save()` fora do tick compara com `BASE` (`foto()`) e vira registro em `S.ops` (`registra`). `juntaPet(R)` fica com o de cuidado mais novo e soma os registros que faltavam. `S.ep` = vida do bicho. Coisa que acontece nos dois celulares usa id fixo: `save('n'+dia)`.
- Mudou `S` dentro do tempo passando (`step`)? Chame `foto()` depois, senão vira "cuidado".
- `podeMorrer()`: celular parado só decreta a morte depois de confirmar com a nuvem (`petCtx.nv`).
- Teste: `t7/petsync119.py` (dois celulares no emulador).

## Web 120 (31/12/2026)
- `aventura.js` `zera()`: só nesse dia, libera de novo a aventura que saiu antes da correção da 119 (`S.petAv.rz`, `canc`). Pode apagar depois.
- `integracao-app.js`: presente de ano novo, +200 fichas pra cada um até 31/01/2027 (`b200a`).

## Cozy Farm: lugares e coisas a dois (web 126)
- Código em `cozy/nov/`: `lugares.js` (caverna 20, montanha 21, cabaninha 22 em `eu.casa`), `rocanova.js` (ferramentas, preço da semana, adega, barraca, flores cruzadas, insetos, aquário, jornal, pets que ajudam), `adois.js` (motor de minijogo `JG`, constelações, corrida, tesouro, garrafa, cápsula, buquê, bistrô), `historia2.js` (capítulos 7 a 10 e objetos do mapa). Ligação com os arquivos antigos: `remendos/99_zz_nov.py`. Arte: `plantas8.py`, `itens.py`, `caverna.py`, `montanha.py`, nessa ordem.
- Estado novo em `S.farm`: `cv` caverna (`q` pedras do dia, `max`, `bau`, `en` fôlego por pessoa), `fo` fósseis, `mo` montanha, `fe` ferramentas, `ad/adn` adega, `br` barraca, `fx` flor nascendo, `bg` insetos, `jn` jornal, `ct` céu, `co` corrida, `cz` tesouro, `cp` cápsula, `gf` garrafa, `bq` buquê, `bi` bistrô, `vs` quem já abriu a versão nova.
- Celular antigo apaga planta que não conhece e prende `hi.n` em 6. Por isso a parte 2 da história conta em `hi.m` (`nH()` junta os dois) e planta, flor cruzada e inseto novos só entram com `nvPronto()` (os dois já abriram, ou 72 h).
- Foto da cápsula mora dentro do `S.farm` e viaja em toda sincronia: no máximo 280 px e uns 20 KB; das abertas só as 2 últimas guardam a foto.
- Testes: `t7/novid125.py` (regras, 1 celular), `t7/novduo126.py` (dois no emulador), `t7/velho126.py` (um novo e um na versão antiga).

## Cozy Farm: segunda leva a dois (web 126)
- `cozy/nov/festa.js` + arte `nov/festa.py` (rodar por último, depois de `montanha.py`): casamento na praia, cinema, mistério do vale, balão, árvore do casal e festa do pijama. Ligação: `remendos/99_zz_zfesta.py`. O karaokê foi feito e tirado a pedido: não voltar.
- Estado: `cs` casamento (`v` votos, `p` preparativos, `h` cerimônias, `vi` quem viu), `ci` cinema, `ms` mistério (`g` pistas achadas, `r` palpites, `f` resolvido), `bl` balão, `ar` árvore (`n` dias juntos, `u` último dia contado, `f` fitinhas), `pj` pijama (`n[noite].r`).
- Cinema: a fazenda pede `fzCine` e o app responde com até 14 fotos do álbum (`mtFotosNoite`, mesma ordem nos dois). As fotos nunca entram no `S.farm`. Surpresa fechada fica de fora.
- Mistério: o caso sai da semana, igual nos dois. `souA()` (nome em ordem alfabética) decide qual metade das pistas é de quem; sozinho nunca dá pra resolver.
- `ela.jg` diz em qual joguinho o par tá (vem na posição): junta os dois no cinema e no balão. Joguinho com `fundo: 1` desenha a fazenda de verdade por baixo.
- Testes: `t7/festa126.py` e `t7/festaduo126.py`.

## Orla (web 127)
- Mapa com 88 fileiras (eram 82; 88 é o limite dos 64 pedaços de chão). Calçadão e praça do bistrô (y 64 a 69), praia (69 a 75) com altar no fim do caminho e cinema na areia, mar a partir de 74, ilha a partir de 78. Ligação: `cozy/remendos/99_zz_zorla.py`.
- Chão: `cozy/chao_orla.py` (em cima usa `chao_base82`, embaixo pinta de novo, com emenda escondida) e escreve `assado/chao`. Precisa de `mapa.json` exportado do jogo. Teste: `t7/orla127.py`.
- A casinha de biscoito do Natal usa x 44 a 51, y 56 a 64: não pôr construção ali.

## Botões dentro dos joguinhos (web 128)
- `#jgB` tem `pointer-events: none` (pra não roubar o toque do jogo); só `button` e `[onclick]` lá dentro recebem. Testar sempre com toque de verdade: `t7/toque128.py`.
- O balão sai da plataforma da orla (x 7 a 11, y 69), não mais do lado da mina.

## Rastro de luz no menu (web 129)
- `js/visual/barra-de-abas.js`, função `corre(de, pra)`: ao trocar de aba a bolinha vira um cometa num canvas (`#tbLuz`) que existe menos de 1 s e some. Cor do tema (`--pri`) indo pro lilás. Não roda com "reduzir movimento". Teste: `t7/rastro129.py`.
