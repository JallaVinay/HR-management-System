import React, {useEffect, useState} from 'react'
import {api} from '../api'

const Teams = () => {
  const [teams, setTeams] = useState([])
  const [teamsWithMembers, setTeamsWithMembers] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({id: null, name: '', description: ''})

  const loadData = async () => {
    setLoading(true)
    setError('')
    try {
      const [teamData, withMembers] = await Promise.all([api.getTeams(), api.getTeamsWithMembers()])
      setTeams(teamData)
      setTeamsWithMembers(withMembers)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleFormChange = e => {
    const {name, value} = e.target
    setForm(prev => ({...prev, [name]: value}))
  }

  const handleSubmit = async e => {
    e.preventDefault()
    setError('')
    try {
      if (form.id) {
        await api.updateTeam(form.id, {name: form.name, description: form.description})
      } else {
        await api.createTeam({name: form.name, description: form.description})
      }
      setForm({id: null, name: '', description: ''})
      await loadData()
    } catch (err) {
      setError(err.message)
    }
  }

  const handleEdit = team => {
    setForm({id: team.id, name: team.name, description: team.description || ''})
  }

  const handleDelete = async id => {
    if (!window.confirm('Delete this team?')) return
    setError('')
    try {
      await api.deleteTeam(id)
      await loadData()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div>
      <h1>Teams</h1>
      {error && <div className="error-banner">{error}</div>}
      <div className="grid-2">
        <div>
          <h2>{form.id ? 'Edit Team' : 'New Team'}</h2>
          <form onSubmit={handleSubmit} className="form">
            <div className="form-group">
              <label>Name</label>
              <input name="name" value={form.name} onChange={handleFormChange} required />
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea name="description" value={form.description} onChange={handleFormChange} rows="3" />
            </div>
            <button className="primary-btn" type="submit" disabled={loading}>
              {form.id ? 'Update' : 'Create'}
            </button>
            {form.id && (
              <button
                type="button"
                className="secondary-btn"
                onClick={() => setForm({id: null, name: '', description: ''})}
              >
                Clear
              </button>
            )}
          </form>
        </div>
        <div>
          <h2>Teams with Members</h2>
          {loading ? (
            <p>Loading...</p>
          ) : (
            <ul className="card-list">
              {teamsWithMembers.map(team => (
                <li key={team.id} className="card">
                  <div className="card-header">
                    <strong>{team.name}</strong>
                  </div>
                  <div className="card-body">
                    {team.employees.length === 0 ? (
                      <p className="muted">No members yet</p>
                    ) : (
                      <ul className="inline-list">
                        {team.employees.map(emp => (
                          <li key={emp.id}>{emp.name}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                </li>
              ))}
              {teamsWithMembers.length === 0 && <p className="muted">No teams yet</p>}
            </ul>
          )}
        </div>
      </div>
      <h2>Team List</h2>
      {loading ? (
        <p>Loading...</p>
      ) : (
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Description</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {teams.length === 0 && (
              <tr>
                <td colSpan="4" className="empty-row">
                  No teams yet
                </td>
              </tr>
            )}
            {teams.map(team => (
              <tr key={team.id}>
                <td>{team.id}</td>
                <td>{team.name}</td>
                <td>{team.description || '-'}</td>
                <td>
                  <button className="small-btn" onClick={() => handleEdit(team)}>
                    Edit
                  </button>
                  <button className="small-btn danger" onClick={() => handleDelete(team.id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}

export default Teams
