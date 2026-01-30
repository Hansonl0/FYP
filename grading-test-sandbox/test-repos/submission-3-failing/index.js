/**
 * Failing Submission - Loop Practice Assignment
 * Student: Test Student 3
 * 
 * This submission should get low score:
 * - Uses for loop ✓
 * - Uses while loop ✓
 * - Test cases fail (wrong output) ✗
 */

// Function 1: Sum numbers - BUG: starts from 0 instead of 1
function sumNumbers(n) {
  let sum = 0;
  for (let i = 0; i <= n; i++) {
    sum += i;
  }
  return sum;
}

// Function 2: Count even numbers using WHILE loop
function countEvens(arr) {
  let count = 0;
  let i = 0;
  while (i < arr.length) {
    if (arr[i] % 2 === 0) {
      count++;
    }
    i++;
  }
  return count;
}

// Function 3: Print numbers - BUG: wrong separator
function printNumbers(start, end) {
  const result = [];
  for (let i = start; i <= end; i++) {
    result.push(i);
  }
  return result.join('-'); // Wrong separator!
}

// Run the functions and print output
const sum = sumNumbers(10);
const evens = countEvens([1, 2, 3, 4, 5, 6]);
const numbers = printNumbers(1, 5);

console.log(`Sum: ${sum}`);
console.log(`Evens: ${evens}`);
console.log(numbers);
