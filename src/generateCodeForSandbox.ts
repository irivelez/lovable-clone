import * as dotenv from 'dotenv';

dotenv.config();

/**
 * Creates a Node.js script that will run inside the Daytona sandbox
 * This adapts our existing generateCode.ts logic to work in the sandbox environment
 */
export function createSandboxGenerationScript(prompt: string): string {
  // Properly escape the prompt for safe JavaScript string literal
  const escapedPrompt = prompt
    .replace(/\\/g, '\\\\')  // Escape backslashes
    .replace(/'/g, "\\'")    // Escape single quotes  
    .replace(/"/g, '\\"')    // Escape double quotes
    .replace(/\n/g, '\\n')   // Escape newlines
    .replace(/\r/g, '\\r')   // Escape carriage returns
    .replace(/\t/g, '\\t');  // Escape tabs

  return `
const { query } = require('@anthropic-ai/claude-code');
const fs = require('fs').promises;
const path = require('path');

async function generateNextJSInSandbox() {
  console.log('🚀 Starting NextJS generation in Daytona sandbox...');
  console.log('📝 Prompt:', '${escapedPrompt}');
  
  let generatedFiles = false;
  let output = '';
  let sessionId = '';
  let cost = 0;
  let usage = null;
  
  try {
    console.log('🔧 Initializing Claude Code SDK...');
    
    // Use the same logic as our generateCode.ts but adapted for sandbox
    for await (const message of query({
      prompt: "${escapedPrompt}",
      options: {
        customSystemPrompt: "You are a helpful code generation assistant. Create complete, working code based on user requests. Always write files when requested to create applications or components.",
        maxTurns: 8,
        permissionMode: 'bypassPermissions'
      }
    })) {
      
      if (message.type === "assistant") {
        console.log('📝 Claude is generating code...');
        
        // Extract text content from assistant messages
        if (message.message.content) {
          for (const content of message.message.content) {
            if (content.type === 'text') {
              const text = content.text;
              output += text;
              console.log('📄 Generated:', text.substring(0, 100) + '...');
            } else if (content.type === 'tool_use') {
              console.log('🛠️ Using tool:', content.name);
            }
          }
        }
        sessionId = message.session_id;
        
      } else if (message.type === "result") {
        sessionId = message.session_id;
        cost = message.total_cost_usd;
        usage = message.usage;
        
        if (message.subtype === 'success') {
          console.log('✅ Code generation completed successfully!');
          console.log('💰 Cost: $' + cost.toFixed(4));
          generatedFiles = true;
          break;
        } else {
          console.error('❌ Generation failed:', message.subtype);
          return JSON.stringify({
            success: false,
            error: 'Query failed: ' + message.subtype,
            sessionId,
            cost,
            usage
          });
        }
      }
    }
    
    if (generatedFiles) {
      console.log('🔍 Checking for generated NextJS project...');
      
      // Check if package.json exists and contains Next.js
      try {
        const packageJsonPath = path.join(process.cwd(), 'package.json');
        console.log('📂 Looking for package.json at:', packageJsonPath);
        
        const packageJson = await fs.readFile(packageJsonPath, 'utf8');
        const packageData = JSON.parse(packageJson);
        
        if (packageData.dependencies && 
            (packageData.dependencies.next || packageData.dependencies['next'])) {
          console.log('🎯 NextJS project detected!');
          console.log('📦 Dependencies:', Object.keys(packageData.dependencies).join(', '));
          
          return JSON.stringify({
            success: true,
            message: 'NextJS project generated successfully',
            projectType: 'nextjs',
            sessionId,
            cost,
            usage,
            dependencies: Object.keys(packageData.dependencies)
          });
        } else {
          console.log('⚠️ Package.json found but no Next.js dependency detected');
          console.log('📄 Package content:', JSON.stringify(packageData, null, 2));
        }
      } catch (error) {
        console.log('❌ Error reading package.json:', error.message);
        
        // Check if any files were created at all
        try {
          const files = await fs.readdir(process.cwd());
          console.log('📁 Files in current directory:', files.join(', '));
          
          if (files.length > 0) {
            console.log('ℹ️ Files were created but no valid NextJS project structure found');
            return JSON.stringify({
              success: false,
              error: 'Files generated but not a valid NextJS project',
              filesCreated: files,
              sessionId,
              cost,
              usage
            });
          }
        } catch (dirError) {
          console.log('❌ Error listing directory:', dirError.message);
        }
      }
    }
    
    return JSON.stringify({
      success: false,
      error: 'No NextJS project was generated',
      output: output.substring(0, 500),
      sessionId,
      cost,
      usage
    });
    
  } catch (error) {
    console.error('💥 Sandbox generation error:', error.message);
    return JSON.stringify({
      success: false,
      error: error.message,
      sessionId,
      cost,
      usage
    });
  }
}

// Execute the generation and output result
generateNextJSInSandbox()
  .then(result => {
    console.log('🎯 Final result:', result);
    // Output the result in a way that can be captured by Daytona
    process.stdout.write('GENERATION_RESULT:' + result);
  })
  .catch(error => {
    console.error('💥 Fatal error:', error);
    process.stdout.write('GENERATION_RESULT:' + JSON.stringify({
      success: false,
      error: error.message
    }));
  });
`;
}

/**
 * Interface for the result returned by the sandbox generation script
 */
export interface SandboxGenerationResult {
  success: boolean;
  message?: string;
  projectType?: string;
  error?: string;
  sessionId?: string;
  cost?: number;
  usage?: any;
  dependencies?: string[];
  filesCreated?: string[];
  output?: string;
}