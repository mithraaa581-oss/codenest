// createLocalStore: a tiny shared "store" saved in localStorage.
//
// Why? Several components often need the same data (e.g. the navbar avatar AND the
// profile page both show your name). One store holds the value; every component that
// calls store.use() re-renders when it changes. Other open tabs stay in sync too.
//
//   const counter = createLocalStore('my-key', 0);
//   const value = counter.use();          // inside a component
//   counter.set((old) => old + 1);        // anywhere
import { useSyncExternalStore } from 'react';

export function createLocalStore(key, initialValue) {
  const listeners = new Set();

  const read = () => {
    try {
      const raw = localStorage.getItem(key);
      return raw === null ? initialValue : JSON.parse(raw);
    } catch {
      return initialValue; // corrupted data: fall back instead of crashing
    }
  };

  let value = read();

  const get = () => value;

  const set = (next) => {
    value = typeof next === 'function' ? next(value) : next;
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (err) {
      // Storage full (or disabled): keep working in memory for this visit.
      console.warn(`Could not save "${key}" to localStorage:`, err);
    }
    listeners.forEach((notify) => notify());
  };

  const subscribe = (notify) => {
    listeners.add(notify);
    const onStorage = (e) => {
      if (e.key === key) {
        value = read();
        notify();
      }
    };
    window.addEventListener('storage', onStorage);
    return () => {
      listeners.delete(notify);
      window.removeEventListener('storage', onStorage);
    };
  };

  const reset = () => set(initialValue);

  // React hook: returns the current value and re-renders when it changes.
  const use = () => useSyncExternalStore(subscribe, get, () => initialValue);

  return { get, set, reset, subscribe, use };
}
