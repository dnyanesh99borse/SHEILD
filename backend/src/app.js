import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import chatRoutes from "./routes/chat.routes.js";
import authRoutes from './routes/auth.routes.js';
import pool from './config/db.js';


const app = express();

app.set('trust proxy', 1);
// Trust the Vercel proxy

// Security headers
app.use(helmet());

// CORS configuration
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173'
}));

// Parse JSON requests
app.use(express.json({ limit: '1mb' }));

// API rate limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    standardHeaders: 'draft-7',
    legacyHeaders: false
});

app.use('/api', limiter);
// Sakhi AI chat API
app.use('/api/chat', chatRoutes);

// Authentication APIs
app.use('/api/auth', authRoutes);

// Health check
app.get('/api/health', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'SHIELD Backend is running!',
        timestamp: new Date().toISOString()
    });
});


app.get('/api/db-test', async (req, res) => {
    try {
        const [rows] = await pool.query(
            'SELECT 1 AS connected, DATABASE() AS database_name'
        );

        res.json({
            success: true,
            message: 'MySQL connected successfully!',
            ...rows[0]
        });
    } catch (error) {
        console.error('Database test failed:', error.message);

        res.status(500).json({
            success: false,
            message: 'Database connection failed'
        });
    }
});


export default app;