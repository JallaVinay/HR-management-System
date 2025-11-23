import React, {useEffect, useState} from 'react'
import {api} from '../api'

const Employees = () => {
  const [employees, setEmployees] = useState([])
  const [teams, setTeams] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({id: null, name: '', email: '', position: '', status: 'active'})
  const [selectedTeams, setSelectedTeams] = useState([])

  const loadData = async () => {
    setLoading(true)
    setError('')
    try {
      const [empData, teamData] = await Promise.all([api.getEmployees(), api.getTeams()])
      setEmployees(empData)
      setTeams(teamData)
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
        await api.updateEmployee(form.id, {
          name: form.name,
          email: form.email,
          position: form.position,
          status: form.status
        })
      } else {
        await api.createEmployee({
          name: form.name,
          email: form.email,
          position: form.position,
          status: form.status
        })
      }
      setForm({id: null, name: '', email: '', position: '', status: 'active'})
      await loadData()
    } catch (err) {
      setError(err.message)
    }
  }

  const handleEdit = emp => {
    setForm({
      id: emp.id,
      name: emp.name,
      email: emp.email || '',
      position: emp.position || '',
      status: emp.status || 'active'
    })
  }

  const handleDelete = async id => {
    if (!window.confirm('Delete this employee?')) return
    setError('')
    try {
      await api.deleteEmployee(id)
      await loadData()
    } catch (err) {
      setError(err.message)
    }
  }

  const handleTeamsChange = e => {
    const options = e.target.options
    const values = []
    for (let i = 0; i < options.length; i += 1) {
      if (options[i].selected) {
        values.push(Number(options[i].value))
      }
    }
    setSelectedTeams(values)
  }

  const handleSaveTeams = async employeeId => {
    setError('')
    try {
      await api.updateEmployeeTeams(employeeId, selectedTeams)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div>
      <h1>Employees</h1>
      {error && <div className="error-banner">{error}</div>}
      <div className="grid-2">
        <div>
          <h2>{form.id ? 'Edit Employee' : 'New Employee'}</h2>
          <form onSubmit={handleSubmit} className="form">
            <div className="form-group">
              <label>Name</label>
              <input name="name" value={form.name} onChange={handleFormChange} required />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input name="email" value={form.email} onChange={handleFormChange} />
            </div>
            <div className="form-group">
              <label>Position</label>
              <input name="position" value={form.position} onChange={handleFormChange} />
            </div>
            <div className="form-group">
              <label>Status</label>
              <select name="status" value={form.status} onChange={handleFormChange}>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
            <button className="primary-btn" type="submit" disabled={loading}>
              {form.id ? 'Update' : 'Create'}
            </button>
            {form.id && (
              <button
                type="button"
                className="secondary-btn"
                onClick={() => setForm({id: null, name: '', email: '', position: '', status: 'active'})}
              >
                Clear
              </button>
            )}
          </form>
        </div>
        <div>
          <h2>Team Assignment</h2>
          <div className="form-group">
            <label>Select Teams (for selected employee below)</label>
            <select multiple value={selectedTeams} onChange={handleTeamsChange}>
              {teams.map(t => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
            <p className="hint-text">Hold Ctrl or Cmd to select multiple teams.</p>
          </div>
        </div>
      </div>
      <h2>Employee List</h2>
      {loading ? (
        <p>Loading...</p>
      ) : (
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Email</th>
              <th>Position</th>
              <th>Status</th>
              <th>Teams (assign using control above)</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {employees.length === 0 && (
              <tr>
                <td colSpan="7" className="empty-row">
                  No employees yet
                </td>
              </tr>
            )}
            {employees.map(emp => (
              <tr key={emp.id}>
                <td>{emp.id}</td>
                <td>{emp.name}</td>
                <td>{emp.email || '-'}</td>
                <td>{emp.position || '-'}</td>
                <td>{emp.status}</td>
                <td>
                  <button className="small-btn" onClick={() => handleSaveTeams(emp.id)}>
                    Save Teams
                  </button>
                </td>
                <td>
                  <button className="small-btn" onClick={() => handleEdit(emp)}>
                    Edit
                  </button>
                  <button className="small-btn danger" onClick={() => handleDelete(emp.id)}>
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

export default Employees
