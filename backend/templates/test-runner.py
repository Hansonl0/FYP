#!/usr/bin/env python3
"""
Auto-Grading Test Runner for Python

This script runs student code against test cases provided by the platform.
It's automatically added to student repositories when assignments are created.
"""

import json
import sys
import os
import time
import importlib.util
from pathlib import Path

def find_solution_file():
    """Find the student's solution file"""
    possible_files = ['solution.py', 'main.py', 'index.py', 'app.py']
    
    for filename in possible_files:
        if os.path.exists(filename):
            print(f"Found solution file: {filename}")
            return filename
    
    return None

def load_solution_function(filepath):
    """Load the solution function from the file"""
    spec = importlib.util.spec_from_file_location("solution", filepath)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    
    # Try to find the function to test
    if hasattr(module, 'solve'):
        return module.solve
    elif hasattr(module, 'solution'):
        return module.solution
    elif hasattr(module, 'main'):
        return module.main
    else:
        # Find any function in the module
        functions = [getattr(module, name) for name in dir(module) 
                    if callable(getattr(module, name)) and not name.startswith('_')]
        if functions:
            print(f"Using function: {functions[0].__name__}")
            return functions[0]
    
    return None

def run_tests():
    try:
        # Read test cases
        with open('tests.json', 'r') as f:
            tests = json.load(f)
        
        results = []
        
        print('=' * 60)
        print('AUTO-GRADING TEST RUNNER')
        print('=' * 60)
        print()
        
        # Find and load solution
        solution_file = find_solution_file()
        if not solution_file:
            print('ERROR: No solution file found!')
            print('Expected one of: solution.py, main.py, index.py, app.py')
            sys.exit(1)
        
        test_function = load_solution_function(solution_file)
        if not test_function:
            print('ERROR: No function found to test!')
            print('Please define a function named solve(), solution(), or main()')
            sys.exit(1)
        
        # Run each test case
        for test in tests:
            print(f"\nTest: {test['name']}")
            print('-' * 60)
            
            try:
                # Parse input
                try:
                    test_input = json.loads(test['input'])
                except (json.JSONDecodeError, TypeError):
                    test_input = test['input']
                
                # Run the student's function
                start_time = time.time()
                output = test_function(test_input)
                execution_time = int((time.time() - start_time) * 1000)  # ms
                
                # Convert output to string for comparison
                output_str = json.dumps(output) if isinstance(output, (dict, list)) else str(output)
                expected_str = str(test['expectedOutput'])
                
                passed = output_str == expected_str
                
                print(f"Input:    {json.dumps(test_input)}")
                print(f"Expected: {expected_str}")
                print(f"Got:      {output_str}")
                print(f"Time:     {execution_time}ms")
                print(f"Status:   {'✓ PASS' if passed else '✗ FAIL'}")
                
                results.append({
                    'name': test['name'],
                    'passed': passed,
                    'expected': expected_str,
                    'actual': output_str,
                    'executionTime': execution_time
                })
                
            except Exception as error:
                print(f"ERROR: {str(error)}")
                import traceback
                traceback.print_exc()
                
                results.append({
                    'name': test['name'],
                    'passed': False,
                    'error': str(error),
                    'expected': test['expectedOutput'],
                    'actual': None
                })
        
        # Summary
        print()
        print('=' * 60)
        print('SUMMARY')
        print('=' * 60)
        passed_count = sum(1 for r in results if r['passed'])
        total_count = len(results)
        print(f"Passed: {passed_count}/{total_count} tests")
        print('=' * 60)
        
        # Save results
        with open('results.json', 'w') as f:
            json.dump(results, f, indent=2)
        
        # Exit with appropriate code
        sys.exit(0 if passed_count == total_count else 1)
        
    except Exception as error:
        print(f'FATAL ERROR: {str(error)}')
        import traceback
        traceback.print_exc()
        sys.exit(1)

if __name__ == '__main__':
    run_tests()
