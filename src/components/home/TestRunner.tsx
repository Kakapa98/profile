'use client'

import { useCallback, useEffect, useState } from 'react'
import { Check, Loader2, RotateCcw, X } from 'lucide-react'
import { cvs } from '@/data/cv'

// These are real assertions against the page you are looking at. Nothing is mocked.

type Status = 'pending' | 'pass' | 'fail'
interface Result { status: Status; detail?: string }

const all = <T extends Element>(selector: string) => Array.from(document.querySelectorAll<T>(selector))

const expectNone = (bad: unknown[], total: number, noun: string): Result =>
  bad.length === 0
    ? { status: 'pass', detail: `${total} ${noun} checked` }
    : { status: 'fail', detail: `${bad.length} of ${total} ${noun} failed` }

function luminance(channels: string) {
  const [r, g, b] = channels.trim().split(/\s+/).map((v) => {
    const c = Number(v) / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrast(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

const tests: { name: string; run: () => Result | Promise<Result> }[] = [
  {
    name: 'page has exactly one main heading',
    run: () => {
      const n = all('h1').length
      return { status: n === 1 ? 'pass' : 'fail', detail: `found ${n}` }
    },
  },
  {
    name: 'every image has alt text',
    run: () => {
      const images = all('img')
      return expectNone(images.filter((i) => !i.hasAttribute('alt')), images.length, 'images')
    },
  },
  {
    name: 'every link and button has a name',
    run: () => {
      const items = all<HTMLElement>('a[href], button')
      const bad = items.filter((el) => !(el.textContent?.trim() || el.getAttribute('aria-label')))
      return expectNone(bad, items.length, 'controls')
    },
  },
  {
    name: 'in-page links point somewhere real',
    run: () => {
      const links = all<HTMLAnchorElement>('a[href^="/#"], a[href^="#"]')
      const bad = links.filter((a) => !document.getElementById(a.getAttribute('href')!.split('#')[1]))
      return expectNone(bad, links.length, 'anchors')
    },
  },
  {
    name: 'new-tab links are protected',
    run: () => {
      const links = all<HTMLAnchorElement>('a[target="_blank"]')
      return expectNone(links.filter((a) => !a.rel.includes('noopener')), links.length, 'links')
    },
  },
  {
    name: 'text contrast meets WCAG AA',
    run: () => {
      const css = getComputedStyle(document.documentElement)
      const token = (name: string) => css.getPropertyValue(name)
      const lowest = Math.min(
        contrast(token('--ink'), token('--bg')),
        contrast(token('--muted'), token('--surface')),
        contrast(token('--accent-ink'), token('--accent')),
      )
      return { status: lowest >= 4.5 ? 'pass' : 'fail', detail: `lowest ${lowest.toFixed(1)}:1` }
    },
  },
  {
    name: 'no sideways scrolling on your screen',
    run: () => {
      const width = document.documentElement.clientWidth
      const over = document.documentElement.scrollWidth - width
      return { status: over <= 0 ? 'pass' : 'fail', detail: `${width}px wide` }
    },
  },
  {
    name: 'both of my CVs download',
    run: async () => {
      const files = Object.values(cvs).map((cv) => cv.file)
      const responses = await Promise.all(files.map((file) => fetch(file, { method: 'HEAD' })))
      return expectNone(responses.filter((res) => !res.ok), files.length, 'files')
    },
  },
]

const pause = (ms: number) => new Promise((r) => setTimeout(r, ms))

export default function TestRunner() {
  const [results, setResults] = useState<Result[]>(() => tests.map(() => ({ status: 'pending' })))
  const [running, setRunning] = useState(true)
  const [duration, setDuration] = useState(0)

  const runAll = useCallback(async (isCancelled: () => boolean = () => false) => {
    setRunning(true)
    setResults(tests.map(() => ({ status: 'pending' })))
    let spent = 0
    for (let i = 0; i < tests.length; i++) {
      await pause(220) // paced so a person can follow along; not counted in the duration
      if (isCancelled()) return
      const start = performance.now()
      let result: Result
      try {
        result = await tests[i].run()
      } catch (error) {
        result = { status: 'fail', detail: error instanceof Error ? error.message : 'threw an error' }
      }
      spent += performance.now() - start
      if (isCancelled()) return
      setResults((prev) => prev.map((r, j) => (j === i ? result : r)))
    }
    setDuration(Math.round(spent))
    setRunning(false)
  }, [])

  useEffect(() => {
    let cancelled = false
    runAll(() => cancelled)
    return () => { cancelled = true }
  }, [runAll])

  const passed = results.filter((r) => r.status === 'pass').length
  const failed = results.filter((r) => r.status === 'fail').length

  return (
    <div className="card overflow-hidden font-mono text-sm shadow-2xl" data-testid="test-runner">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3">
        <span className="text-muted">portfolio.spec.ts</span>
        <button
          type="button"
          onClick={() => runAll()}
          disabled={running}
          className="inline-flex items-center gap-2 rounded-full border border-line px-3 py-1 text-xs transition hover:border-accent disabled:opacity-50"
        >
          <RotateCcw className="h-3 w-3" /> Run again
        </button>
      </div>
      <ul className="divide-y divide-line/50">
        {tests.map((test, i) => {
          const { status, detail } = results[i]
          return (
            <li key={test.name} className="flex items-center gap-3 px-5 py-3" data-status={status}>
              {status === 'pending' && <Loader2 aria-label="running" className="h-4 w-4 shrink-0 animate-spin text-muted" />}
              {status === 'pass' && <Check aria-label="passed" className="h-4 w-4 shrink-0 text-accent" />}
              {status === 'fail' && <X aria-label="failed" className="h-4 w-4 shrink-0 text-red-500" />}
              <span className="min-w-0 flex-1 break-words">{test.name}</span>
              <span className="hidden text-xs text-muted sm:inline">{detail}</span>
            </li>
          )
        })}
      </ul>
      <p role="status" className="border-t border-line bg-bg/60 px-5 py-3 text-xs">
        {running ? 'Running…' : (
          <>
            <span className="text-accent">{passed} passed</span>
            {failed > 0 && <span className="text-red-500">, {failed} failed</span>}
            <span className="text-muted"> in {duration} ms, live in your browser</span>
          </>
        )}
      </p>
    </div>
  )
}
