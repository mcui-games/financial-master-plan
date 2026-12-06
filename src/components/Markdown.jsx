import { marked } from 'marked'
import { LIMITS, LIMITS_YEAR } from '../config.js'
import { GLOSSARY, slug } from '../content/glossary.js'
import { usd } from '../lib/format.js'
import { toolById } from '../tools/index.js'
import { splitDeeper } from '../lib/text.js'

marked.setOptions({ gfm: true })

const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])

// {{year}} and {{limit:ira}} become real numbers from config.js
export function fillValues(text) {
  return text.replace(/\{\{year\}\}/g, String(LIMITS_YEAR)).replace(/\{\{limit:([a-zA-Z0-9]+)\}\}/g, (m, k) => (k in LIMITS ? usd(LIMITS[k]) : m))
}

// [[text]] or [[text|key]] become tappable glossary terms
export function linkTerms(text) {
  return text.replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (m, label, key) => {
    const k = key || slug(label)
    if (!GLOSSARY[k]) return esc(label)
    return `<button type="button" class="term" data-term="${esc(k)}">${esc(label)}</button>`
  })
}

export function splitTools(text) {
  return text.split(/^\{\{tool:([a-z-]+)\}\}\s*$/m)
}

function Body({ text, prefix }) {
  const parts = splitTools(text)
  return parts.map((part, i) => {
    const key = `${prefix}-${i}`
    if (i % 2 === 1) {
      const tool = toolById(part)
      if (!tool) return null
      const C = tool.Component
      return (
        <section key={key} className="tool-card inline" aria-label={tool.title}>
          <header className="tool-head">
            <span className="tool-kicker">Try it</span>
            <h3>{tool.title}</h3>
          </header>
          <C />
        </section>
      )
    }
    if (!part.trim()) return null
    return <div key={key} className="prose" dangerouslySetInnerHTML={{ __html: marked.parse(linkTerms(part)) }} />
  })
}

export function Markdown({ text }) {
  return splitDeeper(fillValues(text)).map((s, i) =>
    s.type === 'deeper' ? (
      <details key={i} className="deeper">
        <summary>
          <span className="deeper-tag">Go deeper</span>
          <span className="deeper-title">{s.title}</span>
        </summary>
        <div className="deeper-body">
          <Body text={s.body} prefix={`d${i}`} />
        </div>
      </details>
    ) : (
      <Body key={i} text={s.body} prefix={`m${i}`} />
    ),
  )
}
