/**
 * Gera `src/components/icons.js` com os ícones Lucide realmente usados na app.
 *
 * Importar só o necessário (em vez de `import * as Lucide`) mantém o bundle
 * pequeno — a diferença é de mais de 800 kB.
 *
 * Executar com: npm run icons
 */

import fs from 'node:fs'
import path from 'node:path'
import * as lucide from 'lucide-react'

/** Nomes que não podem ser usados como identificadores soltos. */
const ALIASES = { Infinity: 'InfinityIcon' }

/** Ícones usados dinamicamente ou como fallback, que a análise pode não apanhar. */
const ALWAYS = [
  'Heart',
  'AlertCircle',
  'Trash2',
  'HelpCircle',
  'X',
  'Check',
  'ChevronDown',
  'ChevronLeft',
  'ChevronRight',
  'Lock',
  'Loader',
]

const SOURCE_PATTERNS = [
  /\bicon:\s*'([A-Z][A-Za-z0-9]*)'/g,
  /\bicon=["']([A-Z][A-Za-z0-9]*)["']/g,
  /\bname=["']([A-Z][A-Za-z0-9]*)["']/g,
]

/** Props cujo valor é uma expressão: `icon={done ? 'Check' : 'RotateCcw'}`. */
const EXPRESSION_PROPS = /\b(?:icon|iconRight|name)=\{([^}]*)\}/g

const files = []
const walk = (dir) => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) walk(full)
    else if (/\.(jsx?|mjs)$/.test(entry.name)) files.push(full)
  }
}
walk('src')

const names = new Set(ALWAYS)
for (const file of files) {
  const source = fs.readFileSync(file, 'utf8')
  for (const pattern of SOURCE_PATTERNS) {
    for (const match of source.matchAll(pattern)) names.add(match[1])
  }
  for (const block of source.matchAll(EXPRESSION_PROPS)) {
    for (const match of block[1].matchAll(/'([A-Z][A-Za-z0-9]*)'/g)) names.add(match[1])
  }
  // Listas explícitas de ícones, como o seletor no Perfil do Casal.
  for (const block of source.matchAll(/\[([^\]]*?)\]\.map\(\(icon\)/gs)) {
    for (const match of block[1].matchAll(/'([A-Z][A-Za-z0-9]*)'/g)) names.add(match[1])
  }
}

const valid = [...names].filter((name) => lucide[name]).sort()
const invalid = [...names].filter((name) => !lucide[name]).sort()

const importLine = (name) => (ALIASES[name] ? `  ${name} as ${ALIASES[name]},` : `  ${name},`)
const mapLine = (name) => (ALIASES[name] ? `  ${name}: ${ALIASES[name]},` : `  ${name},`)

const output = `/**
 * Registo de ícones da app — ficheiro gerado.
 *
 * Não editar à mão: correr \`npm run icons\` depois de usar um ícone novo.
 */

import {
${valid.map(importLine).join('\n')}
} from 'lucide-react'

export const ICONS = {
${valid.map(mapLine).join('\n')}
}

export const getIcon = (name) => ICONS[name] || ICONS.Heart
`

fs.writeFileSync('src/components/icons.js', output)
console.log(`ícones registados: ${valid.length}`)
console.log(`nomes inválidos: ${invalid.length ? invalid.join(', ') : 'nenhum'}`)
