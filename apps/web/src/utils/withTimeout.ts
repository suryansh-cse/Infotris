/**
 * withTimeout — Utility to wrap async operations with a timeout
 * 
 * Prevents Firestore reads from hanging indefinitely. Used in dashboard,
 * profile, and other components that read user data from Firestore.
 * 
 * Usage:
 *   const result = await withTimeout(asyncOperation, 5000, 'Operation timed out');
 * 
 * @param promise - Async function to execute
 * @param timeoutMs - Timeout in milliseconds
 * @param errorMsg - Error message on timeout
 * @returns Resolved value from the promise
 * @throws {Error} - If the operation times out
 */
export const withTimeout = <T>(
  promise: Promise<T>,
  timeoutMs: number,
  errorMsg: string
): Promise<T> => {
  // Race between the actual promise and a timeout reject
  const timeout = new Promise<never>((_, reject) => {
    setTimeout(() => reject(new Error(errorMsg)), timeoutMs);
  });

  return Promise.race([promise, timeout]);
};