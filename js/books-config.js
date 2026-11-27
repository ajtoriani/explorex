'use strict';
/* =====================================================================
   LIVROS DE CADA MUNDO (seção "Livros deste mundo" nas páginas dos mundos)
   Lista exata definida pela FEFICC. NÃO acrescentar nem trocar títulos sem confirmar.

   Campos de cada livro:
     title     título como pedido pela FEFICC (se a edição oficial tiver título um pouco diferente, ver `note`)
     note      aviso curto exibido ao lado do título (ex.: duologia) ou null
     author    nome do autor(a) CONFIRMADO em fonte confiável, ou null
     synopsis  sinopse curta (máx. 2 frases) fiel a fonte confiável, ou null
     cover     URL da capa da edição identificada, ou null (mostra capa tipográfica provisória)
     buy       { url, label } página REAL do livro para compra, ou null
     instagram { url, handle } SÓ quando confirmado que o perfil é do(a) autor(a), ou null
     sources   páginas consultadas (rastreabilidade; não aparecem no site)
   Qualquer campo null aparece no card como "Pendente de confirmação". NUNCA preencher por suposição.
   ===================================================================== */
const BOOKS = {
  'fantasia': [
    { title: 'As Flores do Rei', author: 'Quézia Cardoso',
      synopsis: 'A série acompanha personagens em um mundo de fantasia marcado por povos distintos, conflitos e alianças. Em Gerânio Vermelho, Celina, filha desprezada de um mago, é forçada a considerar um casamento político e passa a planejar uma vingança contra a própria mãe.',
      cover: './assets/capas/flores.png', buy: { url: 'https://www.amazon.com.br/Ger%C3%A2nio-Vermelho-Flores-Rei-Livro-ebook/dp/B0F947ZKWN?crid=1TA3LG3PFMW37&dib=eyJ2IjoiMSJ9.cvbrchW38J8_Yq2tg7w5fWU1Gp7r_R3x8OVb9vy1kAZDta2NzwIqiQ0ciOMvQNd9mYYXaS87_On_NclkP9yd173Euud2Of_mosKDtPtpxOiu2xI3aNGuoblFFFLOCGlcUrq3HkJXDXBKKgsCz4GBzUrlISAUK-IahUuQT8K0D9c3whGwkS1JudgIiyF0dMs4XGYbNllPz0YEMFWGQ1pxjOrQ5lNXOvhI0yWGf6TPYWTLKgR_bP3Byy11SwHZ4QTfcGfjexI-H84wApmIv0ZwsTcwhcE1AlpKVtn09HBZ2GI.FPW8VUdf8h9R68hgdIZk4hcBgJG7w2_ZoWt5gmbjQYM&dib_tag=se&keywords=as+flores+do+rei&qid=1792261371&sprefix=as+flore%2Caps%2C223&sr=8-1&linkCode=ll2&tag=ajtoriani-20&linkId=c0206e71ba7a305f078f4c58abcfa551&ref_=as_li_ss_tl', label: 'Comprar' }, instagram: { url: 'https://www.instagram.com/qcardosoautora/', handle: '@qcardosoautora' } },
    { title: 'Colheita de Fogo e Sangue', note: null, author: 'Sara Gusella',
      synopsis: 'Após a queda de seu reino, Calliandra tenta escapar de uma competição mortal em que jovens mulheres disputam até a morte para servir ao Dragão. Ao reencontrar Veeran, ela precisa sobreviver à Colheita e descobrir como enfrentar o poder que destruiu seu mundo.',
      cover: './assets/capas/colheita.png',
      buy: { url: 'https://www.amazon.com.br/Colheita-fogo-sangue-fantasia-competi%C3%A7%C3%A3o/dp/6552177038?crid=F51GNJQSFUWK&dib=eyJ2IjoiMSJ9.JLuT_c6mJnzYiLPxDWl_JK68TND8SdWkHDbshN6HY-CpjERRw_4D7WKGRh5FqwRUZLm8GRxFzzrQow39GnztfLTWc5_ihhr1z30b7gr-uykv9iDCu-cY_4TUqqvgIrrkKUvDYUy8SqAqNH9Pgi7V7qasKiOU67k5kKIbJGJ1c7fYnae-bfowCefCSy1Ly1f4Y5NmIvCf_xKwaYcNJULfonmz9qwsg1gqMmOMVXiYBpA.EpPhfXY7oMXu5noTs8uJplSj5sWMVNFiVL08qWxgLKo&dib_tag=se&keywords=colheita+de+fogo+e+sangue&qid=1792261459&sprefix=colhei%2Caps%2C249&sr=8-1&ufe=app_do%3Aamzn1.fos.6d798eae-cadf-45de-946a-f477d47705b9&linkCode=ll2&tag=ajtoriani-20&linkId=3a90f25a13ccc55dd07c729ee0b8172b&ref_=as_li_ss_tl', label: 'Comprar' }, instagram: { url: 'https://www.instagram.com/saragusella/', handle: '@saragusella' },
      sources: ['https://play.google.com/store/books/details/Sara_Gusella_Colheita_de_sangue_e_fogo_Uma_fantasi?id=MSDxEQAAQBAJ', 'https://plenitudedistribuidora.com.br/products/colheita-de-fogo-e-sangue-sara-gusella'] },
    { title: 'Reinos Vitrais', author: 'Vitória Souza', synopsis: 'No segundo em que Aeron Dale abre os olhos pela manhã, ele pensa em dinheiro. É tudo de que o mercenário precisa, uma vez que seu rosto bonito e seu cérebro afiado já o transformaram em uma lenda nas Terras Sem Magia. O plano é simples: sobreviver à missão perigosa que acabou de aceitar, receber a recompensa e voltar à sua vida gloriosa, longe das intrigas dos Reinos Vitrais.',
      cover: './assets/capas/reinos.png',
      buy: { url: 'https://www.amazon.com.br/Reinos-Vitrais-Romantasia-p%C3%B4ster-marca-p%C3%A1gina/dp/6559885887?crid=AHTL9AOKRGUC&dib=eyJ2IjoiMSJ9.DP6-4uvMdrQ0hsrXJw3lEOzX6YqEOor1l6GqWd-FYeuOkP0uhlfXyv1t4goBUWEisAMJ0c7KRSLBWUubPRuk8V8ejcOqldPy2IDqZwuHqIPI5zg3oMmRC4ND27sYwOzR1OLJ0WQiSSe9slD64Z52K7CbWVnhq8kzOiMbLf-vx4tMPK15cZxdtYVIhLMutzmXzDI33Q-oLHgJkOT-QVZ_8bQAADh5ICJXnN5r6Ae3yESRSqqEDzzHQAusoQ7204wVXjmfRkK7nGm3L3crkpd4vO89VXRn6uo3Exr71ksqma4.3wEe1juIGNOaOtDMXk6Xve2tqHUyBQvXsVHS3vWDOtE&dib_tag=se&keywords=reinos+vitrais&qid=1792261480&sprefix=reinos%2Caps%2C222&sr=8-1&ufe=app_do%3Aamzn1.fos.2fb4d624-b7be-441e-af6d-3c953cfae5bf&linkCode=ll2&tag=ajtoriani-20&linkId=f493c7d3875a12275b1855b64193f883&ref_=as_li_ss_tl', label: 'Comprar' }, instagram: { url: 'https://www.instagram.com/jesuschuvaelivros/', handle: '@jesuschuvaelivros' },
     }
  ],
  'nao-ficcao': [
    { title: 'Campo de Batalha da Mente', author: 'Joyce Meyer',
      synopsis: 'Medo, dúvidas, confusão, depressão, raiva e sentimentos de condenação: tudo isso pode ser um ataque à mente. Joyce Meyer ensina a vencer essa batalha compartilhando as provações e vitórias do seu casamento, da família e do ministério.',
      cover: './assets/capas/campo.png', buy: { url: 'https://www.amazon.com.br/Campo-Batalha-Mente-Vencendo-Mente/dp/8561721480?&linkCode=ll2&tag=ajtoriani-20&linkId=9806d89a4fc1084eabcb9daa6a3a5fda&ref_=as_li_ss_tl', label: 'Comprar' }, instagram: {url: 'https://www.instagram.com/joycemeyer/', handle: '@joycemeyer' },
      },
    { title: 'O Homem do Céu', author: 'Irmão Yun e Paul Hattaway',
      synopsis: 'A história real do Irmão Yun, um homem simples de uma vila rural da China que se entrega a Jesus depois que o pai é curado de um câncer. Ele se torna líder da igreja doméstica chinesa e enfrenta prisões e perseguição por causa da fé.',
      cover: './assets/capas/homem.png', buy: { url: 'https://www.amazon.com.br/Homem-do-C%C3%A9u-Irm%C3%A3o-Yun/dp/8535801103?__mk_pt_BR=%C3%85M%C3%85%C5%BD%C3%95%C3%91&crid=2REZWOY0I70A5&dib=eyJ2IjoiMSJ9.JBJDzfFUNDHlVLYVTsydRrR7W4iX0jTXhKjp9LQTE9X8to72jhBLEysBjAYc_TzTvsF3PGHo71wHCZNnrnI8zcg6Ijh0tmdTHZKHJVA840TZCQH4YG3lWOwn8P18RGhuhynTFHTB_BblI5U_ihaZnHwbSWIx2IEyKzsjHQuWUTljpIJG6w3W5OIWynUO5vlkQOA_V8vmMV3zgqkerCeOAaPYhZrpcd-7bdWdsHMBf1RjRUhyB1WssOZtg7HX6Hn6ahRwjrXGn7AZgCDLp9dq8RPTMuRnkQBaZHOe6LhLR_Y.EcKG_jkaBOtkAXHMKBcujPYEcaTHZNWaBL0l-2wDYVE&dib_tag=se&keywords=o+homem+do+ceu&qid=1792261519&sprefix=o+homem+do+ceu%2Caps%2C236&sr=8-1&linkCode=ll2&tag=ajtoriani-20&linkId=712fc318d887fbe9df586d83a3764adb&ref_=as_li_ss_tl', label: 'Comprar' }, instagram: {url: 'https://www.instagram.com/backtojerusalem/', handle: '@backtojerusalem' },
      },
    { title: 'Como se Tornar um Cristão Inútil', author: 'Rodrigo Bibo',
      synopsis: 'Uma reflexão provocativa sobre o que significa seguir a Cristo: o convite do discipulado não é para ser o protagonista da história, e sim fazer parte de um povo. O livro mostra o valor de servir sem holofotes, títulos ou reconhecimento.',
      cover: './assets/capas/cristao.png',
      buy: { url: 'https://www.amazon.com.br/dp/6552171366?bestFormat=true&k=como+se+tornar+um+crist%C3%A3o+inutil&crid=X6HC15GCSBTD&sprefix=cristao+inu&linkCode=ll2&tag=ajtoriani-20&linkId=913102cdcff6875069558909b8025298&ref_=as_li_ss_tl', label: 'Comprar' }, instagram: {url: 'https://www.instagram.com/bibotalk/', handle: '@bibotalk' },
     }
  ],
  'romance': [
    { title: 'Quinze Minutos para o Pôr do Sol', author: 'Isabela Freixo',
      synopsis: 'Lisa é uma empresária bem-sucedida que está prestes a completar trinta anos e viaja a Portugal com a melhor amiga. Entre um encontro inesperado com um sul-coreano de Vespa e uma foto enviada por engano a um hóspede misterioso, ela tenta descobrir quem ele é e encarar o verdadeiro motivo da viagem.',
      cover: './assets/capas/quinze.png',
      buy: { url: 'https://www.amazon.com.br/Quinze-minutos-para-p%C3%B4r-sol-ebook/dp/B0DBZYPQKZ?__mk_pt_BR=%C3%85M%C3%85%C5%BD%C3%95%C3%91&crid=1KQU5BFK1XJW8&dib=eyJ2IjoiMSJ9.xuDU1vGrlZOUprAHS74zWSIc8AZjplhMZRcORg5PDaOlMgvCkrvdkzOnZjPo7nmoe5k77bVnPIrNlW46NPfT56muqroh04z7JqxGCEs0GgrrrOnIiWWq-ksTEfApuiu5PbGpDfKpZJVQYJsDo6DDRJm8DER2ffwP2MSNcgyV5hdTDbumE7Lw8-cNJVVxT8f3._2w9U7WTnOfdOyRiTsHsKZXHM7njvjUXT5jjxXQY0nA&dib_tag=se&keywords=isabela+freixo&qid=1792261719&s=books&sprefix=isabela+freixo%2Cstripbooks%2C217&sr=1-2&linkCode=ll2&tag=ajtoriani-20&linkId=bc80b1d623e540c44b454a3fa0f7832d&ref_=as_li_ss_tl', label: 'Comprar' }, instagram: {url: 'https://www.instagram.com/isabelafreixo/', handle: '@isabelafreixo' }
       },
    { title: 'O Inverno do Seu Coração', author: 'Larissa Rocha',
      synopsis: 'Hannah jurou que nunca mais voltaria ao gelo. Depois de abandonar a carreira na patinação para reconstruir a vida como mãe solo, ela aprendeu a deixar o passado no passado e, principalmente, a ficar longe de quem a feriu. Até Dylan aparecer na lanchonete em que ela trabalha.',
      cover: './assets/capas/inverno.png',
      buy: { url: 'https://www.amazon.com.br/dp/6552176414?bestFormat=true&k=o+inverno+do+seu+cora%C3%A7%C3%A3o+larissa+rocha&crid=1ZJ50F9IR6G89&sprefix=o+inverno+do+seu+&linkCode=ll2&tag=ajtoriani-20&linkId=21826b0492193677b960a39c4dec44a7&ref_=as_li_ss_tl', label: 'Comprar' }, instagram: {url: 'https://www.instagram.com/larirochaautora/', handle: '@larirochaautora' },
       },
    { title: 'Reino Silencioso', author: 'Carol Bastos',
      synopsis: 'Julieta, princesa herdeira de um Brasil onde o império nunca caiu, vê sua vida de protocolos mudar quando Juan, um amigo de infância de quem ela não se lembra, reaparece. Em busca das lacunas da própria memória, ela descobre segredos mais perigosos que qualquer jogo político.',
      cover: './assets/capas/silencioso.png', buy: { url: 'https://www.amazon.com.br/Reino-Silencioso-Conto-fadas-Livro-ebook/dp/B0DLQGJSPF?&linkCode=ll2&tag=ajtoriani-20&linkId=1ea2837090ac3b2f8ba91a1156a8ccdb&ref_=as_li_ss_tl', label: 'Comprar' }, instagram: {url: 'https://www.instagram.com/carolbescritora/', handle: '@carolbescritora' },
       }
  ],
  'sci-fi': [
    { title: 'Os Clãs da Lua', author: 'Sara Gusella',
      synopsis: 'Em um futuro em que a humanidade vive escravizada na Lua sob o Império Lunar, a princesa Taluya se prepara para o Baile dos Clãs, onde deve escolher um marido. Sua vida muda quando ela descobre uma verdade surpreendente sobre si mesma, ligada a uma antiga promessa.',
      cover: './assets/capas/clas.png', buy: { url: 'https://www.amazon.com.br/dp/655217103X?bestFormat=true&k=clas+da+lua&crid=UFUMID1UM7UI&sprefix=clas+da+&linkCode=ll2&tag=ajtoriani-20&linkId=6b90a178951f2757621c36fe23dfde6a&ref_=as_li_ss_tl', label: 'Comprar' }, instagram: {url: 'https://www.instagram.com/saragusella/', handle: '@saragusella' }
       },

    { title: ' O Alvorecer de Earis', author: 'Kevem Souza', synopsis: 'Movidos pela inquietação do luto que envolve a misteriosa morte dos pais, Clarisse e August Bertrand reviram o passado e encontram o laboratório abandonado da família, onde acidentalmente eles são teletransportados para Earis, um planeta belo, inóspito e mortal.', cover: './assets/capas/earis.png', buy: { url: 'https://link.amazon/B01DHjaV4', label: 'Comprar' }, instagram: {url: 'https://www.instagram.com/soukevem/', handle: '@soukevem' }, },

    { title: 'O Destino de Brasak',  author: 'Geovanna Moura', synopsis: 'O mundo está em ruínas, catástrofes, fome, guerras e doenças abrem caminho para o surgimento de uma Nova Ordem Mundial comandada por Mikhel Brasak. Em meio à escuridão a fé se tornou um crime  e sobreviver um ato de resistência.', cover: './assets/capas/destino.png', buy: { url: 'https://www.amazon.com.br/Destino-Brasak-Geovanna-Moura-ebook/dp/B0FLCQ14Q3?dib=eyJ2IjoiMSJ9.MUyS14QpfmdwP21cS19qrg.f_GlltiXCNMmVRigPcQROthewfWP56LIlgdjc9X835I&dib_tag=se&qid=1792263773&refinements=p_27%3AGeovanna+Moura&s=digital-text&sr=1-1&text=Geovanna+Moura&linkCode=ll2&tag=ajtoriani-20&linkId=23f312e68f177710d16aa470c0856898&ref_=as_li_ss_tl', label: 'Comprar' }, instagram: {url: 'https://www.instagram.com/gk.mouras/', handle: '@gk.mouras' },  }
  ],
  'suspense-terror': [
    { title: 'Este Mundo Tenebroso', author: 'Frank Peretti',
      synopsis: 'Em uma pequena cidade, uma jovem chamada Sally Roe fica no centro de uma trama sombria. Enquanto os moradores enfrentam conflitos e ameaças, anjos e demônios travam uma batalha espiritual invisível que influencia os acontecimentos humanos.',
      cover: './assets/capas/tenebroso.png', buy: { url: 'https://www.amazon.com.br/Este-mundo-tenebroso-Invadindo-trevas-ebook/dp/B0B1FZFWC7?crid=1ASS5G8YHI91G&dib=eyJ2IjoiMSJ9.ZS90_8oAYaClDidx4ZnXoRyXrSA-5lgwqw6US3IzyKLYsgs0_TjokSqIqly0MrJMVa-npSFbRkJLjkLxULHRFA.ZYCgsaoQGb2oee89_ZCVIgFJJALc8N2F4l-O7oUhtgY&dib_tag=se&keywords=este+mundo+tenebroso&qid=1792265234&s=digital-text&sprefix=este+mun%2Cdigital-text%2C226&sr=1-1&linkCode=ll2&tag=ajtoriani-20&linkId=0c202201b651d0cf270e510978220cf0&ref_=as_li_ss_tl', label: 'Comprar' }, instagram: {url: 'https://www.facebook.com/officialfrankperetti/', handle: '@frankperetti' }
       },
    { title: 'Vicky Frankenstein Precisa Morrer',  author: 'Gabrielli Casseta',
      synopsis: 'Quando o homem que ama a abandona, Vicky decide fazer o impensável, e em um impulso, resolve criar alguém que a ame incondicionalmente. Mas há fronteiras que não deveriam ser cruzadas.',
      cover: './assets/capas/vicky.png',
      buy: { url: 'https://www.amazon.com.br/Frankenstein-precisa-morrer-Gabrielli-Casseta-ebook/dp/B0FXZY35XH?&linkCode=ll2&tag=ajtoriani-20&linkId=f4beff38ccac97e026c250bd69b63d97&ref_=as_li_ss_tl', label: 'Comprar' }, instagram: {url: 'https://www.instagram.com/gabicasseta/', handle: '@gabicasseta' }
       },
    { title: 'Esse Monstro Acorrentado a Mim', note: null, author: 'Sophia Oliveira',
      synopsis: 'Mara não hesitou quando foi até o Monstro que a chamou por tanto tempo. Surgiu uma amizade duradoura e ambos precisavam um do outro para sobreviver. Por anos, a jovem guardou esse segredo. Era a menina do monstro.',
      cover: './assets/capas/monstro.png', buy: { url: 'https://www.amazon.com.br/Esse-monstro-acorrentado-Sophia-Oliveira-ebook/dp/B0DL5GVYR4?&linkCode=ll2&tag=ajtoriani-20&linkId=2f896b7506e2a46a81359f231ee0acf8&ref_=as_li_ss_tl', label: 'Comprar' }, instagram: {url: 'https://www.instagram.com/sophiaoliveirae/', handle: '@sophiaoliveirae' }
      }
  ]
};
