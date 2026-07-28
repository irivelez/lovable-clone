import { Daytona } from '@daytonaio/sdk';
import * as dotenv from 'dotenv';
import * as fs from 'fs/promises';
import * as path from 'path';
import { generateCodeWithClaude } from './generateCode.js';
dotenv.config();
export class HybridDaytonaCodeGenerator {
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
        const tempDir = path.join(process.cwd(), 'temp_generated');
        try {
            // Step 1: Generate code locally using our working generateCode.ts
            logs.push('🤖 Generating NextJS code locally using proven generateCode.ts...');
            const localResult = await generateCodeWithClaude(prompt);
            if (!localResult.success) {
                logs.push(`❌ Local generation failed: ${localResult.error}`);
                return {
                    success: false,
                    error: `Local code generation failed: ${localResult.error}`,
                    logs
                };
            }
            logs.push(`✅ Local generation successful! Cost: $${localResult.cost?.toFixed(4) || '0.00'}`);
            logs.push(`📝 Generated output length: ${localResult.output.length} characters`);
            // Step 2: Check if files were actually created locally
            logs.push('🔍 Scanning for generated files in current directory...');
            const currentFiles = await this.scanForFiles('.');
            logs.push(`📁 Found ${currentFiles.length} files in current directory`);
            // Look for NextJS-specific files
            const nextjsFiles = currentFiles.filter(file => file.includes('package.json') ||
                file.includes('.tsx') ||
                file.includes('.ts') ||
                file.includes('next.config') ||
                file.includes('tailwind.config'));
            if (nextjsFiles.length === 0) {
                logs.push('⚠️ No NextJS files detected locally. Files might be in subdirectory or not created.');
                logs.push('📋 Checking for any new directories...');
                // Check for new directories that might contain the app
                const dirs = await fs.readdir('.', { withFileTypes: true });
                const newDirs = dirs.filter(d => d.isDirectory() &&
                    (d.name.includes('next') || d.name.includes('app') || d.name.includes('todo'))).map(d => d.name);
                if (newDirs.length > 0) {
                    logs.push(`📂 Found potential app directories: ${newDirs.join(', ')}`);
                    // Use the first directory found
                    const appDir = newDirs[0];
                    const subFiles = await this.scanForFiles(appDir);
                    if (subFiles.length > 0) {
                        logs.push(`✅ Using directory: ${appDir} with ${subFiles.length} files`);
                        return await this.transferAndDeploy(appDir, logs);
                    }
                }
            }
            else {
                logs.push(`✅ Found ${nextjsFiles.length} NextJS files in current directory`);
                return await this.transferAndDeploy('.', logs);
            }
            // If no files found, still create sandbox for manual inspection
            logs.push('⚠️ No clear NextJS project structure found, but continuing with sandbox creation...');
            return await this.createEmptySandbox(logs, localResult.output);
        }
        catch (error) {
            logs.push(`💥 Hybrid generation error: ${error.message}`);
            // Cleanup temp directory
            try {
                await fs.rm(tempDir, { recursive: true, force: true });
            }
            catch { }
            return {
                success: false,
                error: error.message,
                logs
            };
        }
    }
    async transferAndDeploy(sourceDir, logs) {
        let sandbox = null;
        try {
            // Step 3: Create Daytona sandbox
            logs.push('🚀 Creating Daytona sandbox for isolated deployment...');
            sandbox = await this.daytona.create({
                envVars: {
                    NODE_ENV: 'development'
                }
            });
            logs.push(`✅ Sandbox ${sandbox.id} created successfully`);
            // Wait for sandbox to be ready
            logs.push('⏳ Waiting for sandbox to be ready...');
            await new Promise(resolve => setTimeout(resolve, 15000));
            try {
                await sandbox.start();
                logs.push(`✅ Sandbox started successfully`);
            }
            catch (startError) {
                logs.push(`⚠️ Sandbox start warning: ${startError.message}`);
            }
            // Step 4: Setup workspace and transfer files
            logs.push('📁 Setting up workspace in sandbox...');
            await sandbox.process.executeCommand('mkdir -p /workspace && cd /workspace');
            // Get list of files to transfer
            const filesToTransfer = await this.scanForFiles(sourceDir);
            logs.push(`📤 Transferring ${filesToTransfer.length} files to sandbox...`);
            // Transfer each file (simple approach - could be optimized)
            for (const file of filesToTransfer) {
                const fullPath = path.join(sourceDir, file);
                try {
                    const content = await fs.readFile(fullPath, 'utf8');
                    const remotePath = `/workspace/${file}`;
                    // Create directory if needed
                    const remoteDir = path.dirname(remotePath);
                    if (remoteDir !== '/workspace') {
                        await sandbox.process.executeCommand(`mkdir -p "${remoteDir}"`);
                    }
                    // Transfer file using base64 encoding to avoid escaping issues
                    const base64Content = Buffer.from(content).toString('base64');
                    await sandbox.process.executeCommand(`echo '${base64Content}' | base64 -d > "${remotePath}"`);
                }
                catch (fileError) {
                    logs.push(`⚠️ Could not transfer ${file}: ${fileError}`);
                }
            }
            logs.push('✅ File transfer completed');
            // Step 5: Install dependencies and start server
            logs.push('📦 Installing dependencies in sandbox...');
            const installResult = await sandbox.process.executeCommand('cd /workspace && npm install');
            logs.push(`Dependencies: ${installResult.result?.substring(0, 200) || 'Installation attempted'}...`);
            // Start development server
            logs.push('🚀 Starting NextJS development server...');
            await sandbox.process.executeCommand('cd /workspace && npm run dev &');
            // Wait for server to start
            logs.push('⏳ Waiting for server to start...');
            await new Promise(resolve => setTimeout(resolve, 15000));
            // Check server status
            const serverCheck = await sandbox.process.executeCommand('curl -f http://localhost:3000 || echo "server-not-ready"');
            logs.push(`Server status: ${serverCheck.result || 'Status check attempted'}`);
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
                logs,
                localFiles: filesToTransfer
            };
        }
        catch (error) {
            logs.push(`💥 Transfer/deploy error: ${error.message}`);
            if (sandbox?.id) {
                try {
                    await sandbox.stop();
                    logs.push(`🧹 Cleaned up sandbox ${sandbox.id}`);
                }
                catch { }
            }
            return {
                success: false,
                error: error.message,
                logs
            };
        }
    }
    async createEmptySandbox(logs, generatedOutput) {
        let sandbox = null;
        try {
            logs.push('🚀 Creating sandbox for manual inspection...');
            sandbox = await this.daytona.create({
                envVars: { NODE_ENV: 'development' }
            });
            const previewUrl = `https://3000-sandbox-${sandbox.id}.proxy.daytona.work`;
            const dashboardUrl = `https://app.daytona.io/sandboxes/${sandbox.id}`;
            logs.push(`🆔 Sandbox ID: ${sandbox.id}`);
            logs.push(`🌐 Dashboard: ${dashboardUrl}`);
            logs.push('💡 Check dashboard to see what was generated');
            logs.push(`📝 Generated output: ${generatedOutput.substring(0, 500)}...`);
            return {
                success: false,
                sandboxId: sandbox.id,
                previewUrl,
                dashboardUrl,
                error: 'No clear file structure found, but sandbox created for inspection',
                logs
            };
        }
        catch (error) {
            logs.push(`💥 Empty sandbox creation error: ${error.message}`);
            return {
                success: false,
                error: error.message,
                logs
            };
        }
    }
    async scanForFiles(dir) {
        const files = [];
        try {
            const items = await fs.readdir(dir, { withFileTypes: true });
            for (const item of items) {
                const fullPath = path.join(dir, item.name);
                const relativePath = dir === '.' ? item.name : path.join(dir.replace('./', ''), item.name);
                // Skip node_modules, .git, etc.
                if (item.name.startsWith('.') || item.name === 'node_modules' || item.name === 'dist') {
                    continue;
                }
                if (item.isFile()) {
                    files.push(relativePath);
                }
                else if (item.isDirectory()) {
                    const subFiles = await this.scanForFiles(fullPath);
                    files.push(...subFiles);
                }
            }
        }
        catch (error) {
            // Directory doesn't exist or can't be read
        }
        return files;
    }
}
