/** Desafios do casal — diários, semanais e mensais, com pontuação e níveis. */

export const CHALLENGE_POINTS = { simples: 10, medio: 20, especial: 50 }

export const DIFFICULTY_LABEL = {
  simples: 'Simples',
  medio: 'Médio',
  especial: 'Especial',
}

export const FREQUENCIES = [
  { id: 'diario', label: 'Diários', icon: 'Sun', hint: 'Pequenos gestos de todos os dias' },
  { id: 'semanal', label: 'Semanais', icon: 'CalendarDays', hint: 'Para cumprir durante a semana' },
  { id: 'mensal', label: 'Mensais', icon: 'Trophy', hint: 'Os que ficam na memória' },
]

export const CHALLENGES = [
  /* ---------- Diários ---------- */
  {
    id: 'ch-elogios',
    title: 'Dar 10 elogios ao parceiro',
    frequency: 'diario',
    difficulty: 'simples',
    description: 'Dez elogios ao longo do dia, nenhum repetido. Vale por mensagem ou ao vivo.',
    icon: 'MessageCircleHeart',
  },
  {
    id: 'ch-bom-dia',
    title: 'Mensagem de bom dia escrita à mão',
    frequency: 'diario',
    difficulty: 'simples',
    description: 'Um bilhete em papel, deixado onde o outro vai encontrar.',
    icon: 'StickyNote',
  },
  {
    id: 'ch-foto-juntos',
    title: 'Fazer uma fotografia juntos',
    frequency: 'diario',
    difficulty: 'simples',
    description: 'Uma fotografia do dia, mesmo que seja em casa e sem produção nenhuma.',
    icon: 'Camera',
  },
  {
    id: 'ch-obrigado',
    title: 'Agradecer três coisas',
    frequency: 'diario',
    difficulty: 'simples',
    description: 'Cada um diz três coisas pelas quais está grato ao outro, hoje.',
    icon: 'Heart',
  },
  {
    id: 'ch-abraco',
    title: 'Abraço de 30 segundos',
    frequency: 'diario',
    difficulty: 'simples',
    description: 'Trinta segundos inteiros, sem falar e sem pressa.',
    icon: 'Sparkle',
  },

  /* ---------- Semanais ---------- */
  {
    id: 'ch-surpresa',
    title: 'Preparar uma surpresa',
    frequency: 'semanal',
    difficulty: 'medio',
    description: 'Algo pequeno que o outro não está à espera. Usem o Planeador de Surpresas.',
    icon: 'Gift',
  },
  {
    id: 'ch-comida-nova',
    title: 'Experimentar uma comida nova',
    frequency: 'semanal',
    difficulty: 'medio',
    description: 'Um prato, fruta ou sítio que nenhum dos dois provou antes.',
    icon: 'Soup',
  },
  {
    id: 'ch-sem-telemovel',
    title: 'Passar duas horas sem telemóveis',
    frequency: 'semanal',
    difficulty: 'medio',
    description: 'Telemóveis desligados e noutra divisão. Duas horas só vossas.',
    icon: 'PhoneOff',
  },
  {
    id: 'ch-carta',
    title: 'Escrever uma carta de amor',
    frequency: 'semanal',
    difficulty: 'medio',
    description: 'Uma página escrita à mão, entregue em mão.',
    icon: 'Mail',
  },
  {
    id: 'ch-cozinhar',
    title: 'Cozinhar uma refeição a quatro mãos',
    frequency: 'semanal',
    difficulty: 'medio',
    description: 'Do mercado à mesa, os dois na cozinha do princípio ao fim.',
    icon: 'ChefHat',
  },
  {
    id: 'ch-por-do-sol',
    title: 'Ver um pôr do sol juntos',
    frequency: 'semanal',
    difficulty: 'simples',
    description: 'Escolham o sítio durante a semana e cumpram o encontro.',
    icon: 'Sunset',
  },

  /* ---------- Mensais ---------- */
  {
    id: 'ch-nunca-fizemos',
    title: 'Fazer uma atividade que nunca fizeram',
    frequency: 'mensal',
    difficulty: 'especial',
    description: 'Primeira vez a dois, seja o que for. Registem na Nossa História.',
    icon: 'Compass',
  },
  {
    id: 'ch-aprender',
    title: 'Aprender algo novo juntos',
    frequency: 'mensal',
    difficulty: 'especial',
    description: 'Uma dança, uma receita, umas palavras noutra língua — mas até ao fim.',
    icon: 'GraduationCap',
  },
  {
    id: 'ch-lugar-novo',
    title: 'Visitar um lugar novo da ilha',
    frequency: 'mensal',
    difficulty: 'especial',
    description: 'Um sítio de São Vicente onde nunca estiveram os dois.',
    icon: 'MapPin',
  },
  {
    id: 'ch-dia-inteiro',
    title: 'Um dia inteiro só para vocês',
    frequency: 'mensal',
    difficulty: 'especial',
    description: 'Vinte e quatro horas sem compromissos com mais ninguém.',
    icon: 'CalendarHeart',
  },
  {
    id: 'ch-album',
    title: 'Criar um álbum do mês',
    frequency: 'mensal',
    difficulty: 'medio',
    description: 'Juntem as melhores fotografias do mês num álbum da Nossa História.',
    icon: 'Album',
  },
]

export const LEVELS = [
  { min: 0, name: 'Primeiro encontro', icon: 'Sparkle' },
  { min: 100, name: 'Namoro firme', icon: 'Heart' },
  { min: 250, name: 'Equipa de dois', icon: 'Users' },
  { min: 500, name: 'Cúmplices', icon: 'Flame' },
  { min: 900, name: 'Inseparáveis', icon: 'Infinity' },
  { min: 1500, name: 'Lenda do Mindelo', icon: 'Crown' },
]

export const levelFor = (points) => {
  const index = LEVELS.reduce((acc, lvl, i) => (points >= lvl.min ? i : acc), 0)
  const current = LEVELS[index]
  const next = LEVELS[index + 1] || null
  const base = current.min
  const target = next ? next.min : current.min
  const progress = next ? Math.min(1, (points - base) / (target - base)) : 1
  return { index, current, next, progress, toNext: next ? next.min - points : 0 }
}

export const ACHIEVEMENTS = [
  {
    id: 'ach-primeiro',
    name: 'O primeiro de muitos',
    description: 'Completar o primeiro desafio.',
    icon: 'Sparkle',
    test: (s) => s.completedCount >= 1,
  },
  {
    id: 'ach-cinco',
    name: 'Ritmo encontrado',
    description: 'Completar 5 desafios.',
    icon: 'Flame',
    test: (s) => s.completedCount >= 5,
  },
  {
    id: 'ach-quinze',
    name: 'Imparáveis',
    description: 'Completar 15 desafios.',
    icon: 'Zap',
    test: (s) => s.completedCount >= 15,
  },
  {
    id: 'ach-especial',
    name: 'Fora de série',
    description: 'Completar um desafio especial.',
    icon: 'Trophy',
    test: (s) => s.specialCount >= 1,
  },
  {
    id: 'ach-memoria',
    name: 'Guardadores de memórias',
    description: 'Registar 5 memórias na Nossa História.',
    icon: 'Album',
    test: (s) => s.memories >= 5,
  },
  {
    id: 'ach-explorador',
    name: 'Exploradores de São Vicente',
    description: 'Marcar 3 desejos da lista como realizados.',
    icon: 'Compass',
    test: (s) => s.bucketDone >= 3,
  },
  {
    id: 'ach-agenda',
    name: 'Casal organizado',
    description: 'Concluir 10 momentos na agenda.',
    icon: 'CalendarCheck',
    test: (s) => s.eventsDone >= 10,
  },
  {
    id: 'ach-roleta',
    name: 'Sorte lançada',
    description: 'Aceitar 3 atividades da Roleta do Amor.',
    icon: 'Dices',
    test: (s) => s.rouletteAccepted >= 3,
  },
]
