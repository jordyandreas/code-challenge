/**
 * Problem 1 — three unique implementations of summation to n.
 *
 * Spec (from task):
 *   sum_to_n(5) === 1 + 2 + 3 + 4 + 5 === 15
 *   Result is assumed < Number.MAX_SAFE_INTEGER.
 *
 * Uncertainty:
 *   n is "any integer", but the task only defines summation as the series
 *   1+2+…+n. Behavior for n < 1 is not specified.
 *
 * Assumption (declared per challenge instructions):
 *   The series 1..n is empty when n < 1, so sum_to_n(n) === 0 for n < 1.
 *   All three implementations follow this so they stay consistent.
 *
 * Number.MAX_SAFE_INTEGER:
 *   Task guarantees the result is safe. (a) O(1) time/space.
 *   (b) O(n) time, O(1) space. (c) O(n) time/stack — large n may still
 *   overflow the call stack even when the numeric result is safe.
 */

var sum_to_n_a = function (n) {
  // Mathematical formula: 1+2+…+n = n(n+1)/2
  if (n < 1) return 0;
  return (n * (n + 1)) / 2;
};

var sum_to_n_b = function (n) {
  // Iterative accumulation
  if (n < 1) return 0;

  var sum = 0;
  for (var i = 1; i <= n; i++) {
    sum += i;
  }
  return sum;
};

var sum_to_n_c = function (n) {
  // Recursion: n + sum(1..n-1)
  if (n < 1) return 0;
  return n + sum_to_n_c(n - 1);
};
