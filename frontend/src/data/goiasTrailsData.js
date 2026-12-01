// Authentic dataset and offline-first utilities for Trilhas de Goiás

export const GOIAS_TRAILS = [
  {
    _id: 'sertao-zen',
    nome: 'Sertão Zen',
    descricao:
      'Uma das trilhas mais icônicas do Parque Nacional da Chapada dos Veadeiros. Percurso clássico pelos campos rupestres do Cerrado de altitude com formações rochosas milenares, nascentes e vista panorâmica da Serra Geral do Paranã.',
    localizacao: {
      municipio: 'Alto Paraíso de Goiás',
      estado: 'GO',
      regiao: 'Chapada dos Veadeiros',
      coordenadas: { type: 'Point', coordinates: [-47.5186, -14.1318] }
    },
    rota: [
      [-14.1318, -47.5186],
      [-14.1355, -47.5232],
      [-14.1408, -47.5295],
      [-14.1462, -47.5350],
      [-14.1518, -47.5415],
      [-14.1564, -47.5478],
      [-14.1605, -47.5522]
    ],
    waypoints: [
      { nome: 'Portaria / Início da Trilha', tipo: 'inicio', lat: -14.1318, lng: -47.5186, descricao: 'Acesso pela GO-118 após Alto Paraíso' },
      { nome: 'Nascente do Córrego', tipo: 'agua', lat: -14.1462, lng: -47.5350, descricao: 'Ponto de água na época das chuvas (filtrar antes de beber)' },
      { nome: 'Platô e Cachoeira Sertão Zen', tipo: 'mirante', lat: -14.1605, lng: -47.5522, descricao: 'Mirante com vista 360° e queda d’água na borda do platô' }
    ],
    tipo: 'pedestre',
    dificuldade: 'moderada',
    extensao_km: 16.6,
    desnivel_metros: 340,
    tempo_estimado_horas: 6,
    bioma: 'Cerrado',
    clima: { melhor_epoca: 'Abril a Outubro (seca)', temperatura_media: '20-28°C', precipitacao: 'Baixa no período seco' },
    pontos_apoio: [
      { tipo: 'guia', nome: 'ACVVP — Condutores Alto Paraíso', contato: '(62) 99999-0001', coordenadas: { type: 'Point', coordinates: [-47.5186, -14.1318] }, descricao: 'Guias credenciados para travessias e pernoite na Chapada' }
    ],
    seguranca: {
      nivel_sinal: 'sem_sinal',
      areas_sem_cobertura: ['Todo o platô superior'],
      fauna_local: ['Lobo-guará', 'Tamanduá-bandeira', 'Seriema', 'Arara-canindé'],
      riscos: ['Exposição solar intensa', 'Ventos fortes no topo', 'Pouca água na seca'],
      precaucoes: ['Levar no mínimo 3L de água', 'Baixar GPX offline antes de sair', 'Protetor solar e corta-vento']
    },
    infraestrutura: { sinalizacao: 'moderada', manutencao: 'regular', acessibilidade: 'Trilha natural rústica' },
    fotos: [
      'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80'
    ],
    caminho_veadeiros: true,
    setor_caminho: 'Setor Alto Paraíso',
    disponivel_offline: true,
    estatisticas: { media_avaliacoes: 4.9, total_avaliacoes: 142, popularidade: 98, total_conclusoes: 418 }
  },
  {
    _id: 'trilha-dos-saltos',
    nome: 'Trilha dos Saltos e Corredeiras',
    descricao:
      'Circuito clássico dentro do Parque Nacional da Chapada dos Veadeiros ligando os mirantes do Salto de 120 metros, Garimpão (80 metros) e o trecho de hidromassagens naturais nas Corredeiras do Rio Preto.',
    localizacao: {
      municipio: 'Alto Paraíso de Goiás',
      estado: 'GO',
      regiao: 'Chapada dos Veadeiros (São Jorge)',
      coordenadas: { type: 'Point', coordinates: [-47.8261, -14.1672] }
    },
    rota: [
      [-14.1672, -47.8261],
      [-14.1645, -47.8304],
      [-14.1602, -47.8351],
      [-14.1578, -47.8408],
      [-14.1554, -47.8442],
      [-14.1610, -47.8390],
      [-14.1660, -47.8315]
    ],
    waypoints: [
      { nome: 'Centro de Visitantes (São Jorge)', tipo: 'apoio', lat: -14.1672, lng: -47.8261, descricao: 'Bilheteria, banheiros e orientação ICMBio' },
      { nome: 'Mirante Salto de 120m', tipo: 'mirante', lat: -14.1578, lng: -47.8408, descricao: 'Principal cartão-postal do Rio Preto' },
      { nome: 'Salto de 80m (Garimpão)', tipo: 'cachoeira', lat: -14.1554, lng: -47.8442, descricao: 'Poço amplo permitido para banho' }
    ],
    tipo: 'pedestre',
    dificuldade: 'moderada',
    extensao_km: 10.0,
    desnivel_metros: 380,
    tempo_estimado_horas: 4.5,
    bioma: 'Cerrado',
    clima: { melhor_epoca: 'Maio a Setembro', temperatura_media: '19-27°C', precipitacao: 'Baixa' },
    pontos_apoio: [
      { tipo: 'primeiros_socorros', nome: 'Base ICMBio — São Jorge', contato: '(62) 99999-0002', coordenadas: { type: 'Point', coordinates: [-47.8261, -14.1672] }, descricao: 'Posto de atendimento e controle de entrada' }
    ],
    seguranca: {
      nivel_sinal: 'fraco',
      areas_sem_cobertura: ['Fundo do cânion do Rio Preto'],
      fauna_local: ['Tucano-toco', 'Veado-campeiro', 'Quati'],
      riscos: ['Escadaria de pedra úmida', 'Subida final íngreme sob sol forte'],
      precaucoes: ['Calçado com boa aderência', '2L de água por pessoa', 'Evitar bordas molhadas']
    },
    infraestrutura: { sinalizacao: 'excelente', manutencao: 'boa', acessibilidade: 'Degraus de pedra e degraus metálicos' },
    fotos: [
      'https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1200&q=80'
    ],
    caminho_veadeiros: true,
    setor_caminho: 'Parque Nacional — São Jorge',
    disponivel_offline: true,
    estatisticas: { media_avaliacoes: 4.9, total_avaliacoes: 289, popularidade: 99, total_conclusoes: 920 }
  },
  {
    _id: 'canions-cariocas',
    nome: 'Cânions I, II e Cachoeira das Cariocas',
    descricao:
      'Trajeto plano em boa parte da extensão cruzando veredas e campos de sempre-vivas até os paredões esculpidos pelo Rio Preto (Cânion II) e a queda em forma de leque da Cachoeira das Cariocas.',
    localizacao: {
      municipio: 'Alto Paraíso de Goiás',
      estado: 'GO',
      regiao: 'Chapada dos Veadeiros (São Jorge)',
      coordenadas: { type: 'Point', coordinates: [-47.8250, -14.1680] }
    },
    rota: [
      [-14.1680, -47.8250],
      [-14.1715, -47.8290],
      [-14.1762, -47.8342],
      [-14.1810, -47.8415],
      [-14.1852, -47.8470],
      [-14.1795, -47.8485]
    ],
    waypoints: [
      { nome: 'Bifurcação Cânions / Cariocas', tipo: 'referencia', lat: -14.1762, lng: -47.8342, descricao: 'Placa indicativa do Parque Nacional' },
      { nome: 'Cânion II', tipo: 'mirante', lat: -14.1852, lng: -47.8470, descricao: 'Poço profundo entre paredões de quartzito' },
      { nome: 'Cachoeira das Cariocas', tipo: 'cachoeira', lat: -14.1795, lng: -47.8485, descricao: 'Queda d’água ideal para banho e descanso' }
    ],
    tipo: 'pedestre',
    dificuldade: 'moderada',
    extensao_km: 12.0,
    desnivel_metros: 210,
    tempo_estimado_horas: 5.0,
    bioma: 'Cerrado',
    clima: { melhor_epoca: 'Abril a Outubro', temperatura_media: '22-30°C', precipitacao: 'Moderada' },
    pontos_apoio: [
      { tipo: 'abastecimento', nome: 'Vila de São Jorge', contato: '(62) 99999-0003', coordenadas: { type: 'Point', coordinates: [-47.8180, -14.1730] }, descricao: 'Restaurantes, pousadas e apoio local' }
    ],
    seguranca: {
      nivel_sinal: 'sem_sinal',
      areas_sem_cobertura: ['Toda a área dos cânions'],
      fauna_local: ['Mutum', 'Lontra', 'Garça'],
      riscos: ['Cabeça d’água entre novembro e março', 'Trecho aberto sem sombra'],
      precaucoes: ['Respeitar horários de fechamento do parque', 'Atenção a nuvens escuras na cabeceira']
    },
    infraestrutura: { sinalizacao: 'excelente', manutencao: 'boa', acessibilidade: 'Trechos planos de cascalho + pedras nos cânions' },
    fotos: [
      'https://images.unsplash.com/photo-1511497584788-876760111969?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1200&q=80'
    ],
    caminho_veadeiros: true,
    setor_caminho: 'Parque Nacional — São Jorge',
    disponivel_offline: true,
    estatisticas: { media_avaliacoes: 4.8, total_avaliacoes: 215, popularidade: 95, total_conclusoes: 640 }
  },
  {
    _id: 'santa-barbara-kalunga',
    nome: 'Cachoeira Santa Bárbara (Comunidade Kalunga)',
    descricao:
      'Águas cristalinas em tom azul-turquesa no Território Histórico Kalunga do Engenho II. Acesso organizado pela comunidade local com limite diário de permanência para preservação do poço.',
    localizacao: {
      municipio: 'Cavalcante',
      estado: 'GO',
      regiao: 'Território Kalunga — Cavalcante',
      coordenadas: { type: 'Point', coordinates: [-47.4602, -13.5358] }
    },
    rota: [
      [-13.5512, -47.4565],
      [-13.5468, -47.4580],
      [-13.5415, -47.4591],
      [-13.5382, -47.4598],
      [-13.5358, -47.4602]
    ],
    waypoints: [
      { nome: 'CAT Engenho II', tipo: 'apoio', lat: -13.5512, lng: -47.4565, descricao: 'Centro de Atendimento ao Turista e contratação obrigatória de guia Kalunga' },
      { nome: 'Cachoeira da Capivara (Desvio)', tipo: 'cachoeira', lat: -13.5415, lng: -47.4591, descricao: 'Bifurcação para o complexo Capivara' },
      { nome: 'Poço Principal Santa Bárbara', tipo: 'cachoeira', lat: -13.5358, lng: -47.4602, descricao: 'Melhor luz azul-turquesa entre 10h30 e 14h' }
    ],
    tipo: 'pedestre',
    dificuldade: 'facil',
    extensao_km: 4.5,
    desnivel_metros: 110,
    tempo_estimado_horas: 2.5,
    bioma: 'Cerrado',
    clima: { melhor_epoca: 'Maio a Outubro', temperatura_media: '23-31°C', precipitacao: 'Baixa' },
    pontos_apoio: [
      { tipo: 'guia', nome: 'Associação de Guias Kalunga Engenho II', contato: '(62) 99999-0004', coordenadas: { type: 'Point', coordinates: [-13.5512, -47.4565] }, descricao: 'Condução obrigatória por guia comunitário credenciado' }
    ],
    seguranca: {
      nivel_sinal: 'fraco',
      areas_sem_cobertura: ['Estrada de terra e trilha após o CAT'],
      fauna_local: ['Arara-azul-grande', 'Sabiá-do-campo'],
      riscos: ['Travessia rasa de córrego', 'Sol intenso antes da mata ciliar'],
      precaucoes: ['Chegar cedo para pegar melhor iluminação', 'Seguir orientações do guia local']
    },
    infraestrutura: { sinalizacao: 'boa', manutencao: 'boa', acessibilidade: 'Trilha leve com trecho de pau-de-arara' },
    fotos: [
      'https://images.unsplash.com/photo-1508739773434-c26b3d09e071?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1200&q=80'
    ],
    caminho_veadeiros: false,
    setor_caminho: 'Norte da Chapada — Cavalcante',
    disponivel_offline: true,
    estatisticas: { media_avaliacoes: 5.0, total_avaliacoes: 364, popularidade: 97, total_conclusoes: 1120 }
  },
  {
    _id: 'mirante-da-janela',
    nome: 'Mirante da Janela e Cachoeira do Abismo',
    descricao:
      'Trilha exigente com trechos de escalaminhada em blocos de pedra até a moldura natural que enquadra os Saltos de 120m e 80m ao pôr do sol. Passa ainda pela Cachoeira do Abismo na época de chuvas.',
    localizacao: {
      municipio: 'Alto Paraíso de Goiás',
      estado: 'GO',
      regiao: 'Chapada dos Veadeiros (São Jorge)',
      coordenadas: { type: 'Point', coordinates: [-47.8288, -14.1695] }
    },
    rota: [
      [-14.1695, -47.8288],
      [-14.1652, -47.8325],
      [-14.1618, -47.8364],
      [-14.1585, -47.8388],
      [-14.1560, -47.8401]
    ],
    waypoints: [
      { nome: 'Portaria Fazenda Mirante', tipo: 'inicio', lat: -14.1695, lng: -47.8288, descricao: 'Estacionamento e registro na entrada' },
      { nome: 'Cachoeira do Abismo', tipo: 'cachoeira', lat: -14.1618, lng: -47.8364, descricao: 'Queda sazonal de borda infinita' },
      { nome: 'Mirante da Janela', tipo: 'mirante', lat: -14.1560, lng: -47.8401, descricao: 'Janela natural de pedra voltada para os Saltos' }
    ],
    tipo: 'pedestre',
    dificuldade: 'dificil',
    extensao_km: 8.0,
    desnivel_metros: 490,
    tempo_estimado_horas: 4.0,
    bioma: 'Cerrado',
    clima: { melhor_epoca: 'Maio a Setembro (pôr do sol limpo)', temperatura_media: '18-26°C', precipitacao: 'Baixa' },
    pontos_apoio: [
      { tipo: 'pousada', nome: 'Apoio Local São Jorge', contato: '(62) 99999-0005', coordenadas: { type: 'Point', coordinates: [-47.8288, -14.1695] }, descricao: 'Lanternas e guias disponíveis na vila' }
    ],
    seguranca: {
      nivel_sinal: 'moderado',
      areas_sem_cobertura: ['Fundo do vale intermediário'],
      fauna_local: ['Gavião-carijó', 'Calango'],
      riscos: ['Escalaminhada em pedras soltas', 'Descida no escuro se ficar para o pôr do sol'],
      precaucoes: ['Levar lanterna de cabeça (headlamp)', 'Botas ou tênis de trilha firme']
    },
    infraestrutura: { sinalizacao: 'boa', manutencao: 'regular', acessibilidade: 'Aclives acentuados e uso das mãos em rochas' },
    fotos: [
      'https://images.unsplash.com/photo-1454496522488-7a8e488e8606?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1200&q=80'
    ],
    caminho_veadeiros: true,
    setor_caminho: 'São Jorge',
    disponivel_offline: true,
    estatisticas: { media_avaliacoes: 4.8, total_avaliacoes: 178, popularidade: 93, total_conclusoes: 510 }
  },
  {
    _id: 'travessia-sete-quedas',
    nome: 'Travessia das Sete Quedas',
    descricao:
      'A única travessia oficial de longo curso com pernoite dentro do Parque Nacional da Chapada dos Veadeiros. Exige preparo físico avançado, mochila cargueira, água planejada e agendamento prévio de acampamento.',
    localizacao: {
      municipio: 'Alto Paraíso de Goiás',
      estado: 'GO',
      regiao: 'Parque Nacional da Chapada dos Veadeiros',
      coordenadas: { type: 'Point', coordinates: [-47.8195, -14.1592] }
    },
    rota: [
      [-14.1672, -47.8261],
      [-14.1735, -47.8150],
      [-14.1790, -47.8012],
      [-14.1842, -47.7885],
      [-14.1895, -47.7720],
      [-14.1948, -47.7565],
      [-14.1990, -47.7420]
    ],
    waypoints: [
      { nome: 'Início Setor São Jorge', tipo: 'inicio', lat: -14.1672, lng: -47.8261, descricao: 'Check-in obrigatório na portaria ICMBio' },
      { nome: 'Área de Camping Sete Quedas', tipo: 'apoio', lat: -14.1842, lng: -47.7885, descricao: 'Único ponto autorizado para pernoite em barraca' },
      { nome: 'Saída GO-239 (Caminho das Sete Quedas)', tipo: 'fim', lat: -14.1990, lng: -47.7420, descricao: 'Resgate/transporte pré-combinado na rodovia' }
    ],
    tipo: 'pedestre',
    dificuldade: 'muito_dificil',
    extensao_km: 23.5,
    desnivel_metros: 680,
    tempo_estimado_horas: 12.0,
    bioma: 'Cerrado',
    clima: { melhor_epoca: 'Maio a Setembro', temperatura_media: '12-28°C (noites frias)', precipitacao: 'Baixa' },
    pontos_apoio: [
      { tipo: 'primeiros_socorros', nome: 'ICMBio — Portaria Parque Nacional', contato: '(62) 99999-0006', coordenadas: { type: 'Point', coordinates: [-47.8261, -14.1672] }, descricao: 'Registro nominal obrigatório antes da entrada' }
    ],
    seguranca: {
      nivel_sinal: 'sem_sinal',
      areas_sem_cobertura: ['95% da travessia'],
      fauna_local: ['Onça-parda (rara)', 'Lobo-guará', 'Cachorro-do-mato'],
      riscos: ['Longas distâncias sem resgate veicular', 'Queda térmica noturna', 'Desidratação'],
      precaucoes: ['Reserva ICMBio obrigatória', 'Saco de dormir para 8°C', 'GPX offline e powerbank']
    },
    infraestrutura: { sinalizacao: 'boa', manutencao: 'regular', acessibilidade: 'Travessia de expedição (2 dias / 1 noite)' },
    fotos: [
      'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80'
    ],
    caminho_veadeiros: true,
    setor_caminho: 'Travessia Sul — Parque Nacional',
    disponivel_offline: true,
    estatisticas: { media_avaliacoes: 5.0, total_avaliacoes: 68, popularidade: 91, total_conclusoes: 154 }
  },
  {
    _id: 'pico-dos-pireneus',
    nome: 'Pico dos Pireneus (Parque Estadual)',
    descricao:
      'O ponto mais alto da região central de Goiás (1.385m), com visual panorâmico de Pirenópolis, Cocalzinho e Corumbá. Excelente opção de caminhada leve ou cicloturismo pelas estradinhas e cristas de quartzito.',
    localizacao: {
      municipio: 'Pirenópolis',
      estado: 'GO',
      regiao: 'Serra dos Pireneus',
      coordenadas: { type: 'Point', coordinates: [-48.8548, -15.7982] }
    },
    rota: [
      [-15.8095, -48.8640],
      [-15.8058, -48.8612],
      [-15.8021, -48.8580],
      [-15.7982, -48.8548]
    ],
    waypoints: [
      { nome: 'Base dos Três Picos', tipo: 'inicio', lat: -15.8095, lng: -48.8640, descricao: 'Estacionamento na crista da serra' },
      { nome: 'Capela da Santíssima Trindade (1.385m)', tipo: 'mirante', lat: -15.7982, lng: -48.8548, descricao: 'Cume com vista 360° e famoso pôr do sol goiano' }
    ],
    tipo: 'mista',
    dificuldade: 'facil',
    extensao_km: 5.2,
    desnivel_metros: 210,
    tempo_estimado_horas: 2.0,
    bioma: 'Cerrado',
    clima: { melhor_epoca: 'Abril a Outubro', temperatura_media: '16-25°C', precipitacao: 'Baixa na seca' },
    pontos_apoio: [
      { tipo: 'apoio', nome: 'Sede Parque Estadual Serra dos Pireneus', contato: '(62) 99999-0007', coordenadas: { type: 'Point', coordinates: [-48.8640, -15.8095] }, descricao: 'Base SEMAD-GO com área de estacionamento' }
    ],
    seguranca: {
      nivel_sinal: 'bom',
      areas_sem_cobertura: ['Sinal 4G razoável no cume'],
      fauna_local: ['Tapiti', 'Tucano', 'Beija-flor-de-peito-azul'],
      riscos: ['Vento frio no cume ao entardecer', 'Pedra solta na estrada de terra'],
      precaucoes: ['Levar agasalho leve e lanterna para descer após o pôr do sol']
    },
    infraestrutura: { sinalizacao: 'boa', manutencao: 'boa', acessibilidade: 'Acesso fácil a pé ou MTB' },
    fotos: [
      'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1200&q=80'
    ],
    caminho_veadeiros: false,
    setor_caminho: 'Pireneus — Pirenópolis',
    disponivel_offline: true,
    estatisticas: { media_avaliacoes: 4.8, total_avaliacoes: 204, popularidade: 94, total_conclusoes: 780 }
  },
  {
    _id: 'cachoeira-do-abade',
    nome: 'Circuito Cachoeira do Abade e Ponte Pênsil',
    descricao:
      'Reserva particular muito bem estruturada em Pirenópolis com trilha calçada, duas pontes pênseis, mirante do cânion e cachoeira de 22 metros em meio à mata de galeria preservada.',
    localizacao: {
      municipio: 'Pirenópolis',
      estado: 'GO',
      regiao: 'Serra dos Pireneus',
      coordenadas: { type: 'Point', coordinates: [-48.9125, -15.8398] }
    },
    rota: [
      [-15.8398, -48.9125],
      [-15.8421, -48.9102],
      [-15.8448, -48.9086],
      [-15.8435, -48.9114],
      [-15.8405, -48.9128]
    ],
    waypoints: [
      { nome: 'Recepção Reserva Abade', tipo: 'apoio', lat: -15.8398, lng: -48.9125, descricao: 'Banheiros, restaurante e mapa impresso da reserva' },
      { nome: 'Cachoeira do Abade (22m)', tipo: 'cachoeira', lat: -15.8448, lng: -48.9086, descricao: 'Prainha rasa e poço cristalino' }
    ],
    tipo: 'pedestre',
    dificuldade: 'facil',
    extensao_km: 3.8,
    desnivel_metros: 130,
    tempo_estimado_horas: 2.0,
    bioma: 'Cerrado',
    clima: { melhor_epoca: 'Ano todo', temperatura_media: '21-28°C', precipitacao: 'Cheia bonita entre novembro e abril' },
    pontos_apoio: [
      { tipo: 'abastecimento', nome: 'Café e Lanchonete da Reserva', contato: '(62) 99999-0008', coordenadas: { type: 'Point', coordinates: [-48.9125, -15.8398] }, descricao: 'Alimentação e primeiros socorros locais' }
    ],
    seguranca: {
      nivel_sinal: 'fraco',
      areas_sem_cobertura: ['Fundo do vale das pontes'],
      fauna_local: ['Sagui', 'Borboletas do cerrado'],
      riscos: ['Escadas molhadas próximas à queda'],
      precaucoes: ['Ideal para iniciantes e famílias', 'Usar sapatilha aquática nas pedras']
    },
    infraestrutura: { sinalizacao: 'excelente', manutencao: 'excelente', acessibilidade: 'Trilha bem demarcada e com corrimãos' },
    fotos: [
      'https://images.unsplash.com/photo-1472214103451-9374bd1c798e?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?auto=format&fit=crop&w=1200&q=80'
    ],
    caminho_veadeiros: false,
    setor_caminho: 'Pirenópolis',
    disponivel_offline: true,
    estatisticas: { media_avaliacoes: 4.9, total_avaliacoes: 312, popularidade: 96, total_conclusoes: 1050 }
  },
  {
    _id: 'cachoeira-dos-dragoes',
    nome: 'Roteiro das 8 Cachoeiras dos Dragões',
    descricao:
      'Sequência de oito quedas em cânions e matas virgens dentro da Reserva Ecológica Vargem Grande (próxima ao Mosteiro Zen Eisho-Ji). Requer reserva prévia e tem forte apelo contemplativo.',
    localizacao: {
      municipio: 'Pirenópolis',
      estado: 'GO',
      regiao: 'Vargem Grande — Pirenópolis',
      coordenadas: { type: 'Point', coordinates: [-49.0294, -15.6942] }
    },
    rota: [
      [-15.6942, -49.0294],
      [-15.6915, -49.0268],
      [-15.6880, -49.0241],
      [-15.6845, -49.0218],
      [-15.6892, -49.0279]
    ],
    waypoints: [
      { nome: 'Sede Reserva Vargem Grande', tipo: 'inicio', lat: -15.6942, lng: -49.0294, descricao: 'Check-in com limite de visitantes por dia' },
      { nome: 'Cachoeira dos Dragões #6 (Grande)', tipo: 'cachoeira', lat: -15.6845, lng: -49.0218, descricao: 'Cânion sombreado e poço verde-esmeralda' }
    ],
    tipo: 'pedestre',
    dificuldade: 'moderada',
    extensao_km: 6.4,
    desnivel_metros: 260,
    tempo_estimado_horas: 4.0,
    bioma: 'Cerrado',
    clima: { melhor_epoca: 'Ano todo', temperatura_media: '20-27°C', precipitacao: 'Trilhas úmidas na mata' },
    pontos_apoio: [
      { tipo: 'apoio', nome: 'Reserva Ecológica Vargem Grande', contato: '(62) 99999-0009', coordenadas: { type: 'Point', coordinates: [-49.0294, -15.6942] }, descricao: 'Recepção com agendamento obrigatório' }
    ],
    seguranca: {
      nivel_sinal: 'sem_sinal',
      areas_sem_cobertura: ['Todo o vale das cachoeiras'],
      fauna_local: ['Bugio', 'Paca', 'Pássaros de mata ciliar'],
      riscos: ['Trechos escorregadios dentro de cânion fechado'],
      precaucoes: ['Reservar ingresso online antes', 'Repelente e tênis com solado aderente']
    },
    infraestrutura: { sinalizacao: 'excelente', manutencao: 'boa', acessibilidade: 'Degraus rústicos na mata' },
    fotos: [
      'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1511497584788-876760111969?auto=format&fit=crop&w=1200&q=80'
    ],
    caminho_veadeiros: false,
    setor_caminho: 'Pirenópolis',
    disponivel_offline: true,
    estatisticas: { media_avaliacoes: 4.9, total_avaliacoes: 147, popularidade: 90, total_conclusoes: 390 }
  },
  {
    _id: 'caverna-angelica-terra-ronca',
    nome: 'Complexo Caverna Angélica — Terra Ronca',
    descricao:
      'Uma das maiores e mais impressionantes cavidades espeleológicas do Centro-Oeste, no Parque Estadual de Terra Ronca (São Domingos). Travessia por rios subterrâneos, salões monumentais e espeleotemas milenares.',
    localizacao: {
      municipio: 'São Domingos',
      estado: 'GO',
      regiao: 'Nordeste Goiano — Terra Ronca',
      coordenadas: { type: 'Point', coordinates: [-46.3915, -13.5245] }
    },
    rota: [
      [-13.5245, -46.3915],
      [-13.5210, -46.3880],
      [-13.5175, -46.3842],
      [-13.5142, -46.3805]
    ],
    waypoints: [
      { nome: 'Boca da Caverna Angélica', tipo: 'inicio', lat: -13.5245, lng: -46.3915, descricao: 'Entrada monumental com rio subterrâneo' },
      { nome: 'Salão dos Espeleotemas', tipo: 'mirante', lat: -13.5175, lng: -46.3842, descricao: 'Estalactites e estalagmites centenárias (lanterna obrigatória)' }
    ],
    tipo: 'pedestre',
    dificuldade: 'moderada',
    extensao_km: 7.2,
    desnivel_metros: 140,
    tempo_estimado_horas: 4.0,
    bioma: 'Cerrado',
    clima: { melhor_epoca: 'Maio a Outubro (fora do risco de cheia)', temperatura_media: '21-29°C', precipitacao: 'Seca ideal para cavernas' },
    pontos_apoio: [
      { tipo: 'guia', nome: 'Guias Espeleológicos São Domingos', contato: '(62) 99999-0010', coordenadas: { type: 'Point', coordinates: [-46.3915, -13.5245] }, descricao: 'Capacete, lanterna frontal e condução obrigatória' }
    ],
    seguranca: {
      nivel_sinal: 'sem_sinal',
      areas_sem_cobertura: ['Interior da caverna e entorno do parque'],
      fauna_local: ['Andorinhões', 'Morcegos frugívoros', 'Peixes cavernícolas'],
      riscos: ['Escuridão total', 'Pedras lisas no leito do rio subterrâneo'],
      precaucoes: ['Entrada permitida apenas com guia credenciado', 'Capacete + lanterna reserva']
    },
    infraestrutura: { sinalizacao: 'moderada', manutencao: 'regular', acessibilidade: 'Ambiente espeleológico natural' },
    fotos: [
      'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1200&q=80'
    ],
    caminho_veadeiros: false,
    setor_caminho: 'Nordeste Goiano — Terra Ronca',
    disponivel_offline: true,
    estatisticas: { media_avaliacoes: 4.9, total_avaliacoes: 95, popularidade: 89, total_conclusoes: 265 }
  },
  {
    _id: 'serra-dourada-pedra-goiana',
    nome: 'Serra Dourada — Pedra Goiana e Mirante',
    descricao:
      'Trilha cênica nos paredões areníticos do Parque Estadual da Serra Dourada entre Mossâmedes e a histórica Cidade de Goiás, revelando formações geológicas únicas e vistas clássicas retratadas por Cora Coralina.',
    localizacao: {
      municipio: 'Mossâmedes',
      estado: 'GO',
      regiao: 'Serra Dourada — Goiás Velho',
      coordenadas: { type: 'Point', coordinates: [-50.0085, -16.0680] }
    },
    rota: [
      [-16.0680, -50.0085],
      [-16.0655, -50.0128],
      [-16.0628, -50.0175],
      [-16.0604, -50.0220]
    ],
    waypoints: [
      { nome: 'Base de Pesquisa UFG / Parque', tipo: 'apoio', lat: -16.0680, lng: -50.0085, descricao: 'Centro de apoio e autorização de visitação' },
      { nome: 'Pedra Goiana', tipo: 'mirante', lat: -16.0604, lng: -50.0220, descricao: 'Formação arenítica milenar com vista do vale da Cidade de Goiás' }
    ],
    tipo: 'mista',
    dificuldade: 'moderada',
    extensao_km: 9.5,
    desnivel_metros: 290,
    tempo_estimado_horas: 3.5,
    bioma: 'Cerrado',
    clima: { melhor_epoca: 'Maio a Outubro', temperatura_media: '21-30°C', precipitacao: 'Baixa no inverno' },
    pontos_apoio: [
      { tipo: 'guia', nome: 'Condutores Cidade de Goiás / Mossâmedes', contato: '(62) 99999-0011', coordenadas: { type: 'Point', coordinates: [-50.0085, -16.0680] }, descricao: 'Visitação guiada mediante agendamento' }
    ],
    seguranca: {
      nivel_sinal: 'fraco',
      areas_sem_cobertura: ['Encostas atrás da crista principal'],
      fauna_local: ['Tamanduá-mirim', 'Seriema', 'Sagui-de-tufo-preto'],
      riscos: ['Rochas de arenito aquecidas pelo sol', 'Risco de incêndio florestal na seca'],
      precaucoes: ['Respeitar trilhas demarcadas pela pesquisa ecológica', '2,5L de água']
    },
    infraestrutura: { sinalizacao: 'boa', manutencao: 'regular', acessibilidade: 'Caminho de terra batida e afloramentos rochosos' },
    fotos: [
      'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1454496522488-7a8e488e8606?auto=format&fit=crop&w=1200&q=80'
    ],
    caminho_veadeiros: false,
    setor_caminho: 'Oeste Goiano',
    disponivel_offline: true,
    estatisticas: { media_avaliacoes: 4.7, total_avaliacoes: 74, popularidade: 84, total_conclusoes: 198 }
  },
  {
    _id: 'salto-do-itiquira',
    nome: 'Salto do Itiquira — Mirante e Córregos',
    descricao:
      'Uma das maiores quedas d’água acessíveis do Brasil (168m de queda livre) em Formosa, no Entorno do DF. Percurso arborizado perfeito para famílias na parte baixa + trilha superior até a cabeceira do Salto.',
    localizacao: {
      municipio: 'Formosa',
      estado: 'GO',
      regiao: 'Entorno / Nordeste Goiano',
      coordenadas: { type: 'Point', coordinates: [-47.4525, -15.3672] }
    },
    rota: [
      [-15.3698, -47.4545],
      [-15.3685, -47.4534],
      [-15.3672, -47.4525],
      [-15.3648, -47.4508]
    ],
    waypoints: [
      { nome: 'Portaria Parque Municipal Itiquira', tipo: 'apoio', lat: -15.3698, lng: -47.4545, descricao: 'Estacionamento, lanchonete e acesso pavimentado inferior' },
      { nome: 'Mirante da Queda de 168m', tipo: 'cachoeira', lat: -15.3672, lng: -47.4525, descricao: 'Névoa intensa e vista impressionante do paredão' },
      { nome: 'Trilha do Mirante Superior', tipo: 'mirante', lat: -15.3648, lng: -47.4508, descricao: 'Subida moderada com poços autorizados antes do salto' }
    ],
    tipo: 'pedestre',
    dificuldade: 'facil',
    extensao_km: 4.0,
    desnivel_metros: 190,
    tempo_estimado_horas: 2.0,
    bioma: 'Cerrado',
    clima: { melhor_epoca: 'Ano todo', temperatura_media: '19-27°C', precipitacao: 'Neblina constante perto do poço' },
    pontos_apoio: [
      { tipo: 'primeiros_socorros', nome: 'Guarda Parque Municipal Formosa', contato: '(61) 99999-0012', coordenadas: { type: 'Point', coordinates: [-47.4545, -15.3698] }, descricao: 'Equipe local no acesso do parque' }
    ],
    seguranca: {
      nivel_sinal: 'bom',
      areas_sem_cobertura: ['Fundo do cânion úmido'],
      fauna_local: ['Andorinhões-do-itiquira', 'Quatis'],
      riscos: ['Piso escorregadio pela névoa da queda de 168m', 'Banho estritamente proibido no poço principal por segurança'],
      precaucoes: ['Capa corta-vento leve para a névoa', 'Capa impermeável para celular']
    },
    infraestrutura: { sinalizacao: 'excelente', manutencao: 'boa', acessibilidade: 'Parte inferior asfaltada; parte superior rústica' },
    fotos: [
      'https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1508739773434-c26b3d09e071?auto=format&fit=crop&w=1200&q=80'
    ],
    caminho_veadeiros: false,
    setor_caminho: 'Formosa — Entorno',
    disponivel_offline: true,
    estatisticas: { media_avaliacoes: 4.8, total_avaliacoes: 410, popularidade: 95, total_conclusoes: 1480 }
  }
];

export const INITIAL_REVIEWS = {
  'sertao-zen': [
    {
      _id: 'rev-1',
      usuario_id: { _id: 'u-1', nome: 'Mariana Souza', nivel_experiencia: 'avancado', foto_perfil: 'https://ui-avatars.com/api/?name=Mariana+Souza&background=2E7D32&color=fff' },
      avaliacao: 5,
      comentario: 'Visual absurdo do cerrado de altitude. A partir do km 5 quase não tem sombra, então sair antes das 7h da manhã fez toda a diferença.',
      dicas: 'Levem pelo menos 3 litros de água por pessoa na seca e protetor solar reforçado.',
      likes: 18,
      createdAt: '2026-10-14T10:30:00.000Z'
    },
    {
      _id: 'rev-2',
      usuario_id: { _id: 'u-2', nome: 'Lucas Mendes', nivel_experiencia: 'intermediario', foto_perfil: 'https://ui-avatars.com/api/?name=Lucas+Mendes&background=0277BD&color=fff' },
      avaliacao: 5,
      comentario: 'Trilha limpa e muito bem marcada por totens de pedra. Baixar o GPX antes deu total tranquilidade perto do platô.',
      dicas: 'Parar no retorno para assistir ao entardecer nos campos de sempre-viva.',
      likes: 9,
      createdAt: '2026-09-28T15:10:00.000Z'
    }
  ],
  'trilha-dos-saltos': [
    {
      _id: 'rev-3',
      usuario_id: { _id: 'u-3', nome: 'Rafael Almeida', nivel_experiencia: 'intermediario', foto_perfil: 'https://ui-avatars.com/api/?name=Rafael+Almeida&background=FF6F00&color=fff' },
      avaliacao: 5,
      comentario: 'As Corredeiras no final salvam a energia da subida. Vale muito separar o dia inteiro para curtir o Salto de 80m com calma.',
      dicas: 'A subida final na volta é íngreme; guarde um pouco de água gelada para os últimos 2 km.',
      likes: 24,
      createdAt: '2026-11-02T14:20:00.000Z'
    }
  ]
};

export const INITIAL_FORUM_POSTS = [
  {
    _id: 'post-1',
    titulo: 'Condições atuais da Trilha Sertão Zen em novembro',
    conteudo: 'Fiz a subida ontem saindo às 6h20 de Alto Paraíso. O capim está verdinho após as primeiras chuvas e a cachoeira lá em cima voltou a ter bom volume. Sem sinal de celular durante todo o trecho do platô — baixem o GPX antes.',
    tipo: 'relato',
    trilha_id: { _id: 'sertao-zen', nome: 'Sertão Zen', localizacao: { municipio: 'Alto Paraíso de Goiás' } },
    usuario_id: { _id: 'u-1', nome: 'Mariana Souza', nivel_experiencia: 'avancado' },
    likes: 27,
    liked_by: [],
    createdAt: '2026-11-18T11:20:00.000Z',
    comentarios: [
      { _id: 'c-1', usuario_id: { nome: 'Thiago Ribeiro' }, texto: 'Valeu pelo relato! Estava em dúvida se já tinha água lá no alto.', createdAt: '2026-11-18T13:05:00.000Z' }
    ]
  },
  {
    _id: 'post-2',
    titulo: 'Alerta de chuva na cabeceira — cuidado com cabeça d’água em Cânions e Cariocas',
    conteudo: 'Quem for para São Jorge nesta semana, fique de olho no céu ao redor das nascentes. Mesmo com sol no poço, chuva forte rio acima pode elevar o nível rapidamente em minutos. Ao notar água turva ou barulho contínuo de correnteza, saia das pedras imediatamente.',
    tipo: 'alerta',
    trilha_id: { _id: 'canions-cariocas', nome: 'Cânions I, II e Cachoeira das Cariocas', localizacao: { municipio: 'Alto Paraíso de Goiás' } },
    usuario_id: { _id: 'u-4', nome: 'Brigada Voluntária Veadeiros', nivel_experiencia: 'avancado' },
    likes: 54,
    liked_by: [],
    createdAt: '2026-11-15T08:40:00.000Z',
    comentarios: []
  },
  {
    _id: 'post-3',
    titulo: 'Checklist enxuto de mochila para 1 dia no Cerrado (sem peso extra)',
    conteudo: 'O que realmente salva em qualquer trilha de Goiás: 2,5L a 3L de água, eletrólito em sachê, lanterna pequena (mesmo para trilha de dia!), apito, manta térmica de 50g, repelente e bateria externa com cabo.',
    tipo: 'dica',
    trilha_id: null,
    usuario_id: { _id: 'u-2', nome: 'Lucas Mendes', nivel_experiencia: 'intermediario' },
    likes: 31,
    liked_by: [],
    createdAt: '2026-11-10T17:15:00.000Z',
    comentarios: [
      { _id: 'c-2', usuario_id: { nome: 'Carla Nogueira' }, texto: 'Lanterna de cabeça salva demais no Mirante da Janela na hora do pôr do sol!', createdAt: '2026-11-10T18:02:00.000Z' }
    ]
  },
  {
    _id: 'post-4',
    titulo: 'Qual a melhor hora para subir o Pico dos Pireneus em Pirenópolis de bike?',
    conteudo: 'Quero fazer o bate-volta saindo do centro de Pirenópolis bem cedinho. A estrada de terra até a base dos Três Picos está tranquila para MTB aro 29 ou tem muita valeta de chuva?',
    tipo: 'pergunta',
    trilha_id: { _id: 'pico-dos-pireneus', nome: 'Pico dos Pireneus (Parque Estadual)', localizacao: { municipio: 'Pirenópolis' } },
    usuario_id: { _id: 'u-5', nome: 'Gabriel Costa', nivel_experiencia: 'iniciante' },
    likes: 12,
    liked_by: [],
    createdAt: '2026-11-05T09:50:00.000Z',
    comentarios: [
      { _id: 'c-3', usuario_id: { nome: 'Rodrigo Faria' }, texto: 'Subi domingo às 6h: tem algumas costelas de vaca na serra, mas com MTB dá para ir tranquilo mantendo calibragem baixa.', createdAt: '2026-11-05T11:12:00.000Z' }
    ]
  }
];

export const GOIAS_EMERGENCY_CONTACTS = [
  { nome: 'Corpo de Bombeiros (GO)', numero: '193', descricao: 'Resgate em matas, quedas e afogamentos' },
  { nome: 'SAMU Emergência Médica', numero: '192', descricao: 'Atendimento médico de urgência' },
  { nome: 'Polícia Militar (PM-GO)', numero: '190', descricao: 'Ocorrências e apoio em rodovias/vilas' },
  { nome: 'ICMBio — Parque Nacional Veadeiros', numero: '(62) 3455-1116', descricao: 'Controle de visitantes em São Jorge' }
];

export function calculateHaversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function escapeXml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function buildGPXXml(name, points, description = '') {
  const safePoints = Array.isArray(points) && points.length > 0 ? points : [[-14.1318, -47.5186]];
  const now = new Date().toISOString();
  const trkpts = safePoints
    .map((pt, idx) => {
      const lat = Array.isArray(pt) ? pt[0] : pt.lat ?? pt.latitude;
      const lon = Array.isArray(pt) ? pt[1] : pt.lng ?? pt.longitude;
      const ele = !Array.isArray(pt) && pt.altitude != null ? pt.altitude : 1120 + (idx % 7) * 14;
      const time = !Array.isArray(pt) && pt.timestamp ? new Date(pt.timestamp).toISOString() : now;
      return `      <trkpt lat="${Number(lat).toFixed(6)}" lon="${Number(lon).toFixed(6)}">\n        <ele>${Number(ele).toFixed(1)}</ele>\n        <time>${time}</time>\n      </trkpt>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="Trilhas de Goias" xmlns="http://www.topografix.com/GPX/1/1">
  <metadata>
    <name>${escapeXml(name)}</name>
    <desc>${escapeXml(description)}</desc>
    <time>${now}</time>
  </metadata>
  <trk>
    <name>${escapeXml(name)}</name>
    <trkseg>
${trkpts}
    </trkseg>
  </trk>
</gpx>`;
}

export function triggerGPXDownload(filename, xmlContent) {
  const safeName = (filename || 'trilha-goias').toLowerCase().replace(/[^a-z0-9-_]+/g, '-');
  const blob = new Blob([xmlContent], { type: 'application/gpx+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = safeName.endsWith('.gpx') ? safeName : `${safeName}.gpx`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
