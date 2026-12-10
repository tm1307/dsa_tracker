/**
 * Minimal error boundary helper for mounted feature views.
 * @param {() => void} fn
 * @param {(err: unknown) => void} [onError]
 */
export function runSafely(fn, onError) {
  try {
    fn();
  } catch (err) {
    if (typeof onError === 'function') {
      onError(err);
    } else {
      console.error('[AlgoNova]', err);
    }
  }
}
