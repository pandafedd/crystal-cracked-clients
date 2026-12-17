import { useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabase'
import ClientCard from '../components/ClientCard'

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
        <p>The archive of cracked Minecraft clients. Browse, search, download.</p>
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
    </div>
  )
}
