import { DevcontainerDaytonaCodeGenerator } from './devcontainerDaytonaCodegen.js';
async function testDevcontainerGeneration() {
    console.log('🧪 Testing Devcontainer-Based NextJS Generation (Official Anthropic Setup)');
    console.log('='.repeat(75));
    console.log('');
    console.log('🐳 Approach: Official Anthropic devcontainer environment in Daytona');
    console.log('');
    // Initialize the devcontainer generator
    let generator;
    try {
        generator = new DevcontainerDaytonaCodeGenerator();
        console.log('✅ Devcontainer Daytona Code Generator initialized successfully');
    }
    catch (error) {
        console.log('❌ Failed to initialize Devcontainer Generator');
        console.log(`💥 Error: ${error.message}`);
        console.log('\n🔧 Make sure DAYTONA_API_KEY is set in your .env file');
        return;
    }
    // Simple prompt for devcontainer testing
    const devcontainerPrompt = `Create a simple NextJS hello world application. Just make a basic page that shows "Hello from Devcontainer!" and ensure it can run with npm run dev.`;
    console.log('📝 Devcontainer Test Prompt:');
    console.log('-'.repeat(50));
    console.log(devcontainerPrompt);
    console.log('');
    console.log('🚀 Starting devcontainer-based generation...');
    console.log('⏳ Setting up proper Anthropic devcontainer environment...\n');
    const startTime = Date.now();
    try {
        const result = await generator.generateNextJSApp(devcontainerPrompt);
        const duration = Math.round((Date.now() - startTime) / 1000);
        console.log('\n' + '='.repeat(75));
        console.log('🎯 DEVCONTAINER GENERATION RESULTS');
        console.log('='.repeat(75));
        if (result.success) {
            console.log('🎉 SUCCESS! Devcontainer approach worked!');
            console.log('');
            console.log('📊 Results:');
            console.log(`🆔 Sandbox ID: ${result.sandboxId}`);
            console.log(`🔗 Preview URL: ${result.previewUrl}`);
            console.log(`🌐 Dashboard: ${result.dashboardUrl}`);
            console.log(`⏱️ Duration: ${duration} seconds`);
            console.log('');
            console.log('✅ Devcontainer approach advantages:');
            console.log('  ✓ DEVCONTAINER=true environment variable set');
            console.log('  ✓ Proper ~/workspace working directory');
            console.log('  ✓ Global Claude Code SDK installation');
            console.log('  ✓ Uses claude-code CLI via npx (official approach)');
            console.log('  ✓ Modern Node.js environment (devcontainer compatible)');
            console.log('  ✓ No maxTurns SDK issues');
            console.log('  ✓ Proper devcontainer environment');
            console.log('  ✓ Standard Daytona resources with devcontainer settings');
            console.log('');
            console.log('🌟 DEVCONTAINER INTEGRATION SUCCESSFUL!');
            console.log('Using official Anthropic devcontainer approach in Daytona sandbox!');
            console.log(`🔗 Visit ${result.previewUrl} to see your generated app!`);
        }
        else {
            console.log('⚠️ DEVCONTAINER GENERATION FAILED');
            console.log(`💥 Error: ${result.error}`);
            console.log('');
            if (result.sandboxId) {
                console.log(`🆔 Sandbox ID: ${result.sandboxId}`);
                if (result.previewUrl) {
                    console.log(`🔗 Preview URL: ${result.previewUrl}`);
                    console.log('💡 Check if devcontainer environment was set up correctly');
                }
                if (result.dashboardUrl) {
                    console.log(`🌐 Dashboard: ${result.dashboardUrl}`);
                    console.log('📋 Inspect sandbox to verify devcontainer setup');
                }
                console.log('');
                console.log('🔧 DEBUGGING SUGGESTIONS:');
                console.log('1. Verify DEVCONTAINER=true environment variable');
                console.log('2. Check global Claude Code installation');
                console.log('3. Ensure ~/workspace directory permissions');
                console.log('4. Verify Node.js environment compatibility');
            }
        }
        // Display detailed logs
        if (result.logs && result.logs.length > 0) {
            console.log('');
            console.log('📋 Detailed Devcontainer Setup Logs:');
            console.log('-'.repeat(50));
            result.logs.forEach((log, index) => {
                console.log(`${(index + 1).toString().padStart(2)}. ${log}`);
            });
        }
    }
    catch (error) {
        const duration = Math.round((Date.now() - startTime) / 1000);
        console.log('\n❌ DEVCONTAINER TEST FAILED');
        console.log('='.repeat(75));
        console.log(`💥 Error: ${error.message}`);
        console.log(`⏱️ Duration: ${duration} seconds`);
        console.log('');
        console.log('🔧 Troubleshooting:');
        console.log('1. Verify DAYTONA_API_KEY and ANTHROPIC_API_KEY are set');
        console.log('2. Check Daytona account has sufficient resources');
        console.log('3. Ensure network connectivity to both APIs');
        console.log('4. Verify Node.js environment in Daytona sandbox');
    }
    console.log('\n' + '='.repeat(75));
    console.log('🧪 Devcontainer Test Complete');
    console.log('='.repeat(75));
}
// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
    console.error('💥 Unhandled Rejection at:', promise, 'reason:', reason);
    process.exit(1);
});
// Run the devcontainer test
testDevcontainerGeneration().catch(console.error);
