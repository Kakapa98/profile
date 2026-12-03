'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import AuthCard, { authField } from '@/components/admin/AuthCard'
import { supabase } from '@/lib/supabase'

export default function ResetPasswordPage() {
  const router = useRouter()
  const [link, setLink] = useState<'checking' | 'valid' | 'invalid'>('checking')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    // The Supabase client reads the token from the emailed link and creates a session.
    // The Supabase client reads the token from the emailed link and creates a session.
    supabase.auth.getSession().then(({ data }) => setLink(data.session ? 'valid' : 'invalid'))
  }, [router])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (password !== confirm) return setError('The passwords do not match.')
    setSaving(true)
    const { error } = await supabase.auth.updateUser({ password })
    setSaving(false)
    if (error) return setError(error.message)
    router.push('/admin/dashboard')
  }

  return (
    <AuthCard title="Choose a new password">
      {link === 'checking' && <p role="status" className="text-muted">Checking your link…</p>}
      {link === 'invalid' && (
        <p role="alert" className="leading-7">
          This reset link is invalid or has expired. <Link href="/admin/forgot-password" className="text-accent underline">Request a new one</Link>.
        </p>
      )}
      {link === 'valid' && (
        <form onSubmit={submit} className="space-y-5">
          <label className="block text-sm font-medium">
            New password
            <input type="password" required minLength={12} autoComplete="new-password" value={password} onChange={(e) => { setPassword(e.target.value); setError('') }} className={authField} />
          </label>
          <label className="block text-sm font-medium">
            Confirm password
            <input type="password" required minLength={12} autoComplete="new-password" value={confirm} onChange={(e) => { setConfirm(e.target.value); setError('') }} className={authField} />
          </label>
          <button type="submit" disabled={saving} className="btn-primary w-full disabled:opacity-60">{saving ? 'Saving…' : 'Save password'}</button>
          {error && <p role="alert" className="text-sm">{error}</p>}
        </form>
      )}
    </AuthCard>
  )
}
