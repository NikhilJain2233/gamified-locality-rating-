require('dotenv').config({ path: require('path').join(__dirname, '..', 'config', '.env') });

const bcrypt = require('bcryptjs');
const { sequelize, User } = require('../models');

async function seed() {
    await sequelize.authenticate();
    await sequelize.sync();

    const email = process.env.ADMIN_EMAIL || 'admin@example.com';
    const password = process.env.ADMIN_PASSWORD || 'AdminPass123!';
    const [admin, created] = await User.findOrCreate({
        where: { email },
        defaults: {
            name: 'System Administrator',
            address: 'System address',
            password: await bcrypt.hash(password, 10),
            role: 'ADMIN'
        }
    });

    console.log(created ? `Admin created: ${email}` : `Admin already exists: ${admin.email}`);
    await sequelize.close();
}

seed().catch((error) => {
    console.error(error.message);
    process.exit(1);
});
