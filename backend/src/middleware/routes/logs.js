const express = require('express')
const auth = require('../middleware/auth')
const {listLogs} = require('../controllers/logController')

const router = express.Router()

router.use(auth)

router.get('/', listLogs)

module.exports = router
