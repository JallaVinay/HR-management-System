const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const db = require('../db')
const logAction = require('../middleware/logger')

const registerOrg = async (req, res) => {
  const {organisationName, email, password} = req.body
  if (!organisationName || !email || !password) {
    return res.status(400).json({message: 'Missing fields'})
  }
  try {
    const passwordHash = await bcrypt.hash(password, 10)
    const insertOrg = db.prepare('INSERT INTO organisations (name) VALUES (?)')
    const orgResult = insertOrg.run(organisationName)
    const orgId = orgResult.lastInsertRowid
    const insertUser = db.prepare('INSERT INTO users (organisation_id, email, password_hash, role) VALUES (?, ?, ?, ?)')
    const userResult = insertUser.run(orgId, email, passwordHash, 'admin')
    const userId = userResult.lastInsertRowid
    const token = jwt.sign({userId, organisationId: orgId}, process.env.JWT_SECRET, {expiresIn: '8h'})
    logAction(orgId, userId, 'ORG_REGISTERED', 'organisation', orgId, {email})
    res.json({token})
  } catch (e) {
    return res.status(500).json({message: 'Error registering organisation'})
  }
}

const login = async (req, res) => {
  const {email, password} = req.body
  if (!email || !password) {
    return res.status(400).json({message: 'Missing fields'})
  }
  const userRow = db.prepare('SELECT * FROM users WHERE email = ?').get(email)
  if (!userRow) {
    return res.status(401).json({message: 'Invalid credentials'})
  }
  const ok = await bcrypt.compare(password, userRow.password_hash)
  if (!ok) {
    return res.status(401).json({message: 'Invalid credentials'})
  }
  const token = jwt.sign({userId: userRow.id, organisationId: userRow.organisation_id}, process.env.JWT_SECRET, {expiresIn: '8h'})
  logAction(userRow.organisation_id, userRow.id, 'USER_LOGIN', 'user', userRow.id, null)
  res.json({token})
}

const logout = (req, res) => {
  if (req.user && req.user.userId && req.user.organisationId) {
    logAction(req.user.organisationId, req.user.userId, 'USER_LOGOUT', 'user', req.user.userId, null)
  }
  res.json({message: 'Logged out'})
}

module.exports = {registerOrg, login, logout}
