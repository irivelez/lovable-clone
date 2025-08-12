import { generateCodeWithClaude } from './generateCode.js';
async function testApiKey() {
    console.log('🔑 Testing API key configuration...\n');
    // Test with a simple prompt
    const prompt = 'Create a simple "Hello World" HTML page with a button that shows an alert when clicked.';
    try {
        console.log('📝 Testing with prompt:', prompt.substring(0, 50) + '...\n');
        const result = await generateCodeWithClaude(prompt);
        if (result.success) {
            console.log('✅ API key is working! Code generation successful.');
            console.log('\n📄 Generated output:');
            console.log(result.output.substring(0, 200) + '...');
            if (result.cost) {
                console.log(`\n💰 Cost: $${result.cost.toFixed(4)}`);
            }
        }
        else {
            console.log('❌ Code generation failed');
            console.log('Error:', result.error);
        }
    }
    catch (error) {
        console.error('💥 Test failed:', error);
    }
}
testApiKey();
