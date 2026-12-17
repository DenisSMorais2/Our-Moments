# Our Moments ❤️

**Cada momento juntos merece ser especial.**

Aplicação web (PWA) feita para um casal do Mindelo, São Vicente — Cabo Verde.
Agenda a semana, dá ideias de encontros, sugere lugares da ilha, lança desafios,
guarda memórias e mantém a lista do que ainda falta fazer. Funciona offline e
instala-se no telemóvel.

---

## Começar

```bash
npm install
npm run dev      # servidor de desenvolvimento
npm run build    # build de produção (dist/)
npm run preview  # testar a build (é aqui que o service worker fica ativo)
npm run lint     # oxlint
npm run icons    # regenera o registo de ícones depois de usar um ícone novo
```

O service worker só é registado na build de produção, por isso o modo offline
testa-se com `npm run preview`.

---

## O que a aplicação tem

| Página | O que faz |
| --- | --- |
| **Início** | Saudação com os nomes do casal, data, contador de dias juntos, próximo momento, lembretes, atividade surpresa do dia, frase diária, calendário da semana e resumo do progresso. |
| **Agenda** | Vista de semana e de mês. Combina a rotina semanal fixa, os encontros marcados e as surpresas. Permite concluir, ajustar o horário de um dia específico, saltar um dia e criar momentos novos. |
| **Atividades** | 33 atividades em 5 categorias, com duração, custo estimado em CVE, local, nível de preparação e dia sugerido. Pesquisa, filtros, favoritos, registo de "já fizemos" e envio direto para a agenda. |
| **Explorar** | 12 lugares de São Vicente com descrição, tipo de experiência, sugestão para o casal e link para o Google Maps. |
| **Nós** | Hub com Roleta do Amor, Desafios, Nossa História, Lista de Desejos, Planeador de Surpresas e Perfil do Casal. |

### Rotina semanal pré-configurada

| Dia | Horário | O quê |
| --- | --- | --- |
| Terça | 20:00 – 22:00 | Buscar a namorada no trabalho e ficar em casa da mãe dela |
| Quinta | 20:00 – 22:00 | Buscar a namorada no trabalho e ficar em casa da mãe dela |
| Sexta | 20:30 – 23:30 | Visita a casa dela e noite em casa dos pais dele |
| Sábado | 08:00 – 11:00 | Acordar juntos |
| Sábado | 20:00 – 23:00 | Visita à noite |
| Domingo | dia inteiro | O dia que é só do casal |

Tudo isto é editável no **Perfil do Casal** — horários, locais, dias e blocos novos.

---

## Arquitetura

```
src/
├── main.jsx                 entrada + registo do service worker
├── App.jsx                  rotas e camadas globais (toasts, confirmações)
├── index.css                tema Tailwind (cores, tipografia, animações)
├── data/                    conteúdo editorial, sem lógica
│   ├── activities.js        biblioteca de atividades
│   ├── places.js            lugares de São Vicente
│   ├── challenges.js        desafios, níveis e conquistas
│   ├── bucketlist.js        os 50 desejos iniciais
│   ├── schedule.js          rotina semanal por omissão
│   └── quotes.js            frases e mensagens da app
├── lib/
│   ├── storage.js           persistência (LocalStorage + porta para a nuvem)
│   ├── seed.js              estado inicial e dados de demonstração
│   ├── agenda.js            junta rotina + encontros + surpresas
│   ├── utils.js             datas, formatação, imagens
│   └── sync.example.js      exemplo de adaptador Firebase/Supabase
├── state/
│   ├── AppContext.jsx       estado global e todas as ações
│   └── router.js            router por hash
├── components/
│   ├── ui.jsx               kit de interface (botões, cartões, folhas...)
│   ├── features.jsx         blocos partilhados (atividades, agenda, formulários)
│   ├── layout.jsx           navegação inferior e cabeçalhos
│   ├── icons.js             registo de ícones — gerado por `npm run icons`
│   ├── Onboarding.jsx       primeira utilização
│   └── InstallPrompt.jsx    convite para instalar a PWA
└── pages/                   uma página por ecrã
```

### Dados

Tudo é guardado em `localStorage`, numa única chave (`our-moments:state:v1`),
através de `src/lib/storage.js`. Nenhum componente toca no LocalStorage
diretamente — é isso que permite trocar de motor sem reescrever a aplicação.

- **Cópia de segurança:** Perfil do Casal → Exportar / Importar (ficheiro JSON).
- **Dados de demonstração:** vêm marcados com `demo: true` e podem ser apagados
  de uma vez no Perfil, sem afetar o que o casal criou.
- **Migrações:** `storage.js` tem um mapa `migrations` por versão de estado.

### Sincronizar entre dois telemóveis

A arquitetura já está preparada. Basta registar um adaptador remoto:

```js
import { registerRemoteAdapter } from './lib/storage.js'
import { createSupabaseAdapter } from './lib/sync.example.js'

registerRemoteAdapter(createSupabaseAdapter({ client, coupleId: 'nos-os-dois' }))
```

O contrato (`pull`, `push`, `subscribe`) e os cuidados a ter — conflitos de
escrita e fotografias em base64 — estão documentados em `src/lib/sync.example.js`.

---

## PWA e offline

- `public/manifest.webmanifest` — nome, ícones, atalhos e cores.
- `public/sw.js` — app shell em cache na instalação; navegação com rede primeiro
  e queda para a cache; recursos e tipos de letra com cache primeiro.
- Ícones gerados em `public/` (192, 512 e maskable).

Depois do primeiro carregamento a aplicação abre e funciona sem internet. O
convite "Instalar no telemóvel" aparece quando o browser o permite.

---

## Honestidade dos dados

Duas regras seguidas em todo o conteúdo:

1. **Lugares de São Vicente** — não há preços, horários nem serviços inventados.
   Onde não há informação confirmada, aparece "a confirmar", e a página avisa
   que se deve confirmar antes de ir.
2. **Custos das atividades** — são estimativas de planeamento em CVE, indicadas
   como tal, para o casal ajustar ao seu orçamento.

As fotografias dos lugares e das atividades são ilustrações geradas na própria
app (gradientes + ícone), para não usar imagens que não existem e para funcionar
offline. As fotografias reais são as que o casal adicionar nas memórias, na lista
de desejos e no perfil.

---

## Identidade visual

| Cor | Valor |
| --- | --- |
| Rosa suave | `#F8DDE5` |
| Rosa principal | `#E88CA8` |
| Vermelho romântico | `#D95D78` |
| Branco | `#FFFFFF` |
| Creme | `#FFF9F5` |
| Texto | `#343039` |

Tipografia: **Fraunces** para títulos, **Plus Jakarta Sans** para texto.
Cantos arredondados, sombras discretas, animações suaves e `prefers-reduced-motion`
respeitado.

---

## Stack

React 19 · Vite 8 · Tailwind CSS 4 · Lucide Icons · LocalStorage · PWA
