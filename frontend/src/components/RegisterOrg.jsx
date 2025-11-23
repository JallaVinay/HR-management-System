import React, {useState} from 'react'
import {Link, useNavigate} from 'react-router-dom'
import {api} from '../api'

const RegisterOrg = () => {
  const navigate = useNavigate()
  const [organisationName, setOrganisationName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async e => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const data = await api.registerOrg(organisationName, email, password)
      localStorage.setItem('token', data.token)
      navigate('/employees')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>Create Organisation</h2>
        <form onSubmit={handleSubmit} className="form">
          {error && <div className="error-banner">{error}</div>}
          <div className="form-group">
            <label>Organisation Name</label>
            <input value={organisationName} onChange={e => setOrganisationName(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Admin Email</label>
            <input value={email} onChange={e => setEmail(e.target.value)} type="email" required />
          </div>
          <div className="form-group">
            <label>Admin Password</label>
            <input value={password} onChange={e => setPassword(e.target.value)} type="password" required />
          </div>
          <button className="primary-btn" type="submit" disabled={loading}>
            {loading ? 'Creating...' : 'Create Organisation'}
          </button>
        </form>
        <p className="auth-link-text">
          Already registered? <Link to="/login">Login</Link>
        </p>
      </div>
    </div>
  )
}

export default RegisterOrg
