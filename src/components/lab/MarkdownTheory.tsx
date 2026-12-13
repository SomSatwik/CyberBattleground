'use client'

import React from 'react'

function renderInline(text: string): React.ReactNode[] {
  // Split by inline code `...` and bold **...**
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g)
  return parts.map((part, idx) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
      return (
        <code
          key={idx}
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '0.82em',
            color: 'var(--neon-cyan)',
            background: 'rgba(0, 212, 255, 0.08)',
            border: '1px solid rgba(0, 212, 255, 0.2)',
            padding: '1px 5px',
            borderRadius: 2,
          }}
        >
          {part.slice(1, -1)}
        </code>
      )
    }
    if (part.startsWith('**') && part.endsWith('**') && part.length >= 4) {
      return (
        <strong key={idx} style={{ color: '#fff', fontWeight: 700 }}>
          {part.slice(2, -2)}
        </strong>
      )
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>
  })
}

export default function MarkdownTheory({ content }: { content: string }) {
  const lines = content.split('\n')
  const blocks: React.ReactNode[] = []
  let i = 0

  while (i < lines.length) {
    const line = lines[i]

    // Fenced code block ```lang
    if (line.trim().startsWith('```')) {
      const lang = line.trim().slice(3).trim()
      const codeLines: string[] = []
      i++
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i])
        i++
      }
      i++ // skip closing ```
      blocks.push(
        <div
          key={`code-${i}`}
          style={{
            background: '#020408',
            border: '1px solid rgba(0, 212, 255, 0.2)',
            margin: '0.75rem 0',
            overflowX: 'auto',
          }}
        >
          {lang && (
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.58rem',
                letterSpacing: '0.15em',
                color: 'var(--text-muted)',
                padding: '0.3rem 0.75rem',
                borderBottom: '1px solid rgba(0, 212, 255, 0.1)',
                textTransform: 'uppercase',
              }}
            >
              {lang}
            </div>
          )}
          <pre
            style={{
              margin: 0,
              padding: '0.85rem 1rem',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.76rem',
              lineHeight: 1.55,
              color: 'var(--neon-green)',
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
            }}
          >
            {codeLines.join('\n')}
          </pre>
        </div>
      )
      continue
    }

    // Heading ### / ## / #
    if (line.startsWith('### ')) {
      blocks.push(
        <h4
          key={`h3-${i}`}
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: '0.88rem',
            letterSpacing: '0.08em',
            color: 'var(--neon-cyan)',
            textTransform: 'uppercase',
            margin: '1.1rem 0 0.45rem',
          }}
        >
          {line.slice(4)}
        </h4>
      )
      i++
      continue
    }

    if (line.startsWith('## ')) {
      blocks.push(
        <h3
          key={`h2-${i}`}
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: '1rem',
            letterSpacing: '0.08em',
            color: '#fff',
            textTransform: 'uppercase',
            margin: '1.2rem 0 0.5rem',
          }}
        >
          {line.slice(3)}
        </h3>
      )
      i++
      continue
    }

    // Unordered list
    if (line.trim().startsWith('- ')) {
      const items: string[] = []
      while (i < lines.length && lines[i].trim().startsWith('- ')) {
        items.push(lines[i].trim().slice(2))
        i++
      }
      blocks.push(
        <ul key={`ul-${i}`} style={{ margin: '0.5rem 0', paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: 5 }}>
          {items.map((item, idx) => (
            <li key={idx} style={{ fontSize: '0.88rem', lineHeight: 1.6, color: 'var(--text-primary)' }}>
              {renderInline(item)}
            </li>
          ))}
        </ul>
      )
      continue
    }

    // Ordered list
    if (/^\d+\.\s/.test(line.trim())) {
      const items: string[] = []
      while (i < lines.length && /^\d+\.\s/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s/, ''))
        i++
      }
      blocks.push(
        <ol key={`ol-${i}`} style={{ margin: '0.5rem 0', paddingLeft: '1.35rem', display: 'flex', flexDirection: 'column', gap: 5 }}>
          {items.map((item, idx) => (
            <li key={idx} style={{ fontSize: '0.88rem', lineHeight: 1.6, color: 'var(--text-primary)' }}>
              {renderInline(item)}
            </li>
          ))}
        </ol>
      )
      continue
    }

    // Empty line
    if (!line.trim()) {
      i++
      continue
    }

    // Paragraph
    blocks.push(
      <p key={`p-${i}`} style={{ margin: '0.45rem 0', fontSize: '0.9rem', lineHeight: 1.68, color: 'var(--text-primary)' }}>
        {renderInline(line)}
      </p>
    )
    i++
  }

  return <div style={{ fontFamily: 'var(--font-body)' }}>{blocks}</div>
}
