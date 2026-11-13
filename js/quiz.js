'use strict';
/* =====================================================================
   QUIZ LITERÁRIO INTEGRADO À EXPLORAÇÃO
   Conteúdo e regras de pontuação: js/quiz-config.js (inalterado). Aqui só há a interface e o estado.
   - Cada ponto de descoberta do mapa abre UMA pergunta (pt.qIndex). Ordem livre.
   - Cada pergunta é respondida UMA vez (a resposta fica travada): revisitar mostra "concluída" e
     não altera pontuação nem resultado.
   - O resultado vem só das 5 respostas (quizScore). Moedas não entram na conta.
   - O resultado só é revelado depois que o jogador embarca na nave (Game.onBoardingDone).
   - Fechar o painel (X, "Agora não", Esc) mantém o progresso; clique fora NÃO fecha.
   ===================================================================== */
const Quiz = (() => {
  const Q = QUIZ_QUESTIONS, N = Q.length;
  const $ = (s, r = document) => r.querySelector(s);
  const root = $('#quiz'), stage = $('#quiz-stage'), prog = $('#quiz-prog'), live = $('#quiz-live'), xBtn = $('#quiz-x'), kicker = $('#quiz-kicker'), passBtn = $('#g-passport');
  const st = { answers: Array(N).fill(null), draft: Array(N).fill(null), view: null, qi: 0, result: null, missionDone: false };
  let active = false, openedAt = 0, redoArmed = 0;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]));
  const world = id => WORLDS.find(w => w.id === id);
  const count = () => st.answers.filter(a => a !== null).length;
  const say = m => { live.textContent = ''; setTimeout(() => { live.textContent = m; }, 30); };
  const focusTitle = () => { const t = $('#quiz-title'); if (t) t.focus({ preventScroll: true }); };

  /* ---------- progresso: 5 marcas (concluída / atual / pendente), só informativas ---------- */
  function renderProgress(cur){
    if (st.view === 'reveal' || st.view === 'passport'){ prog.hidden = true; return; }
    prog.hidden = false;
    // 5 marcadores SEM números (a ordem é livre): contorno = pendente; creme cheio = pergunta aberta;
    // azul-petróleo com check = concluída (se a aberta já estiver concluída: creme com check escuro).
    const CHECK = '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M3 8.5l3.2 3.2L13 5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    prog.innerHTML = '<ol class="quiz__dots" aria-label="Progresso das descobertas">' + Q.map((q, i) => {
      const done = st.answers[i] !== null, here = i === cur;
      return `<li aria-label="${here ? 'Esta pergunta, ' : ''}${done ? 'concluída' : 'pendente'}"><span class="dot${done ? ' done' : ''}${here ? ' cur' : ''}" aria-hidden="true">${done ? CHECK : ''}</span></li>`;
    }).join('') + `</ol><p class="quiz__count">Descobertas ${count()} de ${N}</p>`;
  }

  /* ---------- uma pergunta (ponto pendente) ---------- */
  function renderQuestion(pt){
    const qi = pt.qIndex, q = Q[qi], sel = st.draft[qi];
    st.view = 'question'; st.qi = qi; kicker.textContent = pt.name.toUpperCase(); renderProgress(qi);
    stage.innerHTML = `
      <fieldset class="quiz__q">
        <legend id="quiz-title" tabindex="-1">${esc(q.text)}</legend>
        <div class="quiz__opts">${q.options.map((o, i) => `
          <label class="opt"><input type="radio" name="quiz-q" value="${i}" ${sel === i ? 'checked' : ''}><span class="opt__mark" aria-hidden="true"></span><span class="opt__txt">${esc(o.text)}</span></label>`).join('')}
        </div>
      </fieldset>
      <p class="quiz__hint" id="quiz-hint">${sel === null ? 'Escolha uma resposta. Não existe resposta certa: depois de confirmar, ela fica registrada.' : 'Quando estiver pronto, confirme a resposta.'}</p>
      <div class="quiz__nav">
        <button type="button" class="btn btn--line" id="quiz-later">AGORA NÃO</button>
        <button type="button" class="btn btn--solid" id="quiz-ok" ${sel === null ? 'disabled' : ''}>CONFIRMAR RESPOSTA</button>
      </div>`;
    say(`${pt.name}. Descoberta ${count() + 1} de ${N}. ${q.text}`);
    const r = stage.querySelector('input:checked') || stage.querySelector('input'); if (r) r.focus({ preventScroll: true });
  }
  function choose(i){
    st.draft[st.qi] = i;                                   // rascunho: ainda NÃO vale pontos
    $('#quiz-ok').disabled = false; $('#quiz-hint').textContent = 'Quando estiver pronto, confirme a resposta.'; say('Alternativa selecionada.');
  }
  function confirmAnswer(){
    const qi = st.qi;
    if (st.draft[qi] === null || st.answers[qi] !== null) return;     // sem resposta, ou já respondida: não conta de novo
    st.answers[qi] = st.draft[qi]; st.result = null;
    Game.refreshHud(); renderConfirm(qi);
  }
  function renderConfirm(qi){
    st.view = 'confirm'; renderProgress(qi); const n = count();
    const msg = n >= N ? 'As cinco descobertas estão completas. A nave da FEFICC foi liberada: volte até ela para embarcar.' : `Continue explorando: ${N - n === 1 ? 'falta 1 descoberta' : 'faltam ' + (N - n) + ' descobertas'}.`;
    stage.innerHTML = `
      <div class="confirm">
        <svg class="confirm__badge" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="29" fill="#144560" stroke="#f3e2c3" stroke-width="3"/><path d="M18 33l9 9 19-20" fill="none" stroke="#f3e2c3" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>
        <h3 id="quiz-title" tabindex="-1" class="confirm__title">Descoberta registrada</h3>
        <p class="confirm__big">${n} de ${N}</p>
        <p class="confirm__txt">${esc(msg)}</p>
      </div>
      <div class="quiz__nav quiz__nav--col"><button type="button" class="btn btn--solid" id="quiz-back2game">VOLTAR À EXPLORAÇÃO</button></div>`;
    say(`Descoberta registrada. ${n} de ${N}. ${msg}`);
    const b = $('#quiz-back2game'); if (b) b.focus({ preventScroll: true });
  }
  /* ---------- ponto já concluído: só informa; nunca soma pontos ---------- */
  function renderDone(pt){
    const qi = pt.qIndex, q = Q[qi];
    st.view = 'done'; st.qi = qi; kicker.textContent = pt.name.toUpperCase(); renderProgress(qi);
    stage.innerHTML = `
      <div class="confirm">
        <svg class="confirm__badge" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="29" fill="#144560" stroke="#f3e2c3" stroke-width="3"/><path d="M18 33l9 9 19-20" fill="none" stroke="#f3e2c3" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>
        <h3 id="quiz-title" tabindex="-1" class="confirm__title">Descoberta já concluída</h3>
        <p class="confirm__txt">${esc(q.text)}</p>
        <p class="confirm__ans"><span>Sua resposta</span>${esc(q.options[st.answers[qi]].text)}</p>
        <p class="confirm__note">Esta resposta já está registrada. Ela não pode ser repetida e não muda o seu resultado.</p>
      </div>
      <div class="quiz__nav quiz__nav--col"><button type="button" class="btn btn--solid" id="quiz-back2game">VOLTAR À EXPLORAÇÃO</button></div>`;
    say('Descoberta já concluída.'); const b = $('#quiz-back2game'); if (b) b.focus({ preventScroll: true });
  }

  /* ---------- missão concluída, resultado e passaporte ---------- */
  function renderMission(){
    st.view = 'mission'; kicker.textContent = 'MISSÃO CONCLUÍDA'; renderProgress(-1);
    stage.innerHTML = `
      <div class="confirm">
        <svg class="confirm__badge" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="29" fill="#144560" stroke="#f3e2c3" stroke-width="3"/><path d="M32 10c6 6 9 14 9 24l-5 4H28l-5-4c0-10 3-18 9-24z" fill="#f3e2c3"/><circle cx="32" cy="27" r="4" fill="#144560"/><path d="M23 38l-8 10 11-3zM41 38l8 10-11-3z" fill="#ff5a24"/></svg>
        <h3 id="quiz-title" tabindex="-1" class="confirm__title">Missão concluída!</h3>
        <p class="confirm__txt">Você registrou as cinco descobertas e embarcou na nave da FEFICC. Veja qual mundo literário o seu perfil revelou.</p>
      </div>
      <div class="quiz__nav quiz__nav--col"><button type="button" class="btn btn--solid" id="quiz-reveal">VER MEU MUNDO</button></div>`;
    say('Missão concluída. Descobertas 5 de 5.'); const b = $('#quiz-reveal'); if (b) b.focus({ preventScroll: true });
  }
  function renderReveal(){
    st.view = 'reveal'; renderProgress(-1); kicker.textContent = 'RESULTADO';
    const w = world(st.result.winner), info = QUIZ_RESULTS[w.id];
    stage.innerHTML = `
      <div class="reveal" style="--accent-rgb:${w.rgb};--accent:${w.accent}">
        <div class="reveal__art"><img src="${w.emblemSrc}" alt="Emblema do ${esc(w.banner)}" width="400" height="400" decoding="async"></div>
        <p class="reveal__pre">Seu mundo literário é</p>
        <h3 id="quiz-title" tabindex="-1" class="reveal__name">${esc(w.name.toUpperCase()).replace('/', '/<wbr>')}</h3>
        <p class="reveal__genre">${esc(info.genre)}</p>
        <p class="reveal__txt">${esc(info.profile)}</p>
      </div>
      <div class="quiz__nav quiz__nav--col"><button type="button" class="btn btn--solid" id="quiz-pass">VER MEU PASSAPORTE</button></div>`;
    say('Resultado: ' + w.name + '.'); focusTitle();
  }
  function sealSVG(w){
    return `<svg class="seal" viewBox="0 0 120 120" role="img" aria-label="Selo de Explorador"><defs><path id="seal-path" d="M60 60m-43 0a43 43 0 1 1 86 0a43 43 0 1 1-86 0"/></defs>
      <circle cx="60" cy="60" r="57" fill="none" stroke="${w.accent}" stroke-width="2" stroke-dasharray="3 4"/>
      <circle cx="60" cy="60" r="50" fill="rgb(${w.rgb} / .16)" stroke="${w.accent}" stroke-width="2.5"/>
      <text font-family="'Barlow Condensed',sans-serif" font-weight="700" font-size="11.5" fill="${w.accent}" letter-spacing="1.2"><textPath href="#seal-path" textLength="262" lengthAdjust="spacing">EXPLORADOR · FEFICC · EXPLORADOR · FEFICC ·</textPath></text>
      <path d="M60 28l6.5 22.5L89 57l-22.500 6.500L60 86l-6.500-22.500L31 57l22.500-6.500z" fill="${w.accent}"/><path d="M60 40l3 14 14 3-14 3-3 14-3-14-14-3 14-3z" fill="#0d1626"/>
    </svg>`;
  }
  function renderPassport(){
    st.view = 'passport'; renderProgress(-1); kicker.textContent = 'EXPLORADOR'; redoArmed = 0;
    const r = st.result, w = world(r.winner), info = QUIZ_RESULTS[w.id], w2 = world(r.second);
    const code = 'FE-' + st.answers.map(a => a + 1).join('');
    const mrz = ('<<FEFICC<<EXPLORADOR<<' + w.id.toUpperCase().replace(/-/g, '') + '<<' + code.replace('-', '')).padEnd(46, '<');
    stage.innerHTML = `
      <article class="pass" style="--accent-rgb:${w.rgb};--accent:${w.accent}" aria-labelledby="quiz-title">
        <header class="pass__head"><span class="pass__logo" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 1l2.6 8.4L23 12l-8.4 2.6L12 23l-2.6-8.4L1 12l8.4-2.6z" fill="currentColor"/></svg>FEFICC</span>
          <h3 id="quiz-title" tabindex="-1" class="pass__title">PASSAPORTE LITERÁRIO</h3><span class="pass__no">Nº ${code}</span></header>
        <div class="pass__body">
          <div class="pass__photo"><img src="${w.emblemSrc}" alt="Emblema oficial do ${esc(w.banner)}" width="400" height="400" decoding="async"></div>
          <dl class="pass__fields">
            <div><dt>Mundo descoberto</dt><dd class="pass__world">${esc(w.name.toUpperCase()).replace('/', '/<wbr>')}</dd></div>
            <div><dt>Gênero</dt><dd>${esc(info.genre)}</dd></div>
            <div><dt>Condição</dt><dd>Explorador de Mundos</dd></div>
            <div><dt>Segundo destino</dt><dd>${esc(w2.name)}</dd></div>
          </dl>
          <div class="pass__seal">${sealSVG(w)}</div>
        </div>
        <p class="pass__profile">${esc(info.profile)}</p>
        <p class="pass__mrz" aria-hidden="true">${esc(mrz)}</p>
      </article>
      <div class="quiz__nav quiz__nav--col">
        <button type="button" class="btn btn--solid" id="quiz-go">CONHECER O MUNDO</button>
        <div class="quiz__row">
          <button type="button" class="btn btn--line" id="quiz-redo">REFAZER O QUIZ</button>
          <button type="button" class="btn btn--line" id="quiz-resume">VOLTAR AO JOGO</button>
        </div>
      </div>
      ${Base.inviteHTML('passport')}`;
    say('Passaporte Literário: ' + w.name + '.'); focusTitle();
  }
  /* Refazer: pede um segundo toque (evita perder o progresso por acidente) e reinicia TUDO do quiz e da missão. */
  function redo(){
    const b = $('#quiz-redo'), now = performance.now();
    if (b && now - redoArmed > 4000){ redoArmed = now; b.textContent = 'TOQUE DE NOVO PARA REFAZER'; say('Toque novamente para refazer o quiz.'); return; }
    reset(); Game.closePanel(); Game.toast('Quiz reiniciado. Encontre as cinco descobertas outra vez.');
  }
  function reset(){
    st.answers.fill(null); st.draft.fill(null); st.result = null; st.missionDone = false; st.view = null; redoArmed = 0;
    passBtn.hidden = true; Game.resetMission();
  }
  function explore(){ const id = st.result.winner; Game.closePanel(); if (window.FEFICC) window.FEFICC.go('world', { id }); }

  /* ---------- chamado pelo jogo ---------- */
  function openPoint(pt){
    if (!pt) return false;
    if (pt.kind === 'mission'){ if (!st.result) return false; show(); renderMission(); return true; }
    if (pt.kind === 'passport'){ if (!st.result) return false; show(); renderPassport(); return true; }
    if (typeof pt.qIndex !== 'number') return false;
    show(); if (st.answers[pt.qIndex] !== null) renderDone(pt); else renderQuestion(pt);
    return true;
  }
  function show(){ active = true; openedAt = performance.now(); root.hidden = false; }
  function hide(){ active = false; root.hidden = true; }
  function completeMission(){          // o jogador embarcou na nave com as 5 respostas
    if (st.missionDone) return;
    const r = quizScore(st.answers); if (!r.complete) return;          // nunca calcula "no escuro"
    st.result = r; st.missionDone = true; passBtn.hidden = false;
    Game.refreshHud(); Game.openPanel({ kind: 'mission' });
  }

  /* ---------- eventos ---------- */
  // Cliques logo após abrir (o "soltar o dedo" do toque que abriu o painel) são descartados.
  // (Só cliques de ponteiro/toque: detail > 0. Cliques gerados pelo teclado, como seta num rádio, têm detail 0 e passam.)
  root.addEventListener('click', e => { if (e.detail > 0 && performance.now() - openedAt < 450){ e.preventDefault(); e.stopPropagation(); } }, true);
  stage.addEventListener('change', e => { if (e.target.name === 'quiz-q') choose(+e.target.value); });
  stage.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.name === 'quiz-q' && st.draft[st.qi] !== null){ e.preventDefault(); confirmAnswer(); } });
  stage.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-open-base')){ Game.closePanel(); if (window.FEFICC) window.FEFICC.openBase(); return; }
    switch (b.id){
      case 'quiz-ok': confirmAnswer(); break;
      case 'quiz-later': case 'quiz-back2game': case 'quiz-resume': Game.closePanel(); break;
      case 'quiz-reveal': renderReveal(); break;
      case 'quiz-pass': renderPassport(); break;
      case 'quiz-go': explore(); break;
      case 'quiz-redo': redo(); break;
    }
  });
  xBtn.addEventListener('click', () => Game.closePanel());
  passBtn.addEventListener('click', () => Game.openPanel({ kind: 'passport' }));
  root.addEventListener('keydown', e => {          // mantém o foco dentro do painel (Tab / Shift+Tab)
    if (e.key !== 'Tab') return;
    const f = [...root.querySelectorAll('button:not([disabled]), input:not([disabled]), a[href]')].filter(el => el.offsetParent !== null);
    if (!f.length) return;
    const first = f[0], lastEl = f[f.length - 1];
    if (!root.contains(document.activeElement)){ e.preventDefault(); first.focus(); }
    else if (e.shiftKey && document.activeElement === first){ e.preventDefault(); lastEl.focus(); }
    else if (!e.shiftKey && document.activeElement === lastEl){ e.preventDefault(); first.focus(); }
  });

  // Integração com o jogo (ganchos)
  Game.onArtifactInteract = pt => openPoint(pt);
  Game.onModalClose = () => hide();
  Game.onBoardingDone = () => completeMission();
  Game.getProgress = () => ({ done: st.answers.map(a => a !== null), count: count(), missionDone: st.missionDone });

  return { openPoint, hide, reset, completeMission, state: st, get active(){ return active; }, score: () => quizScore(st.answers) };
})();
