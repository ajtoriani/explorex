'use strict';
/* =====================================================================
   ASTRONAUTA 2.5D (pré-renderizado em Canvas 2D)
   Vista de cima e por trás, luz vinda do alto à esquerda (a mesma das rochas),
   com contraluz laranja. Volume por gradientes + faces superior/lateral
   (mochila, ombros, capacete esférico) e ciclo de caminhada de 8 quadros.
   São 3 inclinações (esquerda/centro/direita) x 8 quadros, desenhados UMA vez
   (custo em tempo de execução: só um drawImage por quadro).
   REVERTER: GAME_CONFIG.astronaut25D = false volta ao astronauta plano da abertura.
   ===================================================================== */
const Astronaut25D = (() => {
  const W = 120, H = 200, S = 2, FR = 8;
  const C = { hi:'#fff3da', cream:'#f3e2c3', mid:'#e0c9a2', sh:'#b59a70', deep:'#7a654a',
              orHi:'#ff8a4d', or:'#e8431c', orSh:'#a8301a', orDeep:'#5c190d', ink:'#0c1a2e', teal:'#2a86ad' };
  const frames = []; let ready = false;

  const lin = (g, x0, y0, x1, y1, st) => { const l = g.createLinearGradient(x0, y0, x1, y1); st.forEach(s => l.addColorStop(s[0], s[1])); return l; };
  function rr(g, x, y, w, h, r){
    g.beginPath(); g.moveTo(x + r, y); g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r); g.lineTo(x + w, y + h - r);
    g.quadraticCurveTo(x + w, y + h, x + w - r, y + h); g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r);
    g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y); g.closePath();
  }
  const line = (g, w) => { g.strokeStyle = 'rgba(12,26,46,.6)'; g.lineWidth = w || 1.3; g.lineJoin = 'round'; g.stroke(); };
  function hatch(g, clipFn, alpha){
    g.save(); clipFn(); g.clip(); g.strokeStyle = 'rgba(12,26,46,' + alpha + ')'; g.lineWidth = .9;
    for (let i = -220; i < 220; i += 4){ g.beginPath(); g.moveTo(i, 210); g.lineTo(i + 210, 0); g.stroke(); }
    g.restore();
  }

  function drawFrame(phase, yaw){
    const cv = document.createElement('canvas'); cv.width = W*S; cv.height = H*S;
    const g = cv.getContext('2d'); g.scale(S, S);
    const sw = Math.sin(phase*Math.PI*2);
    const liftL = Math.max(0, sw)*6, liftR = Math.max(0, -sw)*6;      // pé que sai do chão
    const stepL = -sw*3.2, stepR = sw*3.2;                            // passo (vai e vem em y)
    const sx = yaw*2.6;                                               // torção do tronco ao virar

    // ---- pernas e botas (atrás de tudo) ----
    function leg(x0, step, lift, light){
      g.save(); g.translate(0, step - lift);
      rr(g, x0 + sx*.3, 118, 19, 52, 8); g.fillStyle = lin(g, x0, 0, x0 + 19, 0, light ? [[0, C.hi], [.45, C.cream], [1, C.sh]] : [[0, C.mid], [.5, C.sh], [1, C.deep]]); g.fill(); line(g);
      rr(g, x0 + sx*.3, 144, 19, 7, 3); g.fillStyle = 'rgba(12,26,46,.28)'; g.fill();                       // joelheira
      // bota
      rr(g, x0 - 2 + sx*.3, 166, 23, 25, 8); g.fillStyle = lin(g, x0, 166, x0 + 21, 192, [[0, C.orHi], [.5, C.or], [1, C.orSh]]); g.fill(); line(g);
      rr(g, x0 - 3 + sx*.3, 186, 25, 6, 3); g.fillStyle = C.ink; g.fill();                                   // sola
      g.beginPath(); g.ellipse(x0 + 9.5 + sx*.3, 168, 9, 3.2, 0, 0, 6.2832); g.fillStyle = 'rgba(255,200,150,.55)'; g.fill();  // face superior da bota
      g.restore();
    }
    leg(37, stepL, liftL, true); leg(64, stepR, liftR, false);

    // ---- tronco ----
    rr(g, 29 + sx, 66, 62, 64, 15); g.fillStyle = lin(g, 29, 0, 91, 0, [[0, C.hi], [.4, C.cream], [.8, C.mid], [1, C.sh]]); g.fill(); line(g);
    hatch(g, () => rr(g, 29 + sx, 66, 62, 64, 15), .13);
    g.beginPath(); g.ellipse(60 + sx, 68, 30, 7.5, 0, 0, 6.2832); g.fillStyle = lin(g, 30, 0, 90, 0, [[0, '#fffbef'], [1, C.mid]]); g.fill(); line(g, 1);  // ombros vistos de cima
    rr(g, 30 + sx, 124, 60, 9, 4); g.fillStyle = lin(g, 0, 124, 0, 133, [[0, C.sh], [1, C.deep]]); g.fill(); line(g, 1);                                   // cinto

    // ---- braços ----
    function arm(x0, swing, light){
      g.save(); g.translate(sx*.8, swing);
      rr(g, x0, 74, 14, 46, 7); g.fillStyle = lin(g, x0, 0, x0 + 14, 0, light ? [[0, C.hi], [.5, C.cream], [1, C.sh]] : [[0, C.mid], [.5, C.sh], [1, C.deep]]); g.fill(); line(g);
      g.beginPath(); g.arc(x0 + 7, 78, 8, 0, 6.2832); g.fillStyle = light ? C.cream : C.mid; g.fill(); line(g, 1);                 // ombro
      g.beginPath(); g.arc(x0 + 7, 122, 7.4, 0, 6.2832); g.fillStyle = lin(g, x0, 114, x0 + 14, 130, [[0, C.orHi], [.6, C.or], [1, C.orSh]]); g.fill(); line(g);  // luva
      g.restore();
    }
    arm(16, -sw*3.4, true); arm(90, sw*3.4, false);

    // ---- mochila (caixa com 3 faces) ----
    const bx = 38 + sx, bw = 44;
    const sideR = 5 + Math.max(0, yaw)*6, sideL = 3 + Math.max(0, -yaw)*6;
    g.beginPath(); g.moveTo(bx + bw, 72); g.lineTo(bx + bw + sideR, 66); g.lineTo(bx + bw + sideR, 118); g.lineTo(bx + bw, 128); g.closePath();
    g.fillStyle = lin(g, bx + bw, 0, bx + bw + sideR, 0, [[0, C.orSh], [1, C.orDeep]]); g.fill(); line(g);                 // lateral direita (sombra)
    g.beginPath(); g.moveTo(bx, 72); g.lineTo(bx - sideL, 66); g.lineTo(bx - sideL, 118); g.lineTo(bx, 128); g.closePath();
    g.fillStyle = lin(g, bx - sideL, 0, bx, 0, [[0, C.or], [1, C.orSh]]); g.fill(); line(g);                                // lateral esquerda
    rr(g, bx, 72, bw, 56, 6); g.fillStyle = lin(g, 0, 72, 0, 128, [[0, C.orHi], [.35, C.or], [1, C.orSh]]); g.fill(); line(g, 1.4);   // face de trás
    hatch(g, () => rr(g, bx, 72, bw, 56, 6), .16);
    g.beginPath(); g.moveTo(bx + 3 - sideL*.5, 63); g.lineTo(bx + bw - 3 + sideR*.5, 63); g.lineTo(bx + bw + sideR*.3, 72); g.lineTo(bx - sideL*.3, 72); g.closePath();
    g.fillStyle = lin(g, 0, 63, 0, 72, [[0, '#ffb27a'], [1, C.orHi]]); g.fill(); line(g, 1.2);                               // face superior (clara)
    g.fillStyle = C.teal; g.fillRect(bx + 8, 66.5, 5, 2.5); g.fillStyle = C.cream; g.fillRect(bx + bw - 14, 66.5, 5, 2.5);   // luzes
    // emblema "+"
    g.save(); g.translate(bx + bw/2, 98);
    g.fillStyle = 'rgba(92,25,13,.55)'; rr(g, -3 + 1.2, -13 + 1.5, 6, 26, 2.5); g.fill(); rr(g, -13 + 1.2, -3 + 1.5, 26, 6, 2.5); g.fill();
    g.fillStyle = C.cream; rr(g, -3, -13, 6, 26, 2.5); g.fill(); rr(g, -13, -3, 26, 6, 2.5); g.fill(); g.restore();
    g.fillStyle = 'rgba(12,26,46,.5)'; g.fillRect(bx + 6, 76, 3, 50); g.fillRect(bx + bw - 9, 76, 3, 50);                     // alças
    g.strokeStyle = 'rgba(12,26,46,.75)'; g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(bx + 2, 124); g.quadraticCurveTo(bx - 12 - sideL, 130, bx - 6, 138); g.stroke(); g.lineCap = 'butt'; // mangueira
    g.strokeStyle = 'rgba(255,138,77,.9)'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(bx + 1, 73); g.lineTo(bx + 1, 124); g.stroke();   // contraluz laranja à esquerda

    // ---- pescoço e capacete ----
    g.beginPath(); g.ellipse(60 + sx*.7, 70, 22, 7, 0, 0, 6.2832); g.fillStyle = lin(g, 38, 0, 82, 0, [[0, C.mid], [1, C.deep]]); g.fill(); line(g, 1);
    g.fillStyle = C.or; g.fillRect(40 + sx*.7, 68.4, 40, 2.4);
    const hx = 60 + sx*.6, hy = 43;
    g.beginPath(); g.arc(hx - 31, hy + 2, 5.5, 0, 6.2832); g.fillStyle = lin(g, hx - 36, 0, hx - 26, 0, [[0, C.orHi], [1, C.orSh]]); g.fill(); line(g, 1);   // fones
    g.beginPath(); g.arc(hx + 31, hy + 2, 5.5, 0, 6.2832); g.fillStyle = lin(g, hx + 26, 0, hx + 36, 0, [[0, C.or], [1, C.orDeep]]); g.fill(); line(g, 1);
    g.beginPath(); g.arc(hx, hy, 29, 0, 6.2832);
    const rg = g.createRadialGradient(hx - 11, hy - 14, 3, hx, hy, 33); rg.addColorStop(0, '#fffaf0'); rg.addColorStop(.38, C.cream); rg.addColorStop(.78, C.sh); rg.addColorStop(1, C.deep);
    g.fillStyle = rg; g.fill(); line(g, 1.5);
    hatch(g, () => { g.beginPath(); g.arc(hx, hy, 29, 0, 6.2832); }, .12);
    g.beginPath(); g.moveTo(hx - 21, hy + 14); g.quadraticCurveTo(hx, hy + 31, hx + 21, hy + 14); g.quadraticCurveTo(hx, hy + 22, hx - 21, hy + 14); g.fillStyle = 'rgba(12,26,46,.28)'; g.fill();   // placa traseira
    g.beginPath(); g.ellipse(hx - 10, hy - 17, 8, 4.5, -.5, 0, 6.2832); g.fillStyle = 'rgba(255,255,255,.75)'; g.fill();           // brilho
    g.strokeStyle = C.orHi; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.arc(hx, hy, 27, 3.55, 4.75); g.stroke(); g.lineCap = 'butt';  // contraluz
    g.strokeStyle = 'rgba(12,26,46,.65)'; g.lineWidth = 2; g.beginPath(); g.moveTo(hx + 18, hy - 18); g.lineTo(hx + 25, hy - 32); g.stroke();      // antena
    g.beginPath(); g.arc(hx + 25, hy - 33, 3.2, 0, 6.2832); g.fillStyle = phase < .5 ? '#ff5a24' : '#8f3a1a'; g.fill();
    return cv;
  }

  function build(){
    if (ready) return true;
    try {
      for (let yi = 0; yi < 3; yi++) for (let f = 0; f < FR; f++) frames.push(drawFrame(f/FR, yi - 1));
      ready = true;
    } catch (e) { frames.length = 0; ready = false; }
    return ready;
  }
  function get(phase, yaw){
    const f = Math.floor((((phase % 1) + 1) % 1)*FR), yi = yaw < -.3 ? 0 : yaw > .3 ? 2 : 1;
    return frames[yi*FR + f];
  }
  return { build, get, get ready(){ return ready; }, W, H, S, _drawFrame: drawFrame };
})();
