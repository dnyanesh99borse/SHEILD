
import dotenv from 'dotenv';

dotenv.config();

import app from './app.js';

const PORT = process.env.PORT || 3001;

// Start a local HTTP server during development.
// Vercel imports the Express app directly.
if (!process.env.VERCEL) {
    app.listen(PORT, () => {
        console.log(`🚀 SHIELD Backend running on http://localhost:${PORT}`);
    });
}

export default app;
