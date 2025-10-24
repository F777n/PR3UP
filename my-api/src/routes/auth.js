import express from 'express';
import { authController } from '../controllers/authController.js';
import { validateLogin, validateRegistration } from '../middleware/validation.js';

const router = express.Router();

router.post('/login', validateLogin, authController.login);
router.post('/register', validateRegistration, authController.register);

export default router;