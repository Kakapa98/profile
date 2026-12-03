'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { ArrowRight, Inbox } from 'lucide-react'
import { listMessages, Message, shortDate } from '@/lib/messages'

export default function InboxSummary() {
  const [messages, setMessages] = useState<Message[] | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    listMessages().then(({ messages, error }) => (error ? setFailed(true) : setMessages(messages)))
  }, [])

  const unread = messages?.filter((m) => !m.is_read).length ?? 0

  return (
    <section aria-label="Inbox" className="card mb-8 overflow-hidden text-ink">
      <div className="flex flex-wrap items-center justify-between gap-3 p-6">
        <h2 className="flex items-center gap-3 font-display text-xl font-bold">
          <Inbox className="h-5 w-5 text-accent" /> Inbox
          {unread > 0 && <span className="rounded-full bg-accent px-3 py-1 text-xs text-accent-ink">{unread} new</span>}
        </h2>
        <Link href="/admin/messages" className="inline-flex items-center gap-1 text-sm font-semibold text-accent hover:underline">Open inbox <ArrowRight className="h-4 w-4" /></Link>
      </div>
      {failed && <p role="alert" className="border-t border-line p-6">Messages could not be loaded. Check that supabase/contact.sql has been run.</p>}
      {!failed && messages === null && <p className="border-t border-line p-6 text-muted">Loading…</p>}
      {messages?.length === 0 && <p className="border-t border-line p-6 text-muted">No messages yet. Messages from your contact form appear here.</p>}
      <ul>
        {messages?.slice(0, 3).map((m) => (
          <li key={m.id} className="border-t border-line">
            <Link href={`/admin/messages?id=${encodeURIComponent(m.id)}`} className="block px-6 py-4 hover:bg-bg">
              <span className="flex items-center gap-2">
                {!m.is_read && <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-accent"><span className="sr-only">Unread</span></span>}
                <span className={`min-w-0 flex-1 truncate ${m.is_read ? '' : 'font-bold'}`}>{m.name} · {m.topic}</span>
                <span className="shrink-0 text-xs text-muted">{shortDate(m.created_at)}</span>
              </span>
              <span className="mt-1 block truncate text-sm text-muted">{m.message}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
