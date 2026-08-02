const express = require('express')
const { createContact, getContact } = require('../controllers/contactController')

const router = express.Router()

router.post('/send-message',createContact)
router.get('/get-message', getContact)

module.exports = router