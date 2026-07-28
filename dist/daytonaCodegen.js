import { Daytona } from '@daytonaio/sdk';
import * as dotenv from 'dotenv';
import { createSandboxGenerationScript } from './generateCodeForSandbox.js';
dotenv.config();
export class DaytonaCodeGenerator {
    constructor() {
        if (!process.env.DAYTONA_API_KEY) {
            throw new Error('DAYTONA_API_KEY is required in environment variables');
        }
        this.daytona = new Daytona({
            apiKey: process.env.DAYTONA_API_KEY,
            apiUrl: process.env.DAYTONA_API_URL || 'https://app.daytona.io/api',
        });
    }
    async generateNextJSApp(prompt) {
        const logs = [];
        let sandbox = null;
        try {
            logs.push('🚀 Creating Daytona sandbox with runtime Claude Code setup...');
            // Create sandbox with default image (faster startup)
            // Note: We'll install Claude Code at runtime instead of using custom image
            sandbox = await this.daytona.create({
                envVars: {
                    ANTHROPIC_API_KEY: process.env.ANTHROPIC_API_KEY,
                    NODE_ENV: 'development'
                }
            });
            // Wait for sandbox to be ready
            logs.push(`⏳ Waiting for sandbox ${sandbox.id} to be ready...`);
            await new Promise(resolve => setTimeout(resolve, 15000)); // Standard wait time for default image
            try {
                await sandbox.start();
                logs.push(`✅ Sandbox ${sandbox.id} started successfully`);
            }
            catch (startError) {
                logs.push(`⚠️ Sandbox start warning: ${startError.message}`);
                // Continue anyway, sandbox might already be running
            }
            // Setup workspace directory
            logs.push('📁 Creating workspace directory...');
            const workspaceSetup = await sandbox.process.executeCommand('mkdir -p ~/workspace && cd ~/workspace && pwd');
            logs.push(`Working directory: ${workspaceSetup.result || 'Directory created'}`);
            // Install Node.js and npm if needed (most Daytona sandboxes have this)
            logs.push('📦 Ensuring Node.js is available...');
            const checkNode = await sandbox.process.executeCommand('node --version && npm --version');
            logs.push(`Node.js status: ${checkNode.result || 'Node.js available'}`);
            // Create package.json in workspace for local dependencies
            logs.push('📦 Setting up workspace package.json...');
            const createPackageJson = await sandbox.process.executeCommand(`cd ~/workspace && cat > package.json << 'EOF'
{
  "name": "nextjs-generation",
  "version": "1.0.0",
  "type": "commonjs",
  "dependencies": {}
}
EOF`);
            logs.push(`Package.json setup: ${createPackageJson.result ? 'Success' : 'Attempted'}`);
            // Install Claude Code SDK locally in the workspace
            logs.push('🤖 Installing Claude Code SDK locally in workspace...');
            const installClaude = await sandbox.process.executeCommand('cd ~/workspace && npm install @anthropic-ai/claude-code');
            logs.push(`Claude Code install: ${installClaude.result?.substring(0, 300) || 'Installation attempted'}...`);
            // Verify Claude Code installation locally
            logs.push('🔍 Verifying Claude Code local installation...');
            const verifyClaudeResult = await sandbox.process.executeCommand('cd ~/workspace && node -e "console.log(require.resolve(\'@anthropic-ai/claude-code\'))"');
            logs.push(`Claude Code verification: ${verifyClaudeResult.result || 'Verification attempted'}...`);
            // Create and execute our generateCode.ts logic inside the sandbox
            logs.push('🤖 Running Claude Code SDK inside sandbox using our generateCode.ts logic...');
            // Write the generation script to a file and execute with Node.js
            const generationScript = createSandboxGenerationScript(prompt);
            // Create the Node.js script file using base64 encoding to avoid all escaping issues
            const scriptBase64 = Buffer.from(generationScript).toString('base64');
            const writeScriptResult = await sandbox.process.executeCommand(`cd ~/workspace && echo '${scriptBase64}' | base64 -d > generate.js`);
            logs.push(`Script creation: ${writeScriptResult.result ? 'Success' : 'Attempted'}`);
            // Execute the Node.js script directly
            const codeResult = await sandbox.process.executeCommand('cd ~/workspace && timeout 300 node generate.js');
            logs.push(`Code generation execution: ${codeResult.result?.substring(0, 500) || 'Execution attempted'}...`);
            // Parse the result from our sandbox script
            let sandboxResult;
            try {
                // Look for our GENERATION_RESULT marker in the output
                const resultMatch = codeResult.result?.match(/GENERATION_RESULT:(.+)/);
                if (resultMatch) {
                    sandboxResult = JSON.parse(resultMatch[1]);
                    logs.push(`Parsed generation result: ${sandboxResult.success ? 'SUCCESS' : 'FAILED'}`);
                }
                else {
                    throw new Error('No generation result found in output');
                }
            }
            catch (parseError) {
                logs.push(`⚠️ Could not parse generation result: ${parseError}`);
                logs.push(`Full output for debugging: ${codeResult.result?.substring(0, 1000) || 'No output'}`);
                sandboxResult = { success: false, error: 'Could not parse generation result' };
            }
            if (sandboxResult.success) {
                logs.push(`✅ NextJS project generated successfully!`);
                if (sandboxResult.cost) {
                    logs.push(`💰 Generation cost: $${sandboxResult.cost.toFixed(4)}`);
                }
                // Detect the generated NextJS app subdirectory
                logs.push('🔍 Detecting generated NextJS app directory...');
                const listDirs = await sandbox.process.executeCommand('cd ~/workspace && find . -name "package.json" -type f | head -5');
                logs.push(`Found package.json files: ${listDirs.result || 'None found'}`);
                // Look for a subdirectory containing a NextJS app
                const findNextJSDir = await sandbox.process.executeCommand('cd ~/workspace && find . -maxdepth 2 -name "package.json" -exec grep -l "next" {} \\; | head -1');
                let appDirectory = '~/workspace'; // Default fallback
                if (findNextJSDir.result && findNextJSDir.result.trim()) {
                    // Extract directory from package.json path (e.g., "./nextjs-todo-app/package.json" -> "nextjs-todo-app")
                    const packagePath = findNextJSDir.result.trim();
                    const dirMatch = packagePath.match(/^\.\/([^\/]+)\//);
                    if (dirMatch) {
                        appDirectory = `~/workspace/${dirMatch[1]}`;
                        logs.push(`🎯 Detected NextJS app in subdirectory: ${dirMatch[1]}`);
                    }
                    else {
                        logs.push(`📁 Using root workspace directory (package.json found at root)`);
                    }
                }
                else {
                    logs.push(`⚠️ No NextJS package.json found, using root workspace directory`);
                }
                // Install dependencies in the correct directory
                logs.push(`📦 Installing NextJS dependencies in ${appDirectory}...`);
                const installResult = await sandbox.process.executeCommand(`cd ${appDirectory} && npm install`);
                logs.push(`Dependencies install: ${installResult.result?.substring(0, 300) || 'Install attempted'}...`);
                // Start development server from the correct directory
                logs.push(`🚀 Starting NextJS development server from ${appDirectory}...`);
                await sandbox.process.executeCommand(`cd ${appDirectory} && npm run dev &`);
                // Wait for server to start
                logs.push('⏳ Waiting for dev server to start...');
                await new Promise(resolve => setTimeout(resolve, 15000));
                // Check if server is running
                const serverCheck = await sandbox.process.executeCommand('curl -f http://localhost:3000 || echo "server-not-ready"');
                logs.push(`Server status: ${serverCheck.result || 'Status check attempted'}`);
                // Generate preview URLs
                const previewUrl = `https://3000-sandbox-${sandbox.id}.proxy.daytona.work`;
                const dashboardUrl = `https://app.daytona.io/sandboxes/${sandbox.id}`;
                logs.push(`🔗 Preview URL: ${previewUrl}`);
                logs.push(`🌐 Dashboard: ${dashboardUrl}`);
                return {
                    success: true,
                    sandboxId: sandbox.id,
                    previewUrl,
                    dashboardUrl,
                    logs
                };
            }
            else {
                logs.push(`⚠️ NextJS generation failed or incomplete: ${sandboxResult.error}`);
                // Even if generation failed, check if any files were created and try to set up what we can
                logs.push('🔍 Checking if any files were created despite the error...');
                const checkAnyFiles = await sandbox.process.executeCommand('cd ~/workspace && ls -la');
                logs.push(`Files in workspace: ${checkAnyFiles.result || 'No files'}`);
                // Generate URLs anyway so you can inspect the sandbox manually
                const previewUrl = `https://3000-sandbox-${sandbox.id}.proxy.daytona.work`;
                const dashboardUrl = `https://app.daytona.io/sandboxes/${sandbox.id}`;
                logs.push(`🔗 Preview URL (for manual inspection): ${previewUrl}`);
                logs.push(`🌐 Dashboard: ${dashboardUrl}`);
                logs.push('💡 You can inspect the sandbox manually to see what was generated');
                return {
                    success: false,
                    sandboxId: sandbox.id,
                    previewUrl, // Provide URL even on failure for manual inspection
                    dashboardUrl,
                    error: sandboxResult.error || 'NextJS project generation failed',
                    logs
                };
            }
        }
        catch (error) {
            logs.push(`💥 Error: ${error.message}`);
            // Try to cleanup sandbox on error
            if (sandbox?.id) {
                try {
                    await sandbox.stop();
                    logs.push(`🧹 Cleaned up sandbox ${sandbox.id}`);
                }
                catch (cleanupError) {
                    logs.push(`⚠️ Could not cleanup sandbox: ${cleanupError}`);
                }
            }
            return {
                success: false,
                error: error.message,
                logs
            };
        }
    }
    async listSandboxes() {
        try {
            return await this.daytona.list();
        }
        catch (error) {
            console.error('Failed to list sandboxes:', error.message);
            return [];
        }
    }
    async stopSandbox(sandboxId) {
        try {
            const sandboxes = await this.daytona.list();
            const targetSandbox = sandboxes.find((sb) => sb.id === sandboxId);
            if (targetSandbox) {
                await targetSandbox.stop();
                return true;
            }
            else {
                console.error(`Sandbox ${sandboxId} not found`);
                return false;
            }
        }
        catch (error) {
            console.error('Failed to stop sandbox:', error.message);
            return false;
        }
    }
}
