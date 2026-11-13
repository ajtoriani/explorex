# Explorador de Mundos da FEFICC

Site interativo (HTML + CSS + JavaScript puros, sem dependências nem etapa de build).

## Como abrir
- **Mais simples:** dê dois cliques em `index.html`. Funciona direto no navegador (as fontes e os emblemas já estão na pasta, então não precisa de internet).
- **Servidor local (opcional):** na pasta do projeto, rode `python3 -m http.server 8000` e abra http://localhost:8000
- `versao-arquivo-unico.html` é a mesma experiência em um único arquivo (tudo embutido), útil para enviar ou hospedar rapidamente. Ela é gerada a partir dos arquivos da pasta; **edite sempre os arquivos da pasta**.

## Estrutura
```
index.html                 estrutura das 3 telas (abertura, seleção, painel do mundo)
css/styles.css             todos os estilos (tokens de cor/tipografia no topo)
js/config.js               <- EDITE AQUI: dados dos 5 mundos (nomes, textos, cores, caminho do emblema)
js/art.js                  ilustrações auxiliares da abertura (astronauta, rochas, planetas decorativos)
js/game-config.js          <- EDITE AQUI: cenário da fase (obstáculos, moeda, artefato, textos do painel, QUIZ_QUESTIONS)
js/game.js                 motor da fase jogável (Canvas 2D): movimento, colisões, itens, joystick, painel
js/quiz-config.js          <- EDITE AQUI: perguntas, pontuação, desempate e textos dos resultados do quiz
js/quiz.js                 interface do quiz (uma pergunta por ponto), estado da missão e Passaporte Literário
js/books-config.js          <- EDITE AQUI: os 15 livros (autor, sinopse, capa, link de compra, Instagram); campo null = "Pendente de confirmação"
js/game-art.js             desenho dos 5 pontos de descoberta e da nave da FEFICC (Canvas 2D)
js/astronaut25d.js         astronauta 2.5D pré-renderizado (para voltar ao plano: GAME_CONFIG.astronaut25D = false)
js/app.js                  lógica: animações, layout, transição, navegação
assets/emblems/*.svg       emblemas dos 5 mundos (com animações e textura próprias)
assets/fonts/*.woff2       Anton, Barlow Condensed e Bree Serif (licença OFL)
```

## Trocar um emblema pelo oficial
Substitua o arquivo em `assets/emblems/` mantendo o nome (SVG ou PNG quadrado), ou mude `emblemSrc` do mundo em `js/config.js`. Os emblemas aparecem na abertura, na seleção e no painel do mundo.

## Preparado para as próximas etapas
Em `js/config.js`, `SLOTS` lista as seções futuras (Missões, Livros, Desafios, Selos). Elas aparecem como "em breve" no painel de cada mundo (`#world-slots` em `index.html`). Para adicionar conteúdo por mundo, inclua novos campos em cada item de `WORLDS` e renderize-os em `renderWorld()` (`js/app.js`).

## Navegação
Abertura → botão **Começar a exploração** → seleção → qualquer mundo → **Voltar à seleção**. Também funcionam o botão voltar do navegador, a tecla Esc e links diretos: `#/mundos`, `#/mundo/romance` (ids: `fantasia`, `nao-ficcao`, `romance`, `sci-fi`, `suspense-terror`).

## Fase jogável
"Começar a exploração" leva à fase (`#/jogo`). Controles: **setas ou WASD** para andar, **E / Espaço** (ou o botão que aparece no celular) para interagir, **joystick virtual** no celular. Objetivo: coletar a moeda e encontrar o artefato. O botão **Mundos** do HUD abre a seleção dos cinco mundos; **Portal** volta à abertura; **Esc** fecha o painel ou volta à abertura.
Próxima etapa (quiz): o artefato já chama `Game.onArtifactInteract(artifact, QUIZ_QUESTIONS)`; basta preencher `QUIZ_QUESTIONS` em `js/game-config.js` e abrir a pergunta nesse gancho.
Teste/desenvolvimento: no console, `Game.debug.teleport(x, y)` move o explorador (ex.: perto da moeda em 620,-120 ou do artefato em -640,-320).

## Fase de exploração livre, quiz integrado e nave
Veja js/game-config.js (discoveries, ship, coins) e js/quiz-config.js.

## Livros deste mundo
Cada página de mundo mostra só os seus 3 livros (dados em `js/books-config.js`). Campo ausente (`null`) aparece como "Pendente de confirmação"; botão de compra/Instagram só existe quando há link real. Para completar um livro, preencha os campos no arquivo; nada mais precisa mudar. Capas: `cover` aceita uma URL de imagem (se falhar ao carregar, aparece uma capa tipográfica provisória).

## Base FEFICC, tripulação e convites
- **Base FEFICC** (`#/base`): "Nossa história", "Nossos canais" (site, Instagram, TikTok, canal do WhatsApp) e "Quem embarcou nessa jornada" (AJ, Ana e Thalia). Dados e textos em `js/base.js` (`BASE`). Acesso: botão "BASE FEFICC" na seleção dos mundos, convite em cada livro e convite no Passaporte. O botão Voltar retorna de onde a pessoa veio (mundo, jogo ou seleção).
- **Avatares:** `assets/tripulacao/aj-capita.png`, `ana-consultora.png` e `thalia-curadoria.png` (240x400, PNG com transparência), gerados a partir do astronauta 2.5D do jogo com detalhes de cada integrante. Para trocar por ilustrações finais, substitua os arquivos mantendo o nome.
- **Convites:** componente único `Base.inviteHTML('book' | 'passport')` em `js/base.js`, usado nos 15 cards de livros (`js/app.js`) e no Passaporte (`js/quiz.js`).
- `versao-arquivo-unico.html` embute as capas em JPEG reduzido (360 px) para não pesar; as capas originais em PNG continuam em `assets/capas/`.
