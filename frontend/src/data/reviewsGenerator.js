// Rich National Community Reviews & Rating Breakdown Engine for ALL 228+ Brazilian Trails & 30 Stays

const REVIEWERS = [
  { nome: 'Mariana Souza', uf: 'GO', nivel: 'avancado', bg: '059669' },
  { nome: 'Lucas Mendes', uf: 'MG', nivel: 'intermediario', bg: '0284c7' },
  { nome: 'Camila Ferreira', uf: 'SP', nivel: 'avancado', bg: '7c3aed' },
  { nome: 'Rafael Almeida', uf: 'RJ', nivel: 'intermediario', bg: 'd97706' },
  { nome: 'Juliana Costa', uf: 'BA', nivel: 'intermediario', bg: '0d9488' },
  { nome: 'Pedro Antunes', uf: 'RS', nivel: 'avancado', bg: '2563eb' },
  { nome: 'Fernanda Lima', uf: 'DF', nivel: 'iniciante', bg: 'db2777' },
  { nome: 'Thiago Ribeiro', uf: 'PR', nivel: 'avancado', bg: '0f766e' },
  { nome: 'Beatriz Oliveira', uf: 'SC', nivel: 'intermediario', bg: '059669' },
  { nome: 'Gabriel Rocha', uf: 'GO', nivel: 'iniciante', bg: 'ca8a04' },
  { nome: 'Larissa Nogueira', uf: 'PE', nivel: 'intermediario', bg: '0284c7' },
  { nome: 'Bruno Carvalho', uf: 'CE', nivel: 'avancado', bg: '4f46e5' },
  { nome: 'Renata Barros', uf: 'MS', nivel: 'intermediario', bg: '16a34a' },
  { nome: 'Diego Vasconcelos', uf: 'AM', nivel: 'avancado', bg: '0d9488' },
  { nome: 'Aline Martins', uf: 'ES', nivel: 'iniciante', bg: 'ea580c' },
  { nome: 'Rodrigo Faria', uf: 'GO', nivel: 'avancado', bg: '15803d' }
];

function hashString(str = '') {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function daysAgoIso(days) {
  return new Date(Date.now() - days * 86400000).toISOString();
}

function makeAvatar(name, bg) {
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=${bg}&color=fff`;
}

// Hand-crafted signature reviews for flagship Brazilian destinations
const SIGNATURE_REVIEWS = {
  'salto-corumba': [
    {
      _id: 'sig-corumba-1',
      usuario_id: { _id: 'u-1', nome: 'Mariana Souza (GO)', nivel_experiencia: 'avancado', foto_perfil: makeAvatar('Mariana Souza', '059669') },
      avaliacao: 5,
      quando: 'Esta semana',
      comentario: 'Simplesmente imperdível! As 7 quedas do Salto Corumbá e a gruta natural formam um dos circuitos mais completos de Goiás. A queda principal de 50 metros impressiona demais e o banho no Poço Rico é revigorante.',
      dicas: 'Chegue antes das 9h para fotografar o mirante principal sem fila e leve sapatilha aquática para as pedras.',
      likes: 47,
      createdAt: daysAgoIso(2)
    },
    {
      _id: 'sig-corumba-2',
      usuario_id: { _id: 'u-16', nome: 'Rodrigo Faria (GO)', nivel_experiencia: 'avancado', foto_perfil: makeAvatar('Rodrigo Faria', '15803d') },
      avaliacao: 5,
      quando: 'Há 1 semana',
      comentario: 'Ficamos hospedados dentro do próprio Hotel & Camping Salto Corumbá e valeu cada centavo — acordar ao som da cachoeira e fazer a trilha cedo antes do movimento é sensacional.',
      dicas: 'Combine o fim de semana com Pirenópolis (fica a apenas 30 minutos de carro pela BR-414).',
      likes: 31,
      createdAt: daysAgoIso(7)
    },
    {
      _id: 'sig-corumba-3',
      usuario_id: { _id: 'u-7', nome: 'Fernanda Lima (DF)', nivel_experiencia: 'iniciante', foto_perfil: makeAvatar('Fernanda Lima', 'db2777') },
      avaliacao: 5,
      quando: 'Há 2 semanas',
      comentario: 'Fui em família com crianças e todos conseguiram aproveitar as trilhas principais e os poços mais calmos com muita segurança. Estrutura excelente e sinalização bem cuidada.',
      dicas: 'Leve saco estanque para o celular na travessia perto da Gruta e protetor solar biodegradável.',
      likes: 19,
      createdAt: daysAgoIso(14)
    }
  ],
  'sertao-zen': [
    {
      _id: 'rev-1',
      usuario_id: { _id: 'u-1', nome: 'Mariana Souza (GO)', nivel_experiencia: 'avancado', foto_perfil: makeAvatar('Mariana Souza', '059669') },
      avaliacao: 5,
      quando: 'Há 4 dias',
      comentario: 'Visual absurdo do cerrado de altitude na Chapada dos Veadeiros. Sair antes das 7h da manhã de Alto Paraíso fez toda a diferença no calor da subida inicial.',
      dicas: 'Levem pelo menos 3 litros de água por pessoa na seca e baixem o GPX offline antes da portaria.',
      likes: 34,
      createdAt: daysAgoIso(4)
    },
    {
      _id: 'rev-2',
      usuario_id: { _id: 'u-2', nome: 'Lucas Mendes (MG)', nivel_experiencia: 'intermediario', foto_perfil: makeAvatar('Lucas Mendes', '0284c7') },
      avaliacao: 5,
      quando: 'Há 11 dias',
      comentario: 'Trilha limpa e muito bem marcada por totens de pedra. Chegar no platô com vista 360 graus dos campos de sempre-viva compensa cada passo dos 16 km.',
      dicas: 'Use bota já amaciada e protetor labial — venta bastante lá em cima.',
      likes: 22,
      createdAt: daysAgoIso(11)
    }
  ],
  'trilha-dos-saltos': [
    {
      _id: 'rev-3',
      usuario_id: { _id: 'u-4', nome: 'Rafael Almeida (RJ)', nivel_experiencia: 'intermediario', foto_perfil: makeAvatar('Rafael Almeida', 'd97706') },
      avaliacao: 5,
      quando: 'Há 3 dias',
      comentario: 'As Corredeiras no final salvam a energia da subida. Vale separar o dia inteiro para curtir o Salto de 120m e o Garimpão de 80m com calma no Parque Nacional.',
      dicas: 'A subida final na volta é íngreme; guarde água gelada para os últimos 2 km.',
      likes: 39,
      createdAt: daysAgoIso(3)
    },
    {
      _id: 'rev-3b',
      usuario_id: { _id: 'u-3', nome: 'Camila Ferreira (SP)', nivel_experiencia: 'avancado', foto_perfil: makeAvatar('Camila Ferreira', '7c3aed') },
      avaliacao: 5,
      quando: 'Há 9 dias',
      comentario: 'Uma das trilhas mais bem estruturadas do Brasil! Dá para ir a pé da Vila de São Jorge até a portaria do parque e voltar no fim da tarde para um jantar incrível.',
      dicas: 'Chegue na abertura da portaria (8h) para pegar a melhor luz no mirante do Salto 120m.',
      likes: 25,
      createdAt: daysAgoIso(9)
    }
  ],
  'janela-do-ceu-ibitipoca-mg': [
    {
      _id: 'sig-ibiti-1',
      usuario_id: { _id: 'u-2', nome: 'Lucas Mendes (MG)', nivel_experiencia: 'avancado', foto_perfil: makeAvatar('Lucas Mendes', '0284c7') },
      avaliacao: 5,
      quando: 'Há 3 dias',
      comentario: 'O ponto alto do circuito na Janela do Céu é de tirar o fôlego — o poço infinito na borda do precipício olhando o mar de montanhas de Minas é surreal!',
      dicas: 'Reserve o ingresso do Parque Estadual do Ibitipoca com antecedência e comece às 7h30.',
      likes: 42,
      createdAt: daysAgoIso(3)
    },
    {
      _id: 'sig-ibiti-2',
      usuario_id: { _id: 'u-3', nome: 'Camila Ferreira (SP)', nivel_experiencia: 'intermediario', foto_perfil: makeAvatar('Camila Ferreira', '7c3aed') },
      avaliacao: 5,
      quando: 'Há 10 dias',
      comentario: 'Os 16 km passam voando porque cada parada (Gruta dos Viajantes, Lombada, Cachoeirinha) parece outro mundo. A vila de Conceição do Ibitipoca tem chalés super aconchegantes.',
      dicas: 'Leve lanterna para as grutas no caminho e corta-vento para o Pico da Lombada.',
      likes: 28,
      createdAt: daysAgoIso(10)
    }
  ],
  'morro-pai-inacio-ba': [
    {
      _id: 'sig-paiinacio-1',
      usuario_id: { _id: 'u-5', nome: 'Juliana Costa (BA)', nivel_experiencia: 'intermediario', foto_perfil: makeAvatar('Juliana Costa', '0d9488') },
      avaliacao: 5,
      quando: 'Esta semana',
      comentario: 'Subida curta e recompensadora com o pôr do sol mais famoso da Chapada Diamantina. Vista panorâmica do Morro do Camelo e dos Três Irmãos.',
      dicas: 'Suba por volta das 15h30 para garantir um bom lugar no platô antes do entardecer.',
      likes: 51,
      createdAt: daysAgoIso(2)
    },
    {
      _id: 'sig-paiinacio-2',
      usuario_id: { _id: 'u-11', nome: 'Larissa Nogueira (PE)', nivel_experiencia: 'iniciante', foto_perfil: makeAvatar('Larissa Nogueira', '0284c7') },
      avaliacao: 5,
      quando: 'Há 12 dias',
      comentario: 'Mesmo para iniciantes, dá para subir devagar admirando as bromélias e orquídeas rupestres. Ficar hospedado em Lençóis ou no Vale do Capão facilita muito o roteiro.',
      dicas: 'Use tênis com boa aderência nas pedras da trilha e leve agasalho leve para o vento no topo.',
      likes: 21,
      createdAt: daysAgoIso(12)
    }
  ],
  'cachoeira-casca-danta-mg': [
    {
      _id: 'sig-canastra-1',
      usuario_id: { _id: 'u-8', nome: 'Thiago Ribeiro (PR)', nivel_experiencia: 'avancado', foto_perfil: makeAvatar('Thiago Ribeiro', '0f766e') },
      avaliacao: 5,
      quando: 'Há 5 dias',
      comentario: 'Os 186 metros da primeira grande queda do Rio São Francisco arrepiam só de escutar de longe. A neblina refresca o cânion inteiro na parte baixa.',
      dicas: 'Se tiver disposição, faça tanto a parte baixa (Portaria 4) quanto o mirante na parte alta do parque.',
      likes: 36,
      createdAt: daysAgoIso(5)
    }
  ],
  'canion-itaimbezinho-cambara-rs': [
    {
      _id: 'sig-itaimb-1',
      usuario_id: { _id: 'u-6', nome: 'Pedro Antunes (RS)', nivel_experiencia: 'avancado', foto_perfil: makeAvatar('Pedro Antunes', '2563eb') },
      avaliacao: 5,
      quando: 'Há 4 dias',
      comentario: 'Paredões verticais colossais de 720 metros com duas cascatas despencando no abismo. Trilha do Vértice e do Cotovelo muito bem cuidadas e acessíveis.',
      dicas: 'Verifique a previsão de neblina (viração) pela manhã e leve casaco corta-vento mesmo no verão.',
      likes: 44,
      createdAt: daysAgoIso(4)
    }
  ],
  'cataratas-do-iguacu-trilha-pr': [
    {
      _id: 'sig-iguacu-1',
      usuario_id: { _id: 'u-8', nome: 'Thiago Ribeiro (PR)', nivel_experiencia: 'intermediario', foto_perfil: makeAvatar('Thiago Ribeiro', '0f766e') },
      avaliacao: 5,
      quando: 'Esta semana',
      comentario: 'Energia indescritível na passarela da Garganta do Diabo! O contato com a Mata Atlântica do Parque Nacional do Iguaçu é impecável.',
      dicas: 'Capa de chuva ou roupa que seque rápido é essencial na passarela final — e proteja o celular.',
      likes: 63,
      createdAt: daysAgoIso(1)
    }
  ]
};

const CATEGORY_TEMPLATES = {
  cachoeira: [
    (t) => ({
      comentario: `Água cristalina e visual incrível em ${t.nome}! O trecho de ${t.extensao_km} km em ${t.localizacao?.municipio} (${t.localizacao?.estado || 'GO'}) tem poços perfeitos para banho e descanso.`,
      dicas: `Saia cedo para pegar a luz do sol batendo direto na queda e leve tênis com solado aderente para pedras molhadas.`
    }),
    (t) => ({
      comentario: `Uma das cachoeiras mais bonitas que já visitei em ${t.localizacao?.estado || 'GO'}. A trilha está bem definida e o som da água no cânion compensa totalmente o trajeto.`,
      dicas: `Fique sempre atento à previsão de chuva nas cabeceiras (risco de cabeça d'água) e baixe o GPX antes de sair.`
    }),
    (t) => ({
      comentario: `Experiência espetacular em ${t.localizacao?.municipio}! Combinei o passeio com pousada próxima e consegui aproveitar o poço bem tranquilo logo pela manhã.`,
      dicas: `Leve saco estanque para celular, repelente biodegradável e pelo menos 2L de água para a caminhada.`
    })
  ],
  caverna: [
    (t) => ({
      comentario: `Espeleologia de nível mundial em ${t.nome}! Os salões e formações calcárias impressionam demais pela escala e preservação.`,
      dicas: `Contrate guia local credenciado, leve lanterna principal + reserva e vá de calça comprida e bota fechada.`
    }),
    (t) => ({
      comentario: `Visual surreal na entrada e no interior da gruta em ${t.localizacao?.municipio} (${t.localizacao?.estado || 'GO'}). Vale muito separar meio dia ou dia inteiro com calma.`,
      dicas: `Evite chinelos; o terreno interno pode ser úmido e escorregadio em vários trechos.`
    }),
    (t) => ({
      comentario: `Passeio inesquecível! A sensação de explorar ${t.nome} com a equipe local foi super segura e enriquecedora.`,
      dicas: `Deixe uma troca de roupa seca no carro ou na pousada para a volta.`
    })
  ],
  mirante: [
    (t) => ({
      comentario: `Vista panorâmica absurda lá do alto de ${t.nome}! Os ${t.desnivel_metros || 180}m de desnível entregam um dos horizontes mais bonitos de ${t.localizacao?.estado || 'GO'}.`,
      dicas: `Suba no início da manhã ou no final da tarde para o pôr do sol e leve lanterna de cabeça para a descida.`
    }),
    (t) => ({
      comentario: `Subida muito prazerosa em ${t.localizacao?.municipio}, com vários pontos para fotos durante os ${t.extensao_km} km. Lá no cume o vento renova todas as energias!`,
      dicas: `Leve corta-vento leve, boné, protetor solar e 2,5L de água — quase não há sombra no topo.`
    }),
    (t) => ({
      comentario: `Valeu cada gota de suor! A vista 360° da serra recompensa demais e o trajeto tem marcação clara.`,
      dicas: `Confira o boletim climático antes de subir para evitar neblina fechada no mirante.`
    })
  ],
  parque: [
    (t) => ({
      comentario: `Parque super preservado em ${t.localizacao?.municipio} (${t.localizacao?.estado || 'GO'}). Excelente opção para contato real com a biodiversidade e trilhas bem demarcadas.`,
      dicas: `Verifique o horário de abertura da portaria, leve bastante água e recolha 100% do seu lixo.`
    }),
    (t) => ({
      comentario: `Adorei percorrer ${t.nome}! Dá para fazer com tranquilidade em cerca de ${t.tempo_estimado_horas}h aproveitando os mirantes e paradas naturais.`,
      dicas: `Baixe o arquivo .GPX offline aqui no Trilhas Brasil antes de entrar nas áreas sem sinal de celular.`
    }),
    (t) => ({
      comentario: `Estrutura muito boa e natureza exuberante! Ideal para colocar no roteiro de fim de semana pela região.`,
      dicas: `Protetor solar, chapéu e lanche leve garantem um passeio ainda melhor.`
    })
  ],
  trilha: [
    (t) => ({
      comentario: `Trilha incrível em ${t.localizacao?.municipio} (${t.localizacao?.estado || 'GO'})! Os ${t.extensao_km} km passam por paisagens muito variadas e fotogênicas.`,
      dicas: `Bota ou tênis de trilha já amaciado + 2,5L de água e GPX baixado offline são indispensáveis.`
    }),
    (t) => ({
      comentario: `Percurso autêntico e bem recompensador (${t.tempo_estimado_horas}h de caminhada). Excelente para quem gosta de ecoturismo de verdade longe da cidade.`,
      dicas: `Comece cedo para evitar o sol forte do meio-dia e avise alguém de confiança na aba SOS.`
    }),
    (t) => ({
      comentario: `Fiquei impressionado com a beleza de ${t.nome}! A hospedagem perto da entrada da trilha tornou a logística super prática.`,
      dicas: `Leve bastão de caminhada se quiser poupar os joelhos nas descidas com cascalho.`
    })
  ]
};

/**
 * Deterministically generate 3 rich, realistic Brazilian community reviews for ANY trail.
 */
export function getSeedReviewsForTrail(trail) {
  if (!trail || !trail._id) return [];
  const sig = SIGNATURE_REVIEWS[trail._id];
  const cat = CATEGORY_TEMPLATES[trail.categoria] ? trail.categoria : 'trilha';
  const templates = CATEGORY_TEMPLATES[cat];
  const seed = hashString(trail._id);
  const baseRating = Number(trail.estatisticas?.media_avaliacoes || 4.8);

  const generated = templates.map((builder, idx) => {
    const reviewer = REVIEWERS[(seed + idx * 5) % REVIEWERS.length];
    const content = builder(trail);
    const stars = idx === 2 && baseRating < 4.75 ? 4 : 5;
    const days = 3 + ((seed + idx * 9) % 26);
    const quando = days <= 5 ? 'Esta semana' : days <= 13 ? 'Há 1 semana' : `Há ${Math.round(days / 7)} semanas`;
    const likes = 7 + ((seed + idx * 13) % 29);

    return {
      _id: `seed-rev-${trail._id}-${idx}`,
      usuario_id: {
        _id: `seed-u-${(seed + idx) % REVIEWERS.length}`,
        nome: `${reviewer.nome} (${reviewer.uf})`,
        nivel_experiencia: reviewer.nivel,
        foto_perfil: makeAvatar(reviewer.nome, reviewer.bg)
      },
      avaliacao: stars,
      quando,
      comentario: content.comentario,
      dicas: content.dicas,
      likes,
      verified: true,
      createdAt: daysAgoIso(days)
    };
  });

  if (sig && sig.length >= 2) {
    return [...sig, generated[2]];
  }
  if (sig && sig.length === 1) {
    return [sig[0], generated[1], generated[2]];
  }
  return generated;
}

/**
 * Compute live blended rating average, total count & 5★..1★ breakdown bars for any trail.
 */
export function computeRatingBreakdown(trail, reviews = [], userSubmittedCount = 0) {
  const baseCount = Number(trail?.estatisticas?.total_avaliacoes || 42);
  const baseAvg = Number(trail?.estatisticas?.media_avaliacoes || 4.8);

  const userReviews = reviews.filter((r) => String(r._id || '').startsWith('rev-'));
  const totalCount = baseCount + userReviews.length;

  let weightedSum = baseAvg * baseCount;
  userReviews.forEach((r) => {
    weightedSum += Number(r.avaliacao || 5);
  });
  const average = totalCount > 0 ? Math.min(5, Math.max(1, weightedSum / totalCount)) : baseAvg;

  // Realistic 5★ → 1★ distribution proportional to average
  const p5 = Math.round(Math.min(92, Math.max(48, (average - 3.6) * 62)));
  const p4 = Math.round(Math.min(36, Math.max(6, (100 - p5) * 0.72)));
  const p3 = Math.round(Math.max(1, (100 - p5 - p4) * 0.65));
  const p2 = Math.round(Math.max(0, (100 - p5 - p4 - p3) * 0.6));
  const p1 = Math.max(0, 100 - p5 - p4 - p3 - p2);

  return {
    average: Number(average.toFixed(1)),
    totalCount,
    userSubmittedCount: userSubmittedCount || userReviews.length,
    bars: [
      { stars: 5, pct: p5 },
      { stars: 4, pct: p4 },
      { stars: 3, pct: p3 },
      { stars: 2, pct: p2 },
      { stars: 1, pct: p1 }
    ]
  };
}

/**
 * Deterministic realistic rating & guest review summary for every curated Hospedagem.
 */
export function getStayRating(stay) {
  const h = hashString(stay?.id || stay?.nome || 'stay');
  const rating = Number((4.6 + (h % 4) * 0.1).toFixed(1));
  const count = 88 + (h % 310);
  const quotes = [
    '“Localização imbatível para sair cedo rumo às cachoeiras e café da manhã delicioso.”',
    '“Anfitriões super atenciosos, deram todas as dicas das trilhas e guias locais.”',
    '“Ambiente silencioso cercado de natureza — perfeito para descansar após a caminhada.”',
    '“Ótimo custo-benefício para trilheiros, chuveiro quente e estacionamento seguro.”'
  ];
  return {
    rating,
    count,
    quote: quotes[h % quotes.length]
  };
}
