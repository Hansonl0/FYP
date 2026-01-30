#!/usr/bin/env python3
"""
Perfect Python Submission - Loop Practice Assignment
Student: Test Student (Python)

This submission should get 100% score:
- Uses for loop ✓
- Uses while loop ✓
- All test cases pass ✓
"""

def sum_numbers(n):
    """Sum numbers from 1 to n using FOR loop"""
    total = 0
    for i in range(1, n + 1):
        total += i
    return total


def count_evens(arr):
    """Count even numbers using WHILE loop"""
    count = 0
    i = 0
    while i < len(arr):
        if arr[i] % 2 == 0:
            count += 1
        i += 1
    return count


def print_numbers(start, end):
    """Print numbers using FOR loop"""
    numbers = []
    for i in range(start, end + 1):
        numbers.append(str(i))
    return ' '.join(numbers)


# Run the functions and print output
if __name__ == '__main__':
    result_sum = sum_numbers(10)
    result_evens = count_evens([1, 2, 3, 4, 5, 6])
    result_numbers = print_numbers(1, 5)
    
    print(f'Sum: {result_sum}')
    print(f'Evens: {result_evens}')
    print(result_numbers)
