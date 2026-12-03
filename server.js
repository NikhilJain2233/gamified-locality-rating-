require('dotenv').config({ path: require('path').join(__dirname, 'config', '.env') });

const express = require('express');
const cors = require('cors');
const { sequelize } = require('./models');
const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/adminRoutes');
const userRoutes = require('./routes/userRoutes');
const ownerRoutes = require('./routes/ownerRoutes');

const app = express();
const port = process.env.PORT || 5000;

app.use(express.json());
app.use(cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true
}));
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/user', userRoutes);
app.use('/api/owner', ownerRoutes);

app.get('/health', (req, res) => res.json({ status: 'ok' }));
app.use((req, res) => res.status(404).json({ success: false, message: 'Route not found' }));

async function start() {
    await sequelize.authenticate();
    await sequelize.sync({ alter: true });
    console.log('Database synced successfully.');

    app.listen(port, 'localhost', () => {
        console.log(`Backend server listening on http://localhost:${port}`);
    });
}

start().catch((error) => {
    console.error('Unable to start backend:', error.message);
    process.exit(1);
});