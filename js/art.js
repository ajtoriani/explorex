'use strict';
/* Ilustrações auxiliares da abertura (rochas, astronauta, planetas decorativos). */
const ROCK = `<svg viewBox="0 0 240 130" aria-hidden="true" class="world__rock">
  <path d="M10 34Q120 58 230 34L208 62 184 82 166 108 144 126 126 104 104 122 88 92 60 78 36 56Z" fill="#16223a"/>
  <path d="M36 56L60 78 88 92 74 52Z" fill="#2c3f5c"/><path d="M126 104L144 126 166 108 154 52 126 50Z" fill="#0b111c"/><path d="M184 82L208 62 230 34 194 56Z" fill="#34496a"/>
  <path d="M10 34Q120 58 230 34" fill="none" stroke="#ff5a24" stroke-width="2" opacity=".55"/>
  <path d="M8 30Q120 4 232 30Q232 46 120 54Q8 46 8 30Z" fill="#e4501f"/>
  <path d="M8 30Q120 4 232 30Q150 16 8 30Z" fill="#ff8a45"/></svg>`;
const ISLET = `<svg viewBox="0 0 240 130" aria-hidden="true"><path d="M10 34Q120 58 230 34L208 62 184 82 166 108 144 126 126 104 104 122 88 92 60 78 36 56Z" fill="#16223a"/><path d="M36 56L60 78 88 92 74 52Z" fill="#2c3f5c"/><path d="M126 104L144 126 166 108 154 52 126 50Z" fill="#0b111c"/><path d="M8 30Q120 4 232 30Q232 46 120 54Q8 46 8 30Z" fill="#8e3a22"/><path d="M8 30Q120 4 232 30Q150 16 8 30Z" fill="#f0733a"/></svg>`;

const ASTRO = `<svg viewBox="0 0 120 200" aria-hidden="true">
  <path d="M36 118h20l-2 52H38z" fill="#e6d2b0"/><path d="M64 118h20l2 52H66z" fill="#cdb78f"/>
  <rect x="34" y="146" width="22" height="8" rx="3" fill="#c3a87f"/><rect x="64" y="146" width="22" height="8" rx="3" fill="#b89d75"/>
  <rect x="31" y="168" width="27" height="22" rx="7" fill="#d63d1a"/><rect x="62" y="168" width="27" height="22" rx="7" fill="#c23516"/>
  <rect x="29" y="186" width="31" height="5" rx="2" fill="#6e1f10"/><rect x="60" y="186" width="31" height="5" rx="2" fill="#6e1f10"/>
  <path d="M31 76q-13 6-11 30q1 12 4 16l10-2q0-14 4-26z" fill="#e0cba6"/><path d="M89 76q13 6 11 30q-1 12-4 16l-10-2q0-14-4-26z" fill="#c9b28b"/>
  <circle cx="24" cy="125" r="6.5" fill="#d63d1a"/><circle cx="96" cy="125" r="6.5" fill="#b5321a"/>
  <rect x="30" y="68" width="60" height="64" rx="14" fill="#ead7b6"/>
  <rect x="38" y="72" width="44" height="54" rx="7" fill="#d63d1a"/><rect x="38" y="72" width="44" height="7" rx="3.5" fill="#ff7a3d"/>
  <path d="M60 86v22M49 97h22" stroke="#f3e2c3" stroke-width="5" stroke-linecap="round"/>
  <rect x="32" y="126" width="56" height="7" rx="3" fill="#b99f78"/>
  <path d="M31 80Q33 70 44 68" stroke="#ff8a4d" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M89 80Q87 70 76 68" stroke="#ff8a4d" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  <path d="M78 24l6-14" stroke="#b99f78" stroke-width="2"/><circle class="blink" cx="84" cy="9" r="3" fill="#ff5a24"/>
  <circle cx="31" cy="46" r="5.5" fill="#d63d1a"/><circle cx="89" cy="46" r="5.5" fill="#b5321a"/>
  <rect x="44" y="66" width="32" height="9" rx="4" fill="#b99f78"/>
  <circle cx="60" cy="44" r="29" fill="#f0ddbe"/>
  <path d="M60 15a29 29 0 0 1 0 58a40 29 0 0 0 0-58z" fill="#c9b08c" opacity=".55"/>
  <path d="M40 60q20 14 40 0l-3 10H43z" fill="#d9c29c"/>
  <path d="M36 28A29 29 0 0 1 68 15" stroke="#ff8a4d" stroke-width="3.4" fill="none" stroke-linecap="round"/></svg>`;

const DECO = {
  red: `<svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="96" fill="#5c1c14"/><path d="M100 4a96 96 0 0 1 0 192a62 96 0 0 0 0-192z" fill="#c2371b"/><path d="M100 4a96 96 0 0 1 0 192a84 96 0 0 0 0-192z" fill="#e8541f"/><circle cx="120" cy="60" r="12" fill="#8c2a18"/><circle cx="140" cy="116" r="17" fill="#8c2a18"/><circle cx="108" cy="150" r="9" fill="#8c2a18"/><circle cx="128" cy="86" r="6" fill="#8c2a18"/><circle cx="60" cy="100" r="14" fill="#44140e"/></svg>`,
  ringed: `<svg viewBox="0 0 200 200" aria-hidden="true"><g transform="rotate(-20 100 100)"><path d="M10 100a90 22 0 0 1 180 0" fill="none" stroke="#2a3d5c" stroke-width="5"/></g><circle cx="100" cy="100" r="52" fill="#16233a"/><path d="M100 48a52 52 0 0 1 0 104a34 52 0 0 0 0-104z" fill="#21344f"/><g transform="rotate(-20 100 100)"><path d="M10 100a90 22 0 0 0 180 0" fill="none" stroke="#c9b48f" stroke-width="5" opacity=".7"/></g></svg>`,
  moon: `<svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="90" fill="#f3e2c3"/><circle cx="112" cy="106" r="84" fill="#f26a21"/></svg>`
};

