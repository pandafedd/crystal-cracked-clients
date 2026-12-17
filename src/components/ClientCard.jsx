import { Link } from 'react-router-dom'

export default function ClientCard({ client }) {
  const img = client.images?.[0] || '/logo.png'
  return (
    <Link to={`/c/${client.slug}`} className="card">
      <div className="card-img-wrap">
        <img src={img} alt={client.name} loading="lazy" />
        {client.is_pinned && <span className="pin-badge">📌 Pinned</span>}
      </div>
      <div className="card-body">
        <h3 className="card-title">{client.name}</h3>
        <p className="card-desc">{client.description}</p>
        <div className="card-meta">
          <span>/c/{client.slug}</span>
          <span className="downloads">⬇ {client.click_count || 0}</span>
        </div>
      </div>
    </Link>
  )
}
