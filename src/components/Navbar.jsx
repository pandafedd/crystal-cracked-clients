import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../lib/AuthContext'
import { supabase } from '../lib/supabase'

export default function Navbar() {
  const { isDev } = useAuth()
  const navigate = useNavigate()

  async function handleLogout() {
    await supabase.auth.signOut()
    navigate('/')
  }

  return (
    <div className="nav">
      <div className="nav-inner">
        <Link to="/" className="brand">
          <img src="/logo.png" alt="logo" />
          Crystal<span className="accent">Cracked</span>
        </Link>
        <div className="nav-links">
          {isDev ? (
            <>
              <Link to="/dashboard">Dashboard</Link>
              <button onClick={handleLogout} className="btn small outline">Logout</button>
            </>
          ) : (
            <Link to="/login" className="btn small outline">Dev Login</Link>
          )}
        </div>
      </div>
    </div>
  )
}
