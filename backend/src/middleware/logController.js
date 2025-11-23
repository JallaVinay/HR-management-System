const db = require('../db')

const listLogs = (req, res) => {
  const {organisationId} = req.user
  const rows = db.prepare(`
    SELECT l.id,
           l.action,
           l.entity_type,
           l.entity_id,
           l.details,
           l.created_at,
           u.email as user_email
    FROM audit_logs l
    LEFT JOIN users u ON l.user_id = u.id
    WHERE l.organisation_id = ?
    ORDER BY l.created_at DESC
    LIMIT 200
  `).all(organisationId)
  const logs = rows.map(row => ({
    id: row.id,
    action: row.action,
    entityType: row.entity_type,
    entityId: row.entity_id,
    details: row.details ? JSON.parse(row.details) : null,
    createdAt: row.created_at,
    userEmail: row.user_email
  }))
  res.json(logs)
}

module.exports = {listLogs}
