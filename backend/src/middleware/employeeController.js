const db = require('../db')
const logAction = require('../middleware/logger')

const listEmployees = (req, res) => {
  const {organisationId} = req.user
  const employees = db.prepare('SELECT * FROM employees WHERE organisation_id = ?').all(organisationId)
  res.json(employees)
}

const createEmployee = (req, res) => {
  const {organisationId, userId} = req.user
  const {name, email, position, status} = req.body
  if (!name) {
    return res.status(400).json({message: 'Name is required'})
  }
  const stmt = db.prepare('INSERT INTO employees (organisation_id, name, email, position, status) VALUES (?, ?, ?, ?, ?)')
  const result = stmt.run(organisationId, name, email || null, position || null, status || 'active')
  const employeeId = result.lastInsertRowid
  logAction(organisationId, userId, 'EMPLOYEE_CREATED', 'employee', employeeId, {name, email, position})
  res.status(201).json({id: employeeId})
}

const updateEmployee = (req, res) => {
  const {organisationId, userId} = req.user
  const {id} = req.params
  const {name, email, position, status} = req.body
  const stmt = db.prepare(`
    UPDATE employees
    SET name = ?, email = ?, position = ?, status = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ? AND organisation_id = ?
  `)
  const result = stmt.run(name, email, position, status, id, organisationId)
  if (result.changes === 0) {
    return res.status(404).json({message: 'Employee not found'})
  }
  logAction(organisationId, userId, 'EMPLOYEE_UPDATED', 'employee', Number(id), {name, email, position, status})
  res.json({message: 'Updated'})
}

const deleteEmployee = (req, res) => {
  const {organisationId, userId} = req.user
  const {id} = req.params
  const stmt = db.prepare('DELETE FROM employees WHERE id = ? AND organisation_id = ?')
  const result = stmt.run(id, organisationId)
  if (result.changes === 0) {
    return res.status(404).json({message: 'Employee not found'})
  }
  logAction(organisationId, userId, 'EMPLOYEE_DELETED', 'employee', Number(id), null)
  res.json({message: 'Deleted'})
}

const updateEmployeeTeams = (req, res) => {
  const {organisationId, userId} = req.user
  const {id} = req.params
  const {teamIds} = req.body
  const employee = db.prepare('SELECT id FROM employees WHERE id = ? AND organisation_id = ?').get(id, organisationId)
  if (!employee) {
    return res.status(404).json({message: 'Employee not found'})
  }
  const deleteStmt = db.prepare(`
    DELETE FROM employee_team
    WHERE employee_id = ?
      AND team_id IN (
        SELECT t.id FROM teams t WHERE t.organisation_id = ?
      )
  `)
  deleteStmt.run(id, organisationId)
  const insertStmt = db.prepare('INSERT OR IGNORE INTO employee_team (employee_id, team_id) VALUES (?, ?)')
  const tx = db.transaction(arr => {
    arr.forEach(teamId => {
      insertStmt.run(id, teamId)
    })
  })
  tx(teamIds || [])
  logAction(organisationId, userId, 'EMPLOYEE_TEAMS_UPDATED', 'employee', Number(id), {teamIds})
  res.json({message: 'Teams updated'})
}

module.exports = {listEmployees, createEmployee, updateEmployee, deleteEmployee, updateEmployeeTeams}
