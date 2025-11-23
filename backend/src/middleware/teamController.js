const db = require('../db')
const logAction = require('../middleware/logger')

const listTeams = (req, res) => {
  const {organisationId} = req.user
  const teams = db.prepare('SELECT * FROM teams WHERE organisation_id = ?').all(organisationId)
  res.json(teams)
}

const createTeam = (req, res) => {
  const {organisationId, userId} = req.user
  const {name, description} = req.body
  if (!name) {
    return res.status(400).json({message: 'Name is required'})
  }
  try {
    const stmt = db.prepare('INSERT INTO teams (organisation_id, name, description) VALUES (?, ?, ?)')
    const result = stmt.run(organisationId, name, description || null)
    const teamId = result.lastInsertRowid
    logAction(organisationId, userId, 'TEAM_CREATED', 'team', teamId, {name})
    res.status(201).json({id: teamId})
  } catch (e) {
    return res.status(400).json({message: 'Team name must be unique per organisation'})
  }
}

const updateTeam = (req, res) => {
  const {organisationId, userId} = req.user
  const {id} = req.params
  const {name, description} = req.body
  const stmt = db.prepare(`
    UPDATE teams
    SET name = ?, description = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ? AND organisation_id = ?
  `)
  const result = stmt.run(name, description, id, organisationId)
  if (result.changes === 0) {
    return res.status(404).json({message: 'Team not found'})
  }
  logAction(organisationId, userId, 'TEAM_UPDATED', 'team', Number(id), {name, description})
  res.json({message: 'Updated'})
}

const deleteTeam = (req, res) => {
  const {organisationId, userId} = req.user
  const {id} = req.params
  const stmt = db.prepare('DELETE FROM teams WHERE id = ? AND organisation_id = ?')
  const result = stmt.run(id, organisationId)
  if (result.changes === 0) {
    return res.status(404).json({message: 'Team not found'})
  }
  logAction(organisationId, userId, 'TEAM_DELETED', 'team', Number(id), null)
  res.json({message: 'Deleted'})
}

const listTeamsWithMembers = (req, res) => {
  const {organisationId} = req.user
  const rows = db.prepare(`
    SELECT
      t.id as team_id,
      t.name as team_name,
      e.id as employee_id,
      e.name as employee_name
    FROM teams t
    LEFT JOIN employee_team et ON et.team_id = t.id
    LEFT JOIN employees e ON e.id = et.employee_id
    WHERE t.organisation_id = ?
    ORDER BY t.name, e.name
  `).all(organisationId)
  const map = {}
  rows.forEach(row => {
    if (!map[row.team_id]) {
      map[row.team_id] = {
        id: row.team_id,
        name: row.team_name,
        employees: []
      }
    }
    if (row.employee_id) {
      map[row.team_id].employees.push({
        id: row.employee_id,
        name: row.employee_name
      })
    }
  })
  const result = Object.values(map)
  res.json(result)
}

module.exports = {listTeams, createTeam, updateTeam, deleteTeam, listTeamsWithMembers}
