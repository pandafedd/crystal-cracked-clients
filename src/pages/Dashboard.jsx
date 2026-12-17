import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../lib/AuthContext'
import { supabase } from '../lib/supabase'
import ClientModal from '../components/ClientModal'

export default function Dashboard() {
  const { session, loading: authLoading, isDev } = useAuth()
  const [clients, setClients] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)

  async function loadClients() {
    setLoading(true)
    const { data } = await supabase.from('clients').select('*').order('created_at', { ascending: false })
    setClients(data || [])
    setLoading(false)
  }

  useEffect(() => {
    if (isDev) loadClients()
  }, [isDev])

  if (authLoading) return <div className="container empty-state">Loading...</div>
  if (!session) return <Navigate to="/login" replace />

  async function togglePublic(c) {
    await supabase.from('clients').update({ is_public: !c.is_public }).eq('id', c.id)
    loadClients()
  }
  async function togglePin(c) {
    await supabase.from('clients').update({ is_pinned: !c.is_pinned }).eq('id', c.id)
    loadClients()
  }
  async function handleDelete(c) {
    if (!confirm(`Delete "${c.name}"? This can't be undone.`)) return
    await supabase.from('clients').delete().eq('id', c.id)
    loadClients()
  }

  return (
    <div className="container dash-wrap">
      <div className="dash-header">
        <h1>Developer Dashboard</h1>
        <button className="btn" onClick={() => { setEditing(null); setModalOpen(true) }}>
          + Add Client
        </button>
      </div>

      {loading ? (
        <div className="empty-state">Loading...</div>
      ) : clients.length === 0 ? (
        <div className="empty-state">No clients yet. Add your first one.</div>
      ) : (
        <div className="dash-table-wrap">
          <div className="dash-row head">
            <span>Img</span><span>Name</span><span>Status</span><span>Pinned</span><span>Downloads</span><span>Actions</span>
          </div>
          {clients.map(c => (
            <div className="dash-row" key={c.id}>
              <img src={c.images?.[0] || '/logo.png'} alt="" />
              <span>
                <strong>{c.name}</strong><br />
                <small style={{ color: 'var(--text-dim)' }}>/c/{c.slug}</small>
              </span>
              <span className={`tag ${c.is_public ? 'public' : 'private'}`}>
                {c.is_public ? 'Public' : 'Private'}
              </span>
              <span>{c.is_pinned ? '📌 Yes' : '—'}</span>
              <span>⬇ {c.click_count || 0}</span>
              <span className="row-actions">
                <button className="btn small outline" onClick={() => { setEditing(c); setModalOpen(true) }}>Edit</button>
                <button className="btn small ghost" onClick={() => togglePublic(c)}>
                  {c.is_public ? 'Make Private' : 'Make Public'}
                </button>
                <button className="btn small ghost" onClick={() => togglePin(c)}>
                  {c.is_pinned ? 'Unpin' : 'Pin'}
                </button>
                <button className="btn small danger" onClick={() => handleDelete(c)}>Delete</button>
              </span>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <ClientModal
          client={editing}
          onClose={() => setModalOpen(false)}
          onSaved={() => { setModalOpen(false); loadClients() }}
        />
      )}
    </div>
  )
}
