// Curated guide of authentic accommodation hubs, eco-campings, pousadas & hotels near Goiás waterfalls and trails.
// Paired with live OpenStreetMap Overpass discovery and direct Google Maps / Booking links so travelers can check live rates.

export const STAY_TYPE_LABELS = {
  hotel_fazenda: 'Hotel Fazenda / Complexo',
  pousada: 'Pousada',
  camping: 'Eco-Camping',
  chale: 'Chalés & Cabanas',
  eco_lodge: 'Eco-Lodge & Refúgio',
  hotel: 'Hotel'
};

export const GOIAS_STAYS = [
  // === SALTO CORUMBÁ & CORUMBÁ DE GOIÁS ===
  {
    id: 'stay-salto-corumba-hotel',
    nome: 'Hotel & Camping Salto Corumbá',
    tipo: 'hotel_fazenda',
    municipio: 'Corumbá de Goiás',
    regiaoId: 'corumba',
    trilhasProximas: ['salto-corumba', 'gruta-e-poco-rico-corumba', 'cachoeira-rasga-saia-corumba'],
    distanciaAprox: 'Dentro do complexo (0 km das 7 quedas)',
    faixaPreco: '$$',
    destaques: [
      'Acesso direto às 7 cachoeiras e gruta',
      'Apartamentos, chalés e área de camping estruturada',
      'Restaurante goiano, piscinas e tirolesa'
    ],
    googleMapsQuery: 'Salto Corumbá Hotel Camping Corumbá de Goiás GO',
    bookingQuery: 'Corumbá de Goiás',
    destaqueParceiro: 'Dentro do Parque'
  },
  {
    id: 'stay-corumba-centro-historico',
    nome: 'Pousadas do Centro Histórico de Corumbá de Goiás',
    tipo: 'pousada',
    municipio: 'Corumbá de Goiás',
    regiaoId: 'corumba',
    trilhasProximas: ['salto-corumba', 'canion-e-cachoeira-do-ouro-corumba', 'trilha-bandeirantes-piri-corumba'],
    distanciaAprox: '7 km do Salto Corumbá',
    faixaPreco: '$$',
    destaques: [
      'Casarões coloniais charmosos e tranquilos',
      'Base ideal entre Salto Corumbá e Pirenópolis',
      'Café da manhã regional e estacionamento'
    ],
    googleMapsQuery: 'Pousadas em Corumbá de Goiás GO',
    bookingQuery: 'Corumbá de Goiás'
  },
  {
    id: 'stay-corumba-chales-serra',
    nome: 'Chalés & Refúgios da Serra de Corumbá (BR-414)',
    tipo: 'chale',
    municipio: 'Corumbá de Goiás',
    regiaoId: 'corumba',
    trilhasProximas: ['salto-corumba', 'gruta-e-poco-rico-corumba', 'trilha-bandeirantes-piri-corumba'],
    distanciaAprox: '4–9 km das cachoeiras',
    faixaPreco: '$$$',
    destaques: [
      'Cabanas privativas com vista para o Cerrado',
      'Ofurô, redário e fácil acesso ao Rio Corumbá',
      'Ideal para casais e grupos de trilha'
    ],
    googleMapsQuery: 'Chalés perto Salto Corumbá Corumbá de Goiás',
    bookingQuery: 'Corumbá de Goiás'
  },

  // === PIRENÓPOLIS & SERRA DOS PIRENEUS ===
  {
    id: 'stay-piri-centro-historico',
    nome: 'Pousadas do Centro Histórico & Rua do Lazer',
    tipo: 'pousada',
    municipio: 'Pirenópolis',
    regiaoId: 'pireneus',
    trilhasProximas: ['pico-dos-pireneus', 'cachoeira-do-abade', 'santuario-vagafogo-pirenopolis', 'cachoeira-das-araras-pirenopolis'],
    distanciaAprox: '5–18 km das cachoeiras de Pirenópolis',
    faixaPreco: '$$',
    destaques: [
      'Gastronomia noturna a pé após a trilha',
      'Piscina aquecida, jardins e arquitetura colonial',
      'Agências de guias e passeios 4x4 na porta'
    ],
    googleMapsQuery: 'Pousadas Centro Histórico Pirenópolis GO',
    bookingQuery: 'Pirenópolis',
    destaqueParceiro: 'Mais Procurado'
  },
  {
    id: 'stay-piri-chales-serra',
    nome: 'Eco-Chalés na Estrada do Parque dos Pireneus',
    tipo: 'chale',
    municipio: 'Pirenópolis',
    regiaoId: 'pireneus',
    trilhasProximas: ['pico-dos-pireneus', 'morro-do-frota-pirenopolis', 'cachoeira-do-abade', 'bonsucesso-pirenopolis'],
    distanciaAprox: '2–8 km do Parque Estadual dos Pireneus',
    faixaPreco: '$$$',
    destaques: [
      'Silêncio total na serra acima de 1.100m',
      'Saída rápida para nascer do sol no Pico dos Pireneus',
      'Lareira para noites frias da seca'
    ],
    googleMapsQuery: 'Chalés Parque dos Pireneus Pirenópolis GO',
    bookingQuery: 'Pirenópolis'
  },
  {
    id: 'stay-piri-campings',
    nome: 'Campings Ecológicos de Pirenópolis & Cocalzinho',
    tipo: 'camping',
    municipio: 'Pirenópolis',
    regiaoId: 'pireneus',
    trilhasProximas: ['cachoeira-dos-dragoes', 'cachoeira-usina-velha-pirenopolis', 'santa-maria-lazaro-pirenopolis', 'salto-corumba'],
    distanciaAprox: '1–6 km das trilhas',
    faixaPreco: '$',
    destaques: [
      'Áreas gramadas arborizadas com ducha quente',
      'Cozinha comunitária e ponto de energia',
      'Ótimo custo-benefício para trilheiros'
    ],
    googleMapsQuery: 'Camping Pirenópolis GO cachoeiras',
    bookingQuery: 'Pirenópolis'
  },

  // === CHAPADA DOS VEADEIROS (SÃO JORGE, ALTO PARAÍSO, CAVALCANTE) ===
  {
    id: 'stay-sao-jorge-pousadas',
    nome: 'Pousadas & Chalés da Vila de São Jorge',
    tipo: 'pousada',
    municipio: 'Alto Paraíso de Goiás',
    regiaoId: 'veadeiros',
    trilhasProximas: ['trilha-dos-saltos', 'vale-da-lua', 'travessia-sete-quedas', 'cachoeira-do-abismo-sao-jorge', 'salto-garimpao-80m'],
    distanciaAprox: '0,8 km da portaria do Parque Nacional',
    faixaPreco: '$$',
    destaques: [
      'Vá a pé até a portaria do Parque Nacional da Chapada',
      'Clima de vila, restaurantes e céu super estrelado',
      'Base perfeita para Saltos, Canions e Vale da Lua'
    ],
    googleMapsQuery: 'Pousadas Vila de São Jorge Chapada dos Veadeiros GO',
    bookingQuery: 'São Jorge Goiás',
    destaqueParceiro: 'Base do Parque Nacional'
  },
  {
    id: 'stay-alto-paraiso-eco',
    nome: 'Eco-Lodges & Pousadas em Alto Paraíso de Goiás',
    tipo: 'eco_lodge',
    municipio: 'Alto Paraíso de Goiás',
    regiaoId: 'veadeiros',
    trilhasProximas: ['cachoeira-dos-couros', 'circuito-loquinhas', 'cachoeira-almecegas', 'pico-pouso-alto-1691m'],
    distanciaAprox: '3–14 km das cachoeiras de Alto Paraíso',
    faixaPreco: '$$',
    destaques: [
      'Infraestrutura completa (mercados, farmácias, guias)',
      'Chalés sustentáveis com vista para o Morro da Baleia',
      'Fácil acesso à GO-118 (Pouso Alto e Almécegas)'
    ],
    googleMapsQuery: 'Pousadas Alto Paraíso de Goiás',
    bookingQuery: 'Alto Paraíso de Goiás'
  },
  {
    id: 'stay-cavalcante-kalunga',
    nome: 'Pousadas de Cavalcante & Campings Comunidade Kalunga',
    tipo: 'pousada',
    municipio: 'Cavalcante',
    regiaoId: 'veadeiros',
    trilhasProximas: ['santa-barbara-kalunga', 'cachoeira-capivara-candaru', 'complexo-rei-do-prata', 'cachoeira-ponte-de-pedra-cavalcante'],
    distanciaAprox: '2–24 km do Engenho II / Santa Bárbara',
    faixaPreco: '$$',
    destaques: [
      'Apoia diretamente o turismo de base comunitária Kalunga',
      'Fácil agendamento de guias locais obrigatórios',
      'Tranquilidade no norte da Chapada dos Veadeiros'
    ],
    googleMapsQuery: 'Pousadas Cavalcante GO Chapada dos Veadeiros',
    bookingQuery: 'Cavalcante Goiás'
  },

  // === FORMOSA & SALTO DO ITIQUIRA ===
  {
    id: 'stay-itiquira-pousadas',
    nome: 'Pousadas & Chalés na Estrada do Salto do Itiquira',
    tipo: 'chale',
    municipio: 'Formosa',
    regiaoId: 'itiquira',
    trilhasProximas: ['salto-do-itiquira', 'cachoeira-indaia-formosa', 'buraco-das-araras-formosa', 'lagoa-feia-trilha-orla-formosa'],
    distanciaAprox: '3–12 km do Parque Municipal do Itiquira',
    faixaPreco: '$$',
    destaques: [
      'Acesso matinal ao Salto do Itiquira (168m) antes da lotação',
      'Piscinas naturais, café colonial e área verde',
      'Próximo à Lagoa Feia e ao Bisnau'
    ],
    googleMapsQuery: 'Pousadas perto Salto do Itiquira Formosa GO',
    bookingQuery: 'Formosa Goiás',
    destaqueParceiro: 'Perto da Queda de 168m'
  },

  // === TERRA RONCA & MAMBAÍ ===
  {
    id: 'stay-terra-ronca-vila',
    nome: 'Pousadas da Vila de São João & Guarani de Goiás',
    tipo: 'pousada',
    municipio: 'São Domingos',
    regiaoId: 'terraronca',
    trilhasProximas: ['gruta-terra-ronca-i-ii', 'caverna-angelica-terra-ronca', 'caverna-sao-mateus-bernardo', 'gruta-sao-bernardo-terra-ronca'],
    distanciaAprox: '4–15 km da boca da Caverna Terra Ronca',
    faixaPreco: '$',
    destaques: [
      'Acolhimento raiz goiano com comida feita no fogão a lenha',
      'Contato direto com guias espeleológicos credenciados',
      'Opção de camping sob o céu sem poluição luminosa'
    ],
    googleMapsQuery: 'Pousadas Parque Estadual Terra Ronca São Domingos GO',
    bookingQuery: 'São Domingos Goiás'
  },
  {
    id: 'stay-mambai-chales',
    nome: 'Pousadas & Chalés de Aventura em Mambaí',
    tipo: 'chale',
    municipio: 'Mambaí',
    regiaoId: 'terraronca',
    trilhasProximas: ['mambai-cachoeira-funil', 'canion-poco-azul-mambai', 'caverna-da-tarimba-mambai', 'cachoeira-da-claraboia-mambai'],
    distanciaAprox: '3–14 km das cavernas e do Poço Azul',
    faixaPreco: '$$',
    destaques: [
      'Base para rapel na Cachoeira do Funil e Tarimba',
      'Parceria com operadores de tirolesa e espeleoturismo',
      'Fácil acesso pela BR-020'
    ],
    googleMapsQuery: 'Pousadas Mambaí GO',
    bookingQuery: 'Mambaí Goiás'
  },

  // === CALDAS NOVAS, RIO QUENTE & SUL ===
  {
    id: 'stay-caldas-termas',
    nome: 'Hotéis & Resorts de Águas Termais (Caldas Novas / Rio Quente)',
    tipo: 'hotel',
    municipio: 'Caldas Novas',
    regiaoId: 'caldas',
    trilhasProximas: ['parque-serra-caldas', 'trilha-paredao-rio-quente'],
    distanciaAprox: '4–8 km da portaria do PESCAN',
    faixaPreco: '$$',
    destaques: [
      'Recupere as pernas em piscinas termais naturais após a trilha',
      'Enorme oferta de pousadas, flats e hotéis família',
      'Saída rápida para a Serra de Caldas Novas'
    ],
    googleMapsQuery: 'Hotéis e Pousadas perto Parque Estadual Serra de Caldas Novas GO',
    bookingQuery: 'Caldas Novas'
  },

  // === PARQUE NACIONAL DAS EMAS, PARAÚNA & CIDADE DE GOIÁS ===
  {
    id: 'stay-emas-mineiros',
    nome: 'Pousadas do Cerrado & Base em Mineiros / Chapadão do Céu',
    tipo: 'eco_lodge',
    municipio: 'Mineiros',
    regiaoId: 'emas',
    trilhasProximas: ['parque-nacional-emas', 'cachoeira-da-usina-mineiros'],
    distanciaAprox: 'Base oficial do Parque Nacional das Emas',
    faixaPreco: '$$',
    destaques: [
      'Ideal para safári fotográfico e bioluminescência dos cupinzeiros',
      'Apoio para contratação de veículos 4x4 e guias do ICMBio',
      'Conforto após travessias longas no sudoeste goiano'
    ],
    googleMapsQuery: 'Pousadas Mineiros GO Parque Nacional das Emas',
    bookingQuery: 'Mineiros Goiás'
  },
  {
    id: 'stay-cidade-goias-historica',
    nome: 'Pousadas Coloniais da Cidade de Goiás (Patrimônio UNESCO)',
    tipo: 'pousada',
    municipio: 'Goiás',
    regiaoId: 'goiania',
    trilhasProximas: ['serra-dourada-pedra-goiana', 'cachoeira-das-andorinhas-goias'],
    distanciaAprox: '6–18 km da Serra Dourada e cachoeiras',
    faixaPreco: '$$',
    destaques: [
      'Hospedagem histórica ao lado do Rio Vermelho e Museu Cora Coralina',
      'Base perfeita para o Parque Estadual da Serra Dourada',
      'Doces cristalizados e culinária tradicional goiana'
    ],
    googleMapsQuery: 'Pousadas Cidade de Goiás GO',
    bookingQuery: 'Goiás'
  },
  {
    id: 'stay-goiania-metropolitana',
    nome: 'Hotéis & Eco-Pousadas — Goiânia, Trindade e Serra das Areias',
    tipo: 'hotel',
    municipio: 'Goiânia',
    regiaoId: 'goiania',
    trilhasProximas: ['parque-altamiro-pacheco', 'serra-das-areias-aparecida', 'flona-silvania-trilha-mata'],
    distanciaAprox: '10–25 km dos parques metropolitanos',
    faixaPreco: '$$',
    destaques: [
      'Acesso prático ao PEAMP, Serra das Areias e FLONA de Silvânia',
      'Ideal como ponto de chegada aéreo para expedições pelo estado',
      'Locadoras de carros e lojas de equipamentos outdoor'
    ],
    googleMapsQuery: 'Hotéis Goiânia GO',
    bookingQuery: 'Goiânia'
  },

  // === CHAPADA DIAMANTINA (BA) ===
  {
    id: 'stay-diamantina-capao-lencois',
    nome: 'Pousadas & Chalés de Lençóis e Vale do Capão',
    tipo: 'pousada',
    municipio: 'Palmeiras',
    estado: 'BA',
    regiaoId: 'diamantina',
    trilhasProximas: ['morro-pai-inacio-ba', 'cachoeira-da-fumaca-ba', 'travessia-vale-do-pati-ba', 'poco-encantado-itaete-ba', 'cachoeira-do-buracao-ibicoara-ba'],
    distanciaAprox: 'Base oficial para Pai Inácio, Fumaça e Vale do Pati',
    faixaPreco: '$$',
    destaques: [
      'Saída a pé para a trilha da Cachoeira da Fumaça (340m)',
      'Pousadas ecológicas, culinária baiana e guias credenciados',
      'Opções de eco-campings no Vale do Capão e Mucugê'
    ],
    googleMapsQuery: 'Pousadas Vale do Capão Lençóis Chapada Diamantina BA',
    bookingQuery: 'Lençóis Bahia',
    destaqueParceiro: 'Chapada Diamantina'
  },

  // === SERRA DA CANASTRA, CAPITÓLIO & ESPINHAÇO (MG) ===
  {
    id: 'stay-canastra-capitolio-mg',
    nome: 'Pousadas da Serra da Canastra & Chalés de Capitólio',
    tipo: 'hotel_fazenda',
    municipio: 'São Roque de Minas',
    estado: 'MG',
    regiaoId: 'canastra',
    trilhasProximas: ['cachoeira-casca-danta-mg', 'canions-capitolio-trilha-sol-mg', 'cachoeira-do-tabuleiro-mg', 'serra-do-cipo-cachoeira-grande-mg'],
    distanciaAprox: '2–14 km das cachoeiras e portarias do Parque',
    faixaPreco: '$$',
    destaques: [
      'Café da manhã mineiro com autêntico Queijo Canastra artesanal',
      'Passeios 4x4 integrados para Casca d’Anta e nascentes',
      'Chalés panorâmicos com vista para o Lago de Furnas'
    ],
    googleMapsQuery: 'Pousadas Serra da Canastra São Roque de Minas MG',
    bookingQuery: 'São Roque de Minas',
    destaqueParceiro: 'Destaque MG'
  },

  // === SERRA DOS ÓRGÃOS, RIO & ILHA GRANDE (RJ) ===
  {
    id: 'stay-rj-serra-ilha-grande',
    nome: 'Pousadas de Teresópolis, Vila do Abraão & Itatiaia',
    tipo: 'pousada',
    municipio: 'Teresópolis',
    estado: 'RJ',
    regiaoId: 'rj_serra',
    trilhasProximas: ['travessia-petropolis-teresopolis-rj', 'pedra-da-gavea-rj', 'trilha-lopes-mendes-ilha-grande-rj', 'pico-agulhas-negras-itatiaia-rj'],
    distanciaAprox: 'Acesso direto às portarias PARNASO e trilhas da Ilha',
    faixaPreco: '$$',
    destaques: [
      'Refúgios de montanha com lareira na Serra dos Órgãos',
      'Pousadas pé na areia na Vila do Abraão (Ilha Grande)',
      'Suporte logístico para travessias de alta montanha'
    ],
    googleMapsQuery: 'Pousadas Teresópolis Parque Nacional Serra dos Órgãos RJ',
    bookingQuery: 'Teresópolis',
    destaqueParceiro: 'Serra & Litoral RJ'
  },

  // === MANTIQUEIRA & CAPARAÓ (SP / MG / ES) ===
  {
    id: 'stay-mantiqueira-caparao',
    nome: 'Chalés da Mantiqueira (São Bento do Sapucaí & Alto Caparaó)',
    tipo: 'chale',
    municipio: 'São Bento do Sapucaí',
    estado: 'SP',
    regiaoId: 'mantiqueira',
    trilhasProximas: ['pedra-do-bau-sao-bento-sp', 'pico-da-bandeira-caparao-es-mg', 'travessia-serra-fina-pedra-da-mina-mg', 'trilha-pedra-azul-piscinas-es'],
    distanciaAprox: '3–10 km da Pedra do Baú e portaria do Pico da Bandeira',
    faixaPreco: '$$$',
    destaques: [
      'Chalés de montanha com lareira e vista das cristas acima de 1.800m',
      'Transfer 4x4 noturno para ataque ao cume do Pico da Bandeira',
      'Cafés especiais da Serra do Caparaó e Mantiqueira'
    ],
    googleMapsQuery: 'Chalés São Bento do Sapucaí Pedra do Baú SP',
    bookingQuery: 'São Bento do Sapucaí'
  },

  // === CÂNIONS DO SUL & URUBICI (RS / SC) ===
  {
    id: 'stay-canions-cambara-urubici',
    nome: 'Cabanas & Pousadas de Cambará do Sul, Praia Grande e Urubici',
    tipo: 'chale',
    municipio: 'Cambará do Sul',
    estado: 'RS',
    regiaoId: 'sul_canions',
    trilhasProximas: ['canion-itaimbezinho-cambara-rs', 'canion-fortaleza-pedra-segredo-rs', 'morro-da-igreja-pedra-furada-sc', 'trilha-rio-do-boi-canion-sc', 'lagoinha-do-leste-morro-coroa-sc'],
    distanciaAprox: '5–18 km dos Cânions Itaimbezinho, Fortaleza e Morro da Igreja',
    faixaPreco: '$$$',
    destaques: [
      'Cabanas panorâmicas estilo A-Frame com hidro e calefação',
      'Agendamento direto de voo de balão e guia para o Rio do Boi',
      'Café colonial serrano ideal para o frio dos Campos de Cima da Serra'
    ],
    googleMapsQuery: 'Cabanas e Pousadas Cambará do Sul Cânion Itaimbezinho RS',
    bookingQuery: 'Cambará do Sul',
    destaqueParceiro: 'Serra Gaúcha & SC'
  },

  // === FOZ DO IGUAÇU & PARANÁ ===
  {
    id: 'stay-iguacu-pr',
    nome: 'Eco-Hotéis & Pousadas de Foz do Iguaçu e Morretes',
    tipo: 'hotel',
    municipio: 'Foz do Iguaçu',
    estado: 'PR',
    regiaoId: 'iguacu',
    trilhasProximas: ['cataratas-do-iguacu-trilha-pr', 'pico-parana-1877m-pr', 'conjunto-marumbi-morretes-pr', 'parque-vila-velha-arenitos-pr'],
    distanciaAprox: '2–12 km do Parque Nacional do Iguaçu e Serra do Mar',
    faixaPreco: '$$',
    destaques: [
      'Hotéis imersos na Mata Atlântica ao lado das Cataratas',
      'Pousadas históricas em Morretes com barreado após o Marumbi',
      'Infraestrutura completa para famílias e expedições'
    ],
    googleMapsQuery: 'Hotéis perto Cataratas do Iguaçu Foz do Iguaçu PR',
    bookingQuery: 'Foz do Iguaçu'
  },

  // === JALAPÃO & LENÇÓIS MARANHENSES (TO / MA) ===
  {
    id: 'stay-jalapao-lencois',
    nome: 'Pousadas de Mateiros (Jalapão), Carolina & Atins / Barreirinhas',
    tipo: 'eco_lodge',
    municipio: 'Mateiros',
    estado: 'TO',
    regiaoId: 'jalapao',
    trilhasProximas: ['jalapao-fervedouros-dunas-to', 'lencois-maranhenses-travessia-ma', 'chapada-das-mesas-pedra-caida-ma'],
    distanciaAprox: 'Bases oficiais de expedições 4x4 e travessias',
    faixaPreco: '$$',
    destaques: [
      'Pousadas charmosas próximas aos Fervedouros e dunas',
      'Suporte de guias credenciados para travessia dos Lençóis',
      'Ar-condicionado e culinária regional após dias de sol'
    ],
    googleMapsQuery: 'Pousadas Mateiros Jalapão TO',
    bookingQuery: 'Barreirinhas Maranhão'
  },

  // === BONITO & CHAPADA DOS GUIMARÃES (MS / MT) ===
  {
    id: 'stay-bonito-guimaraes',
    nome: 'Eco-Pousadas de Bonito & Chapada dos Guimarães',
    tipo: 'eco_lodge',
    municipio: 'Bonito',
    estado: 'MS',
    regiaoId: 'pantanal',
    trilhasProximas: ['gruta-lago-azul-bonito-ms', 'boca-da-onca-bodoquena-ms', 'veu-de-noiva-chapada-guimaraes-mt'],
    distanciaAprox: '3–16 km das grutas, flutuações e cachoeiras',
    faixaPreco: '$$',
    destaques: [
      'Agendamento oficial de vouchers da Gruta do Lago Azul e flutuações',
      'Jardins visitados por araras e tucanos no café da manhã',
      'Piscina e chalés rodeados por mata nativa'
    ],
    googleMapsQuery: 'Pousadas Bonito MS',
    bookingQuery: 'Bonito Mato Grosso do Sul'
  },

  // === AMAZÔNIA, RORAIMA & NORDESTE (AM / RR / PA / PE / CE) ===
  {
    id: 'stay-amazonia-norte',
    nome: 'Selva Lodges, Pousadas de Presidente Figueiredo & Alter do Chão',
    tipo: 'eco_lodge',
    municipio: 'Presidente Figueiredo',
    estado: 'AM',
    regiaoId: 'amazonia',
    trilhasProximas: ['cachoeira-iracema-presidente-figueiredo-am', 'alter-do-chao-morro-piraoca-pa', 'monte-roraima-tepui-rr', 'pico-da-neblina-am', 'montanhas-tumucumaque-serra-navio-ap', 'serra-do-divisor-cachoeira-formosa-ac', 'serra-pacaas-novos-ro'],
    distanciaAprox: 'Bases estratégicas na Amazônia Legal e Roraima',
    faixaPreco: '$$',
    destaques: [
      'Imersão total na floresta com passeios de barco e trilhas guiadas',
      'Pousadas pé na areia do Rio Tapajós em Alter do Chão',
      'Apoio para expedições oficiais ao Monte Roraima e Neblina'
    ],
    googleMapsQuery: 'Pousadas Presidente Figueiredo AM',
    bookingQuery: 'Alter do Chão Pará'
  },
  {
    id: 'stay-nordeste-parques',
    nome: 'Pousadas de Noronha, Pipa, Ubajara, Catimbau & Xingó',
    tipo: 'pousada',
    municipio: 'Fernando de Noronha',
    estado: 'PE',
    regiaoId: 'lencois',
    trilhasProximas: ['trilha-baia-sancho-atalaia-pe', 'vale-do-catimbau-trilha-torres-pe', 'parque-ubajara-gruta-ce', 'serra-da-capivara-pedra-furada-pi', 'chapadao-pipa-falesias-rn', 'lajedo-pai-mateus-cabaceiras-pb', 'canion-do-xingo-talhado-se', 'serra-da-barriga-al', 'pedra-furada-jericoacoara-ce', 'cachoeira-veu-da-noiva-bonito-pe', 'trilha-visgueiro-piscinas-maragogi-al'],
    distanciaAprox: 'Perto dos parques, falésias e cânions do Nordeste',
    faixaPreco: '$$',
    destaques: [
      'Pousadas familiares com hospitalidade nordestina autêntica',
      'Saída rápida para trilhas costeiras, grutas e sítios rupestres',
      'Consulte opções em cada município diretamente no Maps'
    ],
    googleMapsQuery: 'Pousadas Fernando de Noronha PE',
    bookingQuery: 'Fernando de Noronha'
  },
  {
    id: 'stay-ibitipoca-monte-verde-mg',
    nome: 'Chalés & Pousadas de Conceição do Ibitipoca e Monte Verde',
    tipo: 'chale',
    municipio: 'Lima Duarte',
    estado: 'MG',
    regiaoId: 'canastra',
    trilhasProximas: ['janela-do-ceu-ibitipoca-mg', 'pedra-redonda-monte-verde-mg', 'pico-do-papagaio-aiuruoca-mg', 'santuario-do-caraca-cascatona-mg', 'sao-thome-cachoeira-veudenoiva-mg', 'pico-do-itambe-serro-mg'],
    distanciaAprox: '1–4 km das portarias do Parque do Ibitipoca e trilhas',
    faixaPreco: '$$',
    destaques: [
      'Chalés românticos com lareira e vista das serras mineiras',
      'Café da manhã artesanal com pão de queijo na chapa',
      'Base perfeita para o circuito da Janela do Céu e Mantiqueira'
    ],
    googleMapsQuery: 'Pousadas Conceição do Ibitipoca Lima Duarte MG',
    bookingQuery: 'Conceição do Ibitipoca',
    destaqueParceiro: 'Serra de Minas'
  },
  {
    id: 'stay-serra-gaucha-canela-rs',
    nome: 'Hotéis & Cabanas de Canela, Gramado e Prudentópolis',
    tipo: 'chale',
    municipio: 'Canela',
    estado: 'RS',
    regiaoId: 'sul_canions',
    trilhasProximas: ['cascata-do-caracol-canela-rs', 'parque-da-ferradura-vale-caixao-rs', 'guaritas-cacapava-do-sul-rs', 'serra-do-rio-do-rastro-canion-ronda-sc', 'cascata-do-avencal-urubici-sc', 'serra-do-corvo-branco-altos-sc', 'morro-do-macaco-bombinhas-sc'],
    distanciaAprox: '3–10 km da Cascata do Caracol e Parque da Ferradura',
    faixaPreco: '$$$',
    destaques: [
      'Cabanas em meio às araucárias com hidro e lareira',
      'Fácil deslocamento entre Canela, Urubici e Cambará do Sul',
      'Gastronomia serrana e cafés coloniais próximos'
    ],
    googleMapsQuery: 'Pousadas e Cabanas Canela Parque do Caracol RS',
    bookingQuery: 'Canela Rio Grande do Sul'
  },
  {
    id: 'stay-paraty-maua-brotas-sp-rj',
    nome: 'Pousadas de Paraty, Visconde de Mauá, Brotas e Ilhabela',
    tipo: 'pousada',
    municipio: 'Paraty',
    estado: 'RJ',
    regiaoId: 'rj_serra',
    trilhasProximas: ['cachoeira-escorrega-visconde-maua-rj', 'trilha-caixa-daco-trindade-paraty-rj', 'trilha-pontal-atalaia-arraial-cabo-rj', 'morro-dois-irmaos-vidigal-rj', 'pico-da-tijuca-1021m-rj', 'cachoeira-do-gato-castelhanos-ilhabela-sp', 'circuito-cachoeiras-brotas-sp', 'horto-florestal-campos-jordao-sp', 'pico-dos-marins-2420m-piquete-sp'],
    distanciaAprox: 'Acesso rápido às cachoeiras e praias selvagens RJ/SP',
    faixaPreco: '$$',
    destaques: [
      'Pousadas charmosas no Centro Histórico de Paraty e Maromba',
      'Eco-resorts e hotéis fazenda de aventura em Brotas e Ilhabela',
      'Guias locais para travessias na Mantiqueira e Costa Verde'
    ],
    googleMapsQuery: 'Pousadas Visconde de Mauá e Paraty RJ',
    bookingQuery: 'Paraty'
  },
  {
    id: 'stay-prudentopolis-campos-gerais-pr',
    nome: 'Pousadas das Cachoeiras Gigantes (Prudentópolis, Tibagi e Ilha do Mel)',
    tipo: 'pousada',
    municipio: 'Prudentópolis',
    estado: 'PR',
    regiaoId: 'iguacu',
    trilhasProximas: ['salto-sao-francisco-196m-prudentopolis-pr', 'ilha-do-mel-farol-encantadas-pr', 'buraco-do-padre-ponta-grossa-pr', 'canion-guartela-tibagi-pr'],
    distanciaAprox: 'Base para o Salto São Francisco (196m) e Cânion Guartelá',
    faixaPreco: '$$',
    destaques: [
      'Pousadas rurais ucranianas-paranaenses próximas aos grandes saltos',
      'Pousadas pé na areia sem carros na Ilha do Mel',
      'Fácil acesso ao Buraco do Padre e Campos Gerais'
    ],
    googleMapsQuery: 'Pousadas Prudentópolis Salto São Francisco PR',
    bookingQuery: 'Prudentópolis Paraná'
  }
];

export function getGoogleMapsStaysSearchUrl(trailOrCity, lat, lng) {
  if (Number.isFinite(lat) && Number.isFinite(lng)) {
    return `https://www.google.com/maps/search/pousadas+e+camping/@${lat.toFixed(5)},${lng.toFixed(5)},13z`;
  }
  const raw = String(trailOrCity || 'Brasil').trim();
  const hasStayKeyword = /pousada|hotel|chal[eé]|camping|cabana|lodge/i.test(raw);
  const q = encodeURIComponent(
    hasStayKeyword ? `${raw} Brasil` : `Pousadas e camping perto de ${raw} Brasil`
  );
  return `https://www.google.com/maps/search/?api=1&query=${q}`;
}

export function getBookingSearchUrl(city = 'Brasil', uf = '') {
  return `https://www.booking.com/searchresults.pt-br.html?ss=${encodeURIComponent(`${city}${uf ? `, ${uf}` : ''}, Brasil`)}`;
}

/**
 * Return the most relevant stays for any Brazilian trail or waterfall.
 */
export function getStaysForTrail(trail) {
  if (!trail) return GOIAS_STAYS.slice(0, 3);
  const trailId = trail._id || '';
  const mun = (trail.localizacao?.municipio || '').toLowerCase();
  const uf = (trail.localizacao?.estado || 'GO').toUpperCase();
  const reg = (trail.localizacao?.regiao || '').toLowerCase();

  // 1. Exact trail match
  const exact = GOIAS_STAYS.filter((s) => s.trilhasProximas?.includes(trailId));
  // 2. Same municipality
  const sameCity = GOIAS_STAYS.filter(
    (s) => !exact.includes(s) && mun && s.municipio.toLowerCase() === mun
  );
  // 3. Same macro-region heuristic across all 27 Brazilian states
  const regionKeywords = [
    { match: ['corumbá', 'salto corumbá'], regiaoId: 'corumba' },
    { match: ['pirenópolis', 'pireneus', 'cocalzinho'], regiaoId: 'pireneus' },
    { match: ['veadeiros', 'alto paraíso', 'cavalcante', 'colinas', 'são jorge', 'teresina'], regiaoId: 'veadeiros' },
    { match: ['formosa', 'itiquira', 'planaltina', 'água fria'], regiaoId: 'itiquira' },
    { match: ['terra ronca', 'são domingos', 'mambaí', 'posse', 'guarani', 'damianópolis'], regiaoId: 'terraronca' },
    { match: ['caldas', 'rio quente', 'piracanjuba', 'morrinhos', 'lagoa santa'], regiaoId: 'caldas' },
    { match: ['emas', 'mineiros', 'jataí', 'rio verde', 'paraúna', 'caiapônia', 'serranópolis'], regiaoId: 'emas' },
    { match: ['diamantina', 'lençóis', 'palmeiras', 'andaraí', 'ibicoara', 'itaetê'], regiaoId: 'diamantina' },
    { match: ['canastra', 'capitólio', 'cipó', 'espinhaço', 'carrancas'], regiaoId: 'canastra' },
    { match: ['teresópolis', 'tijuca', 'ilha grande', 'itatiaia', 'angra'], regiaoId: 'rj_serra' },
    { match: ['mantiqueira', 'sapucaí', 'caparaó', 'pedra azul', 'ubatuba', 'eldorado'], regiaoId: 'mantiqueira' },
    { match: ['cambará', 'urubici', 'aparados', 'praia grande', 'florianópolis'], regiaoId: 'sul_canions' },
    { match: ['iguaçu', 'paraná', 'morretes', 'vila velha', 'antonina'], regiaoId: 'iguacu' },
    { match: ['jalapão', 'mateiros', 'lençóis maranhenses', 'carolina', 'barreirinhas'], regiaoId: 'jalapao' },
    { match: ['bonito', 'bodoquena', 'guimarães'], regiaoId: 'pantanal' },
    { match: ['amazônia', 'roraima', 'neblina', 'figueiredo', 'alter do chão', 'tumucumaque', 'divisor', 'pacaás'], regiaoId: 'amazonia' },
    { match: ['noronha', 'catimbau', 'ubajara', 'capivara', 'pipa', 'cabaceiras', 'xingó', 'barriga'], regiaoId: 'lencois' }
  ];

  let inferredReg = uf === 'GO' ? 'goiania' : '';
  for (const rk of regionKeywords) {
    if (rk.match.some((k) => mun.includes(k) || reg.includes(k))) {
      inferredReg = rk.regiaoId;
      break;
    }
  }

  const sameReg = inferredReg
    ? GOIAS_STAYS.filter(
        (s) => !exact.includes(s) && !sameCity.includes(s) && s.regiaoId === inferredReg
      )
    : [];

  const merged = [...exact, ...sameCity, ...sameReg];
  if (merged.length > 0) return merged.slice(0, 3);

  const cityLabel = trail.localizacao?.municipio || 'Brasil';
  return [
    {
      id: `stay-dyn-${trailId || 'br'}`,
      nome: `Pousadas, Hotéis e Campings em ${cityLabel} (${uf})`,
      tipo: 'pousada',
      municipio: cityLabel,
      estado: uf,
      regiaoId: inferredReg || 'todos',
      distanciaAprox: `Base urbana mais próxima de ${trail.nome}`,
      faixaPreco: '$$',
      destaques: [
        `Consulte avaliações e diárias reais em ${cityLabel}, ${uf}`,
        'Apoie pousadas locais, chalés e guias da região',
        'Confira distância até a portaria da trilha no mapa 3D'
      ],
      googleMapsQuery: `Pousadas e hotéis em ${cityLabel} ${uf}`,
      bookingQuery: `${cityLabel}, ${uf}`
    }
  ];
}
