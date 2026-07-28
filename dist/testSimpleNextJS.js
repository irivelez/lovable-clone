import { DaytonaCodeGenerator } from './daytonaCodegen.js';
async function testSimpleNextJS() {
    console.log('🧪 Testing Simple NextJS Hello World Generation (Matching Local Version)');
    console.log('='.repeat(70));
    console.log('');
    // Initialize the code generator
    let generator;
    try {
        generator = new DaytonaCodeGenerator();
        console.log('✅ Daytona Code Generator initialized successfully');
    }
    catch (error) {
        console.log('❌ Failed to initialize Daytona Code Generator');
        console.log(`💥 Error: ${error.message}`);
        console.log('\n🔧 Make sure DAYTONA_API_KEY is set in your .env file');
        return;
    }
    // Simple prompt that matches what would work locally
    const simplePrompt = `Create a simple NextJS hello world application. Just create a basic page that shows "Hello World" text. Use TypeScript and make it work with 'npm run dev'.`;
    console.log('📝 Simple Test Prompt:');
    console.log('-'.repeat(50));
    console.log(simplePrompt);
    console.log('');
    console.log('🚀 Starting simple NextJS generation in isolated Daytona sandbox...');
    console.log('⏳ This should complete quickly with maxTurns: 5...\n');
    const startTime = Date.now();
    try {
        const result = await generator.generateNextJSApp(simplePrompt);
        const duration = Math.round((Date.now() - startTime) / 1000);
        console.log('\n' + '='.repeat(70));
        console.log('🎯 SIMPLE GENERATION RESULTS');
        console.log('='.repeat(70));
        if (result.success) {
            console.log('🎉 SUCCESS! Simple NextJS app generated!');
            console.log('');
            console.log('📊 Results:');
            console.log(`🆔 Sandbox ID: ${result.sandboxId}`);
            console.log(`🔗 Preview URL: ${result.previewUrl}`);
            console.log(`🌐 Dashboard: ${result.dashboardUrl}`);
            console.log(`⏱️ Duration: ${duration} seconds`);
            console.log('');
            console.log('✅ Testing simplified approach:');
            console.log('  ✓ Using maxTurns: 5 (same as local version)');
            console.log('  ✓ Using simple system prompt (same as local)');
            console.log('  ✓ Using simple Hello World prompt');
            console.log('  ✓ Should complete without hitting maxTurns limit');
        }
        else {
            console.log('⚠️ SIMPLE GENERATION FAILED');
            console.log(`💥 Error: ${result.error}`);
            console.log('');
            if (result.sandboxId) {
                console.log(`🆔 Sandbox ID: ${result.sandboxId}`);
                if (result.previewUrl) {
                    console.log(`🔗 Preview URL: ${result.previewUrl}`);
                    console.log('💡 Check if any simple files were generated');
                }
                if (result.dashboardUrl) {
                    console.log(`🌐 Dashboard: ${result.dashboardUrl}`);
                }
            }
        }
        // Display logs for debugging
        if (result.logs && result.logs.length > 0) {
            console.log('');
            console.log('📋 Execution Logs:');
            console.log('-'.repeat(50));
            result.logs.forEach((log, index) => {
                console.log(`${(index + 1).toString().padStart(2)}. ${log}`);
            });
        }
    }
    catch (error) {
        const duration = Math.round((Date.now() - startTime) / 1000);
        console.log('\n❌ SIMPLE TEST FAILED');
        console.log('='.repeat(70));
        console.log(`💥 Error: ${error.message}`);
        console.log(`⏱️ Duration: ${duration} seconds`);
    }
    console.log('\n' + '='.repeat(70));
    console.log('🧪 Simple Test Complete');
    console.log('='.repeat(70));
}
// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
    console.error('💥 Unhandled Rejection at:', promise, 'reason:', reason);
    process.exit(1);
});
// Run the simple test
testSimpleNextJS().catch(console.error);
