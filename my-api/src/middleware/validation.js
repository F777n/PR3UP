import { body, validationResult } from 'express-validator';

export const validateRegistration = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Пожалуйста, введите корректный email'),
  
  body('password')
    .isLength({ min: 3 })
    .withMessage('Пароль должен содержать минимум 3 символа'),
  
  body('first_name')
    .optional()
    .trim()
    .isLength({ min: 1 })
    .withMessage('Имя не может быть пустым'),
  
  body('last_name')
    .optional()
    .trim()
    .isLength({ min: 1 })
    .withMessage('Фамилия не может быть пустой'),

  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Ошибка валидации',
        errors: errors.array() 
      });
    }
    next();
  }
];

export const validateLogin = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Пожалуйста, введите корректный email'),
  
  body('password')
    .notEmpty()
    .withMessage('Пароль обязателен'),

  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Ошибка валидации',
        errors: errors.array() 
      });
    }
    next();
  }
];