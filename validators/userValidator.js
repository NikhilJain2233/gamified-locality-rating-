const { body } = require('express-validator');
const { nameRule, emailRule, addressRule, passwordRule } = require('./common');

const registerValidator = [nameRule, emailRule, addressRule, passwordRule];

const loginValidator = [
    body('email').isEmail().withMessage('Must be a valid email address.'),
    body('password').notEmpty().withMessage('Password is required.')
];

module.exports = { registerValidator, loginValidator };