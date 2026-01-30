/**
 * Enhanced Java Runner
 * Handles compilation, execution, and cleanup automatically
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');

/**
 * Extract class name from Java file
 */
function extractClassName(javaCode) {
  // Match: public class ClassName or class ClassName
  const match = javaCode.match(/(?:public\s+)?class\s+(\w+)/);
  return match ? match[1] : null;
}

/**
 * Check if class has main method
 */
function hasMainMethod(javaCode) {
  return /public\s+static\s+void\s+main\s*\(\s*String\s*\[\s*\]\s*\w+\s*\)/.test(javaCode);
}

/**
 * Extract package name from Java file
 */
function extractPackageName(javaCode) {
  const match = javaCode.match(/package\s+([\w.]+)\s*;/);
  return match ? match[1] : null;
}

/**
 * Compile Java file
 */
function compileJava(javaFilePath, options = {}) {
  const { 
    outputDir = null,
    classpath = null,
    verbose = false 
  } = options;
  
  try {
    const dir = path.dirname(javaFilePath);
    const filename = path.basename(javaFilePath);
    
    // Build javac command
    let command = `javac`;
    
    if (outputDir) {
      command += ` -d "${outputDir}"`;
    }
    
    if (classpath) {
      command += ` -cp "${classpath}"`;
    }
    
    command += ` "${javaFilePath}"`;
    
    if (verbose) {
      console.log(`Compiling: ${command}`);
    }
    
    const output = execSync(command, {
      cwd: dir,
      encoding: 'utf8',
      stdio: ['pipe', 'pipe', 'pipe']
    });
    
    return {
      success: true,
      output: output || 'Compilation successful',
      error: null
    };
    
  } catch (error) {
    return {
      success: false,
      output: null,
      error: error.stderr || error.message
    };
  }
}

/**
 * Execute compiled Java class
 */
function executeJava(className, args = [], options = {}) {
  const {
    classpath = '.',
    timeout = 5000,
    workingDir = null
  } = options;
  
  try {
    // Build java command
    let command = `java -cp "${classpath}" ${className}`;
    
    // Add arguments
    if (args.length > 0) {
      const argsStr = args.map(arg => {
        if (typeof arg === 'object') {
          return Object.values(arg).join(' ');
        }
        return String(arg);
      }).join(' ');
      command += ` ${argsStr}`;
    }
    
    const output = execSync(command, {
      timeout,
      encoding: 'utf8',
      cwd: workingDir || '.',
      stdio: ['pipe', 'pipe', 'pipe']
    });
    
    return {
      success: true,
      output: output.trim(),
      error: null
    };
    
  } catch (error) {
    return {
      success: false,
      output: null,
      error: error.stderr || error.message
    };
  }
}

/**
 * Compile and execute Java code in one step
 */
function compileAndExecuteJava(javaFilePath, testInput, options = {}) {
  const code = fs.readFileSync(javaFilePath, 'utf8');
  
  // Extract class information
  const className = extractClassName(code);
  if (!className) {
    return {
      success: false,
      error: 'Could not extract class name from Java file'
    };
  }
  
  if (!hasMainMethod(code)) {
    return {
      success: false,
      error: `Class ${className} does not have a main method`
    };
  }
  
  // Create temporary directory for compilation
  const tempDir = options.tempDir || path.join(os.tmpdir(), `java-grading-${Date.now()}`);
  if (!fs.existsSync(tempDir)) {
    fs.mkdirSync(tempDir, { recursive: true });
  }
  
  try {
    const dir = path.dirname(javaFilePath);
    const packageName = extractPackageName(code);
    
    // Compile
    const compileResult = compileJava(javaFilePath, {
      outputDir: tempDir,
      verbose: options.verbose
    });
    
    if (!compileResult.success) {
      return {
        success: false,
        compilationError: true,
        error: compileResult.error,
        phase: 'compilation'
      };
    }
    
    // Determine full class name (with package if present)
    const fullClassName = packageName ? `${packageName}.${className}` : className;
    
    // Execute
    const executeResult = executeJava(fullClassName, [testInput], {
      classpath: tempDir,
      timeout: options.timeout || 5000,
      workingDir: tempDir
    });
    
    return {
      success: executeResult.success,
      output: executeResult.output,
      error: executeResult.error,
      compilationError: false,
      className,
      packageName,
      phase: executeResult.success ? 'execution-success' : 'execution-error'
    };
    
  } finally {
    // Cleanup
    if (options.cleanup !== false) {
      try {
        // Remove .class files
        const files = fs.readdirSync(tempDir);
        files.forEach(file => {
          if (file.endsWith('.class')) {
            fs.unlinkSync(path.join(tempDir, file));
          }
        });
        
        // Try to remove temp directory if empty
        try {
          fs.rmdirSync(tempDir);
        } catch (e) {
          // Directory not empty, that's ok
        }
      } catch (cleanupError) {
        if (options.verbose) {
          console.warn('Cleanup warning:', cleanupError.message);
        }
      }
    }
  }
}

/**
 * Test Java code with multiple inputs
 */
async function testJavaCode(referenceFile, submissionFile, testCases, options = {}) {
  const results = {
    totalTests: 0,
    passedTests: 0,
    failedTests: 0,
    results: [],
    compilationErrors: [],
    success: true
  };
  
  // Pre-compile both files to check for compilation errors
  const refCode = fs.readFileSync(referenceFile, 'utf8');
  const subCode = fs.readFileSync(submissionFile, 'utf8');
  
  const refClassName = extractClassName(refCode);
  const subClassName = extractClassName(subCode);
  
  if (!refClassName || !subClassName) {
    return {
      ...results,
      success: false,
      error: 'Could not extract class names'
    };
  }
  
  // Test each input
  for (const testCase of testCases) {
    results.totalTests++;
    
    const refResult = compileAndExecuteJava(referenceFile, testCase, {
      ...options,
      tempDir: path.join(os.tmpdir(), `java-ref-${Date.now()}`)
    });
    
    const subResult = compileAndExecuteJava(submissionFile, testCase, {
      ...options,
      tempDir: path.join(os.tmpdir(), `java-sub-${Date.now()}`)
    });
    
    // Check for compilation errors
    if (subResult.compilationError) {
      results.compilationErrors.push({
        testCase,
        error: subResult.error
      });
      results.failedTests++;
      results.results.push({
        testCase,
        passed: false,
        expected: refResult.output,
        actual: null,
        error: subResult.error,
        compilationError: true
      });
      continue;
    }
    
    // Compare outputs
    const passed = refResult.success && 
                   subResult.success && 
                   refResult.output === subResult.output;
    
    if (passed) {
      results.passedTests++;
    } else {
      results.failedTests++;
    }
    
    results.results.push({
      testCase,
      passed,
      expected: refResult.output,
      actual: subResult.output,
      refError: refResult.error,
      subError: subResult.error,
      compilationError: false
    });
  }
  
  results.passPercentage = results.totalTests > 0 
    ? Math.round((results.passedTests / results.totalTests) * 100)
    : 0;
  
  return results;
}

/**
 * Generate Java wrapper for testing functions
 */
function generateJavaWrapper(functionSignature, testInputs) {
  // Parse function signature: e.g., "int max(int a, int b)"
  const match = functionSignature.match(/(\w+)\s+(\w+)\s*\((.*)\)/);
  if (!match) {
    throw new Error('Invalid function signature');
  }
  
  const [, returnType, functionName, params] = match;
  const paramList = params.split(',').map(p => p.trim());
  
  // Generate test harness
  return `
public class TestHarness {
    public static void main(String[] args) {
        ${functionName}(${paramList.map((_, i) => `args[${i}]`).join(', ')});
    }
    
    // Student's function will be here
}
  `.trim();
}

module.exports = {
  extractClassName,
  hasMainMethod,
  extractPackageName,
  compileJava,
  executeJava,
  compileAndExecuteJava,
  testJavaCode,
  generateJavaWrapper
};
