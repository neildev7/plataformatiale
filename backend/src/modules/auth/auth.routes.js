const express = require('express');
const router = express.Router();
const authController = require('./auth.controller');


const validate = require('../../middlewares/validate.middleware');
const { registrarSchema, loginSchema } = require('./auth.schema');

// A requisição bate na rota -> O `validate` lê o Schema -> Se tiver errado, bloqueia. Se tiver certo, vai pro Controller.
router.post('/registrar', validate(registrarSchema), authController.registrar);

router.post('/login', validate(loginSchema), authController.login);

module.exports = router;