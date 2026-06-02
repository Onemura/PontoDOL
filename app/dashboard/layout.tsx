'use client'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()

  async function handleSignOut() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  return (
    <div style={{ minHeight: 'calc(100vh - 52px)', background: 'var(--bg)' }}>
      <div className="card-soft" style={{ borderBottom: '1px solid var(--border)', padding: '0 1.5rem', height: '60px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--text)' }}>PontoDOL</span>
        <button
          onClick={handleSignOut}
          className="button button-secondary"
          style={{ padding: '0.55rem 0.95rem' }}>
          Sair
        </button>
      </div>
      {children}
    </div>
  )
}
