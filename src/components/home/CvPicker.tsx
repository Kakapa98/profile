'use client'

import { useRef, useState } from 'react'
import { ArrowLeft, Download, ExternalLink, X } from 'lucide-react'
import { cvs, type CvRole } from '@/data/cv'
import { projects } from '@/data/profile'

export default function CvPicker({ className }: { className?: string }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [role, setRole] = useState<CvRole | null>(null)
  const cv = role ? cvs[role] : null

  const open = () => {
    setRole(null)
    dialog.current?.showModal()
  }

  return (
    <>
      <button type="button" onClick={open} className={className}>
        <Download className="h-4 w-4" /> Download CV
      </button>

      <dialog
        ref={dialog}
        aria-labelledby="cv-title"
        onClick={(e) => e.target === dialog.current && dialog.current.close()}
        className="m-auto max-h-[85dvh] w-[min(36rem,calc(100%-2rem))] rounded-2xl border border-line bg-surface p-0 text-ink backdrop:bg-black/70"
      >
        <div className="p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <h2 id="cv-title" className="font-display text-2xl font-bold">
              {cv ? `${cv.label} CV` : 'Which role are you hiring for?'}
            </h2>
            <button type="button" onClick={() => dialog.current?.close()} aria-label="Close" className="rounded-full border border-line p-2 hover:border-accent">
              <X className="h-4 w-4" />
            </button>
          </div>

          {!cv ? (
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {(Object.keys(cvs) as CvRole[]).map((key) => (
                <button key={key} type="button" onClick={() => setRole(key)} className="rounded-xl border border-line p-5 text-left transition hover:border-accent">
                  <span className="block font-display text-lg font-bold text-accent">{cvs[key].label}</span>
                  <span className="mt-2 block text-sm text-muted">{cvs[key].pitch}</span>
                </button>
              ))}
            </div>
          ) : (
            <div className="mt-4 space-y-5">
              <p className="leading-7 text-muted">{cv.summary}</p>
              <div>
                <h3 className="eyebrow mb-2">Strengths</h3>
                <ul className="flex flex-wrap gap-2">
                  {cv.strengths.map((s) => <li key={s} className="chip">{s}</li>)}
                </ul>
              </div>
              <div>
                <h3 className="eyebrow mb-2">Relevant projects</h3>
                <ul className="space-y-2 text-sm">
                  {cv.projects.map((name) => {
                    const project = projects.find((p) => p.name === name)
                    const url = project?.live ?? project?.code
                    return (
                      <li key={name}>
                        {url ? (
                          <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold hover:text-accent">
                            {name} <ExternalLink className="h-3 w-3" />
                          </a>
                        ) : (
                          <span className="font-semibold">{name}</span>
                        )}
                        <span className="text-muted"> · {project?.kind}</span>
                      </li>
                    )
                  })}
                </ul>
              </div>
              <div className="flex flex-wrap gap-3 pt-2">
                <a href={cv.file} download className="btn-primary"><Download className="h-4 w-4" /> Download PDF</a>
                <a href={cv.file} target="_blank" rel="noopener noreferrer" className="btn-ghost">Preview</a>
                <button type="button" onClick={() => setRole(null)} className="btn text-muted hover:text-ink">
                  <ArrowLeft className="h-4 w-4" /> Other role
                </button>
              </div>
            </div>
          )}
        </div>
      </dialog>
    </>
  )
}
