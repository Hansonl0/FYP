/**
 * Perfect Java Submission - Loop Practice Assignment
 * Student: Test Student (Java)
 * 
 * This submission should get 100% score:
 * - Uses for loop ✓
 * - Uses while loop ✓
 * - All test cases pass ✓
 */

public class Main {
    
    /**
     * Sum numbers from 1 to n using FOR loop
     */
    public static int sumNumbers(int n) {
        int total = 0;
        for (int i = 1; i <= n; i++) {
            total += i;
        }
        return total;
    }
    
    /**
     * Count even numbers using WHILE loop
     */
    public static int countEvens(int[] arr) {
        int count = 0;
        int i = 0;
        while (i < arr.length) {
            if (arr[i] % 2 == 0) {
                count++;
            }
            i++;
        }
        return count;
    }
    
    /**
     * Print numbers using FOR loop
     */
    public static String printNumbers(int start, int end) {
        StringBuilder result = new StringBuilder();
        for (int i = start; i <= end; i++) {
            if (i > start) {
                result.append(" ");
            }
            result.append(i);
        }
        return result.toString();
    }
    
    /**
     * Main method - run tests and print output
     */
    public static void main(String[] args) {
        int resultSum = sumNumbers(10);
        int[] testArray = {1, 2, 3, 4, 5, 6};
        int resultEvens = countEvens(testArray);
        String resultNumbers = printNumbers(1, 5);
        
        System.out.println("Sum: " + resultSum);
        System.out.println("Evens: " + resultEvens);
        System.out.println(resultNumbers);
    }
}
