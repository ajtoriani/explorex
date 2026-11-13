(() => {
'use strict';

function emblem(w){
  return `<img src="${w.emblemSrc}" alt="" decoding="async" draggable="false">`;
}

/* =====================================================================
   C. UTILIDADES
   ===================================================================== */
const $ = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => [...r.querySelectorAll(s)];
const clamp = (v,a,b) => Math.min(b, Math.max(a, v));
const mq = matchMedia('(prefers-reduced-motion: reduce)');
let reduce = mq.matches;
mq.addEventListener && mq.addEventListener('change', e => { reduce = e.matches; });
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

const introAnims = [];
function A(el, kf, opt){
  if (!el || !el.animate) return null;
  const a = el.animate(kf, opt); introAnims.push(a); return a;
}
function cancelIntroAnims(){ while (introAnims.length) { try { introAnims.pop().cancel(); } catch(e){} } }

/* =====================================================================
   D. COSMOS (estrelas que piscam, poeira e efeito de dobra)
   ===================================================================== */
const cv = $('#cosmos'), ctx = cv.getContext('2d');
let CW=0, CH=0, DPR=1, stars=[], dust=[], warp=0, warpAnim=null, wx=0, wy=0;

function seedCosmos(){
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  CW = window.innerWidth; CH = window.innerHeight;
  cv.width = Math.round(CW*DPR); cv.height = Math.round(CH*DPR);
  const r = mulberry(11);
  const n = Math.round(clamp(CW*CH/7500, 80, 230));
  stars = Array.from({length:n}, () => ({
    x:r()*CW, y:r()*CH, r:.35+Math.pow(r(),3)*1.5, s:.5+r()*1.7, p:r()*6.28,
    c: r()<.12 ? '#ff9a63' : (r()<.1 ? '#7fc4de' : '#f3e2c3'), sp: r()<.045 }));
  dust = Array.from({length:Math.round(n*.28)}, () => ({
    x:r()*CW, y:r()*CH, vx:(r()-.5)*5, vy:-(2+r()*6), r:.8+r()*1.8, a:.08+r()*.18, c: r()<.5 ? '#f3e2c3' : '#ff7a3d' }));
}
function drawCosmos(t, dt){
  ctx.setTransform(DPR,0,0,DPR,0,0);
  ctx.clearRect(0,0,CW,CH);
  for (const s of stars){
    const a = reduce ? .8 : .35 + .65*(.5+.5*Math.sin(t*s.s+s.p));
    ctx.globalAlpha = a; ctx.fillStyle = s.c; ctx.strokeStyle = s.c;
    if (warp > .01){
      const dx = s.x-wx, dy = s.y-wy, d = Math.hypot(dx,dy) || 1;
      const x0 = s.x + dx*warp*.55, y0 = s.y + dy*warp*.55, L = warp*(30+d*.4)*(.4+s.r);
      ctx.lineWidth = s.r; ctx.beginPath(); ctx.moveTo(x0,y0); ctx.lineTo(x0+dx/d*L, y0+dy/d*L); ctx.stroke();
    } else if (s.sp){
      const k = s.r*3.4;
      ctx.beginPath(); ctx.moveTo(s.x,s.y-k); ctx.lineTo(s.x+k*.26,s.y-k*.26); ctx.lineTo(s.x+k,s.y); ctx.lineTo(s.x+k*.26,s.y+k*.26);
      ctx.lineTo(s.x,s.y+k); ctx.lineTo(s.x-k*.26,s.y+k*.26); ctx.lineTo(s.x-k,s.y); ctx.lineTo(s.x-k*.26,s.y-k*.26); ctx.closePath(); ctx.fill();
    } else {
      ctx.beginPath(); ctx.arc(s.x,s.y,s.r,0,6.283); ctx.fill();
    }
  }
  if (!reduce){
    for (const p of dust){
      p.x += p.vx*dt; p.y += p.vy*dt;
      if (p.y < -4) { p.y = CH+4; p.x = Math.random()*CW; }
      if (p.x < -4) p.x = CW+4; else if (p.x > CW+4) p.x = -4;
      ctx.globalAlpha = p.a; ctx.fillStyle = p.c;
      ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,6.283); ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}
function startWarp(dur, cx, cy){
  wx = cx; wy = cy; warpAnim = { t0: performance.now(), dur };
}

/* =====================================================================
   E. ABERTURA: construção e layout
   ===================================================================== */
const ctaBtn = $('#cta'), impactEl = $('#tag-impact'), compEl = $('#tag-comp');
const stage = $('#stage'), portalEl = $('#portal'), astroEl = $('#astro'), titleBlock = $('#title-block');
const terrainSvg = $('#terrain'), groundFill = $('#ground-fill'), arcsSvg = $('#arcs');
const worldState = [], isletState = [], decoState = [];
let Lx = null; // último layout

function buildTerrain(){
  const rnd = mulberry(23);
  function ridge(x0,x1,base,amp,step,fill,lit,litH){
    const pts = []; for (let x=x0; x<=x1; x += step*(.7+rnd()*.6)) pts.push([x, base+(rnd()-.5)*2*amp]);
    let d = `M${pts[0][0]} 440`; pts.forEach(p => d += `L${p[0].toFixed(1)} ${p[1].toFixed(1)}`); d += `L${pts[pts.length-1][0]} 440Z`;
    let o = `<path d="${d}" fill="${fill}"/>`;
    for (let i=0;i<pts.length-1;i++){
      const a=pts[i], b=pts[i+1];
      if (rnd() < .72){ const h = litH*(.5+rnd());
        o += `<path d="M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}L${b[0].toFixed(1)} ${(b[1]+h*(.35+rnd()*.5)).toFixed(1)}L${a[0].toFixed(1)} ${(a[1]+h).toFixed(1)}Z" fill="${lit[(rnd()*lit.length)|0]}"/>`; }
    }
    return o;
  }
  let s = '';
  s += ridge(-1400,3000,196,34,110,'#1a2536',['#2a3a54','#233049'],46);
  s += ridge(-1400,3000,236,30,96,'#4e1a14',['#8c2a18','#c2371b','#a82f1a'],44);
  // plataforma central
  s += `<path d="M610 292L992 292L962 332L930 382L902 436L720 436L690 374L650 332Z" fill="#151b2a"/>
        <path d="M610 292L650 332L690 374L704 300Z" fill="#2c3a54"/><path d="M992 292L962 332L930 382L950 300Z" fill="#0b101a"/>
        <path d="M720 436L690 374L760 300L830 436Z" fill="#1c2438"/>
        <path d="M596 280L640 266L760 261L860 263L962 268L1008 280L996 296L608 296Z" fill="#d9532a"/>
        <path d="M596 280L640 266L760 261L860 263L962 268L1008 280L900 272L700 270Z" fill="#ff9a5a"/>
        <path d="M640 266L700 262L690 286L626 288Z" fill="#f4b27a" opacity=".7"/>
        <path d="M610 296L992 296" stroke="#ff5a24" stroke-width="2" opacity=".5"/>`;
  s += ridge(-1400,470,336,26,70,'#0d121c',['#ff6a2a','#c23a1c','#e0501f'],34);
  s += ridge(1140,3000,328,26,70,'#0d121c',['#ff6a2a','#c23a1c','#e0501f'],34);
  terrainSvg.innerHTML = s;
}

function buildIntroDom(){
  const wrap = $('#worlds');
  wrap.innerHTML = WORLDS.map((w,i) => `
    <div class="world" data-i="${i}">
      <div class="world__float">
        ${ROCK}
        <div class="world__art">${emblem(w)}</div>
        <span class="chip" style="--tilt:${[-6,-8,-5,-7,-6][i]}deg"><span class="chip__ico">${ICONS[w.icon]}</span>${w.label}</span>
      </div>
    </div>`).join('');
  $$('.world', wrap).forEach((el,i) => {
    const w = WORLDS[i];
    worldState[i] = { box: el, el: $('.world__float', el), w: .2 + [.0,-.04,.02,-.06,.05][i], ph: i*1.37 };
  });
  $('#islets').innerHTML = Array.from({length:6}, () => `<div class="islet">${ISLET}</div>`).join('');
  $$('#islets .islet').forEach((el,i) => { isletState[i] = { el, w:.35+i*.07, ph:i*2.1 }; });
  $$('.deco').forEach(el => { el.innerHTML = DECO[el.dataset.deco]; decoState.push({ el, k: el.dataset.deco }); });
  $('#astro').innerHTML = ASTRO;
  buildTerrain();
}

function setBox(el,x,y,w,h){ el.style.left=x+'px'; el.style.top=y+'px'; if(w!=null){el.style.width=w+'px'; el.style.height=h+'px';} }

function layout(){
  const W = stage.clientWidth, H = stage.clientHeight;
  if (!W || !H) return;
  const land = W/H >= 1.12;
  stage.dataset.layout = land ? 'landscape' : 'portrait';
  let P, pr, s, pos, ax, ah, feet, sc, titleSize, titleTop, isl, decos, ring;

  if (land){
    const FW = Math.min(W, H*1.7), X0 = (W-FW)/2, fx = x => X0+x*FW, fy = y => y*H;
    s = Math.min(.24*H, .175*FW);
    pr = Math.min(.215*H, .16*FW);
    P = { x: fx(.49), y: fy(.535) };
    pos = [[.235,.32],[.15,.55],[.775,.295],[.89,.46],[.76,.575]].map(p => ({x:fx(p[0]), y:fy(p[1])}));
    ah = .27*H; ax = W/2 - .03*FW; feet = .815*H; sc = FW/1600;
    titleSize = Math.min(.074*FW, .135*H); titleTop = Math.max(.03*H, 14);
    stage.style.setProperty('--title-size', titleSize+'px'); stage.style.setProperty('--title-top', titleTop+'px');
    // o portal nunca sobe por baixo da faixa "DA FEFICC"
    P.y = Math.min(.6*H, Math.max(P.y, titleBlock.offsetTop + titleBlock.offsetHeight + 6 + pr));
    // as legendas dos mundos ficam sempre acima do terreno
    pos.forEach(q => { q.y = Math.min(q.y, feet - 112*sc - 6 - .55*s); });
    isl = [[.30,.70,.095],[.64,.72,.08],[.375,.62,.05],[.575,.60,.045],[.17,.78,.07],[.86,.80,.075]].map(a => ({x:fx(a[0]), y:fy(a[1]), w:a[2]*FW}));
    const rs = .30*H;
    decos = { red:{x:-.42*rs, y:.27*H, w:rs}, ringed:{x:W-.15*H-(W-FW)/2*0 - .12*H, y:.17*H, w:.2*H}, moon:{x:P.x-pr*1.28, y:P.y-pr*.2, w:.06*H} };
    ring = [{rx:.30*FW, ry:.30*H, rot:-6},{rx:.42*FW, ry:.40*H, rot:5}];
  } else {
    // Composição vertical própria: título > mundos/portal > astronauta > botão em área inferior
    titleSize = Math.min(.155*W, .082*H); titleTop = Math.max(.032*H, 14);
    stage.style.setProperty('--title-size', titleSize+'px'); stage.style.setProperty('--title-top', titleTop+'px');
    stage.style.setProperty('--impact-top', (titleBlock.offsetTop + titleBlock.offsetHeight + titleSize*.16)+'px');
    const impactBottom = impactEl.offsetTop + impactEl.offsetHeight;
    const compB = clamp(.016*H, 10, 18), ctaBottom = compEl.offsetHeight + compB + 12;
    stage.style.setProperty('--comp-bottom', compB+'px'); stage.style.setProperty('--cta-bottom', ctaBottom+'px');
    const ctaTop = H - ctaBottom - ctaBtn.offsetHeight;
    const sceneTop = impactBottom + 14;
    sc = clamp(H*.0006, .36, .62);
    feet = Math.min(.79*H, ctaTop - 6 - 146*sc*.45);
    s = clamp((feet - sceneTop + 9)/4.5, 50, .236*W);
    pr = Math.min(1.04*s, .27*W);
    ah = Math.min(1.47*s, .17*H); ax = W/2;
    const cy = feet - ah + 15 - pr;
    P = { x: W/2, y: cy };
    const m = s*.62 + 4;
    const rx = Math.min(.36*W, (W/2 - m)/.95), ry = Math.max(s, cy - sceneTop - s/2);
    pos = [0,72,144,216,288].map(a => { const r = a*Math.PI/180; return { x: P.x + rx*Math.sin(r), y: P.y - ry*Math.cos(r) }; });
    // os dois mundos de baixo ficam mais afastados do astronauta e sempre acima do terreno
    pos.forEach((q,i) => { if (i === 2 || i === 3) q.x = P.x + (q.x - P.x)*1.28; q.y = Math.min(q.y, feet - 112*sc - 6 - .55*s); });
    isl = [[.06,0,.12],[.94,0,.11]].map(a => ({x:a[0]*W, y:feet-6, w:a[2]*W}));
    decos = { red:{x:-.08*W, y:cy+ry*.5, w:.2*W}, ringed:{x:.8*W, y:sceneTop+4, w:.15*W}, moon:{x:.06*W, y:sceneTop+10, w:.07*W} };
    ring = [{rx, ry, rot:0}];
  }

  // mantém os mundos (e a ilha de rocha) sempre dentro da tela, mesmo com a oscilação
  { const m = s*.62 + 4; pos.forEach(p => { p.x = clamp(p.x, m, W-m); }); }

  // portal
  const D = pr*2.16;
  setBox(portalEl, P.x-D/2, P.y-D/2, D, D);

  // mundos
  const chipFs = Math.max(9, s*.094);
  worldState.forEach((ws,i) => {
    const p = pos[i];
    setBox(ws.box, p.x-s/2, p.y-s/2, s, s);
    ws.box.style.setProperty('--chip-fs', chipFs+'px');
    const dx = p.x-P.x, dy = p.y-P.y, d = Math.hypot(dx,dy) || 1;
    ws.rx = dx/d; ws.ry = dy/d; ws.tx = -dy/d; ws.ty = dx/d; ws.A = s*.2; ws.B = s*.06; ws.par = 8 + i*2;
  });

  // ilhotas
  isletState.forEach((it,i) => {
    const d = isl[i];
    if (!d){ it.el.style.display='none'; it.on=false; return; }
    it.on = true; it.el.style.display='';
    it.flip = i%2 ? -1 : 1; it.el.style.width = d.w+'px'; setBox(it.el, d.x-d.w/2, d.y-d.w*.27);
    it.base = d;
  });

  // decorações
  decoState.forEach(ds => { const d = decos[ds.k]; setBox(ds.el, d.x, d.y, d.w, d.w); });

  // chão
  terrainSvg.style.width = 1600*sc+'px'; terrainSvg.style.height = 420*sc+'px';
  terrainSvg.style.left = (W/2-800*sc)+'px'; terrainSvg.style.top = (feet-276*sc)+'px';
  const tb = feet-276*sc+420*sc;
  groundFill.style.top = (tb-1)+'px'; groundFill.style.height = Math.max(0,H-tb+2)+'px';

  // astronauta
  const aw = ah*.6;
  setBox(astroEl, ax-aw/2, feet-ah*.955+2, aw, ah);

  // texto
  stage.style.setProperty('--title-size', titleSize+'px');
  stage.style.setProperty('--title-top', titleTop+'px');

  // arcos orbitais
  buildArcs(W,H,P,pr,pos,ring);
  Lx = { W,H,P,pr,land };
}

function buildArcs(W,H,P,pr,pos,ring){
  arcsSvg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  arcsSvg.style.width = W+'px'; arcsSvg.style.height = H+'px';
  let o = '';
  ring.forEach((r,i) => {
    o += `<ellipse cx="${P.x}" cy="${P.y}" rx="${r.rx}" ry="${r.ry}" transform="rotate(${r.rot} ${P.x} ${P.y})" fill="none" stroke="#f3e2c3" stroke-opacity="${i?0.1:0.2}" stroke-width="1.2" stroke-dasharray="${i?'2 9':'1 6'}" stroke-linecap="round"/>`;
  });
  pos.forEach((p,i) => {
    const dx = p.x-P.x, dy = p.y-P.y, d = Math.hypot(dx,dy) || 1;
    const sx = P.x + dx/d*pr*.95, sy = P.y + dy/d*pr*.95;
    const mx = (sx+p.x)/2 - dy/d*d*.18, my = (sy+p.y)/2 + dx/d*d*.18;
    const path = `M${sx.toFixed(1)} ${sy.toFixed(1)}Q${mx.toFixed(1)} ${my.toFixed(1)} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
    o += `<path d="${path}" fill="none" stroke="#ff7a3d" stroke-opacity=".5" stroke-width="1.4" stroke-dasharray="2 7" stroke-linecap="round"/>`;
    if (!reduce) o += `<circle r="2.8" fill="#ffb27a"><animateMotion dur="${8+i*1.6}s" begin="-${i*2.3}s" repeatCount="indefinite" path="${path}"/></circle>`;
  });
  arcsSvg.innerHTML = o;
}

/* animação contínua da abertura */
const mouse = { x:0, y:0, tx:0, ty:0 };
addEventListener('pointermove', e => { mouse.tx = (e.clientX/innerWidth-.5)*2; mouse.ty = (e.clientY/innerHeight-.5)*2; }, {passive:true});

function updateIntro(t){
  mouse.x += (mouse.tx-mouse.x)*.04; mouse.y += (mouse.ty-mouse.y)*.04;
  const mx = mouse.x, my = mouse.y;
  for (const w of worldState){
    const a = Math.sin(t*w.w+w.ph), b = Math.sin(t*w.w*.62+w.ph*1.7);
    const x = w.tx*w.A*a + w.rx*w.B*b - mx*w.par;
    const y = w.ty*w.A*a + w.ry*w.B*b - my*w.par*.6;
    w.el.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) rotate(${(Math.sin(t*w.w*.8+w.ph)*1.6).toFixed(2)}deg)`;
  }
  for (const it of isletState){
    if (!it.on) continue;
    const y = Math.sin(t*it.w+it.ph)*5, x = Math.cos(t*it.w*.7+it.ph)*3;
    it.el.style.transform = `translate3d(${(x-mx*5).toFixed(2)}px,${y.toFixed(2)}px,0) scaleX(${it.flip})`;
  }
  for (const d of decoState){
    const k = d.k === 'red' ? 14 : 10;
    d.el.style.transform = `translate3d(${(-mx*k).toFixed(2)}px,${(-my*k*.6+Math.sin(t*.1)*3).toFixed(2)}px,0)`;
  }
}

/* =====================================================================
   F. SELEÇÃO E PAINEL
   ===================================================================== */
function buildSelect(){
  $('#world-list').innerHTML = WORLDS.map((w,i) => `
    <li><button class="wcard" type="button" data-world="${w.id}" style="--accent-rgb:${w.rgb};--bob:${6+i*.8}s">
      <span class="wcard__art" aria-hidden="true">${emblem(w)}</span>
      <span class="banner" style="--bn-bg:${w.bnBg};--bn-fg:${w.bnFg}">${w.banner}</span>
      <span class="wcard__hook">${w.hook}</span>
      <span class="wcard__go">ENTRAR NESTE MUNDO ${CHEV}</span>
    </button></li>`).join('');
}
function drawSelectPath(){
  const nav = $('#sel-worlds'), svg = $('#sel-path');
  if (!nav || $('#screen-select').hidden || innerWidth < 1100){ svg.innerHTML=''; return; }
  const nr = nav.getBoundingClientRect();
  const pts = $$('.wcard__art', nav).map(el => { const r = el.getBoundingClientRect(); return [r.left-nr.left+r.width/2, r.top-nr.top+r.height/2]; });
  svg.setAttribute('viewBox', `0 0 ${nr.width} ${nr.height}`);
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i=1;i<pts.length;i++){ const [x0,y0]=pts[i-1],[x1,y1]=pts[i]; d += `C${x0+(x1-x0)*.5} ${y0-40} ${x0+(x1-x0)*.5} ${y1-40} ${x1} ${y1}`; }
  svg.innerHTML = `<path d="${d}" fill="none" stroke="#f3e2c3" stroke-opacity=".22" stroke-width="1.4" stroke-dasharray="2 8" stroke-linecap="round"/>`;
}

/* ---------- Livros deste mundo (dados em js/books-config.js) ---------- */
const PENDING = '<span class="book__pending">Pendente de confirmação</span>';
function escHtml(s){ return String(s).replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c])); }
function renderBooks(w){
  const list = (typeof BOOKS !== 'undefined' && BOOKS[w.id]) || [], box = $('#world-books');
  box.innerHTML = `<h3 class="books__title" id="books-title">Livros deste mundo</h3><ul class="books__list">${list.map(b => {
    const cover = b.cover
      ? `<img class="book__img" src="${escHtml(b.cover)}" alt="Capa do livro ${escHtml(b.title)}" loading="lazy" decoding="async" referrerpolicy="no-referrer">`
      : '';
    const ph = `<span class="book__ph" ${b.cover ? 'hidden' : ''}><span class="book__ph-t">${escHtml(b.title)}</span><span class="book__ph-s">capa pendente</span></span>`;
    const buy = b.buy ? `<a class="btn btn--solid book__btn" href="${escHtml(b.buy.url)}" target="_blank" rel="noopener noreferrer" aria-label="${escHtml(b.buy.label)}: ${escHtml(b.title)} (abre em nova aba)">${escHtml(b.buy.label.toUpperCase())}</a>` : `<span class="book__btn book__btn--off">Link de compra: pendente</span>`;
    const ig = b.instagram ? `<a class="btn btn--line book__btn" href="${escHtml(b.instagram.url)}" target="_blank" rel="noopener noreferrer" aria-label="Instagram de ${escHtml(b.author || 'autor')} (abre em nova aba)">INSTAGRAM ${escHtml(b.instagram.handle || '')}</a>` : ''; // Instagram não confirmado: o botão fica oculto (nada de links fictícios)
    return `<li class="book"><div class="book__cover">${cover}${ph}</div><div class="book__info">
      <h4 class="book__name">${escHtml(b.title)}</h4>${b.note ? `<p class="book__note">${escHtml(b.note)}</p>` : ''}
      <p class="book__author"><span>Autoria</span>${b.author ? escHtml(b.author) : PENDING}</p>
      <p class="book__syn">${b.synopsis ? escHtml(b.synopsis) : PENDING}</p>
      <div class="book__links">${buy}${ig}</div></div>${Base.inviteHTML('book')}</li>`; }).join('')}</ul>`;
  $$('.book__img', box).forEach(img => img.addEventListener('error', () => { img.hidden = true; const ph = img.parentElement.querySelector('.book__ph'); if (ph) ph.hidden = false; }, { once: true }));
}
function renderWorld(w){
  lastWorldId = w.id;
  const sc = $('#screen-world');
  sc.style.setProperty('--accent', w.accent); sc.style.setProperty('--accent-rgb', w.rgb);
  const ring = c => `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="${c.r}" fill="none" stroke="${w.accent}" stroke-width=".5" stroke-dasharray="${c.d}" stroke-linecap="round" opacity=".75"/><circle cx="${50+c.r}" cy="50" r="1.4" fill="${w.accent}"/></svg>`;
  $('#world-art').innerHTML = `<div class="wp__ring wp__ring--a">${ring({r:48,d:'.6 2.4'})}</div><div class="wp__ring wp__ring--b">${ring({r:44,d:'4 3'})}</div>${emblem(w)}`;
  const art = $('#world-art').lastElementChild; art.setAttribute('role','img'); art.setAttribute('aria-label', w.alt); art.removeAttribute('aria-hidden');
  if (art.tagName === 'IMG') art.alt = w.alt;
  $('#world-kicker').textContent = 'Mundo';
  $('#world-title').innerHTML = w.name.toUpperCase().replace('/', '/<wbr>');
  $('#world-lead').textContent = w.lead;
  $('#world-msg').textContent = w.message;
  renderBooks(w);
  document.title = `${w.name} · Explorador de Mundos da FEFICC`;
}

/* =====================================================================
   G. NAVEGAÇÃO E TRANSIÇÕES
   ===================================================================== */
const screens = { intro:$('#screen-intro'), select:$('#screen-select'), world:$('#screen-world'), game:$('#screen-game'), base:$('#screen-base') };
let lastWorldId = null, baseReturn = { to:'select' };   // Base FEFICC: guarda de onde veio, para o botão Voltar
const flash = $('#flash');
let current = 'intro', busy = false, booted = false;

function showOnly(name){ for (const k in screens) screens[k].hidden = (k !== name); }
const wait = ms => new Promise(r => setTimeout(r, ms));
async function fin(a){ if (!a) return; try { await a.finished; } catch(e){} }

function bootIntro(){
  if (reduce) return;
  const ease = 'cubic-bezier(.2,.7,.2,1)';
  A(portalEl, [{opacity:0, transform:'scale(.55)'},{opacity:1, transform:'scale(1)'}], {duration:1400, easing:ease, fill:'backwards'});
  worldState.forEach((w,i) => A(w.box, [{opacity:0, transform:'scale(.6)'},{opacity:1, transform:'scale(1)'}], {duration:900, delay:500+i*130, easing:ease, fill:'backwards'}));
  A($('#ground'), [{opacity:0, transform:'translateY(40px)'},{opacity:1, transform:'translateY(0)'}], {duration:1100, easing:ease, fill:'backwards'});
  A(astroEl, [{opacity:0},{opacity:1}], {duration:900, delay:350, fill:'backwards'});
  A(titleBlock, [{opacity:0, transform:'scale(1.07)'},{opacity:1, transform:'scale(1)'}], {duration:1000, delay:900, easing:ease, fill:'backwards'});
  $$('.tag,.brand').forEach(el => A(el, [{opacity:0},{opacity:1}], {duration:700, delay:1300, fill:'backwards'}));
  A($('#cta-wrap'), [{opacity:0, transform:'translateY(10px)'},{opacity:1, transform:'translateY(0)'}], {duration:700, delay:1500, easing:ease, fill:'backwards'});
}

function afterShow(name){ if (name === 'select') drawSelectPath(); if (name === 'game') Game.enter(); }
async function introToSelect(dest = 'select'){
  stage.classList.add('is-leaving'); ctaBtn.setAttribute('aria-disabled','true'); ctaBtn.tabIndex = -1;
  if (reduce){
    showOnly(dest); afterShow(dest);
    A(screens[dest], [{opacity:0},{opacity:1}], {duration:250}); return;
  }
  const dur = 900, r = stage.getBoundingClientRect();
  const px = r.left + Lx.P.x, py = r.top + Lx.P.y;
  flash.style.setProperty('--fx', px+'px'); flash.style.setProperty('--fy', py+'px');
  A(portalEl, [{transform:'scale(1)'},{transform:'scale(2.4)', offset:.5},{transform:'scale(28)'}], {duration:dur, easing:'cubic-bezier(.55,0,.8,.35)', fill:'forwards'});
  [...stage.children].forEach(el => { if (el !== portalEl && el !== arcsSvg) A(el, [{opacity:1},{opacity:0}], {duration:500, easing:'ease-in', fill:'forwards'}); });
  const fl = flash.animate([{opacity:0},{opacity:0, offset:.4},{opacity:1}], {duration:dur, easing:'ease-in', fill:'forwards'});
  startWarp(dur, px, py);
  await wait(dur);
  showOnly(dest); cancelIntroAnims();
  afterShow(dest); if (dest === 'select') entranceSelect();
  const out = flash.animate([{opacity:1},{opacity:0}], {duration:600, easing:'ease-out', fill:'forwards'});
  fl.cancel(); out.finished.then(() => out.cancel()).catch(()=>{});
}
function entranceSelect(){
  if (reduce) return;
  $$('.wcard').forEach((b,i) => b.animate([{opacity:0, transform:'scale(.7)'},{opacity:1, transform:'scale(1)'}], {duration:600, delay:120+i*90, easing:'cubic-bezier(.2,.8,.2,1)', fill:'backwards'}));
}

async function toWorld(id, origin){
  const w = WORLDS.find(x => x.id === id); if (!w) return;
  renderWorld(w);
  const wp = screens.world; wp.hidden = false; wp.scrollTop = 0;
  if (reduce){ screens.select.hidden = true; screens.intro.hidden = true; return; }
  const o = origin || { x: innerWidth/2, y: innerHeight/2 };
  const R = Math.hypot(Math.max(o.x, innerWidth-o.x), Math.max(o.y, innerHeight-o.y)) + 20;
  const a = wp.animate({ clipPath:[`circle(0px at ${o.x}px ${o.y}px)`, `circle(${R}px at ${o.x}px ${o.y}px)`] }, { duration:650, easing:'cubic-bezier(.5,0,.2,1)' });
  await fin(a);
  screens.select.hidden = true; screens.intro.hidden = true;
}
async function worldToSelect(){
  screens.select.hidden = false; drawSelectPath();
  if (!reduce){ const a = screens.world.animate([{opacity:1},{opacity:0}], {duration:300, easing:'ease-out'}); await fin(a); }
  screens.world.hidden = true;
  document.title = 'Explorador de Mundos da FEFICC';
}
function resetCta(){ stage.classList.remove('is-leaving'); ctaBtn.removeAttribute('aria-disabled'); ctaBtn.tabIndex = 0; }
async function toIntro(){
  resetCta(); showOnly('intro'); layout(); bootIntro();
  document.title = 'Explorador de Mundos da FEFICC';
}
function fadeSwap(name){
  showOnly(name);
  if (name === 'intro'){ resetCta(); layout(); bootIntro(); } else if (name === 'select'){ drawSelectPath(); } else if (name === 'game'){ Game.enter(); }
  if (!reduce) A(screens[name], [{opacity:0},{opacity:1}], {duration:300});
}

async function go(to, o = {}){
  if (busy) return;
  if (to === current && to !== 'world') return;
  busy = true;
  const from = current;
  if (to === 'base') baseReturn = { to: from, id: lastWorldId };
  if (from === 'game' && to !== 'game') Game.leave();
  try {
    if ((to === 'select' || to === 'game') && from === 'intro') await introToSelect(to);
    else if (to === 'select' && from === 'world') await worldToSelect();
    else if (to === 'world' && from === 'select') await toWorld(o.id, o.origin);
    else if (to === 'intro' && (from === 'select' || from === 'game')) await toIntro();
    else if (to === 'world'){ renderWorld(WORLDS.find(w => w.id === o.id) || WORLDS[0]); fadeSwap('world'); }
    else fadeSwap(to);
    current = to;
    if (to === 'select') { document.title = 'Escolha seu mundo · FEFICC'; }
    if (o.push !== false) pushHash(to, o.id);
    if (o.focus !== false){ const f = $('[data-focus]', screens[to]) || $('#cta'); if (f) f.focus({preventScroll:true}); }
  } finally { busy = false; }
}

window.FEFICC = { go: (to, o) => go(to, o), openBase: () => go('base') };   // usado pelo quiz para abrir o mundo descoberto
function pushHash(to, id){
  const h = to === 'intro' ? '#/' : to === 'select' ? '#/mundos' : to === 'game' ? '#/jogo' : to === 'base' ? '#/base' : `#/mundo/${id}`;
  try { if (location.hash !== h) history.pushState({to,id}, '', h); } catch(e){}
}
function fromHash(){
  const h = location.hash;
  if (h.startsWith('#/mundo/')) { const id = h.slice(8); if (WORLDS.some(w => w.id === id)) return { to:'world', id }; }
  if (h === '#/mundos') return { to:'select' };
  if (h === '#/jogo') return { to:'game' };
  if (h === '#/base') return { to:'base' };
  return { to:'intro' };
}
addEventListener('popstate', () => { const r = fromHash(); go(r.to, { id:r.id, push:false }); });

/* =====================================================================
   H. EVENTOS E INICIALIZAÇÃO
   ===================================================================== */
ctaBtn.addEventListener('click', () => { if (busy || current !== 'intro') return; go('game'); });
document.addEventListener('click', e => {
  const g = e.target.closest('[data-go]');
  if (g && g.dataset.go === 'back-base'){ const r = baseReturn; go(r.to === 'base' ? 'select' : r.to, { id: r.id }); return; }
  if (g){ go(g.dataset.go); return; }
  const c = e.target.closest('.wcard');
  if (c){
    const r = c.querySelector('.wcard__art').getBoundingClientRect();
    const origin = e.detail ? { x:e.clientX, y:e.clientY } : { x:r.left+r.width/2, y:r.top+r.height/2 };
    go('world', { id:c.dataset.world, origin });
  }
});
addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if (current === 'world') go('select'); else if (current === 'select' || current === 'game') go('intro');
  else if (current === 'base'){ const r = baseReturn; go(r.to === 'base' ? 'select' : r.to, { id: r.id }); }
});

buildIntroDom(); buildSelect(); Base.render(); seedCosmos();

let last = performance.now(), t0 = last;
function frame(now){
  requestAnimationFrame(frame);
  if (document.hidden) { last = now; return; }
  const dt = Math.min(.05, (now-last)/1000); last = now;
  if (warpAnim){
    const k = (now-warpAnim.t0)/warpAnim.dur;
    if (k < 1) warp = k*k; else { warp = Math.max(0, 1-(k-1)*2.2); if (warp <= 0) { warp = 0; warpAnim = null; } }
  }
  const t = (now-t0)/1000;
  if (current !== 'game' || warpAnim) drawCosmos(t, dt); // o jogo tem fundo próprio e opaco
  if (current === 'intro' && !screens.intro.hidden) updateIntro(t);
}
function staticFrame(){ drawCosmos(0,0); if (Lx) updateIntro(0); }

let rzT;
function onResize(){
  clearTimeout(rzT);
  rzT = setTimeout(() => { seedCosmos(); if (!screens.intro.hidden) layout(); drawSelectPath(); if (reduce) staticFrame(); }, 80);
}
addEventListener('resize', onResize);
if ('ResizeObserver' in window) new ResizeObserver(() => { if (!screens.intro.hidden) layout(); }).observe(stage);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (!screens.intro.hidden) layout(); drawSelectPath(); });

// Rota inicial (permite abrir direto em #/mundos ou #/mundo/romance)
const start = fromHash();
if (start.to === 'select'){ showOnly('select'); current = 'select'; drawSelectPath(); }
else if (start.to === 'game'){ showOnly('game'); current = 'game'; Game.enter(); }
else if (start.to === 'base'){ showOnly('base'); current = 'base'; }
else if (start.to === 'world'){ renderWorld(WORLDS.find(w => w.id === start.id)); showOnly('world'); current = 'world'; }
else { layout(); if (!booted) { bootIntro(); booted = true; } }

requestAnimationFrame(frame);
if (reduce) requestAnimationFrame(staticFrame);
})();
