# Daytona + Claude Code Integration Testing Guide

## Overview
This guide demonstrates how to run Claude Code SDK in isolated Daytona environments using safe YOLO mode (`--dangerously-skip-permissions`) with comprehensive security and network isolation.

## Setup Requirements

### 1. Environment Variables
Ensure your `.env` file contains:
```bash
DAYTONA_API_KEY=your_daytona_api_key_here
ANTHROPIC_API_KEY=your_anthropic_api_key_here
```

### 2. Docker Setup (Required)
1. **Install Docker** if not already installed
2. **Build the custom Claude Code image**:
   ```bash
   npm run build-docker
   ```

### 3. API Keys
- **Daytona API Key**: Get from https://app.daytona.io/settings/api-keys
- **Anthropic API Key**: Get from https://console.anthropic.com/

## Running the Tests

### Full Integration Test
```bash
npm run test-daytona
```

This will:
1. ✅ Create a secure Daytona sandbox with custom Docker image
2. ✅ Initialize network firewall for isolation
3. ✅ Run Claude Code in safe YOLO mode (`--dangerously-skip-permissions`)
4. ✅ Generate a complete NextJS todo application
5. ✅ Install dependencies and start development server
6. ✅ Provide public preview URL for immediate access

### Additional Commands
```bash
# List all active sandboxes
npm run test-daytona list

# Stop a specific sandbox
npm run test-daytona stop <sandbox-id>

# Show help
npm run test-daytona help
```

## Expected Test Results

### ✅ Successful Test Output:
```
🧪 Testing Daytona + Claude Code Integration with Safe YOLO Mode
🎯 Testing isolated NextJS generation with network security
======================================================================

✅ DaytonaManager initialized successfully

📝 Test Prompt: Create a simple NextJS todo app with TypeScript, Tailwind CSS...

🚀 Starting isolated code generation with network security...

📋 Detailed Execution Log:
--------------------------------------------------
01. 🚀 Creating Daytona sandbox with custom Claude Code image...
02. ⏳ Waiting for sandbox abc123 to be ready...
03. ✅ Sandbox abc123 started successfully
04. 🔒 Initializing network security...
05. ✅ Network isolation activated
06. 🤖 Running Claude Code SDK in safe YOLO mode...
07. Claude Code execution completed with exit code: 0
08. 📂 Generated files: package.json, next.config.js, pages/, etc.
09. 🎯 Found NextJS project in: .
10. 📦 Installing dependencies...
11. ✅ Dependencies installed successfully
12. 🚀 Starting dev server...
13. ⏳ Waiting for dev server to start...
14. 🌐 Preview URL: https://3000-sandbox-abc123.proxy.daytona.work

======================================================================
🎉 SUCCESS - Safe YOLO Mode Test Completed!
🆔 Sandbox ID: abc123
🌐 Public Preview URL: https://3000-sandbox-abc123.proxy.daytona.work
⏱️  Total Duration: 180 seconds

🔒 Security Features Validated:
   ✅ Network isolation with firewall
   ✅ Custom Docker container
   ✅ No local file system access
   ✅ YOLO mode (--dangerously-skip-permissions)

🎯 NextJS App Features:
   ✅ TypeScript configuration
   ✅ Tailwind CSS styling
   ✅ Todo CRUD functionality
   ✅ Local storage persistence
   ✅ Development server running

🔗 ACCESS YOUR GENERATED APP:
   https://3000-sandbox-abc123.proxy.daytona.work

ℹ️  The app is running in a completely isolated environment!
ℹ️  Claude Code ran with --dangerously-skip-permissions safely
```

## Security Features

### 🔒 Network Isolation
- **Firewall Rules**: Restrictive iptables blocking general internet access
- **Whitelisted Services**: Only Anthropic API, NPM registry, and essential GitHub access
- **No Data Exfiltration**: Prevents unauthorized network communication

### 🛡️ Container Security
- **Non-root User**: All operations run as unprivileged `developer` user
- **Resource Limits**: 1 vCPU, 1GB RAM, 3GiB disk per sandbox
- **Isolated Filesystem**: No access to host system files

### ⚡ Safe YOLO Mode
- **No Interruptions**: Claude runs with `--dangerously-skip-permissions`
- **Complete Isolation**: Risk mitigation through containerization
- **Automatic Cleanup**: Sandboxes auto-stop after 15 minutes

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Host System                              │
│  ┌─────────────────────────────────────────────────────┐   │
│  │              Daytona Sandbox                        │   │
│  │  ┌─────────────────────────────────────────────┐   │   │
│  │  │         Custom Docker Container             │   │   │
│  │  │                                            │   │   │
│  │  │  🔒 Network Firewall                       │   │   │
│  │  │  🤖 Claude Code SDK                        │   │   │
│  │  │  📦 NextJS App Generation                  │   │   │
│  │  │  🚀 Development Server (Port 3000)        │   │   │
│  │  │                                            │   │   │
│  │  └─────────────────────────────────────────────┘   │   │
│  │                                                     │   │
│  │  🌐 Public Preview URL                             │   │
│  │  https://3000-sandbox-{id}.proxy.daytona.work     │   │
│  └─────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

## Troubleshooting

### Common Issues

1. **Docker not installed**:
   ```bash
   # Install Docker Desktop or Docker Engine
   # Then rebuild the image
   npm run build-docker
   ```

2. **API key issues**:
   ```bash
   # Check your .env file
   cat .env | grep -E "(DAYTONA|ANTHROPIC)_API_KEY"
   
   # Verify keys are not expired
   ```

3. **Sandbox creation fails**:
   - Check Daytona dashboard: https://app.daytona.io
   - Verify account has sufficient credits
   - Try creating sandbox manually first

4. **Network connectivity issues**:
   - Ensure firewall allows outbound HTTPS (443)
   - Check corporate proxy settings
   - Verify DNS resolution

### Debug Mode
Add debugging to understand issues:
```typescript
// In src/daytonaIntegration.ts
console.log('Debug: API Key configured:', !!process.env.DAYTONA_API_KEY);
console.log('Debug: Anthropic Key configured:', !!process.env.ANTHROPIC_API_KEY);
```

## Next Steps

After successful testing:

1. **Integrate with Web Interface**: Replace local `generateCode.ts` with Daytona integration
2. **Production Deployment**: Set up automated Docker image builds
3. **Monitoring**: Add logging and metrics for sandbox usage
4. **Scaling**: Configure multiple sandbox pools for high availability

## Files Created

- `Dockerfile` - Custom Claude Code container with security
- `init-firewall.sh` - Network isolation script
- `src/daytonaIntegration.ts` - Main Daytona SDK integration
- `src/testDaytonaIntegration.ts` - Comprehensive test suite

## Success Criteria ✅

- [x] Sandbox creation with custom Docker image
- [x] Network security initialization
- [x] Claude Code execution without interruption
- [x] Complete NextJS application generation
- [x] Development server startup
- [x] Public preview URL access
- [x] Zero impact on local development environment
- [x] Security validation (firewall, isolation)

The integration successfully demonstrates safe YOLO mode for Claude Code in completely isolated Daytona environments!