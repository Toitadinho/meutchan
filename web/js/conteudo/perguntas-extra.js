(function () {
const memorias = `Qual é a tua lembrança mais antiga?
Qual foi o dia mais feliz da tua infância?
Qual professor(a) te marcou e por quê?
Qual foi tua primeira paixonite?
Qual brincadeira de rua você mais curtia?
Que cheiro te leva de volta pra infância?
Qual foi o primeiro dinheiro que você ganhou?
O que você fazia nas férias quando era criança?
Qual era teu lanche favorito na escola?
Qual foi a maior arte que você aprontou criança?
Que apelido você tinha na escola?
Qual foi tua primeira viagem sem os pais?
Qual música marcou tua adolescência?
Qual foi teu primeiro emprego?
Que roupa você amava na adolescência?
Qual foi o melhor presente de Natal que você ganhou?
Qual foi teu primeiro animal de estimação?
Que lugar da tua infância você queria revisitar?
Qual foi teu primeiro ídolo?
Qual foi a festa mais marcante que você já foi?
Que conselho de avô ou avó você nunca esqueceu?
Qual foi tua primeira grande conquista?
Qual foi teu primeiro show ou evento grande?
Que filme te deu medo quando criança?
Qual foi a primeira vez que você se sentiu adulto(a)?
Qual foi o pior castigo que você já levou?
Qual era tua matéria favorita na escola?
Que amigo de infância você ainda lembra com carinho?
Qual foi teu primeiro celular e o que você fazia nele?
Que lembrança nossa do primeiro mês você mais revisita?
Qual foi o primeiro presente que você me deu?
O que você vestia no nosso primeiro encontro?
Qual foi o primeiro lugar que a gente foi junto?
Qual foi a primeira mensagem que você me mandou?
Qual foi a primeira vez que você me apresentou pra alguém?
Qual foi a primeira viagem da gente?
Qual foi o primeiro filme que vimos no cinema juntos?
Qual foi a primeira comida que eu cozinhei pra você?
Qual foi a primeira vez que você dormiu na minha casa?
Que dia nosso você reviveria só pela comida?
Qual foi o nosso momento mais desastrado?
Qual foi o dia em que você mais riu comigo?
Qual foi a primeira foto que a gente tirou juntos?
Qual foi a primeira briga boba que a gente teve?
Qual foi o primeiro "eu te amo" por mensagem?
Qual foi o melhor beijo de chuva que a gente teve?
Qual foi a música da nossa primeira viagem?
Qual foi a primeira vez que você sentiu ciúme de mim?
Qual foi o dia em que você mais sentiu orgulho de estar comigo?
Qual memória nossa você contaria num brinde?`.split('\n');

const hipotetico = `Se você pudesse morar em qualquer época, qual seria?
Se você tivesse um dia sem regras, o que faria?
Se você pudesse aprender qualquer coisa num estalo, o que seria?
Se a gente ganhasse uma viagem de 1 mês, pra onde iria?
Se você tivesse que mudar de profissão amanhã, qual escolheria?
Se você pudesse ter um animal falante, qual seria?
Se você pudesse apagar uma invenção do mundo, qual seria?
Se você pudesse reviver um ano da tua vida, qual seria?
Se você fosse prefeito(a) da cidade, o que mudaria primeiro?
Se você pudesse jantar com teu eu de 15 anos, o que diria?
Se a gente fosse morar num barco, qual seria a primeira parada?
Se você pudesse ganhar um prêmio, qual seria?
Se a gente tivesse uma loja, o que venderia?
Se você pudesse escolher teu próprio apelido, qual seria?
Se você virasse um personagem de série, qual seria?
Se a gente tivesse um restaurante, qual seria o prato principal?
Se você pudesse falar com animais, com qual conversaria primeiro?
Se você pudesse congelar o tempo por 1 hora, o que faria?
Se você só pudesse ouvir um álbum pra sempre, qual seria?
Se você pudesse morar dentro de um filme, qual seria?
Se você pudesse escolher onde a gente acordasse amanhã, onde seria?
Se você tivesse uma máquina do tempo por um dia, pra onde iria?
Se a gente fosse famoso(a), por que seria?
Se você ganhasse uma casa em qualquer lugar do mundo, onde seria?
Se você pudesse trocar de talento comigo, qual pegaria?
Se você pudesse escrever um livro, sobre o que seria?
Se você só pudesse comer uma cor de comida, qual seria?
Se a gente fosse super-heróis, quais seriam nossos poderes?
Se você pudesse desaparecer por uma semana, pra onde iria?
Se você tivesse que dar uma palestra, sobre qual assunto seria?
Se você pudesse ver um evento histórico ao vivo, qual seria?
Se a gente tivesse uma banda, quem tocaria o quê?
Se você pudesse resolver um problema do mundo, qual seria?
Se você pudesse ter qualquer carro, qual escolheria?
Se você pudesse viver em qualquer cidade do Brasil, qual seria?
Se você pudesse ter uma conversa com qualquer artista, quem seria?
Se a gente pudesse repetir um único dia juntos, qual seria?
Se você pudesse acordar fluente em uma língua, qual seria?
Se você tivesse um jardim enorme, o que plantaria?
Se você fosse um cheiro, qual seria?
Se você pudesse ter um robô em casa, o que ele faria?
Se você pudesse criar um feriado, como ele seria?
Se você recebesse uma carta do futuro, o que queria que dissesse?
Se você pudesse ter qualquer vista da janela, qual seria?
Se a gente fosse animais, que dupla seríamos?
Se você pudesse ser especialista em algo, o que escolheria?
Se você pudesse morar num hotel, qual seria?
Se você pudesse ser criança por um dia, o que faria?
Se você pudesse mudar teu nome, qual seria?
Se você pudesse adotar qualquer hábito sem esforço, qual seria?`.split('\n');

const rotina = `Qual é a parte mais gostosa da tua manhã?
O que não pode faltar no teu café da manhã?
Qual o melhor jeito de terminar o dia?
Que hábito novo você quer começar esse mês?
O que mais te cansa na semana?
Qual é teu ritual antes de dormir?
Que tarefa de casa você até gosta de fazer?
Que tarefa de casa você odeia?
Qual momento do dia você mais pensa em mim?
Como seria uma segunda-feira perfeita?
Qual é teu lanche da tarde ideal?
Que música você escuta pra se animar de manhã?
O que te ajuda a desligar do trabalho?
Qual é o teu app de música ou vídeo favorito agora?
Qual é tua série do momento?
Que coisa você faz todo dia sem perceber?
Quantas horas de sono te deixam bem de verdade?
Que bebida te acompanha no dia a dia?
O que você mais gosta no nosso fim de noite?
Que coisa pequena eu posso fazer pra melhorar teu dia?
Como você gosta de ser acordado(a)?
Que horário você é mais produtivo(a)?
Qual é teu cantinho favorito pra relaxar?
O que você faz quando tá entediado(a)?
Qual foi a melhor coisa que aconteceu essa semana?
Qual foi a pior coisa que aconteceu essa semana?
O que você quer fazer nesse fim de semana?
Que comida a gente devia fazer mais em casa?
Qual o teu jeito favorito de se exercitar?
Que mania de limpeza você tem?
Qual é o teu cheiro de casa favorito?
Que série a gente devia ver toda semana juntos?
O que te deixa mais calmo(a) depois de um dia difícil?
Qual é a tua hora sagrada do dia?
Que coisa da rotina você mudaria se pudesse?
O que você gosta de ouvir no caminho pro trabalho ou estudo?
Qual é teu prato rápido de dia corrido?
Quantas vezes por dia você pensa no que vai comer?
Que coisa você sempre esquece de fazer?
Que lembrete você precisaria todo dia?
Como você prefere passar um domingo chuvoso?
O que você faz quando não consegue dormir?
Qual é teu jeito de se arrumar quando tá com pressa?
Que coisa você faz que te deixa orgulhoso(a) da tua rotina?
O que a gente podia fazer juntos toda semana?
Que horário você mais sente saudade de mim?
Que mensagem minha você gosta de receber durante o dia?
Qual é o teu ritual de sexta à noite?
O que você faz primeiro ao chegar em casa?
Qual a melhor parte de dormir juntinho?`.split('\n');

const valores = `O que é mais importante numa amizade pra você?
O que você nunca faria por dinheiro?
O que significa ser uma boa pessoa pra você?
Qual causa social mais te toca?
O que você acha que o mundo precisa mais hoje?
Como você define respeito numa relação?
O que você ensinaria pra um filho ou filha antes de tudo?
Qual é tua opinião sobre mentirinhas boas?
O que é liberdade pra você?
O que te faz confiar em alguém?
Como você lida quando alguém te decepciona?
O que você valoriza mais: tempo ou dinheiro?
Qual é teu jeito de ajudar os outros?
O que você acha de dividir tudo meio a meio no casal?
O que é ser parceiro(a) de verdade?
Que tipo de pessoa te inspira?
O que você não tolera numa pessoa?
Qual qualidade você mais admira nos outros?
Como você quer que nossas famílias se relacionem?
O que significa compromisso pra você?
Qual a importância da espiritualidade pra você?
O que você acha de ter amigos do sexo oposto num relacionamento?
O que é privacidade num casal pra você?
Como você lida com críticas?
O que você acha que nunca deve ser dito numa briga?
O que te faz sentir que tua vida tem propósito?
Qual é o teu jeito de lidar com o fracasso?
O que é luxo pra você?
O que você acha mais importante: ter razão ou ter paz?
Como você quer cuidar dos teus pais quando eles envelhecerem?
O que significa gratidão no teu dia a dia?
Qual é o teu limite de trabalho e descanso?
O que você acha de pedir ajuda?
Como você sabe que tomou uma boa decisão?
Que tipo de exemplo você quer ser pros outros?
O que você acha que faz um relacionamento durar?
O que é generosidade pra você?
Como você acha que a gente deve lidar com dinheiro juntos?
Que coisas você acha que não precisam ser compartilhadas no casal?
O que você acha de recomeçar do zero?
Como você lida com a saudade?
O que é coragem pra você?
O que é paz pra você?
Que tipo de legado você quer deixar?
Qual é a tua visão sobre casamento?
O que você acha que nunca vai mudar em você?
Como você quer que a gente trate um ao outro quando estiver bravo?
O que você acha mais bonito numa pessoa?
O que é cuidado pra você?
O que você acha que o amor não é?`.split('\n');

const casal2 = `Que mania minha você nunca quer que eu perca?
O que eu faço que te deixa com vontade de me beijar?
Qual foi o momento em que você se sentiu mais escolhido(a) por mim?
Que lugar você quer que seja só nosso?
O que você acha que a gente faz de mais romântico sem perceber?
Qual o melhor jeito de eu te pedir desculpa?
O que você acha que eu devia saber sobre teu dia de hoje?
Que coisa você quer que a gente tente esse mês?
Que tipo de surpresa você nunca esperaria de mim?
Qual foi a última vez que você me achou lindo(a) do nada?
Que frase minha você repete por aí?
O que você sente quando eu falo de futuro?
Que parte do teu corpo você mais gosta que eu toque (sem malícia)?
Qual foi o melhor conselho que eu já te dei?
Em que eu mudei desde que a gente começou?
Em que você mudou desde que a gente começou?
Qual é o nosso maior inside joke?
O que você quer que eu lembre quando a gente brigar?
Qual foi a coisa mais fofa que eu já disse dormindo?
O que você faria se eu sumisse por um dia sem avisar?
Qual parte do meu dia você queria acompanhar mais?
O que você acha que eu escondo quando tô triste?
Que tipo de mensagem minha te tranquiliza?
O que você acha que eu mais preciso ouvir agora?
Qual a coisa mais corajosa que você fez por nós?
Que tradição de família minha você adotaria?
Qual teu momento favorito de um feriado nosso?
O que eu faço melhor do que ninguém?
Que foto minha você mais gosta e por quê?
Qual seria o título da nossa música?
Que coisa você ainda tem vergonha de me pedir?
O que você acha mais sexy em mim que não é físico?
Qual foi a vez que eu te defendi e você nunca esqueceu?
O que você acha que a gente ensina um pro outro?
O que você acha que eu penso quando olho pra você?
Que coisa nossa você nunca contou pra ninguém?
Qual o melhor dia pra gente comemorar mesmo sem motivo?
Que coisa você queria que eu notasse mais?
O que você acha que a gente faria se tivesse se conhecido criança?
Como você acha que a gente se descreveria daqui 30 anos?
Qual é o nosso combinado mais importante?
Que cheiro meu ficou na tua memória?
Qual é a coisa que eu faço que te deixa em casa?
Que mensagem minha você relê quando tá com saudade?
Qual a coisa mais especial que eu já fiz por você sem você pedir?
O que você acha que eu amo em mim que você também ama?
Que coisa minha você defenderia pra qualquer um?
Que manhã nossa você guardaria num potinho?
Como você acha que eu demonstro saudade?
O que te faz ter vontade de envelhecer comigo?`.split('\n');

const add = (arr, c) => arr.forEach(t => { t = t.trim(); if (t) window.PERGUNTAS.push({ t, c }); });
add(memorias, 'Memórias'); add(hipotetico, 'E se...'); add(rotina, 'Rotina'); add(valores, 'Valores'); add(casal2, 'Nós dois');
})();
