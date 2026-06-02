'use client'
import { useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase'
import { AlertCircle, CheckCircle } from 'lucide-react'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    const supabase = createClient()
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/login`,
    })
    if (error) {
      setError('Não foi possível enviar o email. Tente novamente.')
      setLoading(false)
      return
    }
    setSent(true)
    setLoading(false)
  }

  if (sent) {
    return (
      <main style={{ minHeight: 'calc(100vh - 52px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
        <div style={{ width: '100%', maxWidth: '380px', textAlign: 'center' }}>
          <div style={{ display: 'inline-flex', padding: '1rem', background: 'var(--success-light)', borderRadius: '50%', marginBottom: '1rem' }}>
            <CheckCircle size={32} color="var(--success)" />
          </div>
          <h2 style={{ fontWeight: 700, fontSize: '1.25rem', marginBottom: '0.5rem' }}>Email enviado</h2>
          <p style={{ color: 'var(--muted)', fontSize: '0.875rem', marginBottom: '1.5rem' }}>
            Verifique sua caixa de entrada e siga as instruções para redefinir a senha.
          </p>
          <Link href="/login" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', padding: '0.625rem 1.5rem', background: 'var(--text)', color: '#fff', borderRadius: '8px', textDecoration: 'none', fontWeight: 600, fontSize: '0.9375rem' }}>
            Voltar ao login
          </Link>
        </div>
      </main>
    )
  }

  return (
    <main className="page-shell" style={{ minHeight: 'calc(100vh - 60px)' }}>
      <div className="card form-card" style={{ width: '100%', maxWidth: '420px', margin: '0 auto' }}>
        <Link href="/login" style={{ display: 'inline-flex', color: 'var(--muted)', fontSize: '0.8125rem', textDecoration: 'none', marginBottom: '1.5rem' }}>
          Voltar
        </Link>
        <h1 style={{ fontWeight: 700, fontSize: '1.5rem', marginBottom: '0.25rem', letterSpacing: '-0.03em' }}>Recuperar senha</h1>
        <p style={{ color: 'var(--muted)', fontSize: '0.875rem', marginBottom: '2rem' }}>
          Informe o email utilizado na conta e enviaremos as instruções.
        </p>

        {error && (
          <div style={{ background: 'var(--danger-light)', border: '1px solid #fecaca', borderRadius: '8px', padding: '0.75rem 1rem', marginBottom: '1rem', display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
            <AlertCircle size={16} color="var(--danger)" style={{ marginTop: '1px', flexShrink: 0 }} />
            <span style={{ fontSize: '0.875rem', color: 'var(--danger)' }}>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 500, marginBottom: '0.4rem' }}>Email utilizado na conta</label>
            <input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="seu@email.com"
              style={{ width: '100%', padding: '0.625rem 0.875rem', border: '1px solid var(--border)', borderRadius: '8px', fontSize: '0.9375rem', outline: 'none', background: 'var(--surface)' }} />
          </div>
          <button type="submit" disabled={loading} className="button button-primary" style={{ width: '100%', opacity: loading ? 0.7 : 1 }}>
            {loading ? 'Enviando...' : 'Enviar instruções'}
          </button>
        </form>
      </div>
    </main>
  )
}
