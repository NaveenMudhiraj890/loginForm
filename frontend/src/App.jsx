import React from 'react'
import LoginPage from './components/LoginPage'
import RegisterPage from './components/RegisterPage'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import 'bootstrap/dist/css/bootstrap.min.css'


function ProtectedRoute({ children }) {
  const token = localStorage.getItem('auth_token')
  if (!token) return <Navigate to="/" replace />
  return children
}

function AdminPanel() {
  const [users, setUsers] = React.useState([])
  const [error, setError] = React.useState('')
  const [q, setQ] = React.useState('')
  const [page, setPage] = React.useState(1)
  const [limit] = React.useState(5)
  const [total, setTotal] = React.useState(0)
  React.useEffect(() => {
    const token = localStorage.getItem('auth_token')
    const params = new URLSearchParams({ page: String(page), limit: String(limit), q })
    fetch(`http://localhost:5000/api/users?${params.toString()}`, { headers: { Authorization: `Bearer ${token}` } })
      .then(async (r) => {
        let errorData
        try {
          errorData = await r.json()
        } catch {
          errorData = { message: 'Invalid server response' }
        }
        if (!r.ok) throw new Error(errorData?.message || 'Failed to load users')
        return errorData
      })
      .then((resp) => { setUsers(resp.data || []); setTotal(resp.total || 0) })
      .catch((e) => setError(e.message))
  }, [q, page, limit])

  const totalPages = Math.max(Math.ceil(total / limit), 1)

  const updateUser = async (id, payload) => {
    const token = localStorage.getItem('auth_token')
    const r = await fetch(`http://localhost:5000/api/users/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload)
    })
    let errorData
    try {
      errorData = await r.json()
    } catch {
      errorData = { message: 'Invalid server response' }
    }
    if (!r.ok) throw new Error(errorData?.message || 'Update failed')
    const updated = errorData
    setUsers((prev) => prev.map((u) => (u.id === id ? updated : u)))
  }
  return (
    <div style={{ marginTop: 16 }}>
      <h4>Admin: Users</h4>
      {error && <div className="alert alert-danger">{error}</div>}
      <div className="d-flex gap-2 mb-2">
        <input className="form-control" placeholder="Search name, email, role" value={q} onChange={(e)=>{ setPage(1); setQ(e.target.value) }} />
      </div>
      <div className="table-responsive">
        <table className="table table-sm">
          <thead>
            <tr><th>ID</th><th>Name</th><th>Email</th><th>Role</th><th>Active</th><th>Created</th></tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id}>
                <td>{u.id}</td>
                <td>{u.name}</td>
                <td>{u.email}</td>
                <td>
                  <select className="form-select form-select-sm" value={u.role} onChange={(e)=>updateUser(u.id,{ role: e.target.value })}>
                    <option>Admin</option>
                    <option>Member</option>
                    <option>Student</option>
                  </select>
                </td>
                <td>
                  <div className="form-check form-switch">
                    <input className="form-check-input" type="checkbox" checked={!!u.is_active} onChange={(e)=>updateUser(u.id,{ is_active: e.target.checked })} />
                  </div>
                </td>
                <td>{new Date(u.created_at).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="d-flex justify-content-between align-items-center">
        <div>Page {page} / {totalPages} (total {total})</div>
        <div className="btn-group">
          <button className="btn btn-outline-secondary btn-sm" disabled={page<=1} onClick={()=>setPage(p=>p-1)}>Prev</button>
          <button className="btn btn-outline-secondary btn-sm" disabled={page>=totalPages} onClick={()=>setPage(p=>p+1)}>Next</button>
        </div>
      </div>
    </div>
  )
}

function Dashboard() {
  const user = (() => {
    try { 
      const userData = localStorage.getItem('auth_user')
      return userData ? JSON.parse(userData) : {}
    } catch { 
      return {} 
    }
  })()
  const handleLogout = () => {
    localStorage.removeItem('auth_token')
    localStorage.removeItem('auth_user')
    window.location.href = '/'
  }
  return (
    <div style={{ padding: 24 }}>
      <h2>Dashboard</h2>
      <p>Welcome {user?.name || 'User'} ({user?.role || 'Member'})</p>
      <button className="btn btn-secondary" onClick={handleLogout}>Logout</button>
      {user?.role === 'Admin' && <AdminPanel />}
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App

