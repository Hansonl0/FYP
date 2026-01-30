# Docker Sandbox Guide
## Secure Code Execution with Containerization

## Overview

This guide explains how to use Docker for secure, isolated code execution during auto-grading. Docker provides:

✅ **Isolation** - Student code runs in containers, protecting your system  
✅ **Resource Limits** - CPU, memory, and time constraints prevent abuse  
✅ **Reproducibility** - Same environment every time  
✅ **Security** - No access to host filesystem or network  

## Current Implementation Status

**Your grading sandbox currently runs DIRECTLY on the host machine.** This means:

❌ Student code has access to your filesystem  
❌ No resource limits (infinite loops = system hang)  
❌ Potential security vulnerabilities  
❌ Risk of malicious code execution  

## Should You Use Docker?

### ✅ YES - Use Docker if:
- Running in **production environment**
- Accepting submissions from **untrusted users**
- Need **strict resource limits**
- Want **maximum security**

### ⚠️ MAYBE - Skip Docker if:
- Only in **development/testing**
- Submissions from **trusted students only**
- Running on **Windows** (Docker Desktop overhead)
- Want **faster execution** (no container startup time)

## Two Approaches

### Approach 1: Docker for Entire Backend (Simple)
Run your entire backend in Docker (you already have this setup!)

**Pros:**
- Already configured in your `docker-compose.yml`
- Easy to deploy
- Backend service is isolated

**Cons:**
- Backend container can still be compromised by student code
- No per-execution isolation

### Approach 2: Docker per Grading Job (Secure)
Each grading job runs in its own temporary container

**Pros:**
- Maximum isolation
- Resource limits per job
- Containers destroyed after grading

**Cons:**
- More complex setup
- Slower execution (container startup)
- Requires Docker socket access

## Implementation: Approach 2 (Recommended for Production)

### Step 1: Create Grading Container Image

Create `grading-test-sandbox/Dockerfile.grading`:

```dockerfile
FROM node:18-alpine

# Install required runtimes
RUN apk add --no-cache \
    python3 \
    py3-pip \
    openjdk11-jdk \
    gcc \
    g++ \
    make

# Create non-root user for security
RUN addgroup -S grader && adduser -S grader -G grader

# Set working directory
WORKDIR /grading

# Copy grading sandbox
COPY grading-test-sandbox/ /grading/
COPY backend/src/services/auto-grading.service.ts /grading/

# Install Node.js dependencies
RUN npm install acorn acorn-walk

# Set user to non-root
USER grader

# Default command (will be overridden)
CMD ["node", "runner/enhanced-test-runner.js"]
```

Build the image:
```powershell
cd C:\Users\h\Desktop\FY\codespace-learning-platform
docker build -f grading-test-sandbox/Dockerfile.grading -t codespace-grading:latest .
```

### Step 2: Update Auto-Grading Service

Modify `backend/src/services/auto-grading.service.ts` to use Docker:

```typescript
import { spawn } from 'child_process';

export class AutoGradingService {
  
  /**
   * Run grading in isolated Docker container
   */
  private async runGradingInDocker(options: {
    referenceFile: string;
    submissionFile: string;
    testCases: any[];
    language: string;
  }): Promise<GradingResult> {
    
    const { referenceFile, submissionFile, testCases, language } = options;

    // Create temporary directory for this grading job
    const jobId = `grading-${Date.now()}`;
    const jobDir = path.join(os.tmpdir(), jobId);
    fs.mkdirSync(jobDir, { recursive: true });

    // Write files to job directory
    fs.copyFileSync(referenceFile, path.join(jobDir, 'reference.js'));
    fs.copyFileSync(submissionFile, path.join(jobDir, 'submission.js'));
    fs.writeFileSync(
      path.join(jobDir, 'testcases.json'), 
      JSON.stringify(testCases)
    );

    try {
      // Run Docker container with resource limits
      const result = await this.runDockerContainer({
        image: 'codespace-grading:latest',
        volumes: {
          [jobDir]: '/job'
        },
        limits: {
          memory: '512m',    // 512 MB RAM
          cpu: '1.0',        // 1 CPU core
          timeout: 60000     // 60 seconds
        },
        command: [
          'node',
          '/grading/runner/enhanced-test-runner.js',
          '--reference', '/job/reference.js',
          '--submission', '/job/submission.js',
          '--testcases', '/job/testcases.json',
          '--language', language
        ]
      });

      return JSON.parse(result.stdout);
    } finally {
      // Cleanup
      fs.rmSync(jobDir, { recursive: true, force: true });
    }
  }

  /**
   * Run Docker container and return output
   */
  private async runDockerContainer(config: {
    image: string;
    volumes: Record<string, string>;
    limits: {
      memory: string;
      cpu: string;
      timeout: number;
    };
    command: string[];
  }): Promise<{ stdout: string; stderr: string }> {
    
    return new Promise((resolve, reject) => {
      const dockerArgs = [
        'run',
        '--rm',                                  // Remove container after exit
        '--network', 'none',                     // No network access
        '--read-only',                           // Read-only filesystem
        '--memory', config.limits.memory,        // Memory limit
        '--cpus', config.limits.cpu,             // CPU limit
        '--user', 'grader',                      // Run as non-root
        '--security-opt', 'no-new-privileges',   // Prevent privilege escalation
        ...Object.entries(config.volumes).flatMap(([host, container]) => 
          ['-v', `${host}:${container}:ro`]     // Mount volumes as read-only
        ),
        config.image,
        ...config.command
      ];

      const docker = spawn('docker', dockerArgs);

      let stdout = '';
      let stderr = '';
      let timedOut = false;

      // Set timeout
      const timeout = setTimeout(() => {
        timedOut = true;
        docker.kill('SIGKILL');
        reject(new Error('Grading timeout exceeded'));
      }, config.limits.timeout);

      docker.stdout.on('data', (data) => {
        stdout += data.toString();
      });

      docker.stderr.on('data', (data) => {
        stderr += data.toString();
      });

      docker.on('close', (code) => {
        clearTimeout(timeout);
        
        if (timedOut) return;
        
        if (code === 0) {
          resolve({ stdout, stderr });
        } else {
          reject(new Error(`Docker container exited with code ${code}: ${stderr}`));
        }
      });

      docker.on('error', (error) => {
        clearTimeout(timeout);
        reject(error);
      });
    });
  }
}
```

### Step 3: Security Configuration

Add to `docker-compose.yml` for backend service:

```yaml
services:
  backend:
    # ... existing config
    volumes:
      - /var/run/docker.sock:/var/run/docker.sock  # Allow spawning containers
    environment:
      - ENABLE_DOCKER_GRADING=true
```

**⚠️ Security Note:** Mounting Docker socket gives backend **full Docker access**. Use with caution!

Safer alternative - Use Docker API over TCP with TLS authentication.

### Step 4: Resource Limits Configuration

Create `backend/.env.grading`:

```env
# Docker grading configuration
DOCKER_GRADING_ENABLED=true
DOCKER_GRADING_IMAGE=codespace-grading:latest

# Resource limits
GRADING_MEMORY_LIMIT=512m
GRADING_CPU_LIMIT=1.0
GRADING_TIMEOUT_MS=60000

# Security
GRADING_NETWORK_ACCESS=false
GRADING_READ_ONLY_FS=true
```

## Alternative: VM.js (Node.js Sandbox)

If Docker is too heavy, use **vm2** or **isolated-vm** for Node.js sandboxing:

### Install vm2:
```bash
npm install vm2
```

### Update grading runner:

```typescript
import { VM } from 'vm2';

function runStudentCodeSandboxed(code: string, testInput: any): any {
  const vm = new VM({
    timeout: 5000,              // 5 second timeout
    sandbox: {                  // Provide test input
      input: testInput
    },
    eval: false,                // Disable eval
    wasm: false,                // Disable WebAssembly
    fixAsync: true              // Fix async/await
  });

  try {
    const result = vm.run(code);
    return result;
  } catch (error) {
    throw new Error(`Sandbox error: ${error.message}`);
  }
}
```

**Pros:**
- No Docker required
- Much faster execution
- Works on Windows without Docker Desktop

**Cons:**
- Only works for JavaScript/TypeScript
- Less secure than Docker
- No multi-language support

## Recommendation for Your Project

### For Development/Testing (Now):
✅ **Skip Docker** - Use direct execution  
✅ Faster iteration  
✅ Easier debugging  
✅ Works on Windows

### For Production/Demo (Later):
✅ **Use Docker Approach 1** (entire backend in Docker)  
✅ You already have this setup!  
✅ Good enough for trusted student submissions  
✅ Easy to deploy

### For Future/Scale:
✅ **Migrate to Approach 2** (Docker per job)  
✅ Maximum security  
✅ Handle untrusted code  
✅ Scalable architecture

## Testing Docker Sandbox

Create `test-docker-grading.js`:

```javascript
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

// Test 1: Run simple JavaScript in Docker
async function testDockerGrading() {
  const jobDir = path.join(__dirname, 'test-job');
  fs.mkdirSync(jobDir, { recursive: true });

  // Create test files
  fs.writeFileSync(
    path.join(jobDir, 'reference.js'),
    'module.exports = function max(a, b) { return a > b ? a : b; }'
  );

  fs.writeFileSync(
    path.join(jobDir, 'submission.js'),
    'module.exports = function max(a, b) { return a >= b ? a : b; }' // Bug!
  );

  fs.writeFileSync(
    path.join(jobDir, 'testcases.json'),
    JSON.stringify([
      { input: [5, 3] },
      { input: [1, 9] },
      { input: [3, 3] }  // This will fail
    ])
  );

  // Run in Docker
  const docker = spawn('docker', [
    'run',
    '--rm',
    '--memory', '256m',
    '--cpus', '0.5',
    '--network', 'none',
    '-v', `${jobDir}:/job:ro`,
    'codespace-grading:latest',
    'node', '/grading/runner/enhanced-test-runner.js',
    '--reference', '/job/reference.js',
    '--submission', '/job/submission.js',
    '--testcases', '/job/testcases.json'
  ]);

  docker.stdout.on('data', (data) => {
    console.log('Result:', data.toString());
  });

  docker.stderr.on('data', (data) => {
    console.error('Error:', data.toString());
  });

  docker.on('close', (code) => {
    console.log(`Docker exited with code ${code}`);
    fs.rmSync(jobDir, { recursive: true, force: true });
  });
}

testDockerGrading();
```

Run:
```bash
node test-docker-grading.js
```

## Summary

| Approach | Security | Performance | Complexity | Recommendation |
|----------|----------|-------------|------------|----------------|
| **No Isolation** | ❌ Low | ✅ Fast | ✅ Simple | Development only |
| **VM.js** | ⚠️ Medium | ✅ Fast | ⚠️ Medium | JS-only projects |
| **Docker (Backend)** | ⚠️ Medium | ✅ Fast | ✅ Simple | Your current setup |
| **Docker (Per Job)** | ✅ High | ⚠️ Slower | ❌ Complex | Production ready |

**For your demo:** Stick with direct execution or Docker Backend approach. It's sufficient for academic projects with trusted students.

**For production:** Implement Docker per-job approach for maximum security.
