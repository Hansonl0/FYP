/**
 * Perfect Triangle Submission
 * Prints a right-angled triangle pattern using nested for loops
 */

// Print a right-angled triangle with 5 rows
for (let i = 1; i <= 5; i++) {
  let row = '';
  for (let j = 1; j <= i; j++) {
    row += '*';
  }
  console.log(row);
}
