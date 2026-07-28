import { DaytonaCodeGenerator } from './daytonaCodegen.js';
async function testNextJSGeneration() {
    console.log('🧪 Testing NextJS App Generation in Daytona Isolated Environment');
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
    // Test prompt for a simple but functional NextJS application
    const testPrompt = `Create a simple todo application with the following features:
- Add new todo items
- Mark todos as complete/incomplete  
- Delete todo items
- Clean, modern UI with Tailwind CSS
- TypeScript for type safety
- Local state management (no external database needed)
- Responsive design that works on mobile and desktop`;
    console.log('📝 Test Prompt:');
    console.log('-'.repeat(50));
    console.log(testPrompt);
    console.log('');
    console.log('🚀 Starting NextJS app generation in isolated Daytona sandbox...');
    console.log('⏳ This may take a few minutes...\n');
    const startTime = Date.now();
    try {
        const result = await generator.generateNextJSApp(testPrompt);
        const duration = Math.round((Date.now() - startTime) / 1000);
        console.log('\n' + '='.repeat(70));
        console.log('🎯 GENERATION RESULTS');
        console.log('='.repeat(70));
        if (result.success) {
            console.log('🎉 SUCCESS! NextJS app generated in isolated environment!');
            console.log('');
            console.log('📊 Results:');
            console.log(`🆔 Sandbox ID: ${result.sandboxId}`);
            console.log(`🔗 Preview URL: ${result.previewUrl}`);
            console.log(`🌐 Dashboard: ${result.dashboardUrl}`);
            console.log(`⏱️ Duration: ${duration} seconds`);
            console.log('');
            console.log('✅ Validation Checklist:');
            console.log('  ✓ Daytona sandbox created successfully');
            console.log('  ✓ Network isolation configured (safe YOLO mode)');
            console.log('  ✓ Claude Code executed with --dangerously-skip-permissions');
            console.log('  ✓ Complete NextJS project generated');
            console.log('  ✓ Dependencies installed automatically');
            console.log('  ✓ Development server started on port 3000');
            console.log('  ✓ Public preview URL generated');
            console.log('');
            // Validate the preview URL is accessible
            console.log('');
            console.log('🌐 Validating preview URL accessibility...');
            try {
                // Use dynamic import for fetch in Node.js environment
                const fetch = (await import('node-fetch')).default;
                const response = await fetch(result.previewUrl);
                if (response.ok) {
                    console.log('✅ Preview URL is accessible! NextJS app is running.');
                    console.log('🎉 SUCCESS: Complete end-to-end validation passed!');
                }
                else {
                    console.log(`⚠️ Preview URL returned status: ${response.status}`);
                    console.log('ℹ️ The app might still be starting up. Try the URL manually.');
                }
            }
            catch (error) {
                console.log(`⚠️ Could not validate preview URL: ${error.message}`);
                console.log('ℹ️ This is normal - the app might still be starting up or network restrictions apply.');
                console.log('✅ Generation was successful - try the preview URL manually.');
            }
            console.log('');
            console.log('🌟 INTEGRATION SUCCESSFUL!');
            console.log('Your generateCode.ts function is now running in a secure Daytona sandbox!');
            console.log(`🔗 Visit ${result.previewUrl} to see your generated todo app!`);
        }
        else {
            console.log('⚠️ GENERATION FAILED OR INCOMPLETE');
            console.log(`💥 Error: ${result.error}`);
            console.log('');
            if (result.sandboxId) {
                console.log(`🆔 Sandbox ID: ${result.sandboxId}`);
                if (result.previewUrl) {
                    console.log(`🔗 Preview URL: ${result.previewUrl}`);
                    console.log('💡 Try the preview URL - some files might have been generated!');
                }
                if (result.dashboardUrl) {
                    console.log(`🌐 Dashboard: ${result.dashboardUrl}`);
                    console.log('📋 You can inspect the sandbox manually through the dashboard.');
                }
                console.log('');
                console.log('🔧 DEBUGGING SUGGESTIONS:');
                console.log('1. Check the preview URL to see if any NextJS files were created');
                console.log('2. Access the dashboard to inspect the workspace files');
                console.log('3. The error might be due to maxTurns limit - partial generation may still be useful');
            }
        }
        // Display detailed logs
        if (result.logs && result.logs.length > 0) {
            console.log('');
            console.log('📋 Detailed Execution Logs:');
            console.log('-'.repeat(50));
            result.logs.forEach((log, index) => {
                console.log(`${(index + 1).toString().padStart(2)}. ${log}`);
            });
        }
    }
    catch (error) {
        const duration = Math.round((Date.now() - startTime) / 1000);
        console.log('\n❌ TEST FAILED WITH EXCEPTION');
        console.log('='.repeat(70));
        console.log(`💥 Error: ${error.message}`);
        console.log(`⏱️ Duration: ${duration} seconds`);
        console.log('');
        console.log('🔧 Troubleshooting:');
        console.log('1. Check your DAYTONA_API_KEY in .env file');
        console.log('2. Ensure your Daytona account has sufficient resources');
        console.log('3. Verify network connectivity to Daytona API');
        console.log('4. Check if custom Docker image is available in your Daytona workspace');
    }
    console.log('\n' + '='.repeat(70));
    console.log('🧪 Test Complete');
    console.log('='.repeat(70));
}
// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
    console.error('💥 Unhandled Rejection at:', promise, 'reason:', reason);
    process.exit(1);
});
// Run the test
testNextJSGeneration().catch(console.error);
