import { query } from '@anthropic-ai/claude-code';
import * as dotenv from 'dotenv';
// Load environment variables from .env file
dotenv.config();
export async function generateCodeWithClaude(prompt) {
    // Check if API key is configured
    if (!process.env.ANTHROPIC_API_KEY) {
        return {
            success: false,
            output: '',
            error: 'ANTHROPIC_API_KEY is not set in environment variables. Please check your .env file.'
        };
    }
    try {
        let output = '';
        let sessionId = '';
        let cost = 0;
        let usage = null;
        // Use the proper Claude Code SDK query function
        for await (const message of query({
            prompt: prompt,
            options: {
                customSystemPrompt: "You are a helpful code generation assistant. Create complete, working code based on user requests. Always write files when requested to create applications or components.",
                maxTurns: 5,
                permissionMode: 'bypassPermissions' // Equivalent to --dangerously-skip-permissions
            }
        })) {
            if (message.type === "assistant") {
                // Extract text content from assistant messages
                if (message.message.content) {
                    for (const content of message.message.content) {
                        if (content.type === 'text') {
                            output += content.text;
                        }
                    }
                }
                sessionId = message.session_id;
            }
            else if (message.type === "result") {
                sessionId = message.session_id;
                cost = message.total_cost_usd;
                usage = message.usage;
                if (message.subtype === 'success') {
                    // The result contains the final output
                    output = message.result;
                }
                else {
                    // Handle error cases
                    return {
                        success: false,
                        output: output.trim(),
                        error: `Query failed: ${message.subtype}`,
                        sessionId,
                        cost,
                        usage
                    };
                }
            }
        }
        return {
            success: true,
            output: output.trim(),
            sessionId,
            cost,
            usage
        };
    }
    catch (error) {
        return {
            success: false,
            output: '',
            error: error.message || 'Unknown error occurred during code generation'
        };
    }
}
