const { body } = require('express-validator');

const nameRule = body('name').trim()
    .isLength({ min: 10, max: 60 })
    .withMessage('Name must be between 10 and 60 characters');

const emailRule = body('email').trim().normalizeEmail()
    .isEmail()
    .withMessage('Must be a valid email address');

const addressRule = body('address').trim()
    .notEmpty()
    .withMessage('Address is required')
    .isLength({ max: 400 })
    .withMessage('Address cannot exceed 400 characters');

const passwordRule = body('password')
    .isLength({ min: 8, max: 16 })
    .withMessage('Password must be 8-16 characters')
    .matches(/[A-Z]/)
    .withMessage('Password must contain at least one uppercase letter')
    .matches(/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/)
    .withMessage('Password must contain at least one special character');

module.exports = { nameRule, emailRule, addressRule, passwordRule };
