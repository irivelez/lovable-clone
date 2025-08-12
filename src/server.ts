import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { generateCodeWithClaude, generateCodeWithClaudeStreaming } from './generateCode.js';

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

// API endpoint for code generation with streaming
app.post('/api/generate', async (req, res) => {
    try {
        const { prompt } = req.body;
        
        if (!prompt || typeof prompt !== 'string') {
            return res.status(400).json({
                success: false,
                error: 'Prompt is required and must be a string'
            });
        }

        console.log(`🚀 Starting code generation for: "${prompt.substring(0, 100)}..."`);
        
        // Set up server-sent events
        res.writeHead(200, {
            'Content-Type': 'text/event-stream',
            'Cache-Control': 'no-cache',
            'Connection': 'keep-alive',
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Headers': 'Cache-Control'
        });

        // Send initial message
        res.write(`data: ${JSON.stringify({ type: 'start', message: '🚀 Starting code generation...' })}\n\n`);
        
        const result = await generateCodeWithClaudeStreaming(prompt, (update) => {
            console.log(`📝 ${update.type}: ${update.message?.substring(0, 100)}...`);
            res.write(`data: ${JSON.stringify(update)}\n\n`);
        });
        
        if (result.success) {
            console.log(`✅ Code generation completed! Cost: $${result.cost?.toFixed(4) || '0.00'}`);
            res.write(`data: ${JSON.stringify({ 
                type: 'complete', 
                result,
                message: '✅ Code generation completed successfully!'
            })}\n\n`);
        } else {
            console.log(`❌ Code generation failed: ${result.error}`);
            res.write(`data: ${JSON.stringify({ 
                type: 'error', 
                error: result.error,
                message: `❌ Error: ${result.error}`
            })}\n\n`);
        }

        res.end();
        
    } catch (error: any) {
        console.error('💥 Server error:', error);
        res.write(`data: ${JSON.stringify({ 
            type: 'error', 
            error: error.message,
            message: `💥 Server error: ${error.message}`
        })}\n\n`);
        res.end();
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