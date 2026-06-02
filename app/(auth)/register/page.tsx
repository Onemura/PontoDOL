'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase'
import { AlertCircle, CheckCircle } from 'lucide-react'

export default function RegisterPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    if (password.length < 4) {
      setError('A senha deve ter no mínimo 4 caracteres.')
      return
    }
    if (password !== confirm) {
      setError('As senhas não coincidem.')
      return
    }

    setLoading(true)
    const supabase = createClient()
    const { error } = await supabase.auth.signUp({ email, password })
    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }
    setSuccess(true)
    setLoading(false)
  }

  if (success) {
    return (
      <main style={{ minHeight: 'calc(100vh - 52px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
        <div style={{ width: '100%', maxWidth: '380px', textAlign: 'center' }}>
          <div style={{ display: 'inline-flex', padding: '1rem', background: 'var(--success-light)', borderRadius: '50%', marginBottom: '1rem' }}>
            <CheckCircle size={32} color="var(--success)" />
          </div>
          <h2 style={{ fontWeight: 700, fontSize: '1.25rem', marginBottom: '0.5rem' }}>Conta criada</h2>
          <p style={{ color: 'var(--muted)', fontSize: '0.875rem', marginBottom: '1.5rem' }}>
            Verifique seu email para confirmar o cadastro e depois acesse o sistema.
          </p>
          <Link href="/login" style={{ display: 'inline-block', padding: '0.625rem 1.5rem', background: 'var(--text)', color: '#fff', borderRadius: '8px', textDecoration: 'none', fontWeight: 600, fontSize: '0.9375rem' }}>
            Ir para o Login
          </Link>
        </div>
      </main>
    )
  }

  return (
    <main className="page-shell" style={{ minHeight: 'calc(100vh - 60px)' }}>
      <div className="card form-card" style={{ width: '100%', maxWidth: '420px', margin: '0 auto' }}>
        <h1 style={{ fontWeight: 700, fontSize: '1.5rem', marginBottom: '0.25rem', letterSpacing: '-0.03em' }}>Criar conta</h1>
        <p style={{ color: 'var(--muted)', fontSize: '0.875rem', marginBottom: '2rem' }}>Preencha os dados abaixo</p>

        {error && (
          <div style={{ background: 'var(--danger-light)', border: '1px solid #fecaca', borderRadius: '8px', padding: '0.75rem 1rem', marginBottom: '1rem', display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
            <AlertCircle size={16} color="var(--danger)" style={{ marginTop: '1px', flexShrink: 0 }} />
            <span style={{ fontSize: '0.875rem', color: 'var(--danger)' }}>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 500, marginBottom: '0.4rem' }}>Email</label>
            <input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="seu@email.com"
              style={{ width: '100%', padding: '0.625rem 0.875rem', border: '1px solid var(--border)', borderRadius: '8px', fontSize: '0.9375rem', outline: 'none', background: 'var(--surface)' }} />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 500, marginBottom: '0.4rem' }}>Senha <span style={{ color: 'var(--muted)', fontWeight: 400 }}>(mínimo 4 caracteres)</span></label>
            <input type="password" required value={password} onChange={e => setPassword(e.target.value)} placeholder="Crie uma senha"
              style={{ width: '100%', padding: '0.625rem 0.875rem', border: '1px solid var(--border)', borderRadius: '8px', fontSize: '0.9375rem', outline: 'none', background: 'var(--surface)' }} />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 500, marginBottom: '0.4rem' }}>Confirmar Senha</label>
            <input type="password" required value={confirm} onChange={e => setConfirm(e.target.value)} placeholder="Repita a senha"
              style={{ width: '100%', padding: '0.625rem 0.875rem', border: '1px solid var(--border)', borderRadius: '8px', fontSize: '0.9375rem', outline: 'none', background: 'var(--surface)' }} />
          </div>
          <button type="submit" disabled={loading} className="button button-primary" style={{ width: '100%', opacity: loading ? 0.7 : 1 }}>
            {loading ? 'Cadastrando...' : 'Criar conta'}
          </button>
        </form>

        <p style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.875rem', color: 'var(--muted)' }}>
          Ja tem conta?{' '}
          <Link href="/login" style={{ color: 'var(--accent)', textDecoration: 'none', fontWeight: 500 }}>Entrar</Link>
        </p>
      </div>
    </main>
  )
}
