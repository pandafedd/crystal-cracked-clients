import { useState } from 'react'
import { supabase } from '../lib/supabase'

function slugify(str) {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

export default function ClientModal({ client, onClose, onSaved }) {
  const isEdit = !!client
  const [name, setName] = useState(client?.name || '')
  const [slug, setSlug] = useState(client?.slug || '')
  const [description, setDescription] = useState(client?.description || '')
  const [requirements, setRequirements] = useState(client?.requirements || '')
  const [downloadUrl, setDownloadUrl] = useState(client?.download_url || '')
  const [images, setImages] = useState(client?.images || [])
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  function handleNameChange(v) {
    setName(v)
    if (!isEdit) setSlug(slugify(v))
  }

  async function handleImageUpload(e, index) {
    const file = e.target.files[0]
    if (!file) return
    setUploading(true)
    setError('')
    const ext = file.name.split('.').pop()
    const path = `${Date.now()}-${index}.${ext}`
    const { error: uploadError } = await supabase.storage
      .from('client-images')
      .upload(path, file)
    if (uploadError) {
      setError(uploadError.message)
      setUploading(false)
      return
    }
    const { data } = supabase.storage.from('client-images').getPublicUrl(path)
    setImages(prev => {
      const next = [...prev]
      next[index] = data.publicUrl
      return next
    })
    setUploading(false)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (!name || !slug || !downloadUrl) {
      setError('Name, slug, and download URL are required.')
      return
    }
    setSaving(true)
    const payload = {
      name,
      slug,
      description,
      requirements,
      download_url: downloadUrl,
      images: images.filter(Boolean),
    }
    let res
    if (isEdit) {
      res = await supabase.from('clients').update(payload).eq('id', client.id)
    } else {
      res = await supabase.from('clients').insert(payload)
    }
    setSaving(false)
    if (res.error) setError(res.error.message)
    else onSaved()
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <form className="modal" onClick={e => e.stopPropagation()} onSubmit={handleSubmit}>
        <h2>{isEdit ? 'Edit Client' : 'Add Client'}</h2>

        <div className="field">
          <label>Images (1–3)</label>
          <div className="img-upload-row">
            {[0, 1, 2].map(i => (
              <label className="img-upload-slot" key={i}>
                {images[i] ? <img src={images[i]} alt="" /> : '+ Image'}
                <input type="file" accept="image/*" onChange={e => handleImageUpload(e, i)} />
              </label>
            ))}
          </div>
        </div>

        <div className="field">
          <label>Client Name</label>
          <input value={name} onChange={e => handleNameChange(e.target.value)} required />
        </div>

        <div className="field">
          <label>Slug (URL: /c/{slug || '...'})</label>
          <input value={slug} onChange={e => setSlug(slugify(e.target.value))} required />
        </div>

        <div className="field">
          <label>Description</label>
          <textarea value={description} onChange={e => setDescription(e.target.value)} />
        </div>

        <div className="field">
          <label>Requirements</label>
          <textarea value={requirements} onChange={e => setRequirements(e.target.value)} />
        </div>

        <div className="field">
          <label>Download URL (redirect target)</label>
          <input value={downloadUrl} onChange={e => setDownloadUrl(e.target.value)} placeholder="https://..." required />
        </div>

        {error && <p className="error-text">{error}</p>}

        <div style={{ display: 'flex', gap: 10, marginTop: 10 }}>
          <button type="button" className="btn ghost" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn" disabled={saving || uploading}>
            {saving ? <span className="spinner" /> : isEdit ? 'Save Changes' : 'Create Client'}
          </button>
        </div>
      </form>
    </div>
  )
}
