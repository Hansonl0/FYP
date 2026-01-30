/**
 * Java Code Analyzer
 * Uses regex-based parsing to detect code patterns
 * Note: For production, consider using a proper Java parser like JavaParser
 */

const fs = require('fs');

function analyzeCode(filePath) {
  try {
    const code = fs.readFileSync(filePath, 'utf8');
    
    const metrics = {
      // Loop detection
      hasForLoop: false,
      hasWhileLoop: false,
      hasDoWhileLoop: false,
      hasEnhancedForLoop: false,
      
      // Conditional detection
      hasIfStatement: false,
      hasSwitchCase: false,
      hasTernary: false,
      
      // Function/Method detection
      hasMethod: false,
      hasStaticMethod: false,
      hasPrivateMethod: false,
      hasPublicMethod: false,
      
      // OOP detection
      hasClass: false,
      hasInterface: false,
      hasAbstractClass: false,
      hasConstructor: false,
      hasInheritance: false,
      hasImplements: false,
      
      // Java-specific
      usesArrayList: false,
      usesHashMap: false,
      usesStreams: false,
      usesLambda: false,
      usesAnnotations: false,
      usesExceptionHandling: false,
      usesGenerics: false,
      
      // Complexity metrics
      complexity: 1,
      numMethods: 0,
      numClasses: 0,
      numLoops: 0,
      numConditionals: 0,
      
      // LOC
      loc: code.split('\n').filter(line => {
        const trimmed = line.trim();
        return trimmed && !trimmed.startsWith('//') && !trimmed.startsWith('/*') && !trimmed.startsWith('*');
      }).length
    };
    
    // Loop detection
    if (/\bfor\s*\(/.test(code)) {
      metrics.hasForLoop = true;
      metrics.numLoops += (code.match(/\bfor\s*\(/g) || []).length;
      metrics.complexity += metrics.numLoops;
    }
    
    if (/\bfor\s*\([^:]+:\s*[^)]+\)/.test(code)) {
      metrics.hasEnhancedForLoop = true;
    }
    
    if (/\bwhile\s*\(/.test(code)) {
      metrics.hasWhileLoop = true;
      const whileCount = (code.match(/\bwhile\s*\(/g) || []).length;
      metrics.numLoops += whileCount;
      metrics.complexity += whileCount;
    }
    
    if (/\bdo\s*\{[\s\S]*?\}\s*while\s*\(/.test(code)) {
      metrics.hasDoWhileLoop = true;
      metrics.hasWhileLoop = true;
    }
    
    // Conditional detection
    if (/\bif\s*\(/.test(code)) {
      metrics.hasIfStatement = true;
      const ifCount = (code.match(/\bif\s*\(/g) || []).length;
      metrics.numConditionals += ifCount;
      metrics.complexity += ifCount;
    }
    
    if (/\bswitch\s*\(/.test(code)) {
      metrics.hasSwitchCase = true;
      const switchCount = (code.match(/\bswitch\s*\(/g) || []).length;
      metrics.numConditionals += switchCount;
      metrics.complexity += switchCount;
    }
    
    if (/\?[^:]+:/.test(code)) {
      metrics.hasTernary = true;
      metrics.complexity += (code.match(/\?[^:]+:/g) || []).length;
    }
    
    // Method detection
    const methodRegex = /(public|private|protected)?\s*(static)?\s*\w+\s+\w+\s*\([^)]*\)\s*\{/g;
    const methods = code.match(methodRegex) || [];
    
    if (methods.length > 0) {
      metrics.hasMethod = true;
      metrics.numMethods = methods.length;
      
      methods.forEach(method => {
        if (/\bstatic\b/.test(method)) metrics.hasStaticMethod = true;
        if (/\bprivate\b/.test(method)) metrics.hasPrivateMethod = true;
        if (/\bpublic\b/.test(method)) metrics.hasPublicMethod = true;
      });
    }
    
    // Class detection
    if (/\bclass\s+\w+/.test(code)) {
      metrics.hasClass = true;
      metrics.numClasses = (code.match(/\bclass\s+\w+/g) || []).length;
    }
    
    if (/\babstract\s+class\s+\w+/.test(code)) {
      metrics.hasAbstractClass = true;
    }
    
    if (/\binterface\s+\w+/.test(code)) {
      metrics.hasInterface = true;
    }
    
    // Constructor detection (class name followed by method-like syntax)
    const constructorRegex = /\b([A-Z]\w+)\s*\([^)]*\)\s*\{/g;
    if (constructorRegex.test(code)) {
      metrics.hasConstructor = true;
    }
    
    // Inheritance
    if (/\bextends\s+\w+/.test(code)) {
      metrics.hasInheritance = true;
    }
    
    if (/\bimplements\s+\w+/.test(code)) {
      metrics.hasImplements = true;
    }
    
    // Java-specific features
    if (/\bArrayList\b/.test(code)) {
      metrics.usesArrayList = true;
    }
    
    if (/\bHashMap\b/.test(code)) {
      metrics.usesHashMap = true;
    }
    
    if (/\.stream\(\)/.test(code)) {
      metrics.usesStreams = true;
    }
    
    if (/->/.test(code)) {
      metrics.usesLambda = true;
    }
    
    if (/@\w+/.test(code)) {
      metrics.usesAnnotations = true;
    }
    
    if (/\btry\s*\{[\s\S]*?\}\s*catch\s*\(/.test(code)) {
      metrics.usesExceptionHandling = true;
    }
    
    if (/<\w+>/.test(code)) {
      metrics.usesGenerics = true;
    }
    
    return {
      success: true,
      filePath,
      metrics
    };
    
  } catch (error) {
    return {
      success: false,
      filePath,
      error: error.message
    };
  }
}

// CLI usage
if (require.main === module) {
  const filePath = process.argv[2];
  
  if (!filePath) {
    console.error('Usage: node java-analyzer.js <file.java>');
    process.exit(1);
  }
  
  const result = analyzeCode(filePath);
  console.log(JSON.stringify(result, null, 2));
}

module.exports = { analyzeCode };
