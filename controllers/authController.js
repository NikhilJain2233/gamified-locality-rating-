const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { createHash, randomBytes } = require('crypto');
const { body } = require('express-validator');
const { Op } = require('sequelize');
const { User } = require('../models');
const { registerValidator, loginValidator } = require('../validators/userValidator');
const { emailRule, passwordRule } = require('../validators/common');
const validate = require('../middlewares/validate');
const ApiError = require('../utils/ApiError');
const { assertMailerConfigured, sendPasswordResetEmail } = require('../utils/mailer');

const signToken = (user) => jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_SECRET || 'development-secret',
    { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
);

const publicUser = (user) => ({
    id: user.id,
    name: user.name,
    email: user.email,
    address: user.address,
    role: user.role
});

exports.register = [
    ...registerValidator,
    validate,
    async (req, res, next) => {
        try {
            const email = String(req.body.email).trim().toLowerCase();
            const existingUser = await User.findOne({ where: { email } });
            if (existingUser) {
                return res.status(409).json({ success: false, message: 'Email already registered' });
            }

            const user = await User.create({
                name: req.body.name.trim(),
                email,
                address: req.body.address.trim(),
                password: await bcrypt.hash(req.body.password, 10),
                role: 'NORMAL'
            });

            res.status(201).json({
                success: true,
                message: 'User registered successfully',
                data: publicUser(user)
            });
        } catch (error) {
            next(error);
        }
    }
];

exports.login = [
    ...loginValidator,
    validate,
    async (req, res, next) => {
        try {
            const email = String(req.body.email).trim().toLowerCase();
            const user = await User.findOne({ where: { email } });

            if (!user || !(await bcrypt.compare(req.body.password, user.password))) {
                return res.status(401).json({ success: false, message: 'Invalid email or password' });
            }

            res.status(200).json({
                success: true,
                message: 'Login successful',
                data: { token: signToken(user), user: publicUser(user) }
            });
        } catch (error) {
            next(error);
        }
    }
];

exports.forgotPassword = [
    emailRule,
    validate,
    async (req, res, next) => {
        try {
            assertMailerConfigured();
            const email = String(req.body.email).trim().toLowerCase();
            const user = await User.findOne({ where: { email } });

            if (user) {
                const resetToken = randomBytes(32).toString('hex');
                const resetTokenHash = createHash('sha256').update(resetToken).digest('hex');
                user.resetPasswordTokenHash = resetTokenHash;
                user.resetPasswordExpiresAt = new Date(Date.now() + 30 * 60 * 1000);
                await user.save();

                const resetUrl = new URL('/', process.env.CLIENT_URL || 'http://localhost:5173');
                resetUrl.searchParams.set('resetToken', resetToken);

                try {
                    await sendPasswordResetEmail({ to: user.email, resetUrl: resetUrl.toString() });
                } catch (error) {
                    user.resetPasswordTokenHash = null;
                    user.resetPasswordExpiresAt = null;
                    await user.save();
                    throw error;
                }
            }

            res.status(200).json({
                success: true,
                message: 'If an account exists for that email, a reset link has been sent.'
            });
        } catch (error) {
            next(error);
        }
    }
];

exports.resetPassword = [
    body('token')
        .isString()
        .matches(/^[a-f0-9]{64}$/)
        .withMessage('Reset token is invalid or expired'),
    passwordRule,
    validate,
    async (req, res, next) => {
        try {
            const tokenHash = createHash('sha256').update(req.body.token).digest('hex');
            const now = new Date();
            const user = await User.findOne({
                where: {
                    resetPasswordTokenHash: tokenHash,
                    resetPasswordExpiresAt: { [Op.gt]: now }
                }
            });

            if (!user) {
                throw new ApiError(400, 'Reset token is invalid or expired');
            }

            const password = await bcrypt.hash(req.body.password, 10);
            const [updatedCount] = await User.update({
                password,
                resetPasswordTokenHash: null,
                resetPasswordExpiresAt: null
            }, {
                where: {
                    id: user.id,
                    resetPasswordTokenHash: tokenHash,
                    resetPasswordExpiresAt: { [Op.gt]: new Date() }
                }
            });

            if (!updatedCount) {
                throw new ApiError(400, 'Reset token is invalid or expired');
            }

            res.status(200).json({ success: true, message: 'Password reset successfully. You can now log in.' });
        } catch (error) {
            next(error);
        }
    }
];

exports.me = async (req, res, next) => {
    try {
        const user = await User.findByPk(req.user.id);
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });
        res.status(200).json({ success: true, data: publicUser(user) });
    } catch (error) {
        next(error);
    }
};

exports.updatePassword = [
    async (req, res, next) => {
        try {
            const { currentPassword, newPassword } = req.body;
            if (!currentPassword || !newPassword) {
                return res.status(422).json({ success: false, message: 'Current password and new password are required' });
            }
            if (newPassword === currentPassword) {
                return res.status(400).json({ success: false, message: 'New password must differ from current password' });
            }

            const user = await User.findByPk(req.user.id);
            if (!user || !(await bcrypt.compare(currentPassword, user.password))) {
                return res.status(400).json({ success: false, message: 'Current password is incorrect' });
            }

            if (newPassword.length < 8 || newPassword.length > 16 ||
                !/[A-Z]/.test(newPassword) ||
                !/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(newPassword)) {
                return res.status(422).json({ success: false, message: 'New password does not meet password requirements' });
            }

            user.password = await bcrypt.hash(newPassword, 10);
            await user.save();
            res.status(200).json({ success: true, message: 'Password updated successfully' });
        } catch (error) {
            next(error);
        }
    }
];

exports.logout = (req, res) => {
    res.status(200).json({ success: true, message: 'Logout successful' });
};
