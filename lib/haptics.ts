export function triggerHaptic(pattern: 'splash' | 'breath' | 'complete', enabled: boolean) {
  if (!enabled || typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') {
    return;
  }
  try {
    if (pattern === 'splash') {
      navigator.vibrate(10);
    } else if (pattern === 'breath') {
      navigator.vibrate(18);
    } else if (pattern === 'complete') {
      navigator.vibrate([25, 60, 25]);
    }
  } catch {
    // Ignore vibration errors on restricted platforms
  }
}
