import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'

export default function ClientDetail() {
  const { slug } = useParams()
  const [client, setClient] = useState(null)
  const [notFound, setNotFound] = useState(false)
  const [redirecting, setRedirecting] = useState(false)

  useEffect(() => {
    let active = true
    supabase
      .from('clients')
      .select('*')
      .eq('slug', slug)
      .maybeSingle()
      .then(({ data, error }) => {
        if (!active) return
        if (error || !data) setNotFound(true)
        else setClient(data)
      })
    return () => { active = false }
  }, [slug])

  async function handleDownload() {
    setRedirecting(true)
    try {
      await supabase.rpc('increment_clicks', { client_slug: slug })
    } catch (e) {
      // non-blocking — still redirect even if the count fails
    }
    window.location.href = client.download_url
  }

  if (notFound) {
    return (
      <div className="detail-wrap">
        <div className="empty-state">
          <p>Client not found.</p>
          <Link to="/" className="btn outline">Back home</Link>
        </div>
      </div>
    )
  }

  if (!client) {
    return <div className="detail-wrap"><div className="empty-state">Loading...</div></div>
  }

  return (
    <div className="detail-wrap">
      <div className="detail-gallery">
        {(client.images?.length ? client.images : ['/logo.png']).map((img, i) => (
          <img key={i} src={img} alt={`${client.name} ${i + 1}`} />
        ))}
      </div>

      <h1 className="detail-title">{client.name}</h1>
      <div className="detail-sub">
        <span>/c/{client.slug}</span>
        <span>⬇ {client.click_count || 0} downloads</span>
      </div>

      <div className="detail-section">
        <h3>Description</h3>
        <p>{client.description || 'No description provided.'}</p>
      </div>

      <div className="detail-section">
        <h3>Requirements</h3>
        <p>{client.requirements || 'None listed.'}</p>
      </div>

      <button onClick={handleDownload} className="btn download-btn" disabled={redirecting}>
        {redirecting ? <span className="spinner" /> : '⬇ Download'}
      </button>
    </div>
  )
}
