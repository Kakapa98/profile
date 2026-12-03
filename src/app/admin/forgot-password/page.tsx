'use client'

import { useState } from 'react'
import AuthCard, { authField } from '@/components/admin/AuthCard'
import { supabase } from '@/lib/supabase'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setStatus('sending')
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/admin/reset-password`,
    })
    setStatus(error ? 'error' : 'sent')
  }

  return (
    <AuthCard title="Forgot password">
      {status === 'sent' ? (
        // Worded so that it doesn't reveal which addresses have an account.
        <p role="status" className="leading-7">If that address has an admin account, a reset link is on its way. Check your spam folder too.</p>
      ) : (
        <form onSubmit={submit} className="space-y-5">
          <label className="block text-sm font-medium">
            Email
            <input type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} className={authField} />
          </label>
          <button type="submit" disabled={status === 'sending'} className="btn-primary w-full disabled:opacity-60">
            {status === 'sending' ? 'Sending…' : 'Send reset link'}
          </button>
          {status === 'error' && <p role="alert" className="text-sm">The email couldn&apos;t be sent. Wait a few minutes and try again.</p>}
        </form>
      )}
    </AuthCard>
  )
}
