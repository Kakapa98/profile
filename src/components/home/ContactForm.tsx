'use client'

import { useState } from 'react'
import { Check, Copy, Send } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { profile } from '@/data/profile'

const topics = ['A job opportunity', 'A freelance project', 'Training or a talk', 'Something else']

const field = 'mt-1.5 w-full rounded-xl border border-line bg-bg px-4 py-3 text-sm text-ink focus:border-accent'

export default function ContactForm() {
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const [fallback, setFallback] = useState('')
  const [copied, setCopied] = useState(false)

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    const values = Object.fromEntries(new FormData(form)) as Record<string, string>
    // Hidden field that people never see; only bots fill it in.
    if (values.website) return setStatus('sent')

    const row = {
      name: values.name.trim(),
      email: values.email.trim(),
      company: values.company.trim(),
      topic: values.topic,
      message: values.message.trim(),
    }
    setStatus('sending')
    const { error } = await supabase.from('contact_messages').insert(row)
    if (error) {
      // Keep what they typed and offer to send the same message by email.
      const body = `${row.message}\n\n${row.name}${row.company ? `, ${row.company}` : ''}`
      setFallback(`mailto:${profile.email}?subject=${encodeURIComponent(row.topic)}&body=${encodeURIComponent(body)}`)
      return setStatus('error')
    }
    form.reset()
    setStatus('sent')
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      window.location.href = `mailto:${profile.email}`
    }
  }

  return (
    <div className="card p-6 text-ink sm:p-8">
      {status === 'sent' ? (
        <div role="status" className="py-10 text-center">
          <Check className="mx-auto h-10 w-10 text-accent" />
          <p className="mt-4 font-display text-2xl font-bold">Message sent.</p>
          <p className="mt-2 text-muted">Thank you. I&apos;ll reply to the email address you gave.</p>
          <button type="button" onClick={() => setStatus('idle')} className="btn-ghost mt-6">Send another</button>
        </div>
      ) : (
        <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-medium">
            Name
            <input name="name" required minLength={2} maxLength={100} autoComplete="name" className={field} />
          </label>
          <label className="text-sm font-medium">
            Email
            <input name="email" type="email" required maxLength={200} pattern="[^@\s]+@[^@\s]+\.[^@\s]+" autoComplete="email" className={field} />
          </label>
          <label className="text-sm font-medium">
            Company (optional)
            <input name="company" maxLength={150} autoComplete="organization" className={field} />
          </label>
          <label className="text-sm font-medium">
            What is it about?
            <select name="topic" className={field}>
              {topics.map((topic) => <option key={topic}>{topic}</option>)}
            </select>
          </label>
          <label className="text-sm font-medium sm:col-span-2">
            Message
            <textarea name="message" required minLength={10} maxLength={4000} rows={5} className={field} />
          </label>
          <label aria-hidden="true" className="hidden">
            Website
            <input name="website" tabIndex={-1} autoComplete="off" />
          </label>
          <div className="sm:col-span-2">
            <button type="submit" disabled={status === 'sending'} className="btn-primary disabled:opacity-60">
              <Send className="h-4 w-4" /> {status === 'sending' ? 'Sending…' : 'Send message'}
            </button>
            <p className="mt-3 text-xs text-muted">Your details are stored only so that I can reply.</p>
            {status === 'error' && (
              <p role="alert" className="mt-3 text-sm">
                Your message couldn&apos;t be sent.{' '}
                <a href={fallback} className="font-semibold text-accent underline">Send it by email instead</a>.
              </p>
            )}
          </div>
        </form>
      )}
      <button type="button" onClick={copy} className="mt-6 inline-flex items-center gap-3 break-all text-left font-mono text-sm text-muted hover:text-ink">
        {profile.email}
        {copied ? <Check className="h-4 w-4 shrink-0" /> : <Copy className="h-4 w-4 shrink-0" />}
        <span aria-live="polite" className="text-xs">{copied ? 'Copied' : ''}</span>
      </button>
    </div>
  )
}
