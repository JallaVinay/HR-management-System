const Database = require('better-sqlite3')
const fs = require('fs')
const path = require('path')
require('dotenv').config()

const dbFile = process.env.DB_FILE || 'hrms.db'
const db = new Database(dbFile)
db.pragma('foreign_keys = ON')

const schemaPath = path.join(__dirname, '..', 'schema.sql')
if (fs.existsSync(schemaPath)) {
  const schema = fs.readFileSync(schemaPath, 'utf8')
  db.exec(schema)
}

module.exports = db
