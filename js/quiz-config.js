'use strict';
/* =====================================================================
   QUIZ LITERÁRIO: PERGUNTAS, PONTUAÇÃO E RESULTADOS
   Tudo que é conteúdo ou regra está aqui. Para ajustar o quiz, edite só este arquivo.

   COMO A PONTUAÇÃO FUNCIONA
   - Cada alternativa tem `points`: { idDoMundo: pontos }.
     Padrão do projeto: 2 pontos para o mundo "principal" da alternativa e 1 ponto para um mundo "vizinho".
   - Cada pergunta tem 5 alternativas, uma principal para cada mundo, e a ORDEM em que aparecem
     é a ordem do array (alternada de propósito para nenhum gênero ficar sempre na mesma posição).
   - O resultado soma os pontos das 5 respostas (função quizScore, pura e determinística: mesmas respostas, mesmo resultado).

   DESEMPATE (nesta ordem, sempre igual):
   1. Maior pontuação total.
   2. Mais vezes como escolha principal (alternativas que deram 2 pontos ao mundo).
   3. Mais pontos na pergunta DECISIVA (a marcada com decisive:true, a última).
   4. Ordem fixa de QUIZ_WORLD_ORDER (só chega aqui se os três critérios acima empatarem).
   ===================================================================== */
const QUIZ_WORLD_ORDER = ['fantasia', 'nao-ficcao', 'romance', 'sci-fi', 'suspense-terror'];

const QUIZ_QUESTIONS = [
  { id: 'q1', text: 'Uma tarde livre, uma poltrona confortável e um livro novo. Por onde a sua curiosidade começa?',
    options: [
      { id: 'q1a', text: 'Por um mapa antigo, um reino distante e uma missão quase impossível.',               points: { 'fantasia': 2, 'romance': 1 } },
      { id: 'q1b', text: 'Pela história verdadeira de alguém que mudou o rumo das coisas.',                    points: { 'nao-ficcao': 2, 'sci-fi': 1 } },
      { id: 'q1c', text: 'Por duas pessoas que se encontram quando menos esperam.',                            points: { 'romance': 2, 'fantasia': 1 } },
      { id: 'q1d', text: 'Por uma nave, um sinal vindo do espaço e uma pergunta sobre o amanhã.',              points: { 'sci-fi': 2, 'suspense-terror': 1 } },
      { id: 'q1e', text: 'Por uma casa silenciosa onde alguma coisa não parece certa.',                        points: { 'suspense-terror': 2, 'nao-ficcao': 1 } }
    ] },
  { id: 'q2', text: 'Depois de um dia cansativo, o que mais ajuda você a respirar fundo?',
    options: [
      { id: 'q2a', text: 'Imaginar como o mundo pode ser diferente daqui a cem anos.',                         points: { 'sci-fi': 2, 'fantasia': 1 } },
      { id: 'q2b', text: 'Mergulhar num mistério e deixar o resto do mundo esperar um pouco.',                 points: { 'suspense-terror': 2, 'sci-fi': 1 } },
      { id: 'q2c', text: 'Escapar para um lugar onde quase tudo é possível.',                                  points: { 'fantasia': 2, 'suspense-terror': 1 } },
      { id: 'q2d', text: 'Conversar com alguém que me entende de verdade.',                                    points: { 'romance': 2, 'nao-ficcao': 1 } },
      { id: 'q2e', text: 'Aprender algo novo que faz o mundo parecer mais claro.',                             points: { 'nao-ficcao': 2, 'romance': 1 } }
    ] },
  { id: 'q3', text: 'Você chega a um lugar que nunca viu. O que chama a sua atenção primeiro?',
    options: [
      { id: 'q3a', text: 'Alguém que olha para mim como se já nos conhecêssemos.',                             points: { 'romance': 2, 'suspense-terror': 1 } },
      { id: 'q3b', text: 'Uma portinha pequena que parece levar a outro mundo.',                               points: { 'fantasia': 2, 'sci-fi': 1 } },
      { id: 'q3c', text: 'Uma luz que acende sozinha no fim do corredor.',                                     points: { 'suspense-terror': 2, 'romance': 1 } },
      { id: 'q3d', text: 'Os detalhes da história e das pessoas que já passaram por ali.',                     points: { 'nao-ficcao': 2, 'fantasia': 1 } },
      { id: 'q3e', text: 'Uma tecnologia estranha que ninguém sabe explicar.',                                 points: { 'sci-fi': 2, 'nao-ficcao': 1 } }
    ] },
  { id: 'q4', text: 'Num grupo de amigos, qual é o seu papel nas histórias que vocês contam?',
    options: [
      { id: 'q4a', text: 'Quem sempre sabe uma curiosidade surpreendente.',                                    points: { 'nao-ficcao': 2, 'suspense-terror': 1 } },
      { id: 'q4b', text: 'Quem tem as ideias mais malucas para consertar o mundo.',                            points: { 'sci-fi': 2, 'nao-ficcao': 1 } },
      { id: 'q4c', text: 'Quem escuta, aconselha e guarda os segredos do coração.',                            points: { 'romance': 2, 'sci-fi': 1 } },
      { id: 'q4d', text: 'Quem percebe os detalhes que ninguém mais notou.',                                   points: { 'suspense-terror': 2, 'romance': 1 } },
      { id: 'q4e', text: 'Quem topa qualquer aventura, mesmo sem conhecer as regras.',                         points: { 'fantasia': 2, 'sci-fi': 1 } }
    ] },
  { id: 'q5', decisive: true, text: 'Se a próxima aventura pudesse começar agora mesmo, qual seria a sua escolha?',
    options: [
      { id: 'q5a', text: 'Entrar numa casa antiga e descobrir o segredo que ela guarda.',                      points: { 'suspense-terror': 2, 'fantasia': 1 } },
      { id: 'q5b', text: 'Viver, por um dia, a vida de alguém que fez história.',                              points: { 'nao-ficcao': 2, 'fantasia': 1 } },
      { id: 'q5c', text: 'Atravessar um portal e conhecer um reino mágico.',                                   points: { 'fantasia': 2, 'nao-ficcao': 1 } },
      { id: 'q5d', text: 'Embarcar numa missão rumo a um planeta desconhecido.',                               points: { 'sci-fi': 2, 'romance': 1 } },
      { id: 'q5e', text: 'Ouvir uma declaração inesperada sob a luz da lua.',                                  points: { 'romance': 2, 'suspense-terror': 1 } }
    ] }
];

/* Textos do resultado/Passaporte. `genre` é o nome literário; o nome do mundo vem de WORLDS (config.js). */
const QUIZ_RESULTS = {
  'fantasia': { genre: 'Fantasia',
    profile: 'Você enxerga portas onde os outros veem paredes. Gosta de mapas, de criaturas improváveis e de heróis que descobrem a própria força pelo caminho. Para você, ler é atravessar um portal.' },
  'nao-ficcao': { genre: 'Não Ficção',
    profile: 'Você tem faro para as boas perguntas e prazer em descobrir como as coisas realmente aconteceram. Biografias, ideias e histórias verdadeiras alimentam a sua curiosidade. Ler é abrir uma janela para o mundo real.' },
  'romance': { genre: 'Romance',
    profile: 'Você presta atenção nas pessoas: nos olhares, nas pausas e no que fica por dizer. Gosta de histórias que aproximam, emocionam e deixam o coração mais cheio. Ler é encontrar alguém no meio do caminho.' },
  'sci-fi': { genre: 'Ficção Científica',
    profile: 'Você olha para o futuro com um sorriso e uma pergunta: e se? Naves, tecnologia e possibilidades da humanidade fazem a sua imaginação decolar. Ler é explorar o que ainda não existe.' },
  'suspense-terror': { genre: 'Suspense/Terror',
    profile: 'Você nota o detalhe fora do lugar e quer saber o que ele esconde. Mistérios, segredos e um friozinho na espinha são o seu combustível. Ler é acender a luz do corredor e seguir em frente.' }
};

/* ---------------------------------------------------------------------
   Cálculo do resultado (função pura).
   answers: array de 5 posições; cada uma é o índice da alternativa escolhida (0..4) ou null.
   Retorna { complete, totals, primaries, decisive, ranking, winner, second, tiedTop, decidedBy }.
   --------------------------------------------------------------------- */
function quizScore(answers, questions = QUIZ_QUESTIONS, order = QUIZ_WORLD_ORDER){
  const totals = {}, primaries = {}, decisive = {};
  order.forEach(w => { totals[w] = 0; primaries[w] = 0; decisive[w] = 0; });
  let complete = true;
  questions.forEach((q, qi) => {
    const a = answers[qi];
    if (a === null || a === undefined || !q.options[a]){ complete = false; return; }
    const pts = q.options[a].points;
    for (const w in pts){
      totals[w] += pts[w];
      if (pts[w] === 2) primaries[w] += 1;
      if (q.decisive) decisive[w] += pts[w];
    }
  });
  const ranking = [...order].sort((x, y) =>
    (totals[y] - totals[x]) || (primaries[y] - primaries[x]) || (decisive[y] - decisive[x]) || (order.indexOf(x) - order.indexOf(y)));
  const top = ranking[0];
  const tiedTop = order.filter(w => totals[w] === totals[top]);
  let decidedBy = 'total';
  if (tiedTop.length > 1){
    const t2 = tiedTop.filter(w => primaries[w] === primaries[top]);
    if (t2.length === 1) decidedBy = 'principais';
    else { const t3 = t2.filter(w => decisive[w] === decisive[top]); decidedBy = t3.length === 1 ? 'decisiva' : 'ordem-fixa'; }
  }
  return { complete, totals, primaries, decisive, ranking, winner: top, second: ranking[1], tiedTop, decidedBy };
}
