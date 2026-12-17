import { useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabase'
import ClientCard from '../components/ClientCard'

const HOW_IT_WORKS = [
  { title: 'Browse the archive', desc: 'Every client here is uploaded and reviewed by the Crystal Cracked team — search by name or sort by most downloaded.' },
  { title: 'Check requirements', desc: 'Each client page lists what you need before installing — Java version, RAM, OS, anything that matters.' },
  { title: 'One-click download', desc: 'Hit download and you are redirected straight to the client source. No ads, no middle pages, no nonsense.' },
]

export default function Home() {
  const [clients, setClients] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('downloads')

  useEffect(() => {
    let active = true
    supabase
      .from('clients')
      .select('*')
      .eq('is_public', true)
      .then(({ data, error }) => {
        if (active && !error) setClients(data || [])
        setLoading(false)
      })
    return () => { active = false }
  }, [])

  const filtered = useMemo(() => {
    let list = clients.filter(c =>
      c.name.toLowerCase().includes(search.toLowerCase())
    )
    list.sort((a, b) => {
      if (sort === 'downloads') return (b.click_count || 0) - (a.click_count || 0)
      if (sort === 'newest') return new Date(b.created_at) - new Date(a.created_at)
      if (sort === 'name') return a.name.localeCompare(b.name)
      return 0
    })
    // pinned always first, regardless of sort
    list.sort((a, b) => (b.is_pinned ? 1 : 0) - (a.is_pinned ? 1 : 0))
    return list
  }, [clients, search, sort])

  return (
    <div className="container">
      <div className="hero">
        <h1>Crystal Cracked Clients</h1>
        <p>The home of free, cracked Minecraft clients — curated, organized, and updated by the Crystal Cracked community. No sketchy redirects, no paywalls, just clients.</p>
      </div>

      <div className="stats-strip">
        <div className="stat-item">
          <div className="stat-num">{clients.length}</div>
          <div className="stat-label">Clients Listed</div>
        </div>
        <div className="stat-item">
          <div className="stat-num">{clients.reduce((sum, c) => sum + (c.click_count || 0), 0)}</div>
          <div className="stat-label">Total Downloads</div>
        </div>
        <div className="stat-item">
          <div className="stat-num">{clients.filter(c => c.is_pinned).length}</div>
          <div className="stat-label">Featured Picks</div>
        </div>
      </div>

      <div className="toolbar">
        <input
          className="search-input"
          placeholder="Search clients..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <select className="sort-select" value={sort} onChange={e => setSort(e.target.value)}>
          <option value="downloads">Most Downloads</option>
          <option value="newest">Newest</option>
          <option value="name">Name A–Z</option>
        </select>
      </div>

      {loading ? (
        <div className="empty-state">Loading clients...</div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">No clients found.</div>
      ) : (
        <div className="grid">
          {filtered.map(c => <ClientCard key={c.id} client={c} />)}
        </div>
      )}

      <div className="section-divider" />

      <div className="how-section">
        <div className="how-heading">
          <h2>How it works</h2>
          <p>Getting a client running takes three steps.</p>
        </div>
        <div className="how-grid">
          {HOW_IT_WORKS.map((step, i) => (
            <div className="how-card" key={i}>
              <div className="num">{i + 1}</div>
              <h4>{step.title}</h4>
              <p>{step.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
