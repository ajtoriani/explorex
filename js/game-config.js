'use strict';
/* =====================================================================
   CONFIGURAÇÃO DA FASE JOGÁVEL
   Todas as coordenadas estão em "unidades de mundo" (o centro do platô é 0,0).
   Para mudar o cenário, edite os obstáculos, as descobertas, a nave e as moedas aqui.
   ===================================================================== */
const GAME_CONFIG = {
  world:    { a: 1000, b: 700 },          // semi-eixos do platô flutuante
  spawn:    { x: 0, y: 330 },             // onde o explorador chega
  portal:   { x: 0, y: 640 },             // base do portal por onde ele entrou
  /* PONTOS DE DESCOBERTA: cada um abre UMA pergunta do quiz (qIndex = posição em QUIZ_QUESTIONS).
     Podem ser visitados em qualquer ordem. kind define o desenho (js/game-art.js). */
  discoveries: [
    { id: 'd-artefato', qIndex: 0, kind: 'artifact', name: 'Artefato antigo',     x: -640, y: -380, solidR: 34, interactRadius: 105 },
    { id: 'd-terminal', qIndex: 1, kind: 'terminal', name: 'Terminal antigo',     x:  700, y: -330, solidR: 32, interactRadius: 100 },
    { id: 'd-cristal',  qIndex: 2, kind: 'crystal',  name: 'Cristal luminoso',    x: -260, y: -590, solidR: 34, interactRadius: 105 },
    { id: 'd-baliza',   qIndex: 3, kind: 'beacon',   name: 'Baliza de sinal',     x: -500, y:  500, solidR: 24, interactRadius: 100 },
    { id: 'd-sonda',    qIndex: 4, kind: 'probe',    name: 'Sonda de exploração', x:  620, y:  380, solidR: 22, interactRadius: 100 }
  ],
  /* NAVE DA FEFICC: objetivo final. Bloqueada até as 5 descobertas; embarque exige interagir com ela. */
  ship: { x: 40, y: -600, solidR: 80, interactRadius: 150 },
  /* MOEDAS: opcionais, não influenciam o quiz nem a nave. */
  coins: [
    { id: 'c1', x:  620, y: -120 }, { id: 'c2', x:  330, y:  -60 }, { id: 'c3', x:  -90, y: -300 },
    { id: 'c4', x: -420, y: -230 }, { id: 'c5', x:  150, y:  160 }, { id: 'c6', x: -330, y:  400 },
    { id: 'c7', x:  840, y:   40 }, { id: 'c8', x:  420, y: -380 }, { id: 'c9', x: -760, y:   70 },
    { id: 'c10', x: 190, y: -440 }, { id: 'c11', x: 40, y: -470 }
  ],
  coinPickRadius: 46, coinHintRadius: 150,
  astronaut25D: true,                      // false = volta ao astronauta plano (reversível)
  speed: 250,                              // unidades/segundo
  playerRadius: 16,
  /* Obstáculos sólidos (círculos de colisão na base). kind: rock | crystal | crystal-orange */
  obstacles: [
    { kind:'rock', x: 250, y: 300, r: 70 },   { kind:'rock', x:-300, y: 220, r: 60 },
    { kind:'rock', x:-520, y:  60, r: 80 },   { kind:'rock', x:-180, y:-120, r: 50 },
    { kind:'rock', x: 120, y:-260, r: 90 },   { kind:'rock', x: 430, y: -10, r: 60 },
    { kind:'rock', x: 700, y: 220, r: 75 },   { kind:'rock', x: 560, y:-270, r: 55 },
    { kind:'rock', x: 800, y: -60, r: 55 },   { kind:'rock', x:-780, y: 250, r: 60 },
    { kind:'rock', x:-850, y:-120, r: 70 },   { kind:'rock', x:-420, y:-450, r: 65 },
    { kind:'rock', x:-120, y:-520, r: 60 },   { kind:'rock', x: 300, y:-480, r: 70 },
    { kind:'rock', x: 640, y:-430, r: 50 },   { kind:'rock', x:  70, y:  70, r: 45 },
    { kind:'rock', x:-640, y: 430, r: 55 },   { kind:'rock', x: 520, y: 470, r: 60 },
    { kind:'crystal', x: 330, y: 120, r: 24 },        { kind:'crystal', x:-110, y: 330, r: 22 },
    { kind:'crystal', x: 860, y: 120, r: 24 },        { kind:'crystal', x:-300, y:-300, r: 24 },
    { kind:'crystal-orange', x:-700, y:-420, r: 26 }, { kind:'crystal-orange', x:-560, y:-470, r: 24 },
    { kind:'crystal-orange', x:-700, y:-300, r: 22 },
    /* portões e trilhas que levam aos pontos de descoberta (caminhos curtos e passagens estreitas) */
    { kind:'rock', x:-360, y:-560, r: 42 },   { kind:'rock', x:-160, y:-560, r: 42 },
    { kind:'rock', x: 600, y:-390, r: 40 },   { kind:'rock', x: 800, y:-260, r: 40 },
    { kind:'rock', x:-400, y: 570, r: 40 },   { kind:'rock', x: 730, y: 330, r: 40 },
    { kind:'crystal', x:-380, y:-380, r: 22 }, { kind:'crystal', x: 520, y:-300, r: 22 },
    { kind:'crystal-orange', x:-420, y: 330, r: 22 }, { kind:'crystal', x: 520, y: 260, r: 22 }
  ],
  craters: [
    [-380,-120,70],[380,140,90],[-60,420,60],[770,330,60],[-820,20,55],[200,-380,80],[-230,-340,50],[500,-120,45],[-480,330,75],[60,-120,38]
  ],
  timeBeforeHintMs: 22000
};

/* Textos do painel do artefato (próxima etapa: trocar por uma pergunta real) */
const ARTIFACT_PANEL = {
  banner: 'ARTEFATO ENCONTRADO',
  title: 'Uma pergunta aguarda',
  text: 'Este artefato guarda uma pergunta do Explorador de Mundos. Ela será revelada na próxima etapa da missão. Por enquanto, continue explorando.',
  close: 'VOLTAR AO JOGO'
};

