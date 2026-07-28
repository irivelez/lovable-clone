import { Daytona } from '@daytonaio/sdk';
import * as dotenv from 'dotenv';
dotenv.config();
export class DevcontainerDaytonaCodeGenerator {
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
            logs.push('🐳 Creating Daytona sandbox with official Anthropic Claude Code devcontainer setup...');
            // Create sandbox with devcontainer-like environment
            // Using default image with proper devcontainer environment variables
            sandbox = await this.daytona.create({
                envVars: {
                    // Critical: Set devcontainer environment variable
                    DEVCONTAINER: 'true',
                    ANTHROPIC_API_KEY: process.env.ANTHROPIC_API_KEY,
                    NODE_ENV: 'development',
                    // Additional devcontainer-like environment
                    DEBIAN_FRONTEND: 'noninteractive',
                    TZ: 'UTC'
                }
            });
            logs.push(`✅ Sandbox ${sandbox.id} created with devcontainer environment`);
            // Wait for sandbox to be ready
            logs.push('⏳ Waiting for devcontainer sandbox to be ready...');
            await new Promise(resolve => setTimeout(resolve, 20000)); // Longer wait for proper setup
            try {
                await sandbox.start();
                logs.push(`✅ Devcontainer sandbox started successfully`);
            }
            catch (startError) {
                logs.push(`⚠️ Sandbox start warning: ${startError.message}`);
            }
            // Step 1: Setup proper devcontainer environment
            logs.push('🛠️ Setting up devcontainer environment...');
            // Use default workspace directory (avoid permission issues)
            const setupWorkspace = await sandbox.process.executeCommand('mkdir -p ~/workspace && cd ~/workspace && pwd');
            logs.push(`Workspace setup: ${setupWorkspace.result || 'Created ~/workspace'}`);
            // Skip apt installations to avoid permission issues, focus on Node.js tools
            logs.push('📦 Verifying Node.js environment...');
            const checkNode = await sandbox.process.executeCommand('node --version && npm --version');
            logs.push(`Node.js environment: ${checkNode.result || 'Node.js available'}`);
            // Step 2: Install Claude Code SDK globally (devcontainer style)
            logs.push('🤖 Installing Claude Code SDK globally (devcontainer style)...');
            const installClaude = await sandbox.process.executeCommand('npm install -g @anthropic-ai/claude-code');
            logs.push(`Claude Code global install: ${installClaude.result?.substring(0, 300) || 'Global installation attempted'}...`);
            // Verify global Claude Code installation and find the correct path
            logs.push('🔍 Verifying global Claude Code installation...');
            const verifyGlobal = await sandbox.process.executeCommand('npm list -g @anthropic-ai/claude-code && npm bin -g');
            logs.push(`Global verification: ${verifyGlobal.result || 'Claude Code globally available'}...`);
            // Get the global npm bin path for claude-code
            logs.push('🔍 Finding claude-code CLI path...');
            const findClaude = await sandbox.process.executeCommand('find /usr -name "claude-code" 2>/dev/null || find /home -name "claude-code" 2>/dev/null || echo "not-found"');
            logs.push(`Claude CLI location: ${findClaude.result || 'Searching for claude-code binary'}...`);
            // Step 3: Run generation directly with Claude Code CLI (devcontainer approach)
            logs.push('🚀 Running Claude Code generation in proper devcontainer environment...');
            // Use Claude Code CLI via npx with sufficient turns for complete NextJS generation
            const cliCommand = `cd ~/workspace && echo '${this.escapeForShell(prompt)}' | npx @anthropic-ai/claude-code --dangerously-skip-permissions --max-turns 10`;
            logs.push(`Executing: npx claude-code with 10 turns for complete generation`);
            const codeResult = await sandbox.process.executeCommand(cliCommand);
            logs.push(`Code generation result: ${codeResult.result?.substring(0, 500) || 'Generation completed'}...`);
            // Step 4: Validate complete NextJS project structure
            logs.push('🔍 Validating complete NextJS project structure...');
            // Check all generated files
            const listAllFiles = await sandbox.process.executeCommand('cd ~/workspace && find . -type f | head -30');
            logs.push(`All generated files: ${listAllFiles.result || 'No files detected'}`);
            // Verify essential NextJS files exist
            const checkEssentials = await sandbox.process.executeCommand('cd ~/workspace && ls -la package.json && (ls pages/index.js || ls src/pages/index.js || ls app/page.tsx || ls src/app/page.tsx) 2>/dev/null || echo "MISSING_MAIN_FILES"');
            logs.push(`Essential files check: ${checkEssentials.result || 'Essential files validation'}`);
            // Check package.json for NextJS dependencies
            const checkPackageJson = await sandbox.process.executeCommand('cd ~/workspace && cat package.json | grep -E "(next|react)" || echo "MISSING_NEXTJS_DEPS"');
            logs.push(`NextJS dependencies: ${checkPackageJson.result || 'Dependency check attempted'}`);
            // Only proceed if we have a valid NextJS structure
            if (checkEssentials.result && !checkEssentials.result.includes('MISSING_MAIN_FILES')) {
                logs.push('✅ Complete NextJS project structure detected!');
                // Step 5: Install dependencies and start server
                logs.push('📦 Installing dependencies...');
                const installDeps = await sandbox.process.executeCommand('cd ~/workspace && npm install');
                logs.push(`Dependencies: ${installDeps.result?.substring(0, 300) || 'Installation attempted'}...`);
                // Verify npm install succeeded
                const checkInstall = await sandbox.process.executeCommand('cd ~/workspace && ls node_modules/.bin/next 2>/dev/null && echo "INSTALL_SUCCESS" || echo "INSTALL_FAILED"');
                logs.push(`Installation verification: ${checkInstall.result || 'Install check attempted'}`);
                if (checkInstall.result && checkInstall.result.includes('INSTALL_SUCCESS')) {
                    // Start development server
                    logs.push('🚀 Starting NextJS development server...');
                    await sandbox.process.executeCommand('cd ~/workspace && nohup npm run dev > server.log 2>&1 &');
                    // Wait for server to start
                    logs.push('⏳ Waiting for dev server to start...');
                    await new Promise(resolve => setTimeout(resolve, 20000));
                    // Check server status multiple times
                    logs.push('🔍 Checking server status...');
                    const serverCheck1 = await sandbox.process.executeCommand('curl -f http://localhost:3000 || echo "attempt-1-failed"');
                    logs.push(`Server check 1: ${serverCheck1.result || 'First check attempted'}`);
                    // Check server logs for debugging
                    const serverLogs = await sandbox.process.executeCommand('cd ~/workspace && tail -10 server.log 2>/dev/null || echo "no-logs"');
                    logs.push(`Server logs: ${serverLogs.result || 'No server logs'}`);
                    // Check if process is running
                    const processCheck = await sandbox.process.executeCommand('ps aux | grep "npm run dev" | grep -v grep || echo "no-process"');
                    logs.push(`Process check: ${processCheck.result || 'Process check attempted'}`);
                    // Generate URLs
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
                    logs.push('❌ npm install failed - cannot start server');
                    const previewUrl = `https://3000-sandbox-${sandbox.id}.proxy.daytona.work`;
                    const dashboardUrl = `https://app.daytona.io/sandboxes/${sandbox.id}`;
                    return {
                        success: false,
                        sandboxId: sandbox.id,
                        previewUrl,
                        dashboardUrl,
                        error: 'npm install failed',
                        logs
                    };
                }
            }
            else {
                logs.push('❌ Incomplete NextJS project - missing essential files');
                logs.push('💡 Try increasing maxTurns or simplifying the prompt');
                const previewUrl = `https://3000-sandbox-${sandbox.id}.proxy.daytona.work`;
                const dashboardUrl = `https://app.daytona.io/sandboxes/${sandbox.id}`;
                return {
                    success: false,
                    sandboxId: sandbox.id,
                    previewUrl,
                    dashboardUrl,
                    error: 'Incomplete NextJS project structure',
                    logs
                };
            }
        }
        catch (error) {
            logs.push(`💥 Devcontainer generation error: ${error.message}`);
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
    escapeForShell(text) {
        // Escape single quotes for shell command
        return text.replace(/'/g, "'\\''");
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
