// Keep the app usable if browser storage is denied or full. Failed writes stay
// available in this tab; never imply they will survive a reload.
const pending = new Map<string, string | null>();
let failed = false;
const listeners = new Set<() => void>();
function reportFailure() {
  if (!failed) {
    failed = true;
    // React state updaters may be running when a storage error occurs.
    queueMicrotask(() => listeners.forEach(listener => listener()));
  }
}
export const storageFailed = () => failed;
export function subscribeStorageFailure(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
export const appStorage = {
  getItem(key: string): string | null {
    if (pending.has(key)) return pending.get(key) ?? null;
    try { return localStorage.getItem(key); }
    catch { reportFailure(); return null; }
  },
  setItem(key: string, value: string) {
    try { localStorage.setItem(key, value); pending.delete(key); }
    catch { pending.set(key, value); reportFailure(); }
  },
  removeItem(key: string) {
    try { localStorage.removeItem(key); pending.delete(key); }
    catch { pending.set(key, null); reportFailure(); }
  },
};
