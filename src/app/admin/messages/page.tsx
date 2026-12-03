'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useState } from 'react'
import { ArrowLeft, Check, Copy, Mail, MailOpen, RotateCcw, Trash2 } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { deleteMessage, fullDate, listMessages, markMessage, Message, replyLink, shortDate } from '@/lib/messages'

export default function MessagesPage() {
  const router = useRouter()
  const [messages, setMessages] = useState<Message[]>([])
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const [openId, setOpenId] = useState<string | null>(null)
  const [unreadOnly, setUnreadOnly] = useState(false)
  const [search, setSearch] = useState('')
  const [copied, setCopied] = useState(false)

  const setRead = useCallback(async (id: string, isRead: boolean) => {
    const { error } = await markMessage(id, isRead)
    if (!error) setMessages((current) => current.map((m) => (m.id === id ? { ...m, is_read: isRead } : m)))
  }, [])

  const open = useCallback((message: Message) => {
    setOpenId(message.id)
    setCopied(false)
    if (!message.is_read) setRead(message.id, true)
    window.scrollTo({ top: 0 })
  }, [setRead])

  const load = useCallback(async () => {
    const { data: auth } = await supabase.auth.getSession()
    if (!auth.session) return router.push('/admin')
    setStatus('loading')
    const { messages, error } = await listMessages()
    if (error) return setStatus('error')
    setMessages(messages)
    setStatus('ready')
    // Opens the message that was clicked on the dashboard.
    const wanted = messages.find((m) => m.id === new URLSearchParams(window.location.search).get('id'))
    if (wanted) open(wanted)
  }, [router, open])

  useEffect(() => { load() }, [load])

  const remove = async (id: string) => {
    if (!confirm('Delete this message?')) return
    const { error } = await deleteMessage(id)
    if (error) return alert('Could not delete the message.')
    setMessages((current) => current.filter((m) => m.id !== id))
    setOpenId(null)
  }

  const copy = async (email: string) => {
    await navigator.clipboard.writeText(email)
    setCopied(true)
  }

  const unread = messages.filter((m) => !m.is_read).length
  const query = search.trim().toLowerCase()
  const shown = messages.filter((m) =>
    (!unreadOnly || !m.is_read || m.id === openId) &&
    [m.name, m.email, m.company, m.topic, m.message].join(' ').toLowerCase().includes(query))
  const selected = messages.find((m) => m.id === openId)

  const tab = (active: boolean) => `rounded-full border px-4 py-2 text-sm font-semibold ${active ? 'border-accent bg-accent text-accent-ink' : 'border-line text-muted hover:text-ink'}`

  return (
    <main className="wrap py-10">
      <Link href="/admin/dashboard" className="text-sm text-accent hover:underline">← Dashboard</Link>
      <div className="mb-8 mt-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="heading">Messages</h1>
          {status === 'ready' && <p className="mt-2 text-muted">{messages.length} received, {unread} unread</p>}
        </div>
        <button type="button" onClick={load} className="btn-ghost"><RotateCcw className="h-4 w-4" /> Refresh</button>
      </div>

      {status === 'loading' && <p role="status" className="text-muted">Loading…</p>}
      {status === 'error' && <p role="alert" className="card p-6">Messages could not be loaded. Check that supabase/contact.sql has been run.</p>}
      {status === 'ready' && messages.length === 0 && <p className="card p-10 text-center text-muted">No messages yet.</p>}

      {status === 'ready' && messages.length > 0 && (
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[22rem_1fr] [&>*]:min-w-0">
          {/* On small screens the list and the open message take turns */}
          <section aria-label="Inbox" className={selected ? 'hidden lg:block' : ''}>
            <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search messages" aria-label="Search messages" className="w-full rounded-xl border border-line bg-surface px-4 py-3 text-sm focus:border-accent" />
            <div className="my-3 flex gap-2">
              <button type="button" aria-pressed={!unreadOnly} onClick={() => setUnreadOnly(false)} className={tab(!unreadOnly)}>All</button>
              <button type="button" aria-pressed={unreadOnly} onClick={() => setUnreadOnly(true)} className={tab(unreadOnly)}>Unread ({unread})</button>
            </div>
            {shown.length === 0 && <p className="card p-6 text-center text-muted">Nothing matches.</p>}
            <ul className="space-y-2">
              {shown.map((m) => (
                <li key={m.id}>
                  <button type="button" onClick={() => open(m)} aria-current={m.id === openId} className={`card w-full p-4 text-left transition hover:border-accent ${m.id === openId ? 'border-accent' : ''}`}>
                    <span className="flex items-center gap-2">
                      {!m.is_read && <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-accent"><span className="sr-only">Unread</span></span>}
                      <span className={`min-w-0 flex-1 truncate ${m.is_read ? '' : 'font-bold'}`}>{m.name}</span>
                      <span className="shrink-0 text-xs text-muted">{shortDate(m.created_at)}</span>
                    </span>
                    <span className="mt-1 block truncate text-sm text-accent">{m.topic}</span>
                    <span className="mt-1 line-clamp-2 break-words text-sm text-muted">{m.message}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>

          {selected ? (
            <article aria-label="Open message" className="card p-6 sm:p-10">
              <button type="button" onClick={() => setOpenId(null)} className="mb-6 inline-flex items-center gap-2 text-sm text-accent lg:hidden"><ArrowLeft className="h-4 w-4" /> All messages</button>
              <p className="eyebrow">{selected.topic}</p>
              <h2 className="mt-2 break-words font-display text-2xl font-bold sm:text-3xl">{selected.name}</h2>
              {selected.company && <p className="mt-1 break-words text-muted">{selected.company}</p>}
              <p className="mt-3 flex flex-wrap items-center gap-2 text-sm">
                <span className="break-all">{selected.email}</span>
                <button type="button" onClick={() => copy(selected.email)} aria-label="Copy email address" className="rounded-lg p-2 text-muted hover:text-ink">
                  {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                </button>
              </p>
              <p className="text-sm text-muted">{fullDate(selected.created_at)}</p>
              <p className="mt-6 max-w-prose whitespace-pre-wrap break-words border-t border-line pt-6 text-lg leading-8">{selected.message}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href={replyLink(selected)} className="btn-primary"><Mail className="h-4 w-4" /> Reply</a>
                <button type="button" onClick={() => { setRead(selected.id, false); setOpenId(null) }} className="btn-ghost"><MailOpen className="h-4 w-4" /> Mark unread</button>
                <button type="button" onClick={() => remove(selected.id)} className="btn-ghost"><Trash2 className="h-4 w-4" /> Delete</button>
              </div>
            </article>
          ) : (
            <p className="card hidden p-16 text-center text-muted lg:block">Choose a message to read it.</p>
          )}
        </div>
      )}
    </main>
  )
}
