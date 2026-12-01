import { createJSONStorage, type StateStorage } from "zustand/middleware";

/** localStorage that never throws (private mode, quota, disabled storage). */
const safeLocal: StateStorage = {
  getItem: (key) => {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  setItem: (key, value) => {
    try {
      localStorage.setItem(key, value);
    } catch {
      /* storage full or blocked: progress stays in memory for this visit */
    }
  },
  removeItem: (key) => {
    try {
      localStorage.removeItem(key);
    } catch {
      /* ignore */
    }
  },
};

export const persistStorage = createJSONStorage(() => safeLocal);
