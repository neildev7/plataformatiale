const express = require('express');
const { registrar, login } = require('./auth.controller');

const router = express.Router();

// Rotas: /api/auth/...
router.post('/registrar', registrar);
router.post('/login', login);

module.exports = router;