const db = require('../db')

const logAction = (organisationId, userId, action, entityType, entityId, details) => {
  const stmt = db.prepare(`
    INSERT INTO audit_logs (organisation_id, user_id, action, entity_type, entity_id, details)
    VALUES (?, ?, ?, ?, ?, ?)
  `)
  const detailsText = details ? JSON.stringify(details) : null
  stmt.run(organisationId, userId || null, action, entityType || null, entityId || null, detailsText)
}

module.exports = logAction
