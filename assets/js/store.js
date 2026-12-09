/* Saving to this browser. Browsers can refuse storage (private windows, blocked cookies), so every call is guarded
   and Mathling still works without it; it just won't remember anything. Nothing is ever sent anywhere. */

const PREFIX = "mathling:";

export function makeStore(backend = globalThis.localStorage) {
  return {
    get(key, fallback) {
      try {
        const v = backend.getItem(PREFIX + key);
        return v === null ? fallback : JSON.parse(v);
      } catch {
        return fallback;
      }
    },
    set(key, value) {
      try { backend.setItem(PREFIX + key, JSON.stringify(value)); return true; } catch { return false; }
    },
    remove(key) {
      try { backend.removeItem(PREFIX + key); } catch { /* nothing to remove */ }
    },
  };
}
