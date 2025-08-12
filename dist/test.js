import { generateCodeWithClaude } from './generateCode.js';
async function testTicTacToe() {
    console.log('🎮 Testing Claude Code SDK with Tic-Tac-Toe generation...\n');
    const prompt = `Create a complete tic-tac-toe game in HTML with CSS and JavaScript. 
The game should:
- Have a 3x3 grid
- Allow players to click to place X or O
- Alternate between X and O players
- Check for winners (horizontal, vertical, diagonal)
- Display the winner or draw
- Have a reset button
- Include nice styling

Please create this as a single HTML file called tictactoe.html with embedded CSS and JavaScript.`;
    try {
        console.log('📝 Prompt:', prompt.substring(0, 100) + '...\n');
        const result = await generateCodeWithClaude(prompt);
        if (result.success) {
            console.log('✅ Code generation successful!');
            console.log('\n📄 Output:');
            console.log(result.output);
            if (result.cost) {
                console.log(`\n💰 Cost: $${result.cost.toFixed(4)}`);
            }
            if (result.sessionId) {
                console.log(`📋 Session ID: ${result.sessionId}`);
            }
        }
        else {
            console.log('❌ Code generation failed');
            console.log('Error:', result.error);
            console.log('Output:', result.output);
        }
    }
    catch (error) {
        console.error('💥 Test failed:', error);
    }
}
testTicTacToe();
