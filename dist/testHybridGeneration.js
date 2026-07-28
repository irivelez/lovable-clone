import { HybridDaytonaCodeGenerator } from './hybridDaytonaCodegen.js';
async function testHybridGeneration() {
    console.log('🧪 Testing Hybrid NextJS Generation (Local + Daytona)');
    console.log('='.repeat(70));
    console.log('');
    console.log('🔄 Approach: Generate locally → Transfer to sandbox → Deploy');
    console.log('');
    // Initialize the hybrid generator
    let generator;
    try {
        generator = new HybridDaytonaCodeGenerator();
        console.log('✅ Hybrid Daytona Code Generator initialized successfully');
    }
    catch (error) {
        console.log('❌ Failed to initialize Hybrid Generator');
        console.log(`💥 Error: ${error.message}`);
        console.log('\n🔧 Make sure DAYTONA_API_KEY is set in your .env file');
        return;
    }
    // Simple prompt that we know works locally
    const hybridPrompt = `Create a simple NextJS hello world application with:
- A single page showing "Hello World from Daytona!"
- TypeScript
- Basic styling
- Should work with 'npm run dev'
Just create the essential files needed.`;
    console.log('📝 Hybrid Test Prompt:');
    console.log('-'.repeat(50));
    console.log(hybridPrompt);
    console.log('');
    console.log('🚀 Starting hybrid generation process...');
    console.log('⏳ Step 1: Generating locally using proven generateCode.ts...\n');
    const startTime = Date.now();
    try {
        const result = await generator.generateNextJSApp(hybridPrompt);
        const duration = Math.round((Date.now() - startTime) / 1000);
        console.log('\n' + '='.repeat(70));
        console.log('🎯 HYBRID GENERATION RESULTS');
        console.log('='.repeat(70));
        if (result.success) {
            console.log('🎉 SUCCESS! Hybrid approach completed successfully!');
            console.log('');
            console.log('📊 Results:');
            console.log(`🆔 Sandbox ID: ${result.sandboxId}`);
            console.log(`🔗 Preview URL: ${result.previewUrl}`);
            console.log(`🌐 Dashboard: ${result.dashboardUrl}`);
            console.log(`⏱️ Duration: ${duration} seconds`);
            if (result.localFiles) {
                console.log(`📁 Files transferred: ${result.localFiles.length}`);
                console.log('');
                console.log('📂 File list:');
                result.localFiles.slice(0, 10).forEach(file => {
                    console.log(`  - ${file}`);
                });
                if (result.localFiles.length > 10) {
                    console.log(`  ... and ${result.localFiles.length - 10} more files`);
                }
            }
            console.log('');
            console.log('✅ Hybrid approach advantages:');
            console.log('  ✓ Uses proven working local generateCode.ts');
            console.log('  ✓ No maxTurns or environment issues');
            console.log('  ✓ Clean separation of generation vs execution');
            console.log('  ✓ Reliable file transfer mechanism');
            console.log('  ✓ Full NextJS app in isolated Daytona environment');
        }
        else {
            console.log('⚠️ HYBRID GENERATION INCOMPLETE');
            console.log(`💥 Error: ${result.error}`);
            console.log('');
            if (result.sandboxId) {
                console.log(`🆔 Sandbox ID: ${result.sandboxId}`);
                if (result.previewUrl) {
                    console.log(`🔗 Preview URL: ${result.previewUrl}`);
                    console.log('💡 Sandbox created - check if any files were transferred');
                }
                if (result.dashboardUrl) {
                    console.log(`🌐 Dashboard: ${result.dashboardUrl}`);
                }
                console.log('');
                console.log('🔧 DEBUGGING: Check local directory for generated files');
                console.log('The hybrid approach may have generated files locally even if transfer failed');
            }
        }
        // Display detailed logs
        if (result.logs && result.logs.length > 0) {
            console.log('');
            console.log('📋 Detailed Process Logs:');
            console.log('-'.repeat(50));
            result.logs.forEach((log, index) => {
                console.log(`${(index + 1).toString().padStart(2)}. ${log}`);
            });
        }
    }
    catch (error) {
        const duration = Math.round((Date.now() - startTime) / 1000);
        console.log('\n❌ HYBRID TEST FAILED');
        console.log('='.repeat(70));
        console.log(`💥 Error: ${error.message}`);
        console.log(`⏱️ Duration: ${duration} seconds`);
        console.log('');
        console.log('🔧 Troubleshooting:');
        console.log('1. Check that local generateCode.ts works: npm run test:api');
        console.log('2. Verify DAYTONA_API_KEY is set correctly');
        console.log('3. Ensure sufficient Daytona account resources');
    }
    console.log('\n' + '='.repeat(70));
    console.log('🧪 Hybrid Test Complete');
    console.log('='.repeat(70));
}
// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
    console.error('💥 Unhandled Rejection at:', promise, 'reason:', reason);
    process.exit(1);
});
// Run the hybrid test
testHybridGeneration().catch(console.error);
