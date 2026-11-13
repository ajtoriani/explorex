
const BASE = {
  story: [
    'Uma história que atravessa mundos A FEFICC, Feira de Ficção Cristã e Cultura nasceu em 2022, em Belo Horizonte, a partir de uma iniciativa da escritora Sara Gusella, em um momento de crescimento da ficção cristã no Brasil. Desde o início, carrega um propósito especial: abrir espaço para histórias que despertam a imaginação, provocam reflexões e apontam para Cristo. Ao longo de suas edições, a FEFICC se tornou um ponto de encontro entre autores, editoras, ilustradores e leitores, aproximando a fé da literatura e conectando pessoas que acreditam que boas histórias também podem transformar a maneira como enxergamos o mundo. A jornada que começou em Belo Horizonte chegou também a São Paulo, ampliando os caminhos para a ficção cristã encontrar novos leitores. Em 2026, a feira ganhou como tema **“Todos os Mundos em que Ele Habita”**. E foi desse convite que nasceu o Explorador de Mundos: uma jornada por universos literários, personagens e narrativas que nos lembram que há muito a descobrir quando fé e imaginação se encontram.'
  ],
  
  channels: [
    { id: 'site',      label: 'Site oficial',      handle: 'feficc.com.br',     url: 'https://feficc.com.br/', icon: 'site' },
    { id: 'instagram', label: 'Instagram',         handle: '@feficc.feira',     url: 'https://www.instagram.com/feficc.feira/', icon: 'instagram' },
    { id: 'tiktok',    label: 'TikTok',            handle: '@feficc.feira',     url: 'https://www.tiktok.com/@feficc.feira', icon: 'tiktok' },
    { id: 'whatsapp',  label: 'Canal do WhatsApp', handle: 'Entrar no canal',   url: 'https://www.whatsapp.com/channel/0029Vb7rybcHwXb2mxleOc0d', icon: 'whatsapp' }
  ],
  crewTitle: 'Quem embarcou nessa jornada',
  crew: [
    { id: 'aj', name: 'AJ', role: 'Capitã do projeto', note: 'Idealizou a jornada e conduziu a construção.',
      avatar: 'assets/tripulacao/aj-capita.png', alt: 'Avatar de AJ: astronauta de costas com faixa de comando e estrela no capacete, platinas laranja, estrela no emblema da mochila e uma flâmula na antena', social:{ url: 'https://www.instagram.com/ajtoriani/', handle: '@ajtoriani' }  },
    { id: 'ana', name: 'Ana', role: 'Consultora', note: 'Responsável por revisar os conteúdos.',
      avatar: 'assets/tripulacao/ana-consultora.png', alt: 'Avatar de Ana: astronauta de costas com fones de escuta no capacete e balões de conversa no emblema da mochila',
      social: { url: 'https://www.instagram.com/eisqueleio/', handle: '@eisqueleio' } },
    { id: 'thalia', name: 'Thalia', role: 'Curadoria literária', note: 'Responsável pela curadoria dos livros.',
      avatar: 'assets/tripulacao/thalia-curadoria.png', alt: 'Avatar de Thalia: astronauta de costas com um livro aberto no emblema da mochila e um livro na mão',
      social: { url: 'https://www.instagram.com/porumaleitoraa/', handle: '@porumaleitoraa' } }
  ],
  thanks: 'Por trás deste projeto, existem pessoas que tornaram a jornada ainda mais especial. Sou muito grata à Ana e à Thalia por terem embarcado nessa ideia comigo, contribuindo com seu tempo, seu olhar e seu amor pelas histórias.'
};

const Base = (() => {
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]));
  const ICON = {
    site: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.800 0 18M12 3c-3 3.200-3 14.800 0 18"/></svg>',
    instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3.500" y="3.500" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17" cy="7" r="1" fill="currentColor"/></svg>',
    tiktok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4v10.500a3.500 3.500 0 1 1-3.500-3.500M14 4c.4 2.500 2 4 4.500 4.200"/></svg>',
    whatsapp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1.300-4.200A8 8 0 1 1 8.500 19z"/><path d="M9 9c0 3 3 6 6 6l1-1.500-2-1-1 .8c-1-.5-1.800-1.300-2.300-2.300l.8-1-1-2z"/></svg>'
  };
  const link = (c, cls) => `<a class="${cls}" href="${esc(c.url)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(c.label)} da FEFICC: ${esc(c.handle)} (abre em nova aba)">${ICON[c.icon]}<span class="chan__t"><b>${esc(c.label)}</b><small>${esc(c.handle)}</small></span></a>`;

  /* Convite compartilhado. variant 'book' = discreto, no fim de cada card de livro;
     'passport' = convite maior no fim do Passaporte (usa o botão data-open-base, tratado em quiz.js). */
  function inviteHTML(variant){
    if (variant === 'passport'){
      return `<aside class="invite invite--passport" aria-label="Convite da FEFICC">
        <div class="invite__crew" aria-hidden="true">${BASE.crew.map(m => `<img src="${esc(m.avatar)}" alt="" width="60" height="100" decoding="async">`).join('')}</div>
        <p class="invite__big">Toda grande jornada começa com uma história. A nossa continua na FEFICC.</p>
        <button type="button" class="btn btn--solid invite__btn" data-open-base style="--btn-fs:15px">CONHECER A FEFICC</button>
        <ul class="invite__chan" aria-label="Canais oficiais da FEFICC">${BASE.channels.map(c => `<li>${link(c, 'chan chan--mini')}</li>`).join('')}</ul>
      </aside>`;
    }
    return `<div class="invite invite--book"><p class="invite__txt">Gostou dessa descoberta? Conheça a feira por trás desta jornada.</p><button type="button" class="btn btn--line invite__btn" data-go="base">CONHECER A FEFICC</button></div>`;
  }

  function render(){
    const el = document.querySelector('#base-content'); if (!el) return;
    el.innerHTML = `
      <section class="bsec" aria-labelledby="b-story">
        <h3 class="bsec__title" id="b-story">Nossa história</h3>
        ${BASE.story.map(p => `<p class="bsec__p">${esc(p)}</p>`).join('')}
      </section>
      <section class="bsec" aria-labelledby="b-chan">
        <h3 class="bsec__title" id="b-chan">Nossos canais</h3>
        <ul class="chan__list">${BASE.channels.map(c => `<li>${link(c, 'chan')}</li>`).join('')}</ul>
      </section>
      <section class="bsec bsec--crew" aria-labelledby="b-crew">
        <h3 class="bsec__title" id="b-crew">${esc(BASE.crewTitle)}</h3>
        <ul class="crew">${BASE.crew.map(m => `
          <li class="crew__m">
            <img class="crew__img" src="${esc(m.avatar)}" alt="${esc(m.alt)}" width="150" height="250" loading="lazy" decoding="async">
            <h4 class="crew__name">${esc(m.name)}</h4>
            <p class="crew__role">${esc(m.role)}</p>
            ${m.note ? `<p class="crew__note">${esc(m.note)}</p>` : ''}
            ${m.social ? `<a class="btn btn--line crew__ig" href="${esc(m.social.url)}" target="_blank" rel="noopener noreferrer" aria-label="Instagram de ${esc(m.name)}: ${esc(m.social.handle)} (abre em nova aba)">${ICON.instagram}${esc(m.social.handle)}</a>` : ''}
          </li>`).join('')}</ul>
        <p class="crew__thanks">${esc(BASE.thanks)}</p>
      </section>`;
  }
  return { inviteHTML, render, ICON };
})();
