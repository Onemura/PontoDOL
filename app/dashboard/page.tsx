'use client'
import { useEffect, useState, useCallback, useMemo } from 'react'
import { createClient, type Donation, BENEFICIARY_TYPES, SUGGESTED_DONATIONS } from '@/lib/supabase'
import {
  Plus, Pencil, Trash2, AlertCircle, CheckCircle, X, ChevronDown
} from 'lucide-react'

type AlertType = { type: 'success' | 'error'; message: string } | null

type FormData = {
  beneficiary_type: string
  amount: string
  description: string
}

const EMPTY_FORM: FormData = { beneficiary_type: 'Crianças', amount: '', description: '' }

function formatCurrency(value: number) {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' })
}

export default function DashboardPage() {
  const [donations, setDonations] = useState<Donation[]>([])
  const [loading, setLoading] = useState(true)
  const [alert, setAlert] = useState<AlertType>(null)
  const [filter, setFilter] = useState('Todos')

  // modal state
  const [modalOpen, setModalOpen] = useState(false)
  const [editTarget, setEditTarget] = useState<Donation | null>(null)
  const [form, setForm] = useState<FormData>(EMPTY_FORM)
  const [saving, setSaving] = useState(false)

  // delete confirm
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null)

  const supabase = useMemo(() => createClient(), [])

  const showAlert = useCallback((type: 'success' | 'error', message: string) => {
    setAlert({ type, message })
    setTimeout(() => setAlert(null), 4000)
  }, [])

  const fetchDonations = useCallback(async () => {
    const { data, error } = await supabase
      .from('donations')
      .select('*')
      .order('created_at', { ascending: false })
    if (!error && data) setDonations(data as Donation[])
    setLoading(false)
  }, [])

  useEffect(() => { fetchDonations() }, [fetchDonations])

  const total = donations.reduce((sum, d) => sum + Number(d.amount), 0)

  const filtered = filter === 'Todos'
    ? donations
    : donations.filter(d => d.beneficiary_type === filter)

  function openCreate() {
    setEditTarget(null)
    setForm(EMPTY_FORM)
    setModalOpen(true)
  }

  function openSuggested(suggested: typeof SUGGESTED_DONATIONS[0]) {
    setEditTarget(null)
    setForm({
      beneficiary_type: suggested.beneficiary_type,
      amount: String(suggested.suggestedAmount),
      description: suggested.cause,
    })
    setModalOpen(true)
  }

  function openEdit(d: Donation) {
    setEditTarget(d)
    setForm({ beneficiary_type: d.beneficiary_type, amount: String(d.amount), description: d.description ?? '' })
    setModalOpen(true)
  }

  async function handleSave() {
    const amount = parseFloat(form.amount)
    if (!form.beneficiary_type || isNaN(amount) || amount <= 0) {
      showAlert('error', 'Preencha todos os campos corretamente.')
      return
    }

    setSaving(true)
    const snapshot = [...donations]

    if (editTarget) {
      // optimistic update
      setDonations(prev => prev.map(d => d.id === editTarget.id
        ? { ...d, beneficiary_type: form.beneficiary_type, amount, description: form.description }
        : d))
      setModalOpen(false)

      const { error } = await supabase.from('donations').update({
        beneficiary_type: form.beneficiary_type,
        amount,
        description: form.description,
      }).eq('id', editTarget.id)

      if (error) {
        setDonations(snapshot)
        showAlert('error', 'Falha ao atualizar. Alterações revertidas.')
      } else {
        showAlert('success', 'Doação atualizada com sucesso.')
      }
    } else {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { setSaving(false); return }

      const optimistic: Donation = {
        id: `opt-${Date.now()}`,
        user_id: user.id,
        beneficiary_type: form.beneficiary_type,
        amount,
        description: form.description,
        status: 'completed',
        created_at: new Date().toISOString(),
      }
      setDonations(prev => [optimistic, ...prev])
      setModalOpen(false)

      const { data, error } = await supabase.from('donations').insert({
        user_id: user.id,
        beneficiary_type: form.beneficiary_type,
        amount,
        description: form.description,
        status: 'completed',
      }).select().single()

      if (error) {
        setDonations(snapshot)
        showAlert('error', 'Falha ao registrar. Operação revertida.')
      } else {
        setDonations(prev => prev.map(d => d.id === optimistic.id ? data as Donation : d))
        showAlert('success', 'Doação registrada com sucesso.')
      }
    }

    setSaving(false)
  }

  async function handleDelete(id: string) {
    const snapshot = [...donations]
    setDonations(prev => prev.filter(d => d.id !== id))
    setDeleteTarget(null)

    const { error } = await supabase.from('donations').delete().eq('id', id)
    if (error) {
      setDonations(snapshot)
      showAlert('error', 'Falha ao excluir. Operação revertida.')
    } else {
      showAlert('success', 'Doação excluída.')
    }
  }

  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '0.575rem 0.8rem',
    border: '1px solid var(--border)', borderRadius: '7px',
    fontSize: '0.9rem', outline: 'none', background: 'var(--surface)',
  }
  const labelStyle: React.CSSProperties = {
    display: 'block', fontSize: '0.8rem', fontWeight: 500, marginBottom: '0.3rem',
  }

  return (
    <main style={{ maxWidth: '960px', margin: '0 auto', padding: '2rem 1.5rem' }}>

      {/* Alert */}
      {alert && (
        <div style={{
          position: 'fixed', top: '1rem', right: '1rem', zIndex: 100,
          display: 'flex', alignItems: 'flex-start', gap: '0.6rem',
          padding: '0.875rem 1.125rem',
          background: alert.type === 'success' ? 'var(--success-light)' : 'var(--danger-light)',
          border: `1px solid ${alert.type === 'success' ? '#bbf7d0' : '#fecaca'}`,
          borderRadius: '10px', maxWidth: '340px', boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
        }}>
          {alert.type === 'success'
            ? <CheckCircle size={16} color="var(--success)" style={{ marginTop: '1px', flexShrink: 0 }} />
            : <AlertCircle size={16} color="var(--danger)" style={{ marginTop: '1px', flexShrink: 0 }} />
          }
          <span style={{ fontSize: '0.875rem', color: alert.type === 'success' ? 'var(--success)' : 'var(--danger)', lineHeight: 1.4 }}>
            {alert.message}
          </span>
          <button onClick={() => setAlert(null)} style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', padding: 0, lineHeight: 0 }}>
            <X size={14} color="var(--muted)" />
          </button>
        </div>
      )}

      {/* Summary Card */}
      <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '12px', padding: '1.5rem 2rem', marginBottom: '1.75rem' }}>
        <p style={{ fontSize: '0.8rem', color: 'var(--muted)', fontWeight: 500, marginBottom: '0.25rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Total registrado</p>
        <p style={{ fontSize: '2rem', fontWeight: 800, letterSpacing: '-0.04em', color: 'var(--text)', marginBottom: '0.25rem' }}>
          {formatCurrency(total)}
        </p>
        <p className="disclaimer">Valores puramente exemplificativos, sem lastro financeiro real</p>
      </div>

      {/* Controls */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <label style={{ fontSize: '0.8125rem', color: 'var(--muted)', fontWeight: 500 }}>Filtrar:</label>
          <div style={{ position: 'relative' }}>
            <select
              value={filter}
              onChange={e => setFilter(e.target.value)}
              style={{ appearance: 'none', padding: '0.45rem 2rem 0.45rem 0.75rem', border: '1px solid var(--border)', borderRadius: '7px', fontSize: '0.875rem', background: 'var(--surface)', cursor: 'pointer', color: 'var(--text)', outline: 'none' }}
            >
              {BENEFICIARY_TYPES.map(t => <option key={t}>{t}</option>)}
            </select>
            <ChevronDown size={14} style={{ position: 'absolute', right: '0.5rem', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: 'var(--muted)' }} />
          </div>
        </div>
        <button
          onClick={openCreate}
          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.5rem 1rem', background: 'var(--text)', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 600, fontSize: '0.875rem', cursor: 'pointer' }}
        >
          <Plus size={15} />
          Nova doação
        </button>
      </div>

      {/* Suggested Donations */}
      <div style={{ marginBottom: '2rem' }}>
        <p style={{ fontSize: '0.8rem', color: 'var(--muted)', fontWeight: 600, marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Doações sugeridas</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '0.875rem' }}>
          {SUGGESTED_DONATIONS.map(sugg => (
            <button
              key={sugg.id}
              onClick={() => openSuggested(sugg)}
              style={{
                background: 'var(--surface)',
                border: '1px solid var(--border)',
                borderRadius: '12px',
                padding: '1rem',
                textAlign: 'left',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                outline: 'none',
              }}
              onMouseEnter={e => {
                const el = e.currentTarget as HTMLButtonElement;
                el.style.borderColor = 'var(--accent)';
                el.style.boxShadow = '0 4px 12px rgba(37, 99, 235, 0.12)';
              }}
              onMouseLeave={e => {
                const el = e.currentTarget as HTMLButtonElement;
                el.style.borderColor = 'var(--border)';
                el.style.boxShadow = 'none';
              }}
            >
              <p style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: '0.25rem', color: 'var(--text)' }}>
                {sugg.cause}
              </p>
              <p style={{ fontSize: '0.8rem', color: 'var(--muted)', marginBottom: '0.5rem', lineHeight: 1.3 }}>
                {sugg.description}
              </p>
              <p style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--accent)' }}>
                {formatCurrency(sugg.suggestedAmount)}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '12px', overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--muted)', fontSize: '0.875rem' }}>Carregando...</div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--muted)', fontSize: '0.875rem' }}>
            Nenhum registro encontrado.
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)', background: 'var(--bg)' }}>
                  {['Beneficiário', 'Valor (Exemplar)', 'Descrição', 'Data', 'Acoes'].map(h => (
                    <th key={h} style={{ padding: '0.75rem 1rem', textAlign: 'left', fontWeight: 600, fontSize: '0.8rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.05em', whiteSpace: 'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((d, i) => (
                  <tr key={d.id} style={{ borderBottom: i < filtered.length - 1 ? '1px solid var(--border)' : 'none' }}>
                    <td style={{ padding: '0.875rem 1rem', fontWeight: 500 }}>{d.beneficiary_type}</td>
                    <td style={{ padding: '0.875rem 1rem' }}>
                      <span style={{ fontWeight: 600 }}>{formatCurrency(Number(d.amount))}</span>
                      <p className="disclaimer" style={{ marginTop: '2px' }}>exemplificativo</p>
                    </td>
                    <td style={{ padding: '0.875rem 1rem', color: 'var(--muted)', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {d.description || '—'}
                    </td>
                    <td style={{ padding: '0.875rem 1rem', color: 'var(--muted)', whiteSpace: 'nowrap' }}>{formatDate(d.created_at)}</td>
                    <td style={{ padding: '0.875rem 1rem' }}>
                      <div style={{ display: 'flex', gap: '0.4rem' }}>
                        <button onClick={() => openEdit(d)} title="Editar"
                          style={{ display: 'inline-flex', padding: '0.35rem', border: '1px solid var(--border)', borderRadius: '6px', background: 'transparent', cursor: 'pointer' }}>
                          <Pencil size={14} color="var(--muted)" />
                        </button>
                        <button onClick={() => setDeleteTarget(d.id)} title="Excluir"
                          style={{ display: 'inline-flex', padding: '0.35rem', border: '1px solid #fecaca', borderRadius: '6px', background: 'transparent', cursor: 'pointer' }}>
                          <Trash2 size={14} color="var(--danger)" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create/Edit Modal */}
      {modalOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50, padding: '1rem' }}>
          <div style={{ background: 'var(--surface)', borderRadius: '14px', padding: '1.75rem', width: '100%', maxWidth: '440px', boxShadow: '0 20px 60px rgba(0,0,0,0.15)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
              <h2 style={{ fontWeight: 700, fontSize: '1.125rem', letterSpacing: '-0.02em' }}>
                {editTarget ? 'Editar doação' : 'Nova doação'}
              </h2>
              <button onClick={() => setModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '0.2rem' }}>
                <X size={18} color="var(--muted)" />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.5rem' }}>
              <div>
                <label style={labelStyle}>Tipo de Beneficiário</label>
                <div style={{ position: 'relative' }}>
                  <select value={form.beneficiary_type} onChange={e => setForm(f => ({ ...f, beneficiary_type: e.target.value }))}
                    style={{ ...inputStyle, appearance: 'none', paddingRight: '2rem', cursor: 'pointer' }}>
                    {BENEFICIARY_TYPES.filter(t => t !== 'Todos').map(t => <option key={t}>{t}</option>)}
                  </select>
                  <ChevronDown size={14} style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: 'var(--muted)' }} />
                </div>
              </div>
              <div>
                <label style={labelStyle}>
                  Valor (R$) <span style={{ color: 'var(--muted)', fontWeight: 400, fontSize: '0.75rem' }}>— exemplificativo</span>
                </label>
                <input type="number" min="0.01" step="0.01" placeholder="0,00" value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} style={inputStyle} />
                <p className="disclaimer" style={{ marginTop: '4px' }}>Valores puramente exemplificativos, sem lastro financeiro real</p>
              </div>
              <div>
                <label style={labelStyle}>Descricao <span style={{ color: 'var(--muted)', fontWeight: 400, fontSize: '0.75rem' }}>(opcional)</span></label>
                <textarea rows={3} placeholder="Detalhes sobre esta doação..." value={form.description}
                  onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                  style={{ ...inputStyle, resize: 'vertical', fontFamily: 'inherit' }} />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.6rem', justifyContent: 'flex-end' }}>
              <button onClick={() => setModalOpen(false)}
                style={{ padding: '0.575rem 1rem', border: '1px solid var(--border)', borderRadius: '7px', background: 'transparent', fontSize: '0.875rem', fontWeight: 500, cursor: 'pointer', color: 'var(--muted)' }}>
                Cancelar
              </button>
              <button onClick={handleSave} disabled={saving}
                style={{ padding: '0.575rem 1.25rem', background: 'var(--text)', color: '#fff', border: 'none', borderRadius: '7px', fontSize: '0.875rem', fontWeight: 600, cursor: saving ? 'not-allowed' : 'pointer', opacity: saving ? 0.7 : 1 }}>
                {saving ? 'Salvando...' : editTarget ? 'Salvar' : 'Registrar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {deleteTarget && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50, padding: '1rem' }}>
          <div style={{ background: 'var(--surface)', borderRadius: '14px', padding: '1.75rem', width: '100%', maxWidth: '380px', boxShadow: '0 20px 60px rgba(0,0,0,0.15)' }}>
            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start', marginBottom: '1.25rem' }}>
              <div style={{ padding: '0.5rem', background: 'var(--danger-light)', borderRadius: '8px', flexShrink: 0 }}>
                <AlertCircle size={18} color="var(--danger)" />
              </div>
              <div>
                <h3 style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '0.35rem' }}>Confirmar exclusao</h3>
                <p style={{ fontSize: '0.875rem', color: 'var(--muted)', lineHeight: 1.5 }}>
                  Esta acao nao pode ser desfeita. O registro sera removido permanentemente.
                </p>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '0.6rem', justifyContent: 'flex-end' }}>
              <button onClick={() => setDeleteTarget(null)}
                style={{ padding: '0.55rem 1rem', border: '1px solid var(--border)', borderRadius: '7px', background: 'transparent', fontSize: '0.875rem', fontWeight: 500, cursor: 'pointer', color: 'var(--muted)' }}>
                Cancelar
              </button>
              <button onClick={() => handleDelete(deleteTarget)}
                style={{ padding: '0.55rem 1.25rem', background: 'var(--danger)', color: '#fff', border: 'none', borderRadius: '7px', fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Trash2 size={14} />
                Excluir
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}
