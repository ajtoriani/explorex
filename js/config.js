'use strict';
/* =====================================================================
   A. CONFIGURAÇÃO DOS MUNDOS
   ---------------------------------------------------------------------
   Cada mundo usa o arquivo indicado em `emblemSrc` (assets/emblems/).
   Para trocar por um emblema oficial, basta substituir o arquivo (SVG ou PNG
   quadrado) mantendo o nome, ou apontar `emblemSrc` para o novo arquivo.
   ===================================================================== */
const WORLDS = [
  { id:'fantasia', name:'Fantasia', banner:'MUNDO FANTASIA', label:'FANTASIA', icon:'sparkle',
    accent:'#ff6a21', rgb:'255 106 33', bnBg:'#f3e2c3', bnFg:'#070b14', emblemSrc:'assets/emblems/fantasia.svg',
    alt:'Emblema do Mundo Fantasia: castelo sobre uma lua laranja',
    hook:'Castelos, magia e criaturas esperam do outro lado.',
    lead:'Onde tudo pode acontecer.',
    message:'Você atravessou o portal e pousou em um reino de torres e feitiços. Cada livro aqui é uma passagem para um lugar que nunca existiu e que parece ter esperado por você.' },
  { id:'nao-ficcao', name:'Não-Ficção', banner:'MUNDO NÃO-FICÇÃO', label:'NÃO-FICÇÃO', icon:'book',
    accent:'#3aa0c4', rgb:'58 160 196', bnBg:'#f3e2c3', bnFg:'#070b14', emblemSrc:'assets/emblems/nao-ficcao.svg',
    alt:'Emblema do Mundo Não-Ficção: planeta com anel sobre um livro aberto',
    hook:'Histórias reais, descobertas e ideias que mudam o olhar.',
    lead:'O real também é uma aventura.',
    message:'Aqui o universo é de verdade, e é imenso. Pessoas, fatos e ideias esperam para serem explorados, um capítulo de cada vez.' },
  { id:'romance', name:'Romance', banner:'MUNDO ROMANCE', label:'ROMANCE', icon:'heart',
    accent:'#ff7a3d', rgb:'255 122 61', bnBg:'#f3e2c3', bnFg:'#070b14', emblemSrc:'assets/emblems/romance.svg',
    alt:'Emblema do Mundo Romance: veleiro laranja diante de uma lua azul, entre nuvens',
    hook:'Encontros, despedidas e emoções que navegam pela noite.',
    lead:'Deixe o vento escolher o rumo.',
    message:'Sob uma lua azul, o veleiro segue sem pressa. Este é o mundo dos encontros inesperados, das cartas guardadas e dos finais que apertam o coração.' },
  { id:'sci-fi', name:'Sci-Fi', banner:'MUNDO SCI-FI', label:'SCI-FI', icon:'atom',
    accent:'#f3e2c3', rgb:'243 226 195', bnBg:'#ff5a24', bnFg:'#070b14', emblemSrc:'assets/emblems/sci-fi.svg',
    alt:'Emblema do Mundo Sci-Fi: planeta com anéis dentro de uma órbita',
    hook:'Planetas, tecnologia e as perguntas do amanhã.',
    lead:'O futuro já tem coordenadas.',
    message:'Naves, máquinas pensantes e mundos além do mapa. Prepare os instrumentos: neste setor, toda história começa com um e se?' },
  { id:'suspense-terror', name:'Suspense/Terror', banner:'SUSPENSE/TERROR', label:'SUSPENSE/TERROR', icon:'eye',
    accent:'#e8431c', rgb:'232 67 28', bnBg:'#f3e2c3', bnFg:'#070b14', emblemSrc:'assets/emblems/suspense-terror.svg',
    alt:'Emblema do Mundo Suspense/Terror: casa assombrada diante de uma lua vermelha',
    hook:'Casas silenciosas, segredos e algo que observa.',
    lead:'Acenda a luz, se tiver coragem.',
    message:'A lua está vermelha e uma janela acabou de acender. Entre devagar: neste mundo, cada página pode esconder algo que sussurra.' }
];
/* Espaços reservados para as próximas versões (renderizados como "em breve") */
const SLOTS = ['Missões','Livros','Desafios','Selos'];

/* =====================================================================
   B. ÍCONES E EMBLEMAS VETORIAIS (substituíveis via emblemSrc)
   ===================================================================== */
const ICONS = {
  sparkle:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z" fill="currentColor"/></svg>',
  book:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5.5q4.5-1.4 9 .8v13q-4.5-2.2-9-.8zM21 5.5q-4.5-1.4-9 .8v13q4.500-2.200 9-.8z" fill="currentColor"/></svg>',
  heart:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z" fill="currentColor"/></svg>',
  atom:'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"><ellipse cx="12" cy="12" rx="10" ry="4"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)"/><circle cx="12" cy="12" r="1.8" fill="currentColor"/></svg>',
  eye:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3.2" fill="currentColor"/></svg>'
};
const CHEV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';

