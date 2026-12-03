const nodemailer = require('nodemailer');
const ApiError = require('./ApiError');

const requiredSettings = ['SMTP_HOST', 'SMTP_PORT', 'SMTP_SECURE', 'SMTP_USER', 'SMTP_PASSWORD', 'MAIL_FROM'];

function getSettings() {
    if (requiredSettings.some((setting) => !process.env[setting])) {
        throw new ApiError(503, 'Password reset email is not configured');
    }

    const port = Number(process.env.SMTP_PORT);
    if (!Number.isInteger(port) || port < 1 || port > 65535 ||
        !['true', 'false'].includes(process.env.SMTP_SECURE)) {
        throw new ApiError(503, 'Password reset email is not configured');
    }

    return {
        host: process.env.SMTP_HOST,
        port,
        secure: process.env.SMTP_SECURE === 'true',
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASSWORD
        }
    };
}

exports.assertMailerConfigured = () => { getSettings(); };

exports.sendPasswordResetEmail = async ({ to, resetUrl }) => {
    const transporter = nodemailer.createTransport(getSettings());
    await transporter.sendMail({
        from: process.env.MAIL_FROM,
        to,
        subject: 'Reset your Store Quest password',
        text: [
            'A password reset was requested for your Store Quest account.',
            '',
            `Use this one-time link within 30 minutes: ${resetUrl}`,
            '',
            'If you did not request this, you can ignore this email.'
        ].join('\n')
    });
};
