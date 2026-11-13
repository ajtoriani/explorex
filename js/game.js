'use strict';
/* =====================================================================
   FASE JOGÁVEL (Canvas 2D, sem dependências)
   - Movimento: setas / WASD / joystick virtual (pointer events)
   - Colisões: círculos (rochas, cristais, pedestal, portal) + borda do platô
   - Itens: moeda (coleta por proximidade) e artefato (interação E / Espaço / botão)
   - Estado preservado ao abrir o painel, ao ir para a seleção e ao voltar
   API global: Game.enter(), Game.leave(), Game.onArtifactInteract (gancho p/ o quiz)
   ===================================================================== */
const Game = (() => {
  const C = GAME_CONFIG;
  const $ = (s, r = document) => r.querySelector(s);
  const mqReduce = matchMedia('(prefers-reduced-motion: reduce)');
  let reduce = mqReduce.matches;
  mqReduce.addEventListener && mqReduce.addEventListener('change', e => { reduce = e.matches; });

  const root = $('#screen-game'), canvas = $('#game-canvas'); let ctx = canvas.getContext('2d');
  const panel = $('#gpanel'), closeBtn = $('#g-close'), actBtn = $('#g-act'), joy = $('#joy'), knob = $('.joy__knob', joy);
  const elCoins = $('#g-coins-n'), elDisc = $('#g-disc-n'), elShip = $('#g-ship-n'), elObj = $('#g-objective'), elHint = $('#g-hint'), elPrompt = $('#g-prompt'), elLive = $('#g-live'), elToast = $('#g-toast'), elFlash = $('#g-flash');
  const statCoins = $('#g-coins'), statDisc = $('#g-disc'), statShip = $('#g-ship');

  const S = { x: C.spawn.x, y: C.spawn.y, vx: 0, vy: 0, face: 1, moving: false, coinCount: 0, panel: false, boarding: null, shipGone: false, walk: 0, yaw: 0 };
  // Estado da missão (respostas/descobertas) fica no Quiz; o jogo só o consulta via api.getProgress().
  const keys = new Set(); const joyV = { x: 0, y: 0 };
  let perfMs = 0, frames = 0, running = false, raf = 0, last = 0, time = 0, W = 0, H = 0, DPR = 1, scale = 1, bgGrad = null;
  let cam = { x: S.x, y: S.y }, lastProgress = 0, nearObj = null, toastUntil = 0, labelNow = '', progCache = { done: [], count: 0, missionDone: false }, dustT = 0, hintShown = false, hintHideAt = 0;
  // O joystick aparece em qualquer aparelho com tela de toque (inclusive "modo desktop" do navegador móvel).
  // Em notebooks com tela de toque ele some assim que o teclado é usado.
  const touchCapable = matchMedia('(pointer: coarse)').matches || matchMedia('(any-pointer: coarse)').matches || navigator.maxTouchPoints > 0 || 'ontouchstart' in window;
  const touchPrimary = matchMedia('(pointer: coarse)').matches;
  let touchMode = touchCapable;
  const fx = []; let panelOpenedAt = -1e9;
  const api = { onArtifactInteract: null, onModalClose: null, onBoardingDone: null, getProgress: null };
  $('#gpanel-banner').textContent = ARTIFACT_PANEL.banner; $('#gpanel-title').textContent = ARTIFACT_PANEL.title; $('#gpanel-text').textContent = ARTIFACT_PANEL.text; closeBtn.textContent = ARTIFACT_PANEL.close;

  function rng(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
  const mix = (a, b, t) => { const p = h => [1,3,5].map(i => parseInt(h.slice(i,i+2),16)); const x=p(a), y=p(b); return `rgb(${x.map((v,i)=>Math.round(v+(y[i]-v)*t)).join(',')})`; };

  /* ---------- geometria do platô e colisões ---------- */
  function R(th){
    const a = C.world.a, b = C.world.b, c = Math.cos(th), s = Math.sin(th);
    return a*b/Math.sqrt((b*c)**2 + (a*s)**2) * (1 + .035*Math.sin(3*th+1.3) + .025*Math.sin(5*th+.4) + .018*Math.sin(9*th+2));
  }
  function inside(x, y, m){ const d = Math.hypot(x, y); return d < 1 || d <= R(Math.atan2(y, x)) - m; }
  const K = .6; // achatamento vertical dos círculos de colisão (perspectiva)
  const solids = [
    ...C.obstacles.map(o => ({ x:o.x, y:o.y, r:o.r })),
    ...C.discoveries.map(d => ({ x:d.x, y:d.y, r:d.solidR })),
    { x:C.ship.x, y:C.ship.y, r:C.ship.solidR },
    { x:C.portal.x, y:C.portal.y, r:80 }
  ];
  function resolve(pos){
    const pr = C.playerRadius;
    for (let it = 0; it < 3; it++){
      for (const o of solids){
        const dx = pos.x - o.x, dy = (pos.y - o.y)/K, min = o.r + pr, d = Math.hypot(dx, dy);
        if (d < min){ const nx = d ? dx/d : 1, ny = d ? dy/d : 0; pos.x = o.x + nx*min; pos.y = o.y + ny*min*K; }
      }
      if (!inside(pos.x, pos.y, pr)){
        let lo = 0, hi = 1;
        for (let i = 0; i < 16; i++){ const m = (lo+hi)/2; if (inside(pos.x*m, pos.y*m, pr)) lo = m; else hi = m; }
        pos.x *= lo; pos.y *= lo;
      }
    }
  }
  function canStand(x, y){
    if (!inside(x, y, C.playerRadius)) return false;
    return !solids.some(o => Math.hypot(x-o.x, (y-o.y)/K) < o.r + C.playerRadius - 1);
  }

  /* ---------- dados visuais pré-calculados ---------- */
  const N = 150, rim = [];
  for (let i = 0; i < N; i++){ const th = i/N*Math.PI*2 - Math.PI; const r = R(th); rim.push({ x: Math.cos(th)*r, y: Math.sin(th)*r }); }
  const rr = rng(5);
  const cliffH = rim.map((p, i) => 70 + 50*(.5+.5*Math.sin(i*1.7)) + (p.y > 0 ? 40 : 0));
  const cliffCol = rim.map((_, i) => ['#16223a','#2c3f5c','#4e1a14','#8c2a18','#1d2c46'][(rr()*5)|0]);
  const spikes = rim.map((_, i) => i % 4 === 0 ? 50 + rr()*80 : 0);
  const rocks = C.obstacles.filter(o => o.kind === 'rock').map(o => ({ ...o, k: Array.from({length:8}, () => .86+rr()*.3), rot: rr()*6.28 }));
  const crystals = C.obstacles.filter(o => o.kind !== 'rock').map(o => ({ ...o, ph: rr()*6 }));
  const pebbles = [];
  { const pr2 = rng(77); let tries = 0; while (pebbles.length < 90 && tries++ < 600){ const th = pr2()*6.28, d = Math.sqrt(pr2())*.93; const x = Math.cos(th)*d*C.world.a, y = Math.sin(th)*d*C.world.b; if (canStand(x, y)) pebbles.push({ x, y, s: 2+pr2()*5, hi: pr2() < .3 }); } }
  const cracks = Array.from({length:8}, (_, i) => { const q = rng(100+i); let x = (q()-.5)*1500, y = (q()-.5)*900, pts = [[x,y]]; for (let k = 0; k < 5; k++){ x += (q()-.5)*120; y += (q()-.3)*60; pts.push([x,y]); } return pts; });
  const stars = Array.from({length:110}, (_, i) => { const q = rng(300+i); const s = q(); return { x:q(), y:q(), r:.5+s*1.5, par:.03+s*.14, p:q()*6, tw:.6+q()*1.6, c:q()<.15 ? '#ff9a63' : '#f3e2c3' }; });
  const hatch = (() => { const c = document.createElement('canvas'); c.width = c.height = 8; const g = c.getContext('2d'); g.strokeStyle = 'rgba(243,226,195,.07)'; g.lineWidth = 1; g.beginPath(); g.moveTo(0,8); g.lineTo(8,0); g.stroke(); return ctx.createPattern(c, 'repeat'); })();

  const sprite = new Image(); const spriteCv = document.createElement('canvas'); spriteCv.width = 162; spriteCv.height = 270; let spriteReady = false;
  sprite.onload = () => { spriteCv.getContext('2d').drawImage(sprite, 0, 0, 162, 270); spriteReady = true; }; /* rasteriza o SVG uma única vez: desenhar o SVG girando a cada quadro derrubava o FPS */
  sprite.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(ASTRO.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ').replace('aria-hidden="true"', ''));

  /* ---------- tamanho / câmera ---------- */
  function resize(){
    W = root.clientWidth; H = root.clientHeight; if (!W || !H) return;
    DPR = Math.min(window.devicePixelRatio || 1, 1.5); // 1.5 basta para o estilo granulado e poupa muito processamento em celulares
    canvas.width = Math.round(W*DPR); canvas.height = Math.round(H*DPR);
    scale = H > W ? W/520 : Math.min(W/760, H/560);
    scale = Math.max(.55, Math.min(1.5, scale));
    bgGrad = ctx.createRadialGradient(W*.5, H*.45, 20, W*.5, H*.5, Math.max(W,H)*.8);
    bgGrad.addColorStop(0, '#10203a'); bgGrad.addColorStop(.6, '#081120'); bgGrad.addColorStop(1, '#04060b');
    root.classList.toggle('has-touch', touchMode);
  }

  /* ---------- itens, HUD e missão ---------- */
  const DISC = C.discoveries, SHIP = C.ship, TOTAL = DISC.length;
  const coinList = C.coins.map(c => ({ ...c, got: false, near: false }));
  const prog = () => (typeof api.getProgress === 'function') ? api.getProgress() : { done: DISC.map(() => false), count: 0, missionDone: false };
  function say(msg){ elLive.textContent = ''; setTimeout(() => { elLive.textContent = msg; }, 30); }
  function bump(el){ el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
  function toast(msg, ms){ elToast.textContent = msg; elToast.hidden = false; toastUntil = performance.now() + (ms || 4200); say(msg); }
  function updateHud(){
    const p = progCache = prog(), unlocked = p.count >= TOTAL;
    elDisc.textContent = p.count + '/' + TOTAL; elCoins.textContent = S.coinCount + '/' + coinList.length;
    statDisc.classList.toggle('done', unlocked); statCoins.classList.toggle('done', S.coinCount === coinList.length);
    const st = p.missionDone ? 'done' : unlocked ? 'ready' : 'locked';
    statShip.dataset.state = st; statShip.classList.toggle('done', st !== 'locked');
    elShip.textContent = st === 'done' ? 'EM VIAGEM' : st === 'ready' ? 'PRONTA' : 'BLOQUEADA';
    elObj.textContent = p.missionDone ? 'Missão concluída! Abra o Passaporte Literário quando quiser.'
      : unlocked ? 'Nave liberada! Volte até ela para embarcar.'
      : p.count === 0 ? 'Objetivo: encontre os 5 pontos de descoberta espalhados pelo mapa.'
      : 'Descobertas ' + p.count + ' de ' + TOTAL + '. Faltam ' + (TOTAL - p.count) + '.';
  }
  function burst(x, y){
    if (reduce) return;
    for (let i = 0; i < 16; i++){ const a = i/16*6.283 + Math.random()*.3, v = 130 + Math.random()*150; fx.push({ k:'spark', x, y:y-26, vx:Math.cos(a)*v, vy:Math.sin(a)*v*.7 - 60, life:.7, max:.7, c: i%2 ? '#ff7a3d' : '#f3e2c3' }); }
    fx.push({ k:'ring', x, y, life:.6, max:.6 });
    fx.push({ k:'text', x, y:y-60, vy:-60, life:1.1, max:1.1, text:'+1' });
  }
  function collectCoin(c){
    if (c.got) return;
    c.got = true; S.coinCount++; burst(c.x, c.y);
    updateHud(); bump(statCoins); say('Moeda coletada. ' + S.coinCount + ' de ' + coinList.length + '.');
  }
  function openPanel(pt){
    if (S.panel || S.boarding) return;
    S.panel = true; lastProgress = time; panelOpenedAt = performance.now();
    keys.clear(); releaseJoy(); S.vx = S.vy = 0;
    // Gancho do quiz: se devolver true, o quiz mostra o próprio painel; senão, abre o painel simples.
    let handled = false;
    if (typeof api.onArtifactInteract === 'function') handled = api.onArtifactInteract(pt || DISC[0], typeof QUIZ_QUESTIONS !== 'undefined' ? QUIZ_QUESTIONS : []) === true;
    if (!handled){ panel.hidden = false; closeBtn.focus({ preventScroll: true }); }
  }
  function closePanel(){
    if (!S.panel) return;
    S.panel = false; panel.hidden = true; keys.clear();
    if (typeof api.onModalClose === 'function') api.onModalClose();
    updateHud();
    const h = $('#game-title'); if (h) h.focus({ preventScroll: true });
  }
  function interact(){
    if (!running || S.panel || S.boarding || !nearObj) return;
    if (nearObj.kind === 'ship') useShip(); else openPanel(nearObj.obj);
  }
  /* Nave: bloqueada até as 5 descobertas; liberada, o embarque exige interagir (não é automático). */
  function useShip(){
    const p = prog();
    if (p.count < TOTAL){ toast('Missão incompleta: ainda existem descobertas esperando por você. Faltam ' + (TOTAL - p.count) + '.'); return; }
    startBoarding();
  }
  function startBoarding(){
    if (S.boarding || S.shipGone) return;
    keys.clear(); releaseJoy(); S.vx = S.vy = 0;
    S.boarding = { t: 0, sx: S.x, sy: S.y, dur: reduce ? 1.4 : 3.1 };
    elFlash.style.transition = 'none'; elFlash.style.opacity = '0';
    actBtn.hidden = true; elPrompt.hidden = true; say('Embarcando na nave da FEFICC.');
  }
  function stepBoarding(dt){
    const b = S.boarding; b.t += dt;
    if (!reduce){
      const k = Math.min(1, b.t/1.0), e = k*k*(3 - 2*k);
      S.x = b.sx + (SHIP.x - b.sx)*e; S.y = b.sy + ((SHIP.y + 50) - b.sy)*e;      // caminha até a escotilha
      S.moving = b.t < 1.0; if (S.moving) S.walk += dt*1.7;
    }
    elFlash.style.opacity = String(Math.max(0, Math.min(1, (b.t - (b.dur - .9))/.8)));
    if (b.t >= b.dur) finishBoarding();
  }
  function finishBoarding(){
    S.boarding = null; S.shipGone = true; S.vx = S.vy = 0; S.moving = false;
    if (typeof api.onBoardingDone === 'function') api.onBoardingDone();     // o Quiz calcula o resultado e abre o painel
    requestAnimationFrame(() => { elFlash.style.transition = ''; elFlash.style.opacity = '0'; });
    updateHud();
  }
  function resetMission(){ S.shipGone = false; S.boarding = null; elFlash.style.transition = ''; elFlash.style.opacity = '0'; lastProgress = time; updateHud(); }
  function refreshHud(){ lastProgress = time; updateHud(); }

  const MAP = { ArrowLeft:'l', a:'l', A:'l', ArrowRight:'r', d:'r', D:'r', ArrowUp:'u', w:'u', W:'u', ArrowDown:'d', s:'d', S:'d' };
  addEventListener('keydown', e => {
    if (!running) return;
    if (e.key === 'Escape' && S.panel){ e.stopImmediatePropagation(); e.preventDefault(); closePanel(); return; }
    if (S.panel){ if (e.key === 'Tab' && !panel.hidden){ e.preventDefault(); closeBtn.focus(); } return; }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const m = MAP[e.key];
    if (m){ keys.add(m); e.preventDefault(); hideHint(); if (touchMode && !touchPrimary){ touchMode = false; root.classList.remove('has-touch'); releaseJoy(); } return; }
    if ((e.key === 'e' || e.key === 'E' || e.key === ' ' || e.key === 'Enter') && !/^(BUTTON|A|INPUT)$/.test((e.target.tagName || ''))){
      e.preventDefault(); if (!e.repeat) interact();
    }
  });
  addEventListener('keyup', e => { const m = MAP[e.key]; if (m) keys.delete(m); });
  const dropInput = () => { keys.clear(); releaseJoy(); };
  addEventListener('blur', dropInput); addEventListener('pagehide', dropInput);
  document.addEventListener('visibilitychange', () => { if (document.hidden) dropInput(); });

  /* ---------- entrada: joystick virtual ----------
     Pointer Events (com captura) + reforços: Touch Events como alternativa quando não há PointerEvent,
     e "rede de segurança" em window para nunca deixar o personagem andando sozinho. */
  let joyId = null, joyTouchId = null;
  function setJoy(x, y, reset){
    joyV.x = x; joyV.y = y;
    const r = joy.clientWidth * .27;
    knob.style.setProperty('--kx', (x*r).toFixed(1) + 'px'); knob.style.setProperty('--ky', (y*r).toFixed(1) + 'px');
    if (reset){ joyId = null; joyTouchId = null; joy.classList.remove('is-active'); }
  }
  function releaseJoy(){
    const was = joyId !== null || joyTouchId !== null || joyV.x || joyV.y;
    setJoy(0, 0, true);
    if (was){ S.vx = 0; S.vy = 0; }           // parada imediata ao soltar / cancelar / perder o foco
  }
  function joyPoint(clientX, clientY){
    const b = joy.getBoundingClientRect(), cx = b.left + b.width/2, cy = b.top + b.height/2, r = b.width * .27;
    const dx = (clientX - cx)/r, dy = (clientY - cy)/r, d = Math.hypot(dx, dy);
    if (d < .16){ setJoy(0, 0); joy.classList.add('is-active'); return; }
    let ang = Math.atan2(dy, dx); const step = Math.PI/4, snap = Math.round(ang/step)*step;
    if (Math.abs(ang - snap) < .15) ang = snap;       // "imã" leve nas 8 direções (ajuda a andar em linha reta)
    const mag = Math.min(1, d);
    setJoy(Math.cos(ang)*mag, Math.sin(ang)*mag); joy.classList.add('is-active');
  }
  if (window.PointerEvent){
    joy.addEventListener('pointerdown', e => {
      if (joyId !== null || S.panel) return;
      joyId = e.pointerId; try { joy.setPointerCapture(e.pointerId); } catch (_) {}
      e.preventDefault(); hideHint(); joyPoint(e.clientX, e.clientY);
    });
    joy.addEventListener('pointermove', e => { if (e.pointerId === joyId){ e.preventDefault(); joyPoint(e.clientX, e.clientY); } });
    const end = e => { if (e.pointerId === joyId) releaseJoy(); };
    joy.addEventListener('pointerup', end); joy.addEventListener('pointercancel', end); joy.addEventListener('lostpointercapture', end);
    // se a captura falhar (alguns navegadores móveis), o fim do toque ainda chega à janela
    addEventListener('pointerup', end, true); addEventListener('pointercancel', end, true);
  } else {
    joy.addEventListener('touchstart', e => { if (joyTouchId !== null || S.panel) return; const t = e.changedTouches[0]; joyTouchId = t.identifier; hideHint(); joyPoint(t.clientX, t.clientY); e.preventDefault(); }, { passive: false });
    joy.addEventListener('touchmove', e => { for (const t of e.changedTouches) if (t.identifier === joyTouchId){ joyPoint(t.clientX, t.clientY); e.preventDefault(); } }, { passive: false });
  }
  const touchEnd = e => { // qualquer fim/cancelamento de toque sem dedos restantes solta o joystick
    if (joyTouchId !== null){ for (const t of e.changedTouches) if (t.identifier === joyTouchId) releaseJoy(); }
    if (e.touches.length === 0 && joyId !== null) releaseJoy();
  };
  addEventListener('touchend', touchEnd, true); addEventListener('touchcancel', touchEnd, true);
  joy.addEventListener('contextmenu', e => e.preventDefault());
  // Impede a rolagem/zoom da página enquanto o jogador toca no joystick ou no mapa.
  // (Não incluir botões aqui: preventDefault em touchstart cancela o 'click' deles.)
  ['touchstart','touchmove'].forEach(t => root.addEventListener(t, e => { if (e.cancelable && e.target.closest('.joy, canvas')) e.preventDefault(); }, { passive: false }));
  root.addEventListener('pointerdown', e => { if (e.pointerType === 'touch' && !touchMode){ touchMode = true; root.classList.add('has-touch'); } }, true);

  // O botão reage ao pointerdown (e não só ao click): com o polegar esquerdo no joystick, o navegador não gera
  // 'click' para o segundo dedo. O click continua valendo para teclado/leitor de tela.
  let lastActDown = -1e9;
  actBtn.addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); lastActDown = performance.now(); interact(); });
  actBtn.addEventListener('click', () => { if (performance.now() - lastActDown > 600) interact(); });
  // O 'click' do toque que abriu o painel (soltar o dedo) cai no fundo do painel: ignora cliques logo após abrir.
  closeBtn.addEventListener('click', () => { if (performance.now() - panelOpenedAt > 350) closePanel(); });
  panel.addEventListener('click', e => { if (e.target === panel && performance.now() - panelOpenedAt > 500) closePanel(); });

  function hideHint(){ if (!elHint.hidden){ elHint.hidden = true; } hintShown = true; }

  /* ---------- atualização ---------- */
  function update(dt){
    let ix = 0, iy = 0;
    const frozen = S.panel || S.boarding;                 // painel aberto ou embarque: sem movimento nem interações
    if (!frozen){
      ix = (keys.has('r') ? 1 : 0) - (keys.has('l') ? 1 : 0) + joyV.x;
      iy = (keys.has('d') ? 1 : 0) - (keys.has('u') ? 1 : 0) + joyV.y;
    }
    const len = Math.hypot(ix, iy);
    if (len > 1){ ix /= len; iy /= len; }
    if (S.boarding){
      stepBoarding(dt);
    } else {
      const acc = 1 - Math.exp(-(len > 0 ? 14 : 11)*dt);
      S.vx += (ix*C.speed - S.vx)*acc; S.vy += (iy*C.speed - S.vy)*acc;
      if (!len && Math.hypot(S.vx, S.vy) < 4){ S.vx = 0; S.vy = 0; }
      if (S.vx || S.vy){ S.x += S.vx*dt; S.y += S.vy*dt; resolve(S); }
      const sp = Math.hypot(S.vx, S.vy); S.moving = sp > 30; if (S.moving) S.walk += dt*(sp/C.speed)*1.7; S.yaw += ((Math.max(-1, Math.min(1, S.vx/C.speed))) - S.yaw)*(1 - Math.exp(-10*dt));
      if (S.vx > 25) S.face = 1; else if (S.vx < -25) S.face = -1;
      if (S.moving && !reduce){ dustT -= dt; if (dustT <= 0){ dustT = .09; fx.push({ k:'dust', x:S.x + (Math.random()-.5)*10, y:S.y - 2, life:.5, max:.5 }); } }
    }

    // moedas: opcionais; só são coletadas ao se aproximar e apenas uma vez
    if (!S.boarding) for (const c of coinList){
      if (c.got) continue;
      const d = Math.hypot(S.x - c.x, (S.y - c.y)/K);
      c.near = d < C.coinHintRadius;
      if (d < C.coinPickRadius) collectCoin(c);
    }
    // objeto interativo mais próximo (descobertas e nave)
    nearObj = null;
    if (!S.boarding){
      let best = 1e9;
      for (const d of DISC){ const dd = Math.hypot(S.x - d.x, (S.y - d.y)/K); if (dd < d.interactRadius && dd < best){ best = dd; nearObj = { kind:'discovery', obj:d }; } }
      if (!S.shipGone){ const ds = Math.hypot(S.x - SHIP.x, (S.y - SHIP.y)/K); if (ds < SHIP.interactRadius && ds < best){ best = ds; nearObj = { kind:'ship', obj:SHIP }; } }
    }
    const showAct = !!nearObj && !S.panel && !S.boarding;
    if (showAct){
      const done = nearObj.kind === 'discovery' && progCache.done[nearObj.obj.qIndex];
      const verb = nearObj.kind === 'ship' ? 'ENTRAR' : done ? 'REVER' : 'EXAMINAR';
      if (verb !== labelNow){ labelNow = verb; actBtn.textContent = verb; elPrompt.innerHTML = 'PRESSIONE <kbd>E</kbd> OU <kbd>ESPAÇO</kbd> PARA ' + verb; }
    }
    if (actBtn.hidden === showAct) actBtn.hidden = !showAct;
    const showPrompt = showAct && !touchMode;
    if (elPrompt.hidden === showPrompt) elPrompt.hidden = !showPrompt;

    // câmera suave
    const k = reduce ? 1 : 1 - Math.exp(-7*dt);
    cam.x += (S.x - cam.x)*k; cam.y += (S.y - cam.y)*k;
    // partículas
    for (let i = fx.length - 1; i >= 0; i--){
      const p = fx[i]; p.life -= dt; if (p.life <= 0){ fx.splice(i, 1); continue; }
      if (p.k === 'spark'){ p.x += p.vx*dt; p.y += p.vy*dt; p.vy += 260*dt; }
      else if (p.k === 'text'){ p.y += p.vy*dt; }
    }
    if (!elHint.hidden && time > hintHideAt) elHint.hidden = true;
    if (!elToast.hidden && performance.now() > toastUntil) elToast.hidden = true;
  }

  /* ---------- desenho ---------- */
  function ell(x, y, rx, ry){ ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 6.2832); }
  function drawGround(){
    const n = rim.length;
    for (let i = 0; i < n; i++){
      const a = rim[i], b = rim[(i+1)%n], h = cliffH[i];
      ctx.fillStyle = cliffCol[i]; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(b.x, b.y + h); ctx.lineTo(a.x, a.y + h); ctx.closePath(); ctx.fill();
      if (spikes[i]){ ctx.fillStyle = '#0b101a'; ctx.beginPath(); ctx.moveTo(a.x - 6, a.y + h - 2); ctx.lineTo(b.x + 40, b.y + h - 2); ctx.lineTo((a.x+b.x)/2 + 12, a.y + h + spikes[i]); ctx.closePath(); ctx.fill(); }
      if (i % 3 === 0){ ctx.strokeStyle = 'rgba(255,90,36,.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(a.x, a.y + 4); ctx.lineTo(a.x, a.y + h*.8); ctx.stroke(); }
    }
    ctx.beginPath(); rim.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.closePath();
    const g = ctx.createRadialGradient(0, -80, 60, 0, 0, 1050); g.addColorStop(0, '#27405f'); g.addColorStop(.6, '#1a2b46'); g.addColorStop(1, '#131e33');
    ctx.fillStyle = g; ctx.fill(); ctx.fillStyle = hatch; ctx.fill();
    ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(255,122,61,.2)'; ctx.lineWidth = 14; ctx.stroke();
    ctx.strokeStyle = '#ff7a3d'; ctx.globalAlpha = .75; ctx.lineWidth = 3.5; ctx.stroke(); ctx.globalAlpha = 1;
    // crateras
    for (const [x, y, r] of C.craters){
      ell(x, y, r, r*.55); ctx.fillStyle = '#0f1a2e'; ctx.fill();
      ell(x + r*.08, y + r*.1, r*.82, r*.42); ctx.fillStyle = '#0a1322'; ctx.fill();
      ctx.strokeStyle = 'rgba(243,226,195,.28)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y, r, r*.55, 0, 3.3, 5.3); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,122,61,.35)'; ctx.beginPath(); ctx.ellipse(x, y, r, r*.55, 0, .2, 1.4); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(8,14,26,.7)'; ctx.lineWidth = 2.2;
    for (const c of cracks){ ctx.beginPath(); c.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); }
    for (const p of pebbles){ ell(p.x, p.y, p.s, p.s*.55); ctx.fillStyle = p.hi ? '#35507a' : '#0e1a2e'; ctx.fill(); }
  }
  /* O chão (platô, penhasco, crateras, pedrinhas) é estático: é desenhado uma única vez em um canvas
     fora da tela e depois só copiado a cada quadro. Desenhar ~800 formas vetoriais por quadro
     saturava a renderização (o navegador chegava a parar de gerar quadros). */
  const GX = -1100, GY = -780, GW = 2200, GH = 1840; let groundCv = null;
  function buildGround(){
    if (groundCv) return;
    const main = ctx;
    try {
      let ppu = 1.5; while (GW*ppu*GH*ppu > 9e6 && ppu > .6) ppu -= .1;
      const cv = document.createElement('canvas'); cv.width = Math.ceil(GW*ppu); cv.height = Math.ceil(GH*ppu);
      const g2 = cv.getContext('2d'); if (!g2) return;
      ctx = g2; ctx.setTransform(ppu, 0, 0, ppu, -GX*ppu, -GY*ppu); drawGround(); ctx = main; groundCv = cv;
    } catch (e) { ctx = main; groundCv = null; }
  }
  function drawRock(o){
    const n = 8, h = o.r*1.15, base = [], top = [];
    for (let i = 0; i < n; i++){ const a = i/n*6.283 + o.rot, k = o.k[i]; base.push([o.x + Math.cos(a)*o.r*k, o.y + Math.sin(a)*o.r*.58*k, a]); top.push([o.x + Math.cos(a)*o.r*.62*k, o.y - h + Math.sin(a)*o.r*.36*k]); }
    ell(o.x + o.r*.28, o.y + o.r*.06, o.r*1.2, o.r*.62); ctx.fillStyle = 'rgba(3,6,12,.42)'; ctx.fill();
    const order = [...Array(n).keys()].sort((i, j) => Math.sin(base[i][2]) - Math.sin(base[j][2]));
    for (const i of order){
      const j = (i+1)%n, mid = (base[i][2] + base[j][2] + (j === 0 ? 6.283 : 0))/2;
      if (Math.sin(mid) < -.45) continue;
      const lit = Math.max(0, Math.cos(mid - 3.93));
      ctx.fillStyle = mix('#0f192b', '#3a5479', lit);
      ctx.beginPath(); ctx.moveTo(base[i][0], base[i][1]); ctx.lineTo(base[j][0], base[j][1]); ctx.lineTo(top[j][0], top[j][1]); ctx.lineTo(top[i][0], top[i][1]); ctx.closePath(); ctx.fill();
      if (lit > .7){ ctx.strokeStyle = 'rgba(255,122,61,.85)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(top[i][0], top[i][1]); ctx.lineTo(base[i][0], base[i][1]); ctx.stroke(); }
    }
    ctx.beginPath(); top.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath();
    ctx.fillStyle = '#41597d'; ctx.fill(); ctx.fillStyle = hatch; ctx.fill();
    ctx.strokeStyle = 'rgba(255,122,61,.55)'; ctx.lineWidth = 2; ctx.stroke();
  }
  function kite(x, y, w, h, lit, dark){
    ctx.fillStyle = lit; ctx.beginPath(); ctx.moveTo(x, y - h); ctx.lineTo(x - w, y - h*.45); ctx.lineTo(x, y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = dark; ctx.beginPath(); ctx.moveTo(x, y - h); ctx.lineTo(x + w, y - h*.45); ctx.lineTo(x, y); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(243,226,195,.7)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x, y - h); ctx.lineTo(x, y); ctx.stroke();
  }
  function drawCrystal(o){
    const org = o.kind === 'crystal-orange', lit = org ? '#ff7a3d' : '#4db3d8', dark = org ? '#a8301a' : '#17566f';
    const pulse = reduce ? .8 : .65 + .35*Math.sin(time*2 + o.ph);
    const g = ctx.createRadialGradient(o.x, o.y - o.r, 2, o.x, o.y - o.r, o.r*3.4); g.addColorStop(0, (org ? 'rgba(255,122,61,' : 'rgba(77,179,216,') + (.38*pulse) + ')'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(o.x - o.r*4, o.y - o.r*4.5, o.r*8, o.r*8);
    ell(o.x, o.y + 2, o.r*1.3, o.r*.6); ctx.fillStyle = 'rgba(3,6,12,.4)'; ctx.fill();
    kite(o.x - o.r*.8, o.y, o.r*.42, o.r*2.1, lit, dark); kite(o.x + o.r*.75, o.y + 2, o.r*.38, o.r*1.8, lit, dark); kite(o.x, o.y + 3, o.r*.55, o.r*3, lit, dark);
  }
  function drawPortal(){
    const p = C.portal, cx = p.x, cy = p.y - 130, r0 = 100;
    ell(p.x, p.y + 6, 120, 38); ctx.fillStyle = 'rgba(3,6,12,.5)'; ctx.fill();
    ell(p.x, p.y, 96, 30); ctx.fillStyle = '#1a2842'; ctx.fill(); ell(p.x, p.y - 8, 80, 24); ctx.fillStyle = '#3a5276'; ctx.fill();
    ctx.strokeStyle = 'rgba(255,122,61,.7)'; ctx.lineWidth = 2; ctx.stroke();
    const pulse = reduce ? .85 : .75 + .25*Math.sin(time*1.6);
    const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, r0*1.9); g.addColorStop(0, 'rgba(255,122,61,' + .5*pulse + ')'); g.addColorStop(1, 'rgba(255,90,36,0)');
    ctx.fillStyle = g; ctx.fillRect(cx - r0*2, cy - r0*2, r0*4, r0*4);
    const t = reduce ? 0 : time;
    const ring = (r, w, col, dash, sp) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.setLineDash(dash); ctx.lineDashOffset = -t*sp; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 6.2832); ctx.stroke(); };
    ring(r0, 15, '#f3e2c3', [150, 24, 70, 20, 190, 30], 8); ring(r0*.86, 7, '#ff5a24', [90, 16, 60, 30], -12); ring(r0*.74, 6, '#f3e2c3', [60, 22, 110, 18], 16); ring(r0*.64, 3, '#1e6f8e', [40, 20, 90, 30], -20);
    ctx.setLineDash([]); ctx.lineCap = 'butt';
    ctx.beginPath(); ctx.arc(cx, cy, r0*.58, 0, 6.2832); ctx.fillStyle = '#04060b'; ctx.fill();
    ctx.fillStyle = '#ff4a22'; ctx.beginPath(); const s = 26*(reduce ? 1 : .9 + .15*Math.sin(t*3));
    ctx.moveTo(cx, cy - s); ctx.lineTo(cx + s*.2, cy - s*.2); ctx.lineTo(cx + s, cy); ctx.lineTo(cx + s*.2, cy + s*.2); ctx.lineTo(cx, cy + s); ctx.lineTo(cx - s*.2, cy + s*.2); ctx.lineTo(cx - s, cy); ctx.lineTo(cx - s*.2, cy - s*.2); ctx.closePath(); ctx.fill();
  }
  function drawCoin(c){
    const bob = reduce ? 0 : Math.sin(time*2.4 + c.x*.01)*5, sx = reduce ? 1 : Math.max(.18, Math.abs(Math.cos(time*2.6 + c.x*.01)));
    if (c.near){ const k = reduce ? 1 : .5 + .5*Math.sin(time*5); ctx.strokeStyle = 'rgba(243,226,195,' + (.35 + .4*k) + ')'; ctx.lineWidth = 2; ell(c.x, c.y, 34 + k*8, (34 + k*8)*K); ctx.stroke(); }
    ell(c.x, c.y, 18, 7); ctx.fillStyle = 'rgba(3,6,12,.45)'; ctx.fill();
    const g = ctx.createRadialGradient(c.x, c.y - 30, 2, c.x, c.y - 30, 52); g.addColorStop(0, 'rgba(255,122,61,.5)'); g.addColorStop(1, 'rgba(255,122,61,0)'); ctx.fillStyle = g; ctx.fillRect(c.x - 60, c.y - 90, 120, 120);
    ctx.save(); ctx.translate(c.x, c.y - 32 + bob); ctx.scale(sx, 1);
    ctx.beginPath(); ctx.arc(0, 0, 21, 0, 6.2832); ctx.fillStyle = '#ff5a24'; ctx.fill();
    ctx.beginPath(); ctx.arc(0, 0, 16, 0, 6.2832); ctx.fillStyle = '#f3e2c3'; ctx.fill();
    ctx.fillStyle = '#e03a1a'; ctx.beginPath(); const s = 11;
    ctx.moveTo(0, -s); ctx.lineTo(s*.28, -s*.28); ctx.lineTo(s, 0); ctx.lineTo(s*.28, s*.28); ctx.lineTo(0, s); ctx.lineTo(-s*.28, s*.28); ctx.lineTo(-s, 0); ctx.lineTo(-s*.28, -s*.28); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  function drawPlayer(){
    const use25 = C.astronaut25D !== false && typeof Astronaut25D !== 'undefined' && Astronaut25D.ready;
    // sombra de contato: um pouco menor quando o pé levanta no passo
    const lift = use25 && S.moving ? Math.max(0, Math.abs(Math.sin(S.walk*6.2832)))*.12 : 0;
    ell(S.x + 2, S.y + 1, 18 - lift*20, 7.5); ctx.fillStyle = 'rgba(3,6,12,.5)'; ctx.fill();
    let al = 1; if (S.boarding && !reduce) al = 1 - Math.max(0, Math.min(1, (S.boarding.t - .55)/.4)); else if (S.boarding) al = Math.max(0, 1 - S.boarding.t/1.1);
    if (al <= .01) return;
    ctx.globalAlpha = al;
    if (use25){
      const bob = reduce ? 0 : Math.sin(S.walk*12.566)*(S.moving ? 1.6 : 0) + (S.moving ? 0 : Math.sin(time*2.2)*.7);
      const tilt = reduce ? 0 : Math.max(-1, Math.min(1, S.vx/C.speed))*.06;
      ctx.save(); ctx.translate(S.x, S.y); ctx.rotate(tilt);
      ctx.drawImage(Astronaut25D.get(S.moving ? S.walk : 0, reduce ? 0 : S.yaw), -27, -86 + bob, 54, 90);
      ctx.restore(); ctx.globalAlpha = 1; return;
    }
    if (!spriteReady){ ctx.globalAlpha = 1; return; }
    const bob = reduce ? 0 : Math.sin(time*(S.moving ? 14 : 2.2))*(S.moving ? 2.4 : .8);
    const tilt = reduce ? 0 : Math.max(-1, Math.min(1, S.vx/C.speed))*.1;
    ctx.save(); ctx.translate(S.x, S.y); ctx.rotate(tilt); ctx.scale(S.face, 1); ctx.drawImage(spriteCv, -27, -86 + bob, 54, 90); ctx.restore(); ctx.globalAlpha = 1;
  }
  function drawFx(){
    for (const p of fx){
      const a = Math.max(0, p.life/p.max);
      if (p.k === 'dust'){ ctx.fillStyle = 'rgba(243,226,195,' + (.35*a) + ')'; ctx.beginPath(); ctx.arc(p.x, p.y, 3 + (1-a)*6, 0, 6.2832); ctx.fill(); }
      else if (p.k === 'spark'){ ctx.fillStyle = p.c; ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(p.x, p.y, 3.2, 0, 6.2832); ctx.fill(); ctx.globalAlpha = 1; }
      else if (p.k === 'ring'){ const r = 20 + (1-a)*110; ctx.strokeStyle = 'rgba(243,226,195,' + a + ')'; ctx.lineWidth = 4*a + 1; ell(p.x, p.y, r, r*K); ctx.stroke(); }
      else if (p.k === 'text'){ ctx.globalAlpha = Math.min(1, a*1.6); ctx.font = '400 34px Anton, Impact, sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 5; ctx.strokeStyle = '#070b14'; ctx.strokeText(p.text, p.x, p.y); ctx.fillStyle = '#f3e2c3'; ctx.fillText(p.text, p.x, p.y); ctx.globalAlpha = 1; }
    }
  }
  function drawHintArrow(){
    if (S.panel || S.boarding) return;
    const p = progCache; if (p.missionDone) return;
    let tg = null, forced = false;
    if (p.count >= TOTAL){ if (!S.shipGone){ tg = SHIP; forced = true; } }     // nave liberada: sempre indica o caminho
    else { let bd = 1e9; for (const d of DISC){ if (p.done[d.qIndex]) continue; const dd = Math.hypot(d.x - S.x, d.y - S.y); if (dd < bd){ bd = dd; tg = d; } } }
    if (!tg) return;
    if (!forced && time - lastProgress < C.timeBeforeHintMs/1000) return;
    const sx = (tg.x - cam.x)*scale + W/2, sy = (tg.y - cam.y)*scale + H/2;
    const mx = 40, my = 150;
    if (sx > mx && sx < W - mx && sy > my && sy < H - my) return;
    const cx = Math.min(W - mx, Math.max(mx, sx)), cy = Math.min(H - 150, Math.max(my, sy));
    const ang = Math.atan2(sy - cy, sx - cx), k = reduce ? 1 : .5 + .5*Math.sin(time*4);
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang);
    ctx.fillStyle = forced ? '#f3e2c3' : '#ff7a3d'; ctx.strokeStyle = '#070b14'; ctx.lineWidth = 3; ctx.globalAlpha = .6 + .4*k;
    ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(-10, -13); ctx.lineTo(-4, 0); ctx.lineTo(-10, 13); ctx.closePath(); ctx.stroke(); ctx.fill(); ctx.restore(); ctx.globalAlpha = 1;
  }

  function render(){
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.fillStyle = bgGrad || '#070b14'; ctx.fillRect(0, 0, W, H);
    for (const s of stars){
      const px = (((s.x*W - cam.x*scale*s.par) % W) + W) % W, py = (((s.y*H - cam.y*scale*s.par) % H) + H) % H;
      ctx.globalAlpha = reduce ? .8 : .35 + .65*(.5 + .5*Math.sin(time*s.tw + s.p)); ctx.fillStyle = s.c; ctx.beginPath(); ctx.arc(px, py, s.r, 0, 6.2832); ctx.fill();
    }
    ctx.globalAlpha = 1;
    const oy = H*(touchMode && H > W ? .44 : .48);
    const shk = (!reduce && S.boarding && S.boarding.t > 1.0 && S.boarding.t < 2.8) ? (Math.random() - .5)*5 : 0;
    ctx.setTransform(DPR*scale, 0, 0, DPR*scale, DPR*(W/2 - cam.x*scale + shk), DPR*(oy - cam.y*scale + shk*.6));
    if (groundCv) ctx.drawImage(groundCv, GX, GY, GW, GH); else drawGround();
    // só desenha o que está (ou quase está) na tela
    const vx0 = cam.x - W/2/scale, vx1 = cam.x + W/2/scale, vy0 = cam.y - oy/scale, vy1 = cam.y + (H - oy)/scale;
    const vis = (x, y, m) => x > vx0 - m && x < vx1 + m && y > vy0 - m && y < vy1 + m + 80;
    const items = [];
    rocks.forEach(o => { if (vis(o.x, o.y, o.r*2.4)) items.push([o.y, () => drawRock(o)]); });
    crystals.forEach(o => { if (vis(o.x, o.y, o.r*5)) items.push([o.y, () => drawCrystal(o)]); });
    if (vis(C.portal.x, C.portal.y, 300)) items.push([C.portal.y, drawPortal]);
    const calm = !S.panel && !S.boarding;
    DISC.forEach(d => { if (vis(d.x, d.y, 280)) items.push([d.y, () => GameArt.discovery(ctx, d, { done: !!progCache.done[d.qIndex], near: calm && nearObj && nearObj.obj === d, time, reduce })]); });
    const bd = S.boarding, lift = bd ? Math.max(0, Math.min(1, (bd.t - 1.0)/1.7)) : 0, liftE = lift*lift*(3 - 2*lift);
    if ((!S.shipGone || bd) && vis(SHIP.x, SHIP.y, 460)) items.push([SHIP.y, () => GameArt.ship(ctx, SHIP, { unlocked: progCache.count >= TOTAL, lift: liftE, near: calm && nearObj && nearObj.kind === 'ship', boarding: !!bd, time, reduce })]);
    items.push([S.y, drawPlayer]);
    coinList.forEach(c => { if (!c.got && vis(c.x, c.y, 140)) items.push([c.y, () => drawCoin(c)]); });
    items.sort((a, b) => a[0] - b[0]).forEach(it => it[1]());
    drawFx();
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    // a seta usa a câmera deslocada
    const _cy = cam.y; cam.y = _cy + (H*.5 - oy)/scale; drawHintArrow(); cam.y = _cy;
  }

  function frame(now){
    raf = requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - last)/1000); last = now; time += dt; frames++;
    const t0 = performance.now(); update(dt); render(); perfMs += ((performance.now() - t0) - perfMs)*.05;
  }

  /* ---------- ciclo de vida ---------- */
  function enter(){
    if (running) return;
    running = true; resize(); buildGround(); updateHud(); if (progCache.count < 0) progCache = prog();
    if (C.astronaut25D !== false && typeof Astronaut25D !== 'undefined') Astronaut25D.build();
    panel.hidden = !S.panel; keys.clear(); releaseJoy();
    cam.x = S.x; cam.y = S.y; lastProgress = time;
    if (!hintShown){
      elHint.textContent = touchMode ? 'Arraste o joystick para andar. Procure os pontos luminosos e, depois, a nave.' : 'Use as setas ou WASD para andar. E ou Espaço interagem. Procure os pontos luminosos.';
      elHint.hidden = false; hintHideAt = time + 9;
    }
    last = performance.now(); raf = requestAnimationFrame(frame);
  }
  function leave(){
    running = false; cancelAnimationFrame(raf); keys.clear(); releaseJoy();
    actBtn.hidden = true; elPrompt.hidden = true; labelNow = '';
  }
  addEventListener('resize', () => { if (running){ releaseJoy(); resize(); } });
  addEventListener('orientationchange', () => { setTimeout(() => { if (running){ releaseJoy(); resize(); } }, 200); });
  if ('ResizeObserver' in window) new ResizeObserver(() => { if (running) resize(); }).observe(root);

  Object.defineProperties(api, {
    running: { get: () => running }, panelOpen: { get: () => S.panel }
  });
  return Object.assign(api, {
    enter, leave, openPanel, closePanel, interact, resetMission, refreshHud, toast,
    state: S, config: C,
    get coins(){ return coinList; },
    debug: { get frames(){ return frames; }, get perfMs(){ return perfMs; }, get nearObj(){ return nearObj; }, keys, canStand, teleport(x, y){ S.x = x; S.y = y; S.vx = S.vy = 0; cam.x = x; cam.y = y; }, solids, joyV }
  });
})();
