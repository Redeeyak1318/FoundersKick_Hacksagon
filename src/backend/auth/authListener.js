export function initAuthListener() {
  console.log('[AuthListener] Auth is now managed by AuthContext — this listener is a no-op.');
  return { unsubscribe: () => { } };
}
