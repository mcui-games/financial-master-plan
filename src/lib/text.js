// Plain-text helpers for chapter bodies. No React here, so content files can use them.

// :::deeper Title ... ::: blocks hold the optional "go deeper" material.
const DEEPER = /^:::deeper[ \t]+(.+)\n([\s\S]*?)^:::[ \t]*$/gm

export function splitDeeper(text) {
  const out = []
  let last = 0
  for (const m of text.matchAll(DEEPER)) {
    if (m.index > last) out.push({ type: 'main', body: text.slice(last, m.index) })
    out.push({ type: 'deeper', title: m[1].trim(), body: m[2] })
    last = m.index + m[0].length
  }
  if (last < text.length) out.push({ type: 'main', body: text.slice(last) })
  return out
}

export function mainText(text) {
  return splitDeeper(text).filter((s) => s.type === 'main').map((s) => s.body).join('\n')
}

export function deeperText(text) {
  return splitDeeper(text).filter((s) => s.type === 'deeper').map((s) => s.body).join('\n')
}

const WORDS_PER_MINUTE = 200
const MINUTES_PER_TOOL = 2

function words(text) {
  const clean = text.replace(/\{\{[^}]+\}\}/g, '').replace(/[#*|[\]]/g, ' ')
  return clean.split(/\s+/).filter(Boolean).length
}

function tools(text) {
  return (text.match(/^\{\{tool:[a-z-]+\}\}\s*$/gm) || []).length
}

// Reading time for the main text, and extra time if you open every "go deeper" block.
export function readingTime(text) {
  const main = mainText(text)
  const extra = deeperText(text)
  return {
    minutes: Math.max(2, Math.ceil(words(main) / WORDS_PER_MINUTE) + tools(main) * MINUTES_PER_TOOL),
    extra: extra.trim() ? Math.max(1, Math.ceil(words(extra) / WORDS_PER_MINUTE) + tools(extra) * MINUTES_PER_TOOL) : 0,
  }
}
