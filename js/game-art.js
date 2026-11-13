'use strict';
/* =====================================================================
   ARTE DA FASE (Canvas 2D): pontos de descoberta e nave da FEFICC.
   Mesma paleta e linguagem das rochas/cristais/portal do jogo.
   Cada ponto tem dois estados visuais: PENDENTE (luz laranja pulsando, feixe e marcador
   de losango) e CONCLUÍDO (luz azul-petróleo calma e selo com "check").
   ===================================================================== */
const GameArt = (() => {
  const P = { cream:'#f3e2c3', hi:'#fff3da', mid:'#e0c9a2', sh:'#b59a70', deep:'#7a654a', or:'#ff5a24', orHi:'#ff7a3d', red:'#e03a1a', orSh:'#a8301a',
              teal:'#2a86ad', tealHi:'#7fd0ee', tealDk:'#144560', navy:'#0d1626', slate:'#2c3f5c', slateHi:'#41597d', ink:'#070b14' };
  const K = .6;
  const ell = (g, x, y, rx, ry) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 6.2832); };
  const poly = (g, pts, fill) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); if (fill){ g.fillStyle = fill; g.fill(); } };
  function glow(g, x, y, r, rgb, a){ const gr = g.createRadialGradient(x, y, 2, x, y, r); gr.addColorStop(0, 'rgba(' + rgb + ',' + a + ')'); gr.addColorStop(1, 'rgba(' + rgb + ',0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r*2, r*2); }
  function kite(g, x, y, w, h, lit, dark){
    g.fillStyle = lit; poly(g, [[x, y - h], [x - w, y - h*.45], [x, y]]); g.fill();
    g.fillStyle = dark; poly(g, [[x, y - h], [x + w, y - h*.45], [x, y]]); g.fill();
    g.strokeStyle = 'rgba(243,226,195,.7)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y - h); g.lineTo(x, y); g.stroke();
  }
  function groundRing(g, x, y, r, o){
    const k = o.reduce ? 1 : .5 + .5*Math.sin(o.time*5);
    g.strokeStyle = 'rgba(243,226,195,' + (.35 + .4*k) + ')'; g.lineWidth = 2.5; ell(g, x, y, r + k*8, (r + k*8)*K); g.stroke();
  }
  /* marcador acima do ponto: losango laranja (pendente) ou selo com "check" (concluído) + feixe de luz */
  function marker(g, x, y, o){
    const bob = o.reduce ? 0 : Math.sin(o.time*2.6 + x*.01)*4;
    if (!o.done){
      const gr = g.createLinearGradient(0, y + 40, 0, y - 150); gr.addColorStop(0, 'rgba(255,122,61,.0)'); gr.addColorStop(.5, 'rgba(255,122,61,.28)'); gr.addColorStop(1, 'rgba(255,122,61,0)');
      g.fillStyle = gr; g.fillRect(x - 3, y - 150, 6, 190);
      g.save(); g.translate(x, y + bob); const s = 10;
      g.fillStyle = P.orHi; g.strokeStyle = P.ink; g.lineWidth = 2.5; poly(g, [[0, -s*1.5], [s, 0], [0, s*1.5], [-s, 0]]); g.stroke(); g.fill();
      g.fillStyle = P.cream; poly(g, [[0, -s*.7], [s*.4, 0], [0, s*.7], [-s*.4, 0]], P.cream); g.restore();
    } else {
      g.save(); g.translate(x, y + bob*.5);
      g.beginPath(); g.arc(0, 0, 12, 0, 6.2832); g.fillStyle = P.tealDk; g.fill(); g.strokeStyle = P.cream; g.lineWidth = 2.4; g.stroke();
      g.strokeStyle = P.cream; g.lineWidth = 3.2; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-5.5, 0); g.lineTo(-1.5, 4.5); g.lineTo(6, -4.5); g.stroke(); g.lineCap = 'butt'; g.restore();
    }
  }
  const shadow = (g, x, y, rx) => { ell(g, x, y + 5, rx, rx*.36); g.fillStyle = 'rgba(3,6,12,.5)'; g.fill(); };

  /* ---------- Artefato antigo (pedestal com gema flutuante) ---------- */
  function artifact(g, a, o){
    const t = o.reduce ? 0 : o.time, pulse = o.done ? .45 : (o.reduce ? .85 : .7 + .3*Math.sin(t*2.2));
    shadow(g, a.x, a.y, 48);
    ell(g, a.x, a.y, 40, 15); g.fillStyle = '#16223a'; g.fill();
    g.fillStyle = P.slate; poly(g, [[a.x - 32, a.y], [a.x - 24, a.y - 30], [a.x + 24, a.y - 30], [a.x + 32, a.y]]); g.fill();
    g.fillStyle = '#1d2c46'; poly(g, [[a.x + 4, a.y + 2], [a.x + 32, a.y], [a.x + 24, a.y - 30], [a.x + 4, a.y - 30]]); g.fill();
    ell(g, a.x, a.y - 30, 26, 10); g.fillStyle = P.slateHi; g.fill(); g.strokeStyle = o.done ? P.teal : P.orHi; g.lineWidth = 2; g.stroke();
    const fy = a.y - 82 + Math.sin(t*2)*5;
    glow(g, a.x, fy, 100, o.done ? '58,160,196' : '255,170,100', .55*pulse);
    g.strokeStyle = 'rgba(243,226,195,.6)'; g.lineWidth = 1.6;
    for (let i = 0; i < 12; i++){ const an = i/12*6.283 + t*(o.done ? .08 : .3), r1 = 34, r2 = i%2 ? 52 : 64; g.beginPath(); g.moveTo(a.x + Math.cos(an)*r1, fy + Math.sin(an)*r1); g.lineTo(a.x + Math.cos(an)*r2, fy + Math.sin(an)*r2); g.stroke(); }
    const w = 8 + 16*Math.abs(Math.cos(t*1.1));
    const dia = (ww, hh, col) => { g.fillStyle = col; poly(g, [[a.x, fy - hh], [a.x + ww, fy], [a.x, fy + hh], [a.x - ww, fy]]); g.fill(); };
    dia(w, 36, P.cream); dia(w*.62, 26, P.teal); dia(w*.3, 14, o.done ? P.tealHi : P.or);
    g.fillStyle = P.cream; for (let i = 0; i < 3; i++){ const an = t*1.4 + i*2.094; g.beginPath(); g.arc(a.x + Math.cos(an)*46, fy + Math.sin(an)*16, 2.6, 0, 6.2832); g.fill(); }
    if (o.near) groundRing(g, a.x, a.y, 58, o);
    marker(g, a.x, fy - 66, o);
  }

  /* ---------- Terminal antigo ---------- */
  function terminal(g, p, o){
    const x = p.x, y = p.y, t = o.reduce ? 0 : o.time;
    shadow(g, x + 6, y, 46);
    g.fillStyle = '#0b111c'; g.fillRect(x - 24, y - 8, 7, 10); g.fillRect(x + 17, y - 8, 7, 10);                                   // pés
    g.fillStyle = '#1d2c46'; poly(g, [[x - 28, y - 8], [x + 28, y - 8], [x + 28, y - 54], [x - 28, y - 54]]); g.fill();             // frente
    g.fillStyle = '#121c30'; poly(g, [[x + 28, y - 8], [x + 40, y - 15], [x + 40, y - 61], [x + 28, y - 54]]); g.fill();            // lateral
    g.fillStyle = P.slateHi; poly(g, [[x - 28, y - 54], [x + 28, y - 54], [x + 40, y - 61], [x - 16, y - 61]]); g.fill();            // topo
    g.strokeStyle = 'rgba(255,122,61,.8)'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(x - 28, y - 54); g.lineTo(x - 28, y - 8); g.stroke();
    g.fillStyle = '#050b14'; g.fillRect(x - 22, y - 49, 44, 28); g.strokeStyle = o.done ? P.teal : P.orSh; g.lineWidth = 1.5; g.strokeRect(x - 22, y - 49, 44, 28);
    const fl = o.done ? 1 : (o.reduce ? 1 : .75 + .25*Math.sin(t*9));
    if (!o.done){ g.fillStyle = 'rgba(255,138,77,' + fl + ')'; g.fillRect(x - 17, y - 44, 26, 3); g.fillRect(x - 17, y - 38, 18, 3); g.fillRect(x - 17, y - 32, 30, 3);
      if (o.reduce || Math.sin(t*5) > 0){ g.fillStyle = P.cream; g.fillRect(x + 14, y - 28, 5, 6); } }
    else { g.fillStyle = 'rgba(127,208,238,.85)'; g.fillRect(x - 17, y - 44, 22, 3); g.fillRect(x - 17, y - 38, 14, 3);
      g.strokeStyle = P.cream; g.lineWidth = 3; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x + 2, y - 31); g.lineTo(x + 7, y - 26); g.lineTo(x + 15, y - 36); g.stroke(); g.lineCap = 'butt'; }
    g.fillStyle = P.slate; g.fillRect(x - 22, y - 17, 44, 7); g.fillStyle = P.cream; for (let i = 0; i < 7; i++) g.fillRect(x - 19 + i*6, y - 15, 3, 2.4);
    g.strokeStyle = 'rgba(243,226,195,.7)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + 34, y - 58); g.lineTo(x + 42, y - 98); g.stroke();
    g.beginPath(); g.arc(x + 42, y - 100, 4, 0, 6.2832); g.fillStyle = o.done ? P.cream : (o.reduce || Math.sin(t*6) > 0 ? P.or : '#7a2a14'); g.fill();
    glow(g, x, y - 34, 70, o.done ? '58,160,196' : '255,122,61', o.done ? .18 : .32);
    if (o.near) groundRing(g, x + 4, y, 54, o);
    marker(g, x + 6, y - 126, o);
  }

  /* ---------- Cristal luminoso (grande) ---------- */
  function crystal(g, p, o){
    const x = p.x, y = p.y, t = o.reduce ? 0 : o.time, pulse = o.done ? .5 : (o.reduce ? .85 : .7 + .3*Math.sin(t*2.4));
    glow(g, x, y - 60, 120, o.done ? '58,160,196' : '255,160,100', .5*pulse);
    shadow(g, x, y, 56);
    ell(g, x, y + 2, 40, 12); g.fillStyle = '#16223a'; g.fill();
    kite(g, x - 34, y + 3, 17, 86, P.tealHi, P.tealDk); kite(g, x + 36, y + 5, 16, 74, P.tealHi, P.tealDk);
    kite(g, x - 13, y + 9, 11, 52, '#5cb9dc', P.tealDk); kite(g, x + 17, y + 10, 10, 46, '#5cb9dc', P.tealDk);
    kite(g, x, y + 4, 26, 130, P.tealHi, '#17566f');
    g.save(); g.globalAlpha = o.done ? .5 : .95*pulse; kite(g, x, y - 8, 10, 78, o.done ? P.cream : '#ffb27a', o.done ? P.tealHi : P.or); g.restore();
    if (!o.reduce) for (let i = 0; i < 4; i++){ const ph = (t*.5 + i*.25) % 1; g.fillStyle = 'rgba(243,226,195,' + (1 - ph)*.8 + ')'; g.beginPath(); g.arc(x + Math.sin(i*2.1 + t)*22, y - 20 - ph*120, 2.2, 0, 6.2832); g.fill(); }
    if (o.near) groundRing(g, x, y, 56, o);
    marker(g, x, y - 176, o);
  }

  /* ---------- Baliza de sinal ---------- */
  function beacon(g, p, o){
    const x = p.x, y = p.y, t = o.reduce ? 0 : o.time;
    shadow(g, x, y, 40);
    ell(g, x, y, 32, 12); g.fillStyle = '#16223a'; g.fill(); ell(g, x, y - 6, 26, 9); g.fillStyle = P.slateHi; g.fill();
    g.strokeStyle = 'rgba(243,226,195,.5)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x - 30, y + 2); g.lineTo(x - 1, y - 118); g.moveTo(x + 30, y + 2); g.lineTo(x + 1, y - 118); g.stroke();   // estais
    g.fillStyle = P.slate; poly(g, [[x - 7, y - 6], [x + 7, y - 6], [x + 4, y - 118], [x - 4, y - 118]]); g.fill();
    g.fillStyle = '#1d2c46'; poly(g, [[x + 1, y - 6], [x + 7, y - 6], [x + 4, y - 118], [x + 1, y - 118]]); g.fill();
    g.fillStyle = P.orSh; for (let i = 0; i < 4; i++) g.fillRect(x - 6.5 + i*.4, y - 24 - i*24, 13 - i*2.4, 6);
    const sw = Math.abs(Math.cos(t*1.3));                                                                                          // prato girando
    g.save(); g.translate(x, y - 100); g.beginPath(); g.ellipse(0, 0, 8 + 22*sw, 14, -.4, 0, 6.2832); g.fillStyle = P.cream; g.fill(); g.strokeStyle = P.ink; g.lineWidth = 1.5; g.stroke();
    g.beginPath(); g.ellipse(0, 0, 3 + 9*sw, 6, -.4, 0, 6.2832); g.fillStyle = o.done ? P.teal : P.or; g.fill(); g.restore();
    const on = o.done || o.reduce || Math.sin(t*5) > -.2;
    g.beginPath(); g.arc(x, y - 124, 6, 0, 6.2832); g.fillStyle = o.done ? P.cream : (on ? P.orHi : '#6b2a14'); g.fill();
    glow(g, x, y - 124, o.done ? 46 : 84, o.done ? '243,226,195' : '255,122,61', on ? .5 : .12);
    if (!o.done && !o.reduce) for (let i = 0; i < 3; i++){ const ph = (t*.45 + i/3) % 1; g.strokeStyle = 'rgba(255,138,77,' + (1 - ph)*.7 + ')'; g.lineWidth = 2.4*(1 - ph) + .6; g.beginPath(); g.arc(x, y - 124, 14 + ph*70, -2.6, -.55); g.stroke(); }
    if (o.near) groundRing(g, x, y, 50, o);
    marker(g, x, y - 176, o);
  }

  /* ---------- Sonda de exploração (flutuante) ---------- */
  function probe(g, p, o){
    const x = p.x, y = p.y, t = o.reduce ? 0 : o.time, bob = Math.sin(t*2.1)*5, cy = y - 58 + bob;
    ell(g, x, y + 4, 28 - bob*.6, (28 - bob*.6)*.34); g.fillStyle = 'rgba(3,6,12,.5)'; g.fill();
    glow(g, x, y + 2, 52, o.done ? '58,160,196' : '255,122,61', .16);
    g.strokeStyle = 'rgba(243,226,195,.65)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + 10, cy - 18); g.lineTo(x + 18, cy - 42); g.stroke();
    g.beginPath(); g.arc(x + 18, cy - 44, 3.4, 0, 6.2832); g.fillStyle = o.done ? P.cream : P.orHi; g.fill();
    const rg = g.createRadialGradient(x - 8, cy - 9, 3, x, cy, 24); rg.addColorStop(0, '#fffaf0'); rg.addColorStop(.45, P.cream); rg.addColorStop(.85, P.sh); rg.addColorStop(1, P.deep);
    g.beginPath(); g.arc(x, cy, 21, 0, 6.2832); g.fillStyle = rg; g.fill(); g.strokeStyle = 'rgba(12,26,46,.6)'; g.lineWidth = 1.6; g.stroke();
    g.beginPath(); g.ellipse(x, cy + 3, 30, 8, 0, 0, 6.2832); g.strokeStyle = o.done ? P.teal : P.or; g.lineWidth = 3; g.stroke();         // anel
    g.beginPath(); g.arc(x, cy - 2, 8.5, 0, 6.2832); g.fillStyle = '#0a1626'; g.fill();
    g.beginPath(); g.arc(x, cy - 2, 5, 0, 6.2832); g.fillStyle = o.done ? P.tealHi : (o.reduce || Math.sin(t*4) > -.3 ? P.orHi : '#7a2a14'); g.fill();
    g.fillStyle = P.orSh; g.fillRect(x - 24, cy + 14, 8, 6); g.fillRect(x + 16, cy + 14, 8, 6);
    if (!o.reduce){ g.fillStyle = 'rgba(255,170,110,.45)'; poly(g, [[x - 22, cy + 20], [x - 18, cy + 20], [x - 20, cy + 30 + Math.sin(t*20)*3]]); g.fill(); poly(g, [[x + 18, cy + 20], [x + 22, cy + 20], [x + 20, cy + 30 + Math.sin(t*20 + 1)*3]]); g.fill(); }
    if (o.near) groundRing(g, x, y, 48, o);
    marker(g, x, cy - 82, o);
  }

  function discovery(g, pt, o){
    switch (pt.kind){
      case 'terminal': return terminal(g, pt, o);
      case 'crystal': return crystal(g, pt, o);
      case 'beacon': return beacon(g, pt, o);
      case 'probe': return probe(g, pt, o);
      default: return artifact(g, pt, o);
    }
  }

  /* ---------- Nave espacial da FEFICC ---------- */
  function ship(g, s, o){
    const x = s.x, y = s.y, t = o.reduce ? 0 : o.time, lift = o.lift || 0, oy = -lift*1150, un = o.unlocked;
    // chão (não sobe junto com a nave)
    g.save(); g.globalAlpha = 1 - Math.min(1, lift*1.4); shadow(g, x, y, 104);
    const pul = o.reduce ? .8 : .65 + .35*Math.sin(t*3);
    if (!un){                                  // campo de bloqueio
      g.strokeStyle = 'rgba(255,90,36,' + (.45 + .35*pul) + ')'; g.lineWidth = 3; g.setLineDash([16, 10]); g.lineDashOffset = -t*30; ell(g, x, y, 128, 128*K); g.stroke(); g.setLineDash([]);
      const cg = g.createLinearGradient(0, y, 0, y - 300); cg.addColorStop(0, 'rgba(255,90,36,' + (.14*pul) + ')'); cg.addColorStop(1, 'rgba(255,90,36,0)'); g.fillStyle = cg; g.fillRect(x - 128, y - 300, 256, 300);
    } else {                                   // plataforma liberada
      g.strokeStyle = 'rgba(127,208,238,' + (.5 + .4*pul) + ')'; g.lineWidth = 3.5; ell(g, x, y, 120, 120*K); g.stroke();
      g.strokeStyle = 'rgba(243,226,195,' + (.3 + .3*pul) + ')'; g.lineWidth = 2; ell(g, x, y, 96 + pul*10, (96 + pul*10)*K); g.stroke();
    }
    g.restore();
    if (o.near && !o.boarding) groundRing(g, x, y, 112, o);
    g.save(); g.translate(0, oy);
    if (un) glow(g, x, y - 190, 150, '255,170,100', .16 + .08*pul);
    // pernas e aletas traseiras
    g.strokeStyle = P.deep; g.lineWidth = 7; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x - 34, y - 72); g.lineTo(x - 72, y - 4); g.moveTo(x + 34, y - 72); g.lineTo(x + 72, y - 4); g.stroke(); g.lineCap = 'butt';
    ell(g, x - 76, y - 2, 15, 5); g.fillStyle = '#1d2c46'; g.fill(); ell(g, x + 76, y - 2, 15, 5); g.fillStyle = '#16223a'; g.fill();
    poly(g, [[x - 44, y - 110], [x - 96, y - 42], [x - 96, y - 24], [x - 44, y - 62]]); g.fillStyle = P.or; g.fill(); g.strokeStyle = 'rgba(12,26,46,.6)'; g.lineWidth = 1.5; g.stroke();
    poly(g, [[x + 44, y - 110], [x + 96, y - 42], [x + 96, y - 24], [x + 44, y - 62]]); g.fillStyle = P.orSh; g.fill(); g.stroke();
    // corpo
    const body = () => { g.beginPath(); g.moveTo(x, y - 305); g.bezierCurveTo(x + 22, y - 276, x + 44, y - 226, x + 44, y - 172); g.lineTo(x + 44, y - 92); g.quadraticCurveTo(x + 44, y - 70, x + 34, y - 62); g.lineTo(x - 34, y - 62); g.quadraticCurveTo(x - 44, y - 70, x - 44, y - 92); g.lineTo(x - 44, y - 172); g.bezierCurveTo(x - 44, y - 226, x - 22, y - 276, x, y - 305); g.closePath(); };
    body(); const bg = g.createLinearGradient(x - 44, 0, x + 44, 0); bg.addColorStop(0, P.hi); bg.addColorStop(.35, P.cream); bg.addColorStop(.8, P.sh); bg.addColorStop(1, P.deep); g.fillStyle = bg; g.fill();
    g.save(); body(); g.clip();
    const ng = g.createLinearGradient(x - 44, 0, x + 44, 0); ng.addColorStop(0, P.orHi); ng.addColorStop(.6, P.or); ng.addColorStop(1, P.orSh); g.fillStyle = ng; g.beginPath(); g.moveTo(x - 60, y - 322); g.lineTo(x + 60, y - 322); g.lineTo(x + 60, y - 238); g.quadraticCurveTo(x, y - 222, x - 60, y - 238); g.closePath(); g.fill();
    g.fillStyle = P.or; g.fillRect(x - 50, y - 150, 100, 12); g.fillStyle = P.navy; g.fillRect(x - 50, y - 128, 100, 5);
    g.strokeStyle = 'rgba(12,26,46,.18)'; g.lineWidth = .9; for (let i = -100; i < 120; i += 4){ g.beginPath(); g.moveTo(x + 8 + i*.4, y - 70); g.lineTo(x + 44 + i*.4, y - 310); g.stroke(); }
    g.restore();
    body(); g.strokeStyle = 'rgba(12,26,46,.65)'; g.lineWidth = 2; g.stroke();
    g.strokeStyle = P.orHi; g.lineWidth = 2.2; g.beginPath(); g.moveTo(x - 43, y - 170); g.lineTo(x - 43, y - 94); g.stroke();      // contraluz
    // janela
    g.beginPath(); g.arc(x, y - 196, 19, 0, 6.2832); g.fillStyle = P.deep; g.fill();
    g.beginPath(); g.arc(x, y - 196, 14.5, 0, 6.2832);
    if (un){ const wg = g.createRadialGradient(x - 3, y - 199, 1, x, y - 196, 15); wg.addColorStop(0, '#fff6e0'); wg.addColorStop(1, '#ff9a5a'); g.fillStyle = wg; } else { g.fillStyle = '#0a1626'; }
    g.fill(); g.strokeStyle = P.ink; g.lineWidth = 1.4; g.stroke(); if (!un){ g.fillStyle = 'rgba(127,208,238,.22)'; g.beginPath(); g.ellipse(x - 5, y - 201, 5, 3, -.5, 0, 6.2832); g.fill(); }
    // placa FEFICC
    g.fillStyle = P.navy; g.fillRect(x - 31, y - 118, 62, 22); g.strokeStyle = P.cream; g.lineWidth = 1.5; g.strokeRect(x - 31, y - 118, 62, 22);
    g.font = '400 17px Anton, Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = P.cream; g.fillText('FEFICC', x, y - 106); g.textBaseline = 'alphabetic';
    // escotilha
    g.fillStyle = '#050b14'; g.beginPath(); g.moveTo(x - 15, y - 62); g.lineTo(x - 15, y - 84); g.quadraticCurveTo(x, y - 100, x + 15, y - 84); g.lineTo(x + 15, y - 62); g.closePath(); g.fill();
    if (un){ const dg = g.createLinearGradient(0, y - 90, 0, y - 62); dg.addColorStop(0, 'rgba(255,230,180,.9)'); dg.addColorStop(1, 'rgba(255,160,90,.7)'); g.fillStyle = dg; g.beginPath(); g.moveTo(x - 11, y - 62); g.lineTo(x - 11, y - 83); g.quadraticCurveTo(x, y - 95, x + 11, y - 83); g.lineTo(x + 11, y - 62); g.closePath(); g.fill(); }
    else { g.save(); g.beginPath(); g.moveTo(x - 15, y - 62); g.lineTo(x - 15, y - 84); g.quadraticCurveTo(x, y - 100, x + 15, y - 84); g.lineTo(x + 15, y - 62); g.closePath(); g.clip();
      g.strokeStyle = 'rgba(255,90,36,.85)'; g.lineWidth = 4; for (let i = -40; i < 40; i += 9){ g.beginPath(); g.moveTo(x + i, y - 62); g.lineTo(x + i + 22, y - 100); g.stroke(); } g.restore(); }
    // bocal do motor
    ell(g, x, y - 58, 22, 8); g.fillStyle = P.slate; g.fill(); ell(g, x, y - 57, 14, 5); g.fillStyle = '#050b14'; g.fill();
    // luzes de navegação
    const blink = un && (o.reduce || Math.sin(t*5) > 0);
    const lamp = (lx, ly, col) => { g.beginPath(); g.arc(lx, ly, 4.2, 0, 6.2832); g.fillStyle = un ? col : '#3a2a22'; g.fill(); if (un) glow(g, lx, ly, 26, col === P.or ? '255,90,36' : '243,226,195', blink ? .7 : .2); };
    lamp(x, y - 303, blink ? P.cream : P.or); lamp(x - 94, y - 34, blink ? P.or : P.cream); lamp(x + 94, y - 34, blink ? P.cream : P.or);
    // chama (decolagem)
    if (lift > 0 && !o.reduce){ const fh = 90 + lift*180 + Math.random()*26; const fg = g.createLinearGradient(0, y - 56, 0, y - 56 + fh); fg.addColorStop(0, 'rgba(255,240,200,.95)'); fg.addColorStop(.35, 'rgba(255,138,77,.85)'); fg.addColorStop(1, 'rgba(255,90,36,0)'); g.fillStyle = fg; poly(g, [[x - 18, y - 56], [x + 18, y - 56], [x + 5, y - 56 + fh], [x - 5, y - 56 + fh]]); g.fill(); glow(g, x, y - 40, 120, '255,150,80', .5); }
    g.restore();
    if (lift > 0 && lift < 1){ glow(g, x, y, 190, '255,140,70', .55*(1 - lift)); }
    // cadeado (bloqueada) / seta (liberada)
    if (!un && lift === 0){
      const by = y + 24 + (o.reduce ? 0 : Math.sin(t*2)*2); g.save(); g.translate(x, by);
      g.strokeStyle = P.orHi; g.lineWidth = 4; g.beginPath(); g.arc(0, -8, 7, Math.PI, 0); g.stroke();
      g.fillStyle = P.or; g.strokeStyle = P.ink; g.lineWidth = 2; g.beginPath(); g.rect(-11, -8, 22, 17); g.fill(); g.stroke(); g.fillStyle = P.ink; g.beginPath(); g.arc(0, 0, 2.6, 0, 6.2832); g.fill(); g.restore();
    } else if (un && lift === 0){
      const ay = y - 352 + (o.reduce ? 0 : Math.sin(t*3)*6); g.fillStyle = P.cream; g.strokeStyle = P.ink; g.lineWidth = 3; poly(g, [[-13, 0], [13, 0], [0, 20]].map(q => [q[0] + x, q[1] + ay])); g.stroke(); g.fill();
    }
  }

  return { discovery, ship, marker, P };
})();
