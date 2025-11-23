const express = require('express')
const auth = require('../middleware/auth')
const {
  listTeams,
  createTeam,
  updateTeam,
  deleteTeam,
  listTeamsWithMembers
} = require('../controllers/teamController')

const router = express.Router()

router.use(auth)

router.get('/', listTeams)
router.get('/with-members', listTeamsWithMembers)
router.post('/', createTeam)
router.put('/:id', updateTeam)
router.delete('/:id', deleteTeam)

module.exports = router
