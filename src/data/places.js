/**
 * Descobrir Mindelo — lugares de São Vicente para encontros a dois.
 *
 * Regra editorial desta secção: não inventamos preços, horários, ementas nem
 * serviços. Onde não há informação confirmada, o campo fica marcado como
 * "A confirmar" e a app diz isso ao casal de forma visível.
 */

export const PLACE_CATEGORIES = [
  {
    id: 'praias',
    label: 'Praias e natureza',
    icon: 'Waves',
    tint: '#2C8AA0',
    soft: '#E2F2F6',
  },
  {
    id: 'restauracao',
    label: 'Restaurantes e cafés',
    icon: 'Coffee',
    tint: '#9C6B45',
    soft: '#F6ECE2',
  },
  {
    id: 'romanticos',
    label: 'Passeios românticos',
    icon: 'Heart',
    tint: '#D95D78',
    soft: '#FDE9EF',
  },
  {
    id: 'fotografia',
    label: 'Lugares para fotografias',
    icon: 'Camera',
    tint: '#7A6BC4',
    soft: '#EEEBFA',
  },
  {
    id: 'cultura',
    label: 'Cultura e lazer',
    icon: 'Landmark',
    tint: '#C2538F',
    soft: '#FAE7F2',
  },
  {
    id: 'aventuras',
    label: 'Aventuras',
    icon: 'Mountain',
    tint: '#3F8F7E',
    soft: '#E4F3EF',
  },
]

/**
 * cost.status:
 *  - 'free'    → espaço público, sem bilhete de entrada
 *  - 'verify'  → depende de consumo/transporte, a confirmar no local
 */
export const PLACES = [
  {
    id: 'pl-porto-grande',
    name: 'Baía do Porto Grande',
    category: 'romanticos',
    tags: ['fotografia', 'praias'],
    description:
      'A baía que define o Mindelo, com o Monte Cara do outro lado da água. A frente marítima é o passeio mais fácil de improvisar na cidade.',
    experience: 'Passeio a pé junto ao mar',
    cost: { status: 'free', label: 'Espaço público' },
    suggestion:
      'Caminhem do início ao fim da marginal ao fim da tarde e escolham um banco para ver o sol a descer sobre a baía.',
    bestTime: 'Fim de tarde',
    mapsQuery: 'Baía do Porto Grande, Mindelo, São Vicente, Cabo Verde',
    icon: 'Anchor',
    art: ['#CFE7F7', '#2E6FA3'],
  },
  {
    id: 'pl-laginha',
    name: 'Praia da Laginha',
    category: 'praias',
    tags: ['romanticos', 'fotografia'],
    description:
      'A praia urbana do Mindelo, a poucos minutos do centro. Areia clara, água calma e sempre movimento à volta.',
    experience: 'Praia dentro da cidade',
    cost: { status: 'free', label: 'Acesso público' },
    suggestion:
      'Mergulho de manhã cedo, antes do calor, e pequeno-almoço a dois no regresso ao centro.',
    bestTime: 'Manhã',
    mapsQuery: 'Praia da Laginha, Mindelo, São Vicente, Cabo Verde',
    icon: 'Umbrella',
    art: ['#CDEBF0', '#2C8AA0'],
  },
  {
    id: 'pl-monte-verde',
    name: 'Monte Verde',
    category: 'aventuras',
    tags: ['praias', 'fotografia', 'romanticos'],
    description:
      'O ponto mais alto de São Vicente. Lá de cima vê-se a ilha quase inteira e, em dias limpos, as ilhas vizinhas.',
    experience: 'Miradouro e subida',
    cost: { status: 'verify', label: 'Transporte a confirmar' },
    suggestion:
      'Subam ao fim da tarde com um lanche simples e fiquem para o pôr do sol. Levem casaco — lá em cima o vento é outro.',
    bestTime: 'Fim de tarde',
    mapsQuery: 'Monte Verde, São Vicente, Cabo Verde',
    icon: 'Mountain',
    art: ['#DFF0D2', '#4C8C3A'],
  },
  {
    id: 'pl-baia-gatas',
    name: 'Baía das Gatas',
    category: 'praias',
    tags: ['aventuras', 'romanticos'],
    description:
      'Baía a nordeste da ilha, conhecida pela piscina natural protegida por uma barreira de rochas e pelo festival que ali acontece.',
    experience: 'Praia e piscina natural',
    cost: { status: 'verify', label: 'Transporte a confirmar' },
    suggestion:
      'Dia inteiro de domingo: banho de manhã, almoço levado de casa e uma sesta à sombra.',
    bestTime: 'Domingo de manhã',
    mapsQuery: 'Baía das Gatas, São Vicente, Cabo Verde',
    icon: 'Waves',
    art: ['#D3EFF2', '#1F8395'],
  },
  {
    id: 'pl-calhau',
    name: 'Calhau',
    category: 'aventuras',
    tags: ['praias', 'fotografia'],
    description:
      'Aldeia piscatória a leste, com praia aberta e a paisagem vulcânica do Monte Verde e do Viana a caminho.',
    experience: 'Praia e paisagem vulcânica',
    cost: { status: 'verify', label: 'Transporte a confirmar' },
    suggestion:
      'Parem no deserto de Viana a caminho, fotografem as dunas e sigam para o mar.',
    bestTime: 'Manhã',
    mapsQuery: 'Calhau, São Vicente, Cabo Verde',
    icon: 'Sun',
    art: ['#F6E3CA', '#B5793A'],
  },
  {
    id: 'pl-salamansa',
    name: 'Salamansa',
    category: 'praias',
    tags: ['aventuras', 'restauracao'],
    description:
      'Vila de pescadores a norte, com praia de areia e vento constante. Fica perto da cidade e parece outro mundo.',
    experience: 'Praia de vila piscatória',
    cost: { status: 'verify', label: 'Transporte a confirmar' },
    suggestion:
      'Fim de tarde a ver os barcos a chegar, depois peixe grelhado se encontrarem um sítio aberto — confirmem no local.',
    bestTime: 'Fim de tarde',
    mapsQuery: 'Salamansa, São Vicente, Cabo Verde',
    icon: 'Fish',
    art: ['#DCEAF0', '#3C7C99'],
  },
  {
    id: 'pl-centro-historico',
    name: 'Centro histórico do Mindelo',
    category: 'cultura',
    tags: ['fotografia', 'romanticos'],
    description:
      'As ruas antigas da cidade, com fachadas coloniais coloridas, varandas de madeira e música a sair das portas.',
    experience: 'Passeio urbano',
    cost: { status: 'free', label: 'Passeio livre' },
    suggestion:
      'Percorram as ruas sem mapa e fotografem cinco portas diferentes — uma escolha de cada um, à vez.',
    bestTime: 'Fim de tarde',
    mapsQuery: 'Centro histórico do Mindelo, São Vicente, Cabo Verde',
    icon: 'Landmark',
    art: ['#F7E0D2', '#B5603C'],
  },
  {
    id: 'pl-praca-nova',
    name: 'Praça Nova',
    category: 'cultura',
    tags: ['romanticos', 'restauracao'],
    description:
      'O coração social do Mindelo, à sombra das árvores. É onde a cidade se encontra ao fim do dia.',
    experience: 'Praça e convívio',
    cost: { status: 'free', label: 'Espaço público' },
    suggestion:
      'Sentem-se num banco, comprem algo para beber por perto e fiquem a ver a cidade passar durante uma hora.',
    bestTime: 'Fim de tarde',
    mapsQuery: 'Praça Nova, Mindelo, São Vicente, Cabo Verde',
    icon: 'Trees',
    art: ['#E3F0DA', '#4F8545'],
  },
  {
    id: 'pl-mercado',
    name: 'Mercado Municipal',
    category: 'cultura',
    tags: ['fotografia', 'restauracao'],
    description:
      'Edifício histórico no centro, com bancas de fruta, legumes e produtos locais. Cores e conversa por todo o lado.',
    experience: 'Mercado tradicional',
    cost: { status: 'verify', label: 'Depende das compras' },
    suggestion:
      'Desafio a dois: comprem os ingredientes do jantar sem combinar nada antes e cozinhem com o que cada um escolheu.',
    bestTime: 'Manhã',
    mapsQuery: 'Mercado Municipal do Mindelo, São Vicente, Cabo Verde',
    icon: 'ShoppingBasket',
    art: ['#FBE6CF', '#C07A2E'],
  },
  {
    id: 'pl-rua-lisboa',
    name: 'Rua de Lisboa',
    category: 'restauracao',
    tags: ['cultura', 'romanticos'],
    description:
      'Uma das ruas mais conhecidas do Mindelo, com comércio, esplanadas e vida noturna junto ao centro.',
    experience: 'Esplanadas e vida de rua',
    cost: { status: 'verify', label: 'Preços a confirmar no local' },
    suggestion:
      'Escolham uma esplanada onde nunca estiveram e fiquem só a conversar, sem telemóveis na mesa.',
    bestTime: 'Noite',
    mapsQuery: 'Rua de Lisboa, Mindelo, São Vicente, Cabo Verde',
    icon: 'Coffee',
    art: ['#F2E2D5', '#96643F'],
  },
  {
    id: 'pl-marina',
    name: 'Marina do Mindelo',
    category: 'romanticos',
    tags: ['fotografia', 'restauracao'],
    description:
      'Zona da marina junto à baía, com veleiros atracados e vista aberta para o mar e para o Monte Cara.',
    experience: 'Passeio junto aos barcos',
    cost: { status: 'verify', label: 'Consumos a confirmar' },
    suggestion:
      'Passeio ao anoitecer a contar os barcos e a escolher aquele em que gostariam de viajar juntos.',
    bestTime: 'Anoitecer',
    mapsQuery: 'Marina do Mindelo, São Vicente, Cabo Verde',
    icon: 'Sailboat',
    art: ['#DCE9F7', '#3A68A3'],
  },
  {
    id: 'pl-monte-cara',
    name: 'Monte Cara',
    category: 'fotografia',
    tags: ['aventuras', 'romanticos'],
    description:
      'A montanha com perfil de rosto que fecha a baía do Mindelo, do lado oposto à cidade. É o símbolo da ilha.',
    experience: 'Miradouro natural e fotografia',
    cost: { status: 'verify', label: 'Acesso e travessia a confirmar' },
    suggestion:
      'Mesmo sem atravessar a baía, procurem o melhor ângulo na marginal e tirem a vossa fotografia com o Monte Cara ao fundo.',
    bestTime: 'Fim de tarde',
    mapsQuery: 'Monte Cara, São Vicente, Cabo Verde',
    icon: 'Camera',
    art: ['#E6E2F2', '#625699'],
  },
]

export const getPlace = (id) => PLACES.find((p) => p.id === id) || null

export const placesByCategory = (categoryId) =>
  categoryId === 'todos'
    ? PLACES
    : PLACES.filter((p) => p.category === categoryId || p.tags?.includes(categoryId))
