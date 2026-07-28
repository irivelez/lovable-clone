import { ProperDaytonaCodeGenerator } from './properDaytonaCodegen.js';

async function testProperGeneration() {
  console.log('🧪 Testing PROPER Daytona Integration (SDK, not CLI)');
  console.log('='.repeat(65));
  console.log('');
  console.log('🎯 Approach: Use proven local SDK logic in official Node.js 20 container');
  console.log('');

  // Initialize the proper generator
  let generator: ProperDaytonaCodeGenerator;
  try {
    generator = new ProperDaytonaCodeGenerator();
    console.log('✅ Proper Daytona Code Generator initialized successfully');
  } catch (error: any) {
    console.log('❌ Failed to initialize Proper Generator');
    console.log(`💥 Error: ${error.message}`);
    console.log('\n🔧 Make sure DAYTONA_API_KEY is set in your .env file');
    return;
  }

  // Simple prompt (same as works locally)
  const properPrompt = `Create a simple NextJS hello world application. Make a basic page that shows "Hello World!" and ensure it can run with npm run dev.`;

  console.log('📝 Test Prompt:');
  console.log('-'.repeat(50));
  console.log(properPrompt);
  console.log('');
  
  console.log('🚀 Starting PROPER generation (SDK in Node.js 20 container)...');
  console.log('⏳ Using same logic that works locally...\n');

  const startTime = Date.now();
  
  try {
    const result = await generator.generateNextJSApp(properPrompt);
    const duration = Math.round((Date.now() - startTime) / 1000);
    
    console.log('\n' + '='.repeat(65));
    console.log('🎯 PROPER GENERATION RESULTS');
    console.log('='.repeat(65));
    
    if (result.success) {
      console.log('🎉 SUCCESS! Proper SDK approach worked!');
      console.log('');
      console.log('📊 Results:');
      console.log(`🆔 Sandbox ID: ${result.sandboxId}`);
      console.log(`🔗 Preview URL: ${result.previewUrl}`);
      console.log(`🌐 Dashboard: ${result.dashboardUrl}`);
      console.log(`⏱️ Duration: ${duration} seconds`);
      console.log('');
      
      console.log('✅ Proper approach advantages:');
      console.log('  ✓ Uses EXACT same SDK logic as local version');
      console.log('  ✓ Official Node.js 20 base image');
      console.log('  ✓ DEVCONTAINER=true environment');
      console.log('  ✓ maxTurns: 5 (same as local)');
      console.log('  ✓ No CLI complications');
      console.log('  ✓ Direct SDK execution');
      
      console.log('');
      console.log('🌟 PROPER INTEGRATION SUCCESSFUL!');
      console.log('Using proven local SDK logic in proper Node.js container!');
      console.log(`🔗 Visit ${result.previewUrl} to see your generated app!`);
      
    } else {
      console.log('⚠️ PROPER GENERATION FAILED');
      console.log(`💥 Error: ${result.error}`);
      console.log('');
      if (result.sandboxId) {
        console.log(`🆔 Sandbox ID: ${result.sandboxId}`);
        if (result.previewUrl) {
          console.log(`🔗 Preview URL: ${result.previewUrl}`);
          console.log('💡 Check if partial generation occurred');
        }
        if (result.dashboardUrl) {
          console.log(`🌐 Dashboard: ${result.dashboardUrl}`);
          console.log('📋 Inspect sandbox to see what was generated');
        }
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
    
  } catch (error: any) {
    const duration = Math.round((Date.now() - startTime) / 1000);
    console.log('\n❌ PROPER TEST FAILED');
    console.log('='.repeat(65));
    console.log(`💥 Error: ${error.message}`);
    console.log(`⏱️ Duration: ${duration} seconds`);
    console.log('');
    console.log('🔧 Troubleshooting:');
    console.log('1. Verify DAYTONA_API_KEY and ANTHROPIC_API_KEY are set');
    console.log('2. Check Daytona account has sufficient resources');
    console.log('3. Ensure network connectivity');
    console.log('4. Verify Node.js 20 image is available');
  }
  
  console.log('\n' + '='.repeat(65));
  console.log('🧪 Proper Test Complete');
  console.log('='.repeat(65));
}

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  console.error('💥 Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

// Run the proper test
testProperGeneration().catch(console.error);