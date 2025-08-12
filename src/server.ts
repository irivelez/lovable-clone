import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { generateCodeWithClaude } from './generateCode.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Serve the main HTML file FIRST (before static middleware)
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'lovable.html'));
});

// Static files for other assets
app.use(express.static(path.join(__dirname, '..'), {
    index: false  // Don't serve index.html automatically
}));

// API endpoint for code generation
app.post('/api/generate', async (req, res) => {
    try {
        const { prompt } = req.body;
        
        if (!prompt || typeof prompt !== 'string') {
            return res.status(400).json({
                success: false,
                error: 'Prompt is required and must be a string'
            });
        }

        console.log(`🚀 Generating code for prompt: "${prompt.substring(0, 100)}..."`);
        
        const result = await generateCodeWithClaude(prompt);
        
        if (result.success) {
            console.log(`✅ Code generation successful! Cost: $${result.cost?.toFixed(4) || '0.00'}`);
        } else {
            console.log(`❌ Code generation failed: ${result.error}`);
        }

        res.json(result);
        
    } catch (error: any) {
        console.error('💥 Server error:', error);
        res.status(500).json({
            success: false,
            error: error.message || 'Internal server error'
        });
    }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ 
        status: 'ok', 
        timestamp: new Date().toISOString(),
        env: {
            hasApiKey: !!process.env.ANTHROPIC_API_KEY
        }
    });
});

// Start the server
app.listen(PORT, () => {
    console.log(`🌟 Lovable Clone server running at http://localhost:${PORT}`);
    console.log(`🔑 API Key configured: ${!!process.env.ANTHROPIC_API_KEY ? 'Yes' : 'No'}`);
    console.log(`📝 Visit http://localhost:${PORT} to start building!`);
});