# Multi-Language Support 🌐

The grading engine now supports **JavaScript, Python, and Java**!

## Supported Languages

| Language | File Extension | Analyzer | Test Runner | Status |
|----------|---------------|----------|-------------|--------|
| JavaScript | `.js` | ✅ AST (acorn) | ✅ Node.js | Working |
| Python | `.py` | ✅ AST (ast module) | ✅ subprocess | Working |
| Java | `.java` | ✅ Regex-based | ✅ javac + java | Working |

## Quick Test

```bash
# Test Python submission
node scripts/test-grading-multi.js test-repos/python-submission-perfect/main.py test-rubrics/loops-assignment.json

# Test Java submission
node scripts/test-grading-multi.js test-repos/java-submission-perfect/Main.java test-rubrics/loops-assignment.json

# Test JavaScript submission (works with original script too)
node scripts/test-grading-multi.js test-repos/submission-1-perfect/index.js test-rubrics/loops-assignment.json
```

## Prerequisites

### Python
- **Required:** Python 3.x installed and available in PATH
- **Test:** `python --version`

### Java
- **Required:** JDK installed and available in PATH
- **Test:** `javac -version` and `java -version`

### JavaScript
- **Required:** Node.js (already installed for this project)
- **Test:** `node --version`

## Language Detection

The grading engine automatically detects the language based on file extension:
- `.js` → JavaScript
- `.py` → Python
- `.java` → Java

## Code Analyzers

### JavaScript Analyzer
**File:** `analyzer/javascript-analyzer.js`

**Uses:** `acorn` library for AST parsing

**Detects:**
- Loops: for, while, do-while, for-of, for-in, forEach
- Conditionals: if, switch, ternary
- Functions: function declarations, arrow functions, async
- Classes: class declarations, inheritance
- ES6+: destructuring, spread, template literals, promises
- Array methods: map, filter, reduce, etc.

### Python Analyzer
**File:** `analyzer/python-analyzer.py`

**Uses:** Built-in `ast` module

**Detects:**
- Loops: for, while, list comprehensions
- Conditionals: if, ternary (IfExp)
- Functions: def, lambda, async def
- Classes: class declarations, __init__, inheritance
- Python-specific: decorators, generators, context managers, exception handling
- Comprehensions: list, dict, set
- Methods: list methods, dict methods

### Java Analyzer
**File:** `analyzer/java-analyzer.js`

**Uses:** Regex-based pattern matching (lightweight)

**Detects:**
- Loops: for, while, do-while, enhanced for
- Conditionals: if, switch, ternary
- Methods: public, private, static methods
- Classes: class, abstract class, interface, inheritance, implements
- Java-specific: ArrayList, HashMap, streams, lambdas, annotations, generics

**Note:** For production use with complex Java code, consider integrating a proper Java parser.

## Test Runners

### JavaScript Test Runner
**File:** `runner/test-runner-js.js`

- Spawns `node` process
- Captures stdout/stderr
- 5-second timeout
- Compares output with expected results

### Python Test Runner
**File:** `runner/test-runner-py.py`

- Spawns `python` process
- Captures stdout/stderr
- 5-second timeout
- Compares output with expected results

### Java Test Runner
**File:** `runner/test-runner-java.js`

- Step 1: Compile with `javac`
- Step 2: Run with `java`
- Captures stdout/stderr
- 5-second timeout
- Automatically cleans up `.class` files

## CODE_ANALYSIS Requirements

### Common Requirements (All Languages)

| Requirement | JavaScript | Python | Java |
|------------|-----------|---------|------|
| `MUST_USE_FOR_LOOP` | ✅ | ✅ | ✅ |
| `MUST_USE_WHILE_LOOP` | ✅ | ✅ | ✅ |
| `MUST_USE_IF_STATEMENT` | ✅ | ✅ | ✅ |
| `MUST_USE_SWITCH_CASE` | ✅ | ❌ | ✅ |
| `MUST_USE_FUNCTION` | ✅ (function/arrow) | ✅ (def/lambda) | ✅ (method) |
| `MUST_USE_CLASS` | ✅ | ✅ | ✅ |
| `MIN_LOOPS` | ✅ | ✅ | ✅ |
| `MIN_FUNCTIONS` | ✅ | ✅ | ✅ (methods) |
| `MAX_COMPLEXITY` | ✅ | ✅ | ✅ |

### Language-Specific Requirements

**Python Only:**
- `MUST_USE_LIST_COMPREHENSION`
- `MUST_USE_LAMBDA`
- `MUST_USE_DECORATOR`
- `MUST_USE_GENERATOR`
- `MUST_USE_CONTEXT_MANAGER`
- `MUST_USE_EXCEPTION_HANDLING`

**Java Only:**
- `MUST_USE_ARRAY_LIST`
- `MUST_USE_HASH_MAP`
- `MUST_USE_STREAM`
- `MUST_USE_LAMBDA`
- `MUST_USE_INTERFACE`
- `MUST_USE_INHERITANCE`

**JavaScript Only:**
- `MUST_USE_ARROW_FUNCTION`
- `MUST_USE_ASYNC_AWAIT`
- `MUST_USE_DESTRUCTURING`
- `MUST_USE_ARRAY_METHOD` (with specific method)

## Sample Submissions

### JavaScript
```javascript
// test-repos/submission-1-perfect/index.js
function sumNumbers(n) {
  let sum = 0;
  for (let i = 1; i <= n; i++) {
    sum += i;
  }
  return sum;
}
```

### Python
```python
# test-repos/python-submission-perfect/main.py
def sum_numbers(n):
    total = 0
    for i in range(1, n + 1):
        total += i
    return total
```

### Java
```java
// test-repos/java-submission-perfect/Main.java
public static int sumNumbers(int n) {
    int total = 0;
    for (int i = 1; i <= n; i++) {
        total += i;
    }
    return total;
}
```

## Output Example

```
================================================================================
MULTI-LANGUAGE GRADING ENGINE TEST
================================================================================

📝 Language: PYTHON
📄 File: main.py

📊 Step 1: Analyzing code...
✅ Code analysis complete
   - Lines of code: 35
   - Functions/Methods: 3
   - Loops: 3
   - Complexity: 6

🧪 Step 2: Running test cases...
✅ Tests complete
   - Passed: 1/1
   - Pass rate: 100%

📋 Step 3: Processing rubrics...
✅ Rubrics processed

🎯 Step 4: Calculating final score...
✅ Score calculated

================================================================================
GRADING RESULTS
================================================================================

📝 Assignment: Loop Practice Assignment
🔤 Language: PYTHON
⏱️  Execution Time: 245ms

✅ Basic Functionality (OUTPUT_MATCH)
   Score: 60/60 (100%)
   Weight: 60%
   Weighted Contribution: 60%
   Feedback: Passed 1/1 test cases

✅ Loop Usage (CODE_ANALYSIS)
   Score: 40/40 (100%)
   Weight: 40%
   Weighted Contribution: 40%
   Feedback: Met 2/2 code requirements

🎓 Grade: A+
📊 Score: 100/100
📈 Percentage: 100%
```

## Rubric Processor Updates

The rubric processor automatically handles language differences:

**For loops:**
- JavaScript: `for`, `for...of`, `for...in`, `forEach`
- Python: `for` (includes range)
- Java: `for`, enhanced `for` (for-each)

**All detected as `hasForLoop: true`**

**Functions:**
- JavaScript: `hasFunctionDeclaration` or `hasArrowFunction`
- Python: `hasFunctionDef` or `hasLambda`
- Java: `hasMethod`

**Classes:**
- All languages: `hasClass: true`

## Testing Multi-Language

### Test Python Analyzer Directly
```bash
python analyzer/python-analyzer.py test-repos/python-submission-perfect/main.py
```

### Test Java Analyzer Directly
```bash
node analyzer/java-analyzer.js test-repos/java-submission-perfect/Main.java
```

### Test Python Runner Directly
```bash
python runner/test-runner-py.py test-repos/python-submission-perfect/main.py test-rubrics/loops-assignment.json
```

### Test Java Runner Directly
```bash
node runner/test-runner-java.js test-repos/java-submission-perfect/Main.java test-rubrics/loops-assignment.json
```

## Troubleshooting

### Python Issues

**Error:** `python: command not found`
- **Solution:** Install Python 3.x and add to PATH
- **Windows:** Download from python.org
- **Mac:** `brew install python3`
- **Linux:** `sudo apt-get install python3`

### Java Issues

**Error:** `javac: command not found`
- **Solution:** Install JDK and add to PATH
- **Download:** https://www.oracle.com/java/technologies/downloads/
- **Set JAVA_HOME** environment variable

**Error:** Compilation failed
- Check Java syntax errors in submission
- Ensure class name matches filename

### General Issues

**Error:** Timeout (5 seconds)
- Code has infinite loop
- Code is too slow
- Increase timeout in test runner if needed

**Error:** Wrong output format
- Check that output exactly matches expected (including whitespace)
- Use `.strip()` or `.trim()` to remove trailing newlines

## Integration Notes

When integrating into the main platform:

1. **Language Detection:** Use file extension to determine language
2. **Analyzer Selection:** Route to correct analyzer based on language
3. **Test Runner Selection:** Route to correct test runner
4. **Rubric Processing:** Works the same for all languages
5. **Requirements:** Some requirements are language-specific (document in UI)

## Future Enhancements

- [ ] C/C++ support
- [ ] Go support
- [ ] Rust support
- [ ] TypeScript support (currently treated as JS)
- [ ] Better Java parser (JavaParser library)
- [ ] Python type checking (mypy)
- [ ] Java style checking (Checkstyle)
- [ ] ESLint integration for JavaScript

## Performance

Typical execution times:
- **JavaScript:** 100-150ms
- **Python:** 200-300ms (spawning Python interpreter)
- **Java:** 300-500ms (compilation + execution)

Optimization tips:
- Cache compiled Java classes for multiple test runs
- Use PyPy for faster Python execution
- Pre-compile common libraries

---

**Ready to test multi-language?** Run the test commands above! 🚀
