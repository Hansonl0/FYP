#!/usr/bin/env python3
"""
Python Test Runner
Executes student Python code and runs test cases
"""

import subprocess
import sys
import json
import time
from pathlib import Path


def run_test_case(file_path, test_case):
    """Run a single test case"""
    start_time = time.time()
    
    try:
        # Prepare input if provided
        input_data = test_case.get('input', '')
        if input_data and not isinstance(input_data, str):
            input_data = str(input_data)
        
        # Execute the code
        result = subprocess.run(
            ['python', file_path],
            input=input_data,
            capture_output=True,
            text=True,
            timeout=5
        )
        
        execution_time = int((time.time() - start_time) * 1000)
        
        stdout = result.stdout.strip()
        stderr = result.stderr.strip()
        exit_code = result.returncode
        
        expected_output = test_case['expectedOutput'].strip()
        
        return {
            'testName': test_case['name'],
            'passed': stdout == expected_output and exit_code == 0,
            'expectedOutput': expected_output,
            'actualOutput': stdout,
            'input': input_data,
            'exitCode': exit_code,
            'executionTime': execution_time,
            'stderr': stderr,
            'error': stderr if exit_code != 0 else None
        }
    
    except subprocess.TimeoutExpired:
        execution_time = int((time.time() - start_time) * 1000)
        return {
            'testName': test_case['name'],
            'passed': False,
            'expectedOutput': test_case['expectedOutput'].strip(),
            'actualOutput': '',
            'input': input_data if 'input_data' in locals() else '',
            'exitCode': -1,
            'executionTime': execution_time,
            'stderr': 'Timeout: execution exceeded 5 seconds',
            'error': 'Timeout'
        }
    
    except Exception as e:
        execution_time = int((time.time() - start_time) * 1000)
        return {
            'testName': test_case['name'],
            'passed': False,
            'expectedOutput': test_case['expectedOutput'].strip(),
            'actualOutput': '',
            'input': input_data if 'input_data' in locals() else '',
            'exitCode': -1,
            'executionTime': execution_time,
            'stderr': str(e),
            'error': str(e)
        }


def run_all_tests(file_path, test_cases):
    """Run all test cases"""
    # Validate file exists
    if not Path(file_path).exists():
        return {
            'success': False,
            'error': f'File not found: {file_path}',
            'results': []
        }
    
    results = []
    
    for test_case in test_cases:
        result = run_test_case(file_path, test_case)
        results.append(result)
    
    # Calculate summary
    passed = sum(1 for r in results if r['passed'])
    total = len(results)
    percentage = round((passed / total) * 100) if total > 0 else 0
    
    return {
        'success': True,
        'totalTests': total,
        'passedTests': passed,
        'failedTests': total - passed,
        'passPercentage': percentage,
        'results': results
    }


def run_tests_from_rubric(submission_path, rubric_path):
    """Run tests from a rubric file"""
    try:
        with open(rubric_path, 'r') as f:
            rubric = json.load(f)
        
        # Find OUTPUT_MATCH rubrics
        output_rubrics = [r for r in rubric['rubrics'] if r['type'] == 'OUTPUT_MATCH']
        
        if not output_rubrics:
            return {
                'success': False,
                'error': 'No OUTPUT_MATCH rubrics found'
            }
        
        # Collect all test cases
        test_cases = []
        for rubric_item in output_rubrics:
            test_cases.extend(rubric_item.get('testCases', []))
        
        return run_all_tests(submission_path, test_cases)
    
    except Exception as e:
        return {
            'success': False,
            'error': str(e)
        }


if __name__ == '__main__':
    if len(sys.argv) < 3:
        print('Usage: python test-runner-py.py <submission.py> <rubric.json>', file=sys.stderr)
        sys.exit(1)
    
    submission_path = sys.argv[1]
    rubric_path = sys.argv[2]
    
    result = run_tests_from_rubric(submission_path, rubric_path)
    print(json.dumps(result, indent=2))
