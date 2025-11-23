const express = require('express')
const cors = require('cors')
const authRoutes = require('./routes/auth')
const employeeRoutes = require('./routes/employees')
const teamRoutes = require('./routes/teams')
const logRoutes = require('./routes/logs')

const app = express()

app.use(cors())
app.use(express.json())

app.use('/auth', authRoutes)
app.use('/employees', employeeRoutes)
app.use('/teams', teamRoutes)
app.use('/logs', logRoutes)

app.get('/', (req, res) => {
  res.json({status: 'HRMS backend running'})
})

module.exports = app
