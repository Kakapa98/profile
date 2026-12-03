import { supabase } from '@/lib/supabase'

export interface Message {
  id: string
  name: string
  email: string
  company: string
  topic: string
  message: string
  created_at: string
  is_read: boolean
}

// The database policies decide who can read and change these.
const table = () => supabase.from('contact_messages')

export async function listMessages() {
  const { data, error } = await table().select('*').order('created_at', { ascending: false })
  return { messages: (data ?? []) as Message[], error }
}

export const markMessage = (id: string, isRead: boolean) => table().update({ is_read: isRead }).eq('id', id)

export const deleteMessage = (id: string) => table().delete().eq('id', id)

export const replyLink = (m: Message) =>
  `mailto:${encodeURIComponent(m.email).replace('%40', '@')}?subject=${encodeURIComponent(`Re: ${m.topic}`)}&body=${encodeURIComponent(`Hi ${m.name},\n\n`)}`

export const shortDate = (value: string) =>
  new Date(value).toLocaleDateString('en-ZA', { day: 'numeric', month: 'short', year: 'numeric' })

export const fullDate = (value: string) =>
  new Date(value).toLocaleString('en-ZA', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })
