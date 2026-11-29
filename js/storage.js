// Storage failures (including private browsing) must not stop practice.
export function createStore(namespace, storage) {
  return {
    get(key, fallback) {
      try {
        const value = (storage ?? globalThis.localStorage).getItem(`${namespace}:${key}`);
        return value === null ? fallback : JSON.parse(value) ?? fallback;
      } catch { return fallback; }
    },
    set(key, value) {
      try { (storage ?? globalThis.localStorage).setItem(`${namespace}:${key}`, JSON.stringify(value)); } catch { /* ephemeral session */ }
    },
  };
}
