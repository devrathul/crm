const express = require('express');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const authRouter = require('./router/authRouter');
const customerRouter = require('./router/customerRouter');

dotenv.config();
const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;

const startServer = async () => {
    await connectDB();
    try {
        app.use('/api/auth', authRouter);
        app.use('/api/customer',customerRouter)
        app.listen(PORT, () => {
            console.log(`Server is running on port http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error('Error starting server:', error.message);
        process.exit(1);
    }
};

startServer();